import { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import type * as THREE from 'three';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';

type ThreeNS = typeof import('three');
type OrbitControlsNS = typeof import('three/examples/jsm/controls/OrbitControls.js');
type EffectComposerNS = typeof import('three/examples/jsm/postprocessing/EffectComposer.js');
type RenderPassNS = typeof import('three/examples/jsm/postprocessing/RenderPass.js');
type UnrealBloomPassNS = typeof import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
type OutputPassNS = typeof import('three/examples/jsm/postprocessing/OutputPass.js');

const TAU = Math.PI * 2;
const GRID_EXT = 9; // 网格半边长（世界单位）
const GRID_N = 48; // 每边分段数
const ORBIT_A = 6.2; // 轨道半长轴
const TRAIL_N = 240; // 尾迹采样点数
const RAY_B = [2.7, 4.1, 5.7]; // 三条光线的碰撞参数
const RAY_PTS = 160;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}
/** 引力井嵌入高度：y(r) = -k·M·(1/(r+r0) - 1/(R+r0))，边缘归零 */
function wellY(r: number, mass: number): number {
  return Math.max(-7.5, -2.1 * mass * (1 / (r + 0.55) - 1 / (GRID_EXT + 0.55)));
}
/** 开普勒方程 M = E - e·sinE（牛顿迭代） */
function keplerE(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 7; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

/* ── GLSL 旋转吸积盘：螺旋湍流 + 多普勒增亮（内热外冷） ── */
const DISK_VERT = /* glsl */ `
varying vec2 vPos;
void main() {
  vPos = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const DISK_FRAG = /* glsl */ `
uniform float uTime;
uniform float uInner;
uniform float uOuter;
uniform float uOpacity;
uniform float uSpin;
uniform float uDoppler;
uniform vec3 uHot;
uniform vec3 uCool;
varying vec2 vPos;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise2(vec2 x) {
  vec2 i = floor(x);
  vec2 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
void main() {
  float r = length(vPos);
  float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
  float ang = atan(vPos.y, vPos.x);
  float swirl = noise2(vec2(ang * 2.2 + r * 1.4 - uTime * uSpin, r * 3.0 - uTime * 0.4));
  float arms = 0.55 + 0.5 * swirl;
  float dop = 1.0 + uDoppler * cos(ang);
  float edge = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.80, 1.0, t));
  vec3 col = mix(uHot, uCool, t) * arms * dop * (1.0 - 0.35 * t);
  col *= 0.92; // 克制亮度，清晰展现吸积盘螺旋纹路而不刺眼
  gl_FragColor = vec4(col, edge * uOpacity);
}
`;

/* ── GLSL 爱因斯坦光环：billboard 细环 + 柔光 ── */
const RING_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const RING_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec2 c = vUv - 0.5;
  float r = length(c) * 2.0;
  float ring = exp(-pow((r - 0.62) / 0.05, 2.0));
  float glow = exp(-pow((r - 0.62) / 0.16, 2.0)) * 0.25;
  vec3 col = uColor * (ring * 0.95 + glow * 0.14);
  gl_FragColor = vec4(col, (ring + glow * 0.4) * uOpacity);
}
`;

interface LabApi {
  sync: () => void;
  dispose: () => void;
}

/**
 * 时空弯曲引力井（星球 A · 相对论引力）：
 * 发光测地线变形网格 + 中心黑洞/恒星（GLSL 旋转吸积盘多普勒辉光 + 爱因斯坦光环）
 * + 开普勒椭圆轨道（带尾迹）+ 引力透镜偏折光线 + UnrealBloomPass 柔和辉光。
 * 参数 mass / speed / ecc；OrbitControls；active=false 休眠；静止态 RAF 常驻可拖转缩放，仅 isPlaying=true 推进 simTime；卸载完整 dispose。
 */
