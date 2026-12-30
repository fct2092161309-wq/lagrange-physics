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
const GRID_EXT = 11;
const GRID_N = 90;
const SEP = 4.6; // 双黑洞间距（世界单位）
const WAVE_C = 3.4; // 涟漪传播速度（视觉化）

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/* ── GLSL 四极螺旋引力波涟漪曲面：retarded time 传播 cos(2φ−2Ωt_ret)，GPU 位移 + 应变双色 ── */
const GRID_VERT = /* glsl */ `
uniform float uTime;
uniform float uOmega;
uniform float uAmp;
uniform float uC;
uniform float uExt;
uniform vec3 uPlus;
uniform vec3 uMinus;
varying vec3 vColor;
float sstep(float a, float b, float x) {
  float t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
void main() {
  vec3 pos = position;
  float x = pos.x;
  float z = pos.z;
  float r = length(vec2(x, z));
  float phi = atan(z, x);
  float tRet = uTime - r / uC;
  float fade = sstep(0.9, 2.4, r) * (1.0 - sstep(9.4, uExt, r));
  float hMax = uAmp * 0.5;
  float h = hMax * (2.4 / (r + 2.4)) * cos(2.0 * phi - 2.0 * uOmega * tRet) * fade;
  pos.y = h;
  float bright = 0.3 + 0.7 * clamp(abs(h) / max(hMax, 1e-4), 0.0, 1.0);
  vColor = (h >= 0.0 ? uPlus : uMinus) * bright * 0.85;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
`;
const GRID_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
void main() {
  gl_FragColor = vec4(vColor, uOpacity);
}
`;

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
  col *= 0.92;
  gl_FragColor = vec4(col, edge * uOpacity);
}
`;

interface LabApi {
  sync: () => void;
  dispose: () => void;
}

/**
 * 双黑洞绕转与四极引力波（星球 A · 相对论引力 / LIGO）：
 * 双黑洞吸积晕（GLSL 旋转吸积盘多普勒辉光）+ GLSL 四极螺旋引力波涟漪曲面 + UnrealBloomPass 柔和辉光。
 * 参数 qRatio / omega / amp；OrbitControls；active 休眠；静止态 RAF 常驻可拖转缩放，仅 isPlaying=true 推进 simTime；完整 dispose。
 */
export const BinaryGravitationalWaves3DLab: FC<LabRuntimeProps> = (props) => {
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
        q: clamp(asNumber(p0.params.qRatio, 0.6), 0.15, 1),
        omega: clamp(asNumber(p0.params.omega, 0.7), 0.1, 2.5),
        amp: clamp(asNumber(p0.params.amp, 0.7), 0.05, 1.6),
        surface: p0.surface,
        highlighted: p0.highlightedSymbol,
        active: p0.active,
        playing: p0.isPlaying,
        reset: p0.resetSignal
      };

      const renderer = new Three.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = Three.NoToneMapping;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mount.appendChild(renderer.domElement);

      const scene = new Three.Scene();
      const camera = new Three.PerspectiveCamera(42, 1, 0.1, 220);
      camera.position.set(10, 10.5, 13.5);
      const controls = new OC.OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 6;
      controls.maxDistance = 50;
      controls.maxPolarAngle = 1.52;
      controls.update();

      const palette = () => ({
        bg: cur.surface === 'dark-window' ? '#09090B' : '#FFFFFF',
        field: semanticColor('field', cur.surface),
        energy: semanticColor('energy', cur.surface),
        acc: semanticColor('acceleration', cur.surface),
        force: semanticColor('force', cur.surface),
        neutral: semanticColor('neutral', cur.surface)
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

      /* ── 四极涟漪网格（GLSL 位移，行 + 列线段，无对角线） ── */
      const segCount = 2 * (GRID_N + 1) * GRID_N;
      const vertCount = segCount * 2;
      const gridPos = new Float32Array(vertCount * 3);
      {
        const step = (2 * GRID_EXT) / GRID_N;
        let k = 0;
        for (let i = 0; i <= GRID_N; i++) {
          const c = -GRID_EXT + i * step;
          for (let j = 0; j < GRID_N; j++) {
            const t0 = -GRID_EXT + j * step;
            const t1 = t0 + step;
            gridPos[k * 3] = t0; gridPos[k * 3 + 1] = 0; gridPos[k * 3 + 2] = c; k++;
            gridPos[k * 3] = t1; gridPos[k * 3 + 1] = 0; gridPos[k * 3 + 2] = c; k++;
            gridPos[k * 3] = c; gridPos[k * 3 + 1] = 0; gridPos[k * 3 + 2] = t0; k++;
            gridPos[k * 3] = c; gridPos[k * 3 + 1] = 0; gridPos[k * 3 + 2] = t1; k++;
          }
        }
      }
      const gridGeo = new Three.BufferGeometry();
      gridGeo.setAttribute('position', new Three.BufferAttribute(gridPos, 3));
      const gridMat = new Three.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOmega: { value: cur.omega },
          uAmp: { value: cur.amp },
          uC: { value: WAVE_C },
          uExt: { value: GRID_EXT },
          uPlus: { value: new Three.Color(pal.field) },
          uMinus: { value: new Three.Color(pal.energy) },
          uOpacity: { value: 0.46 }
        },
        vertexShader: GRID_VERT,
        fragmentShader: GRID_FRAG,
        transparent: true,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const grid = new Three.LineSegments(gridGeo, gridMat);
      grid.frustumCulled = false;
      grid.renderOrder = -1;
      scene.add(grid);

      /* ── 光晕纹理 ── */
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = 128;
      glowCanvas.height = 128;
      const gctx = glowCanvas.getContext('2d');
      if (gctx) {
        const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.3, 'rgba(255,255,255,0.3)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 128, 128);
      }
      const glowTex = new Three.CanvasTexture(glowCanvas);

      /* ── 黑洞 + GLSL 吸积盘 + 吸积晕 ── */
      interface BhRig {
        group: THREE.Group;
        diskSpin: THREE.Group;
        glow: THREE.Sprite;
        glowMat: THREE.SpriteMaterial;
        diskMat: THREE.ShaderMaterial;
        diskMesh: THREE.Mesh;
        radius: number;
        sym: string;
      }
      const makeBh = (radius: number, sym: string): BhRig => {
        const group = new Three.Group();
        const hole = new Three.Mesh(
          new Three.SphereGeometry(radius, 40, 28),
          new Three.MeshBasicMaterial({ color: '#05060A' })
        );
        hole.userData.sym = sym;
        group.add(hole);
        const glowMat = new Three.SpriteMaterial({
          map: glowTex,
          color: pal.energy,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
          blending: Three.AdditiveBlending
        });
        const glow = new Three.Sprite(glowMat);
        glow.scale.setScalar(radius * 3.2);
        group.add(glow);

        const diskMat = new Three.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uInner: { value: 1.7 },
            uOuter: { value: 4.6 },
            uOpacity: { value: 0.64 },
            uSpin: { value: 1.3 },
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
        const diskScale = new Three.Group();
        diskScale.scale.setScalar(radius);
        group.add(diskScale);
        const diskSpin = new Three.Group();
        diskScale.add(diskSpin);
        const diskTilt = new Three.Group();
        diskTilt.rotation.z = 0.2;
        diskSpin.add(diskTilt);
        const diskMesh = new Three.Mesh(new Three.RingGeometry(1.7, 4.6, 128, 1), diskMat);
        diskMesh.rotation.x = -Math.PI / 2;
        diskMesh.renderOrder = 1;
        diskTilt.add(diskMesh);
        scene.add(group);
        return { group, diskSpin, glow, glowMat, diskMat, diskMesh, radius, sym };
      };
      const bh1 = makeBh(0.45, 'm1');
      const bh2 = makeBh(0.45 * cur.q, 'm2');

      /* ── 轨道圈 + 质心十字 ── */
      const orbitMat = new Three.LineBasicMaterial({ color: pal.neutral, transparent: true, opacity: 0.3, depthWrite: false });
      const makeOrbit = (r: number): THREE.LineLoop => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < 128; i++) {
          const a = (i / 128) * TAU;
          pts.push(new Three.Vector3(r * Math.cos(a), 0.02, r * Math.sin(a)));
        }
        const loop = new Three.LineLoop(new Three.BufferGeometry().setFromPoints(pts), orbitMat);
        loop.userData.sym = 'omega';
        scene.add(loop);
        return loop;
      };
      let orbit1 = makeOrbit((SEP * cur.q) / (1 + cur.q));
      let orbit2 = makeOrbit(SEP / (1 + cur.q));
      const crossMat = new Three.LineBasicMaterial({ color: pal.neutral, transparent: true, opacity: 0.6 });
      const cross = new Three.LineSegments(
        new Three.BufferGeometry().setFromPoints([
          new Three.Vector3(-0.22, 0.02, 0), new Three.Vector3(0.22, 0.02, 0),
          new Three.Vector3(0, 0.02, -0.22), new Three.Vector3(0, 0.02, 0.22)
        ]),
        crossMat
      );
      scene.add(cross);

      /* ── 网格悬停热区（不渲染，仅拾取） ── */
      const hotzone = new Three.Mesh(
        new Three.PlaneGeometry(GRID_EXT * 2, GRID_EXT * 2),
        new Three.MeshBasicMaterial({ visible: false })
      );
      hotzone.rotation.x = -Math.PI / 2;
      hotzone.userData.sym = 'h';
      scene.add(hotzone);

      /* ── 运行状态 ── */
      let simTime = 0;
      let raf = 0;
      let running = false;
      let lastTs = 0;
      let hovered: string | null = null;

      const rebuildOrbits = () => {
        scene.remove(orbit1, orbit2);
        orbit1.geometry.dispose();
        orbit2.geometry.dispose();
        orbit1 = makeOrbit((SEP * cur.q) / (1 + cur.q));
        orbit2 = makeOrbit(SEP / (1 + cur.q));
      };
      const rebuildBh2 = () => {
        // q 改变 → 从黑洞半径与吸积盘尺度变化：整体重建
        scene.remove(bh2.group);
        bh2.group.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          const m = mesh.material as THREE.Material | undefined;
          m?.dispose();
        });
        const fresh = makeBh(0.45 * cur.q, 'm2');
        bh2.group = fresh.group;
        bh2.diskSpin = fresh.diskSpin;
        bh2.glow = fresh.glow;
        bh2.glowMat = fresh.glowMat;
        bh2.diskMat = fresh.diskMat;
        bh2.diskMesh = fresh.diskMesh;
        bh2.radius = fresh.radius;
      };

      const applyColors = () => {
        pal = palette();
        scene.background = new Three.Color(pal.bg);
        const isDark = cur.surface === 'dark-window';
        gridMat.uniforms.uPlus.value.set(pal.field);
        gridMat.uniforms.uMinus.value.set(pal.energy);
        gridMat.uniforms.uOpacity.value = isDark ? 0.46 : 0.44;
        gridMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        orbitMat.color.set(pal.neutral);
        crossMat.color.set(pal.neutral);
        for (const bh of [bh1, bh2]) {
          bh.glowMat.color.set(pal.energy);
          bh.glowMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
          bh.diskMat.uniforms.uHot.value.set(pal.acc);
          bh.diskMat.uniforms.uCool.value.set(pal.force);
          bh.diskMat.uniforms.uOpacity.value = isDark ? 0.64 : 0.62;
          bh.diskMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        }
        applyPost();
      };

      const applyHighlight = () => {
        const h = cur.highlighted;
        gridMat.uniforms.uOpacity.value = (cur.surface === 'dark-window' ? 0.46 : 0.44) + (h === 'h' || h === 'amp' ? 0.18 : 0);
        orbitMat.opacity = h === 'omega' || h === 'q' || h === 'qRatio' ? 0.85 : 0.3;
        bh1.glow.scale.setScalar(bh1.radius * (h === 'm1' ? 4.2 : 3.2));
        bh2.glow.scale.setScalar(bh2.radius * (h === 'm2' || h === 'q' || h === 'qRatio' ? 4.2 : 3.2));
      };

      const updateHud = () => {
        const hud = hudRef.current;
        if (!hud) return;
        const fOrb = cur.omega / TAU;
        hud.textContent = `质量比 q=${cur.q.toFixed(2)}  轨道频率 f轨=${fOrb.toFixed(3)} Hz  引力波 f波=${(2 * fOrb).toFixed(3)} Hz  应变 h₊∝${cur.amp.toFixed(2)}  四极 cos2φ`;
      };

      const placeBodies = () => {
        const th = cur.omega * simTime;
        const r1 = (SEP * cur.q) / (1 + cur.q);
        const r2 = SEP / (1 + cur.q);
        bh1.group.position.set(r1 * Math.cos(th), 0, r1 * Math.sin(th));
        bh2.group.position.set(-r2 * Math.cos(th), 0, -r2 * Math.sin(th));
      };

      const update = (dt: number) => {
        placeBodies();
        bh1.diskSpin.rotation.y += dt * 1.7;
        bh2.diskSpin.rotation.y += dt * (1.7 / Math.sqrt(Math.max(cur.q, 0.15)));
      };

      const renderOnce = () => {
        controls.update();
        gridMat.uniforms.uTime.value = simTime;
        bh1.diskMat.uniforms.uTime.value = simTime;
        bh2.diskMat.uniforms.uTime.value = simTime;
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
      raycaster.params.Line = { threshold: 0.25 };
      const ndc = new Three.Vector2();
      const dom = renderer.domElement;
      const onPointerMove = (e: PointerEvent) => {
        const rect = dom.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hole1 = bh1.group.children[0];
        const hole2 = bh2.group.children[0];
        const hits = raycaster.intersectObjects([hole1, hole2, orbit1, orbit2, hotzone], false);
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

      const sync = () => {
        const p = propsRef.current;
        const q = clamp(asNumber(p.params.qRatio, 0.6), 0.15, 1);
        const qChanged = q !== cur.q;
        if (p.resetSignal !== cur.reset) {
          cur.reset = p.resetSignal;
          simTime = 0;
        }
        cur.q = q;
        cur.omega = clamp(asNumber(p.params.omega, 0.7), 0.1, 2.5);
        cur.amp = clamp(asNumber(p.params.amp, 0.7), 0.05, 1.6);
        gridMat.uniforms.uOmega.value = cur.omega;
        gridMat.uniforms.uAmp.value = cur.amp;
        const surfaceChanged = p.surface !== cur.surface;
        cur.surface = p.surface;
        cur.highlighted = p.highlightedSymbol;
        cur.active = p.active;
        cur.playing = p.isPlaying;
        if (surfaceChanged) applyColors();
        else if (qChanged) rebuildBh2();
        if (qChanged) rebuildOrbits();
        applyHighlight();
        placeBodies();
        updateHud();
        setRunning(cur.active && !document.hidden);
        if (!running) renderOnce();
      };

      applyColors();
      placeBodies();
      updateHud();
      sync();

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

  useEffect(() => {
    apiRef.current?.sync();
  }, [props.params, props.surface, props.highlightedSymbol, props.resetSignal, props.active, props.isPlaying, props.compact]);

  if (failed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center text-sm"
        style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', color: dark ? '#CBD5E1' : '#3F3D38' }}
      >
        当前环境不支持 WebGL，无法渲染双黑洞引力波。
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', touchAction: 'none' }}
      role="img"
      aria-label="双黑洞绕质心旋转，吸积盘转动发光，时空网格上向外传播四极引力波涟漪"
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
          时空应变 h &gt; 0
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[3px] w-4" style={{ backgroundColor: semanticColor('energy', props.surface) }} />
          时空应变 h &lt; 0
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('acceleration', props.surface) }} />
          吸积盘（内热外冷）
        </span>
      </div>
    </div>
  );
};

export default BinaryGravitationalWaves3DLab;