export const GravityWell3DLab: FC<LabRuntimeProps> = (props) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const apiRef = useRef<LabApi | null>(null);
  const [failed, setFailed] = useState(false);

  const dark = props.surface === 'dark-window';

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | null = null;

    const init = (
      Three: ThreeNS,
      OC: OrbitControlsNS,
      EC: EffectComposerNS,
      RP: RenderPassNS,
      UB: UnrealBloomPassNS,
      OP: OutputPassNS
    ): LabApi => {
      const root = rootRef.current;
      const mount = mountRef.current;
      if (!root || !mount) return { sync: () => undefined, dispose: () => undefined };

      const p0 = propsRef.current;
      const cur = {
        mass: clamp(asNumber(p0.params.mass, 1.2), 0.3, 3),
        speed: clamp(asNumber(p0.params.speed, 0.8), 0.1, 2.5),
        ecc: clamp(asNumber(p0.params.ecc, 0.35), 0, 0.78),
        surface: p0.surface,
        highlighted: p0.highlightedSymbol,
        active: p0.active,
        playing: p0.isPlaying,
        reset: p0.resetSignal,
        compact: p0.compact ?? false
      };

      /* ── 渲染器 / 场景 / 相机 / 控制器 ── */
      const renderer = new Three.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = Three.NoToneMapping;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mount.appendChild(renderer.domElement);

      const scene = new Three.Scene();
      const camera = new Three.PerspectiveCamera(42, 1, 0.1, 200);
      camera.position.set(11.5, 9.5, 13.5);
      const controls = new OC.OrbitControls(camera, renderer.domElement);
      controls.target.set(0, -1.2, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 6;
      controls.maxDistance = 45;
      controls.maxPolarAngle = 1.48;
      controls.update();

      /* ── 语义色（随 surface 切换） ── */
      const palette = () => ({
        bg: cur.surface === 'dark-window' ? '#09090B' : '#FFFFFF',
        field: semanticColor('field', cur.surface),
        kin: semanticColor('kinematics', cur.surface),
        neutral: semanticColor('neutral', cur.surface),
        energy: semanticColor('energy', cur.surface),
        acc: semanticColor('acceleration', cur.surface),
        force: semanticColor('force', cur.surface)
      });
      let pal = palette();
      scene.background = new Three.Color(pal.bg);

      /* ── 后处理：EffectComposer + UnrealBloomPass（仅深底启用辉光；异常/0 尺寸安全回退直接渲染，绝不进入失败态） ── */
      let composer: InstanceType<EffectComposerNS['EffectComposer']> | null = null;
      let renderPass: InstanceType<RenderPassNS['RenderPass']> | null = null;
      let bloomPass: InstanceType<UnrealBloomPassNS['UnrealBloomPass']> | null = null;
      let outputPass: InstanceType<OutputPassNS['OutputPass']> | null = null;
      try {
        const drawSize = renderer.getDrawingBufferSize(new Three.Vector2());
        if (drawSize.x > 0 && drawSize.y > 0) {
          const composerTarget = new Three.WebGLRenderTarget(drawSize.x, drawSize.y, {
            type: Three.HalfFloatType,
            samples: Math.min(4, renderer.capabilities.maxSamples)
          });
          const c = new EC.EffectComposer(renderer, composerTarget);
          const rp = new RP.RenderPass(scene, camera);
          const bp = new UB.UnrealBloomPass(new Three.Vector2(drawSize.x, drawSize.y), 0.1, 0.28, 0.92);
          const op = new OP.OutputPass();
          c.addPass(rp);
          c.addPass(bp);
          c.addPass(op);
          composer = c;
          renderPass = rp;
          bloomPass = bp;
          outputPass = op;
        }
      } catch {
        composer = null;
        renderPass = null;
        bloomPass = null;
        outputPass = null;
      }
      const applyPost = () => {
        if (bloomPass) bloomPass.enabled = cur.surface === 'dark-window';
      };
      const renderScene = () => {
        if (composer) {
          try {
            composer.render();
            return;
          } catch {
            try { composer.dispose(); } catch { /* 忽略清理异常 */ }
            composer = null;
            renderPass = null;
            bloomPass = null;
            outputPass = null;
            renderer.setRenderTarget(null);
          }
        }
        renderer.render(scene, camera);
      };

      /* ── 发光测地线网格（行 + 列线段，无对角线；顶点色随井深增亮） ── */
      const gridVertCount = 2 * (GRID_N + 1) * GRID_N * 2;
      const gridPos = new Float32Array(gridVertCount * 3);
      const gridCol = new Float32Array(gridVertCount * 3);
      const gridGeo = new Three.BufferGeometry();
      gridGeo.setAttribute('position', new Three.BufferAttribute(gridPos, 3));
      gridGeo.setAttribute('color', new Three.BufferAttribute(gridCol, 3));
      const gridMat = new Three.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const grid = new Three.LineSegments(gridGeo, gridMat);
      grid.renderOrder = -1;
      scene.add(grid);

      const tmpC = new Three.Color();
      const fieldC = new Three.Color();
      const rebuildGrid = () => {
        fieldC.set(pal.field);
        const step = (2 * GRID_EXT) / GRID_N;
        let k = 0;
        const push = (x: number, z: number) => {
          const r = Math.hypot(x, z);
          const y = wellY(r, cur.mass);
          gridPos[k * 3] = x;
          gridPos[k * 3 + 1] = y;
          gridPos[k * 3 + 2] = z;
          const glow = 0.4 + 0.6 * clamp(-y / 7.5, 0, 1);
          tmpC.copy(fieldC).multiplyScalar(glow);
          gridCol[k * 3] = tmpC.r;
          gridCol[k * 3 + 1] = tmpC.g;
          gridCol[k * 3 + 2] = tmpC.b;
          k++;
        };
        for (let i = 0; i <= GRID_N; i++) {
          const c = -GRID_EXT + i * step;
          for (let j = 0; j < GRID_N; j++) {
            const t0 = -GRID_EXT + j * step;
            const t1 = t0 + step;
            push(t0, c);
            push(t1, c);
            push(c, t0);
            push(c, t1);
          }
        }
        gridGeo.attributes.position.needsUpdate = true;
        gridGeo.attributes.color.needsUpdate = true;
        gridGeo.computeBoundingSphere();
      };

      /* ── 中心天体 + 光晕 ── */
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = 128;
      glowCanvas.height = 128;
      const gctx = glowCanvas.getContext('2d');
      if (gctx) {
        const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.28)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 128, 128);
      }
      const glowTex = new Three.CanvasTexture(glowCanvas);
      const centerMat = new Three.MeshBasicMaterial({ color: pal.neutral });
      const center = new Three.Mesh(new Three.SphereGeometry(1, 48, 32), centerMat);
      center.userData.sym = 'M';
      scene.add(center);
      const centerGlowMat = new Three.SpriteMaterial({
        map: glowTex,
        color: pal.energy,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const centerGlow = new Three.Sprite(centerGlowMat);
      scene.add(centerGlow);

      /* ── GLSL 吸积盘（单位环，随中心质量缩放） ── */
      const diskMat = new Three.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uInner: { value: 1.7 },
          uOuter: { value: 4.6 },
          uOpacity: { value: 0.66 },
          uSpin: { value: 1.1 },
          uDoppler: { value: 0.45 },
          uHot: { value: new Three.Color(pal.acc) },
          uCool: { value: new Three.Color(pal.force) }
        },
        vertexShader: DISK_VERT,
        fragmentShader: DISK_FRAG,
        transparent: true,
        side: Three.DoubleSide,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const diskGroup = new Three.Group();
      const diskTilt = new Three.Group();
      diskTilt.rotation.z = 0.18;
      diskGroup.add(diskTilt);
      const diskMesh = new Three.Mesh(new Three.RingGeometry(1.7, 4.6, 128, 1), diskMat);
      diskMesh.rotation.x = -Math.PI / 2;
      diskMesh.renderOrder = 1;
      diskTilt.add(diskMesh);
      scene.add(diskGroup);

      /* ── 爱因斯坦光环（billboard） ── */
      const ringMat = new Three.ShaderMaterial({
        uniforms: {
          uColor: { value: new Three.Color('#FFF2D0') },
          uOpacity: { value: 0.36 }
        },
        vertexShader: RING_VERT,
        fragmentShader: RING_FRAG,
        transparent: true,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const einstein = new Three.Mesh(new Three.PlaneGeometry(1, 1), ringMat);
      einstein.renderOrder = 3;
      scene.add(einstein);

      /* ── 椭圆轨道线（焦点在中心，随网格表面起伏） ── */
      const orbitPos = new Float32Array(257 * 3);
      const orbitGeo = new Three.BufferGeometry();
      orbitGeo.setAttribute('position', new Three.BufferAttribute(orbitPos, 3));
      const orbitMat = new Three.LineBasicMaterial({ color: pal.neutral, transparent: true, opacity: 0.35, depthWrite: false });
      const orbitLine = new Three.LineLoop(orbitGeo, orbitMat);
      orbitLine.userData.sym = 'e';
      scene.add(orbitLine);
      const rebuildOrbit = () => {
        const e = cur.ecc;
        for (let i = 0; i <= 256; i++) {
          const nu = (i / 256) * TAU;
          const r = (ORBIT_A * (1 - e * e)) / (1 + e * Math.cos(nu));
          orbitPos[i * 3] = r * Math.cos(nu);
          orbitPos[i * 3 + 1] = wellY(r, cur.mass) + 0.12;
          orbitPos[i * 3 + 2] = r * Math.sin(nu);
        }
        orbitGeo.attributes.position.needsUpdate = true;
        orbitGeo.computeBoundingSphere();
      };

      /* ── 绕行天体 + 渐隐尾迹 ── */
      const planetMat = new Three.MeshBasicMaterial({ color: pal.kin });
      const planet = new Three.Mesh(new Three.SphereGeometry(0.3, 32, 24), planetMat);
      planet.userData.sym = 'v';
      scene.add(planet);
      const trailPos = new Float32Array(TRAIL_N * 3);
      const trailCol = new Float32Array(TRAIL_N * 3);
      const trailGeo = new Three.BufferGeometry();
      trailGeo.setAttribute('position', new Three.BufferAttribute(trailPos, 3));
      trailGeo.setAttribute('color', new Three.BufferAttribute(trailCol, 3));
      const trailMat = new Three.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const trail = new Three.Line(trailGeo, trailMat);
      trail.frustumCulled = false;
      scene.add(trail);
      const trailPts: THREE.Vector3[] = [];
      const bgC = new Three.Color();
      const kinC = new Three.Color();
      const refreshTrail = () => {
        bgC.set(pal.bg);
        kinC.set(pal.kin);
        const n = trailPts.length;
        for (let i = 0; i < TRAIL_N; i++) {
          const p = n > 0 ? trailPts[Math.max(0, n - TRAIL_N + i)] ?? trailPts[0] : planet.position;
          trailPos[i * 3] = p.x;
          trailPos[i * 3 + 1] = p.y;
          trailPos[i * 3 + 2] = p.z;
          const f = n > 1 ? clamp((i - (TRAIL_N - n)) / Math.max(1, n - 1), 0, 1) : 0;
          tmpC.copy(bgC).lerp(kinC, f * f);
          trailCol[i * 3] = tmpC.r;
          trailCol[i * 3 + 1] = tmpC.g;
          trailCol[i * 3 + 2] = tmpC.b;
        }
        trailGeo.attributes.position.needsUpdate = true;
        trailGeo.attributes.color.needsUpdate = true;
      };

      /* ── 引力透镜光线：双曲散射轨道，偏折角 α ≈ k·M/b ── */
      interface Ray {
        line: THREE.Line;
        mat: THREE.LineBasicMaterial;
        pts: THREE.Vector3[];
        pulse: THREE.Sprite;
        pulseMat: THREE.SpriteMaterial;
      }
      const rays: Ray[] = [];
      const rebuildRays = () => {
        for (let ri = 0; ri < RAY_B.length; ri++) {
          const b = RAY_B[ri];
          const alpha = clamp((0.62 * cur.mass) / b, 0.03, 1.15);
          const eps = 1 / Math.sin(alpha / 2);
          const p = b * (1 + eps);
          const thInf = Math.acos(clamp(-1 / eps, -1, 1));
          const pts: THREE.Vector3[] = [];
          for (let i = 0; i < RAY_PTS; i++) {
            const th = -thInf + 0.03 + ((2 * thInf - 0.06) * i) / (RAY_PTS - 1);
            const r = p / (1 + eps * Math.cos(th));
            if (r > GRID_EXT + 2.5) continue;
            const x = r * Math.sin(th);
            const z = r * Math.cos(th);
            pts.push(new Three.Vector3(x, 0.85 + wellY(Math.hypot(x, z), cur.mass) * 0.16, z));
          }
          let ray = rays[ri];
          if (!ray) {
            const mat = new Three.LineBasicMaterial({ color: pal.field, transparent: true, opacity: 0.75, depthWrite: false });
            const geo = new Three.BufferGeometry();
            const line = new Three.Line(geo, mat);
            line.frustumCulled = false;
            const pulseMat = new Three.SpriteMaterial({
              map: glowTex,
              color: pal.field,
              transparent: true,
              opacity: 0.52,
              depthWrite: false,
              blending: Three.AdditiveBlending
            });
            const pulse = new Three.Sprite(pulseMat);
            pulse.scale.setScalar(0.42);
            scene.add(line, pulse);
            ray = { line, mat, pts, pulse, pulseMat };
            rays.push(ray);
          }
          ray.pts = pts;
          ray.line.geometry.dispose();
          ray.line.geometry = new Three.BufferGeometry().setFromPoints(pts);
        }
      };

      /* ── 文字标牌（Sprite） ── */
      const makeLabel = (text: string, color: string): THREE.Sprite => {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 64;
        const cx = c.getContext('2d');
        if (cx) {
          cx.font = '600 40px ui-sans-serif, system-ui, "Noto Sans SC", sans-serif';
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillStyle = color;
          cx.fillText(text, 64, 34);
        }
        const tex = new Three.CanvasTexture(c);
        const mat = new Three.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
        const sp = new Three.Sprite(mat);
        sp.scale.set(1.1, 0.55, 1);
        sp.renderOrder = 10;
        return sp;
      };
      const labelM = makeLabel('M', pal.neutral);
      const labelV = makeLabel('v', pal.kin);
      scene.add(labelM, labelV);

      /* ── 运行状态 ── */
      let simTime = 0;
      let meanAnom = 0.6;
      let raf = 0;
      let running = false;
      let lastTs = 0;
      let hudTimer = 0;
      let hovered: string | null = null;

      const applyColors = () => {
        pal = palette();
        scene.background = new Three.Color(pal.bg);
        const isDark = cur.surface === 'dark-window';
        gridMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        gridMat.opacity = isDark ? 0.44 : 0.48;
        centerMat.color.set(isDark ? '#07080C' : pal.neutral);
        centerGlowMat.color.set(pal.energy);
        centerGlowMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        centerGlowMat.opacity = isDark ? 0.18 : 0.24;
        diskMat.uniforms.uHot.value.set(pal.acc);
        diskMat.uniforms.uCool.value.set(pal.force);
        diskMat.uniforms.uOpacity.value = isDark ? 0.66 : 0.65;
        diskMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        ringMat.uniforms.uColor.value.set(isDark ? '#FFF2D0' : pal.neutral);
        ringMat.uniforms.uOpacity.value = isDark ? 0.36 : 0.34;
        ringMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        orbitMat.color.set(pal.neutral);
        planetMat.color.set(pal.kin);
        trailMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        for (const ray of rays) {
          ray.mat.color.set(pal.field);
          ray.pulseMat.color.set(pal.field);
          ray.pulseMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        }
        labelM.material.color.set(pal.neutral);
        labelV.material.color.set(pal.kin);
        applyPost();
        rebuildGrid();
        refreshTrail();
      };

      const applyHighlight = () => {
        const h = cur.highlighted;
        const massHi = h === 'M' || h === 'mass';
        const vHi = h === 'v' || h === 'speed';
        const eHi = h === 'e' || h === 'ecc';
        centerGlowMat.opacity = (cur.surface === 'dark-window' ? 0.18 : 0.24) + (massHi ? 0.18 : 0);
        ringMat.uniforms.uOpacity.value = (cur.surface === 'dark-window' ? 0.36 : 0.34) + (massHi ? 0.18 : 0);
        planet.scale.setScalar(vHi ? 1.35 : 1);
        orbitMat.opacity = eHi ? 0.9 : 0.35;
        trailMat.opacity = vHi ? 1 : 0.9;
      };

      const updateHud = () => {
        const hud = hudRef.current;
        if (!hud) return;
        const T = (10 / cur.speed).toFixed(1);
        const rp = (ORBIT_A * (1 - cur.ecc)).toFixed(2);
        const ra = (ORBIT_A * (1 + cur.ecc)).toFixed(2);
        hud.textContent = `M=${cur.mass.toFixed(2)}  偏心率 e=${cur.ecc.toFixed(2)}  周期 T=${T}s  近日距 r近=${rp}  远日距 r远=${ra}`;
      };

      const placeBodies = () => {
        const e = cur.ecc;
        const E = keplerE(meanAnom, e);
        const r = ORBIT_A * (1 - e * Math.cos(E));
        const nu = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(E), Math.cos(E) - e);
        const x = r * Math.cos(nu);
        const z = r * Math.sin(nu);
        const y = wellY(r, cur.mass) + 0.3;
        planet.position.set(x, y, z);
        labelV.position.set(x, y + 0.75, z);
        const cr = 0.55 * Math.cbrt(cur.mass);
        center.scale.setScalar(cr);
        center.position.set(0, wellY(0, cur.mass) + cr * 0.55, 0);
        centerGlow.position.copy(center.position);
        centerGlow.scale.setScalar(cr * 3.8);
        diskGroup.position.copy(center.position);
        diskGroup.scale.setScalar(cr);
        einstein.position.copy(center.position);
        einstein.scale.setScalar(cr * 7.2);
        einstein.quaternion.copy(camera.quaternion);
        labelM.position.set(0, center.position.y + cr + 0.8, 0);
      };

      const update = (dt: number) => {
        meanAnom += ((TAU / 10) * cur.speed * dt) % TAU;
        diskMat.uniforms.uTime.value = simTime;
        placeBodies();
        trailPts.push(planet.position.clone());
        if (trailPts.length > TRAIL_N) trailPts.shift();
        refreshTrail();
        for (let ri = 0; ri < rays.length; ri++) {
          const ray = rays[ri];
          if (ray.pts.length < 2) continue;
          const s = (simTime * 0.22 + ri * 0.37) % 1;
          const idx = clamp(Math.floor(s * (ray.pts.length - 1)), 0, ray.pts.length - 1);
          ray.pulse.position.copy(ray.pts[idx]);
        }
        hudTimer += dt;
        if (hudTimer > 0.25) {
          hudTimer = 0;
          updateHud();
        }
      };

      const renderOnce = () => {
        controls.update();
        diskMat.uniforms.uTime.value = simTime;
        einstein.quaternion.copy(camera.quaternion);
        renderScene();
      };
      const frame = (ts: number) => {
        if (!running) return;
        const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
        lastTs = ts;
        // 静止态也常驻 RAF：controls.update + 渲染保证阻尼拖转缩放丝滑；仅 playing 推进模拟
        if (cur.playing) {
          simTime += dt;
          update(dt);
        }
        renderOnce();
        raf = requestAnimationFrame(frame);
      };
      const setRunning = (r: boolean) => {
        if (r === running) return;
        running = r;
        if (r) {
          lastTs = performance.now();
          raf = requestAnimationFrame(frame);
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
          renderOnce();
        }
      };

      /* ── 悬停符号 ── */
      const raycaster = new Three.Raycaster();
      raycaster.params.Line = { threshold: 0.3 };
      const ndc = new Three.Vector2();
      const dom = renderer.domElement;
      const onPointerMove = (e: PointerEvent) => {
        const rect = dom.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects([center, planet, orbitLine], false);
        const sym = hits.length ? ((hits[0].object.userData.sym as string) ?? null) : null;
        dom.style.cursor = sym ? 'pointer' : 'default';
        if (sym !== hovered) {
          hovered = sym;
          propsRef.current.onHoverSymbol?.(sym);
          if (!running) renderOnce();
        }
      };
      const onPointerLeave = () => {
        dom.style.cursor = 'default';
        if (hovered !== null) {
          hovered = null;
          propsRef.current.onHoverSymbol?.(null);
        }
      };
      dom.addEventListener('pointermove', onPointerMove);
      dom.addEventListener('pointerleave', onPointerLeave);
      const onControlsChange = () => {
        if (!running) renderOnce();
      };
      controls.addEventListener('change', onControlsChange);
      const onVis = () => setRunning(cur.active && !document.hidden);
      document.addEventListener('visibilitychange', onVis);

      /* ── 尺寸（ResizeObserver 同步 composer） ── */
      const resize = () => {
        const w = root.clientWidth;
        const h = root.clientHeight;
        if (!w || !h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        if (composer) {
          try {
            composer.setPixelRatio(renderer.getPixelRatio());
            composer.setSize(w, h);
          } catch {
            composer = null;
            renderPass = null;
            bloomPass = null;
            outputPass = null;
          }
        }
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (!running) renderOnce();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(root);

      /* ── 同步外部 props ── */
      const sync = () => {
        const p = propsRef.current;
        const mass = clamp(asNumber(p.params.mass, 1.2), 0.3, 3);
        const speed = clamp(asNumber(p.params.speed, 0.8), 0.1, 2.5);
        const ecc = clamp(asNumber(p.params.ecc, 0.35), 0, 0.78);
        const structure = mass !== cur.mass || ecc !== cur.ecc;
        const surfaceChanged = p.surface !== cur.surface;
        if (p.resetSignal !== cur.reset) {
          cur.reset = p.resetSignal;
          simTime = 0;
          meanAnom = 0.6;
          trailPts.length = 0;
        }
        cur.mass = mass;
        cur.speed = speed;
        cur.ecc = ecc;
        cur.surface = p.surface;
        cur.highlighted = p.highlightedSymbol;
        cur.active = p.active;
        cur.playing = p.isPlaying;
        cur.compact = p.compact ?? false;
        if (surfaceChanged) applyColors();
        if (structure) {
          rebuildGrid();
          rebuildOrbit();
          rebuildRays();
        }
        applyHighlight();
        placeBodies();
        refreshTrail();
        updateHud();
        setRunning(cur.active && !document.hidden);
        if (!running) renderOnce();
      };

      rebuildGrid();
      rebuildOrbit();
      rebuildRays();
      applyColors();
      placeBodies();
      updateHud();
      sync();

      /* ── 完整 dispose ── */
      let cleaned = false;
      const dispose = () => {
        if (cleaned) return;
        cleaned = true;
        setRunning(false);
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVis);
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerleave', onPointerLeave);
        controls.removeEventListener('change', onControlsChange);
        controls.dispose();
        composer?.dispose();
        bloomPass?.dispose();
        outputPass?.dispose();
        renderPass?.dispose();
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
          const mats = Array.isArray(material) ? material : material ? [material] : [];
          for (const m of mats) {
            const anyM = m as THREE.Material & { map?: THREE.Texture | null };
            anyM.map?.dispose();
            m.dispose();
          }
        });
        glowTex.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        if (dom.parentNode === mount) mount.removeChild(dom);
        apiRef.current = null;
      };
      const onContextLost = (e: Event) => {
        e.preventDefault();
        dispose();
        if (!disposed) setFailed(true);
      };
      dom.addEventListener('webglcontextlost', onContextLost);
      return { sync, dispose };
    };

    (async () => {
      let Three: ThreeNS;
      let OC: OrbitControlsNS;
      let EC: EffectComposerNS;
      let RP: RenderPassNS;
      let UB: UnrealBloomPassNS;
      let OP: OutputPassNS;
      try {
        [Three, OC, EC, RP, UB, OP] = await Promise.all([
          import('three'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('three/examples/jsm/postprocessing/EffectComposer.js'),
          import('three/examples/jsm/postprocessing/RenderPass.js'),
          import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
          import('three/examples/jsm/postprocessing/OutputPass.js')
        ]);
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) return;
      try {
        const api = init(Three, OC, EC, RP, UB, OP);
        apiRef.current = api;
        cleanup = api.dispose;
        api.sync();
      } catch {
        if (!disposed) setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* sync 需要真实 api：init 成功后由下方 effect 驱动 */
  useEffect(() => {
    apiRef.current?.sync();
  }, [props.params, props.surface, props.highlightedSymbol, props.resetSignal, props.active, props.isPlaying, props.compact]);

  if (failed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center text-sm"
        style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', color: dark ? '#CBD5E1' : '#3F3D38' }}
      >
        当前环境不支持 WebGL，无法渲染引力井。
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', touchAction: 'none' }}
      role="img"
      aria-label="时空弯曲引力井：质量使测地线网格下陷，中心黑洞吸积盘旋转发光，天体沿椭圆轨道绕行，光线经引力透镜偏折"
    >
      <div ref={mountRef} className="absolute inset-0" />
      <div
        ref={hudRef}
        className="pointer-events-none absolute bottom-2 left-3 font-mono text-[11px]"
        style={{ color: dark ? 'rgba(203,213,225,0.75)' : 'rgba(63,61,56,0.75)' }}
      />
      <div className="pointer-events-none absolute right-3 top-2 flex flex-col gap-1 text-[11px]" style={{ color: dark ? '#CBD5E1' : '#3F3D38' }}>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[3px] w-4" style={{ backgroundColor: semanticColor('field', props.surface) }} />
          时空网格 · 偏折光线
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('kinematics', props.surface) }} />
          绕行天体 v
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('neutral', props.surface) }} />
          中心质量 M
        </span>
      </div>
    </div>
  );
};

export default GravityWell3DLab;
