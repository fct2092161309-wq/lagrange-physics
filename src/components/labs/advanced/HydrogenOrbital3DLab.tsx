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
const N_PARTICLES = 9000;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface OrbitalDef {
  name: string;
  n: number;
  l: number;
  m: string;
  cut: number; // 采样截断半径（a0）
  radialK: number; // 径向 Gamma 分布形状参数
  radialTheta: number; // 径向 Gamma 分布尺度参数
  accept: (x: number, y: number, z: number, r: number) => number; // 角向拒绝采样概率（≤1）
  phase: (x: number, y: number, z: number) => number; // ψ 符号
  sliceNormal: [number, number, number];
  sliceU: [number, number, number];
  sliceV: [number, number, number];
  nodeDirs: [number, number][]; // 切片平面内的节线方向 (u,v)
}

/** 实球谐轨道：|ψ|² 拒绝采样（径向 Gamma 分布 × 角向概率） */
const ORBITALS: OrbitalDef[] = [
  {
    name: '1s', n: 1, l: 0, m: '0', cut: 8, radialK: 3, radialTheta: 0.5,
    accept: () => 1, phase: () => 1,
    sliceNormal: [0, 0, 1], sliceU: [1, 0, 0], sliceV: [0, 1, 0], nodeDirs: []
  },
  {
    name: '2p_z', n: 2, l: 1, m: '0', cut: 16, radialK: 5, radialTheta: 1,
    accept: (_x, _y, z, r) => (z / r) * (z / r), phase: (_x, _y, z) => Math.sign(z),
    sliceNormal: [1, 0, 0], sliceU: [0, 1, 0], sliceV: [0, 0, 1], nodeDirs: [[1, 0]]
  },
  {
    name: '2p_x', n: 2, l: 1, m: '±1', cut: 16, radialK: 5, radialTheta: 1,
    accept: (x, _y, _z, r) => (x / r) * (x / r), phase: (x) => Math.sign(x),
    sliceNormal: [0, 0, 1], sliceU: [1, 0, 0], sliceV: [0, 1, 0], nodeDirs: [[0, 1]]
  },
  {
    name: '3d_z²', n: 3, l: 2, m: '0', cut: 30, radialK: 7, radialTheta: 1.5,
    accept: (_x, _y, z, r) => { const t = (3 * z * z - r * r) / (r * r); return (t * t) / 4; },
    phase: (_x, _y, z) => Math.sign(3 * z * z - 1),
    sliceNormal: [1, 0, 0], sliceU: [0, 1, 0], sliceV: [0, 0, 1],
    nodeDirs: [[1, 1 / Math.SQRT2], [1, -1 / Math.SQRT2]]
  },
  {
    name: '3d_xy', n: 3, l: 2, m: '±2', cut: 30, radialK: 7, radialTheta: 1.5,
    accept: (x, y, _z, r) => (4 * x * x * y * y) / (r * r * r * r), phase: (x, y) => Math.sign(x * y),
    sliceNormal: [0, 0, 1], sliceU: [1, 0, 0], sliceV: [0, 1, 0], nodeDirs: [[1, 0], [0, 1]]
  }
];

/* ── GLSL 体积点精灵：克制矿物微光粒子，杜绝 9000 粒子叠加泛白光污染 ── */
const CLOUD_VERT = /* glsl */ `
attribute float aSize;
attribute vec3 color;
uniform float uScale;
varying vec3 vColor;
#include <clipping_planes_pars_vertex>
void main() {
  vColor = color;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uScale * (210.0 / max(-mvPosition.z, 2.0)), 1.0, 8.5);
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}
`;
const CLOUD_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
#include <clipping_planes_pars_fragment>
void main() {
  #include <clipping_planes_fragment>
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float glow = exp(-d * d * 12.0);
  float core = exp(-d * d * 42.0);
  vec3 col = vColor * (glow * 0.56 + core * 0.72);
  float alpha = (glow * 0.42 + core * 0.34) * uOpacity;
  gl_FragColor = vec4(col, alpha);
}
`;

interface LabApi {
  sync: () => void;
  dispose: () => void;
}

/**
 * 氢原子电子概率云（星球 A · 量子前沿）：
 * 9000 颗 |ψ|² 拒绝采样粒子，GLSL 柔和径向点精灵体积辉光，正负相位双色；
 * slice 切开节面；spin 自旋箭头；UnrealBloomPass 柔和辉光。
 * 参数 orbital[0..4] / slice[0|1] / spin[0|1]；OrbitControls；active 休眠；静止态 RAF 常驻可拖转缩放，仅 isPlaying=true 推进 simTime；完整 dispose。
 */
export const HydrogenOrbital3DLab: FC<LabRuntimeProps> = (props) => {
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
        orbital: clamp(Math.round(asNumber(p0.params.orbital, 1)), 0, 4),
        slice: asNumber(p0.params.slice, 0) >= 0.5 ? 1 : 0,
        spin: asNumber(p0.params.spin, 1) >= 0.5 ? 1 : 0,
        surface: p0.surface,
        highlighted: p0.highlightedSymbol,
        active: p0.active,
        playing: p0.isPlaying,
        reset: p0.resetSignal
      };

      const renderer = new Three.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = Three.NoToneMapping;
      renderer.localClippingEnabled = true;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mount.appendChild(renderer.domElement);

      const scene = new Three.Scene();
      const camera = new Three.PerspectiveCamera(42, 1, 0.1, 200);
      camera.position.set(0, 5, 16.5);
      const controls = new OC.OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 5;
      controls.maxDistance = 45;
      controls.update();

      const palette = () => ({
        bg: cur.surface === 'dark-window' ? '#09090B' : '#FFFFFF',
        field: semanticColor('field', cur.surface),
        energy: semanticColor('energy', cur.surface),
        force: semanticColor('force', cur.surface),
        kin: semanticColor('kinematics', cur.surface),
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
          const bp = new UB.UnrealBloomPass(new Three.Vector2(drawSize.x, drawSize.y), 0.08, 0.25, 0.94);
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

      /* ── 概率云粒子（GLSL 点精灵） ── */
      const cloudGroup = new Three.Group();
      scene.add(cloudGroup);
      const posArr = new Float32Array(N_PARTICLES * 3);
      const colArr = new Float32Array(N_PARTICLES * 3);
      const sizeArr = new Float32Array(N_PARTICLES);
      const cloudGeo = new Three.BufferGeometry();
      cloudGeo.setAttribute('position', new Three.BufferAttribute(posArr, 3));
      cloudGeo.setAttribute('color', new Three.BufferAttribute(colArr, 3));
      cloudGeo.setAttribute('aSize', new Three.BufferAttribute(sizeArr, 1));
      const clipPlane = new Three.Plane(new Three.Vector3(0, 0, 1), 0);
      const cloudMat = new Three.ShaderMaterial({
        uniforms: {
          uOpacity: { value: 0.38 },
          uScale: { value: renderer.getPixelRatio() }
        },
        vertexShader: CLOUD_VERT,
        fragmentShader: CLOUD_FRAG,
        transparent: true,
        depthWrite: false,
        blending: Three.AdditiveBlending,
        clipping: true,
        clippingPlanes: []
      });
      const cloud = new Three.Points(cloudGeo, cloudMat);
      cloud.frustumCulled = false;
      cloudGroup.add(cloud);

      const plusC = new Three.Color();
      const minusC = new Three.Color();
      const rebuildCloud = () => {
        const def = ORBITALS[cur.orbital];
        const rng = mulberry32(1234 + cur.orbital * 77);
        const scale = 7.5 / def.cut;
        plusC.set(pal.field);
        minusC.set(pal.energy);
        let i = 0;
        let guard = 0;
        while (i < N_PARTICLES && guard < N_PARTICLES * 200) {
          guard++;
          // 径向：Gamma(k, θ) = -θ·ln(∏u)
          let prod = 1;
          for (let k = 0; k < def.radialK; k++) prod *= Math.max(rng(), 1e-12);
          const r = -def.radialTheta * Math.log(prod);
          if (r > def.cut || r < 1e-4) continue;
          // 角向：均匀球面方向 + 拒绝采样
          const u = rng() * 2 - 1;
          const phi = rng() * TAU;
          const s = Math.sqrt(Math.max(0, 1 - u * u));
          const x = s * Math.cos(phi);
          const y = u;
          const z = s * Math.sin(phi);
          if (rng() > def.accept(x, y, z, 1)) continue;
          posArr[i * 3] = x * r * scale;
          posArr[i * 3 + 1] = y * r * scale;
          posArr[i * 3 + 2] = z * r * scale;
          const c = def.phase(x, y, z) >= 0 ? plusC : minusC;
          colArr[i * 3] = c.r;
          colArr[i * 3 + 1] = c.g;
          colArr[i * 3 + 2] = c.b;
          sizeArr[i] = 0.07 + rng() * 0.1;
          i++;
        }
        cloudGeo.attributes.position.needsUpdate = true;
        cloudGeo.attributes.color.needsUpdate = true;
        cloudGeo.attributes.aSize.needsUpdate = true;
        cloudGeo.computeBoundingSphere();
      };

      /* ── 原子核 + 核光晕 + 自旋箭头 ── */
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = 64;
      glowCanvas.height = 64;
      const gctx = glowCanvas.getContext('2d');
      if (gctx) {
        const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.4, 'rgba(255,255,255,0.3)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 64, 64);
      }
      const glowTex = new Three.CanvasTexture(glowCanvas);
      const nucleusMat = new Three.MeshBasicMaterial({ color: pal.force });
      const nucleus = new Three.Mesh(new Three.SphereGeometry(0.16, 32, 24), nucleusMat);
      scene.add(nucleus);
      const nucleusGlowMat = new Three.SpriteMaterial({
        map: glowTex,
        color: pal.force,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const nucleusGlow = new Three.Sprite(nucleusGlowMat);
      nucleusGlow.scale.setScalar(0.65);
      scene.add(nucleusGlow);
      const spinArrow = new Three.ArrowHelper(
        new Three.Vector3(0, 1, 0), new Three.Vector3(0, 0, 0), 1.15, pal.kin, 0.34, 0.2
      );
      scene.add(spinArrow);

      /* ── 切片平面 + 节线 ── */
      const sliceGroup = new Three.Group();
      cloudGroup.add(sliceGroup);
      const slicePlaneMat = new Three.MeshBasicMaterial({
        color: pal.neutral, transparent: true, opacity: 0.05, side: Three.DoubleSide, depthWrite: false
      });
      const slicePlaneMesh = new Three.Mesh(new Three.PlaneGeometry(17, 17), slicePlaneMat);
      sliceGroup.add(slicePlaneMesh);
      const sliceEdgeMat = new Three.LineBasicMaterial({ color: pal.neutral, transparent: true, opacity: 0.4 });
      const sliceEdge = new Three.LineSegments(new Three.EdgesGeometry(slicePlaneMesh.geometry), sliceEdgeMat);
      sliceGroup.add(sliceEdge);
      const nodeMat = new Three.LineDashedMaterial({
        color: pal.force, transparent: true, opacity: 0.85, dashSize: 0.35, gapSize: 0.22
      });
      let nodeLines: THREE.LineSegments | null = null;
      const baseNormal = new Three.Vector3();
      const rebuildSlice = () => {
        const def = ORBITALS[cur.orbital];
        baseNormal.set(...def.sliceNormal);
        const u = new Three.Vector3(...def.sliceU);
        const v = new Three.Vector3(...def.sliceV);
        sliceGroup.quaternion.setFromUnitVectors(new Three.Vector3(0, 0, 1), baseNormal);
        if (nodeLines) {
          sliceGroup.remove(nodeLines);
          nodeLines.geometry.dispose();
          nodeLines = null;
        }
        if (def.nodeDirs.length) {
          const verts: number[] = [];
          for (const [du, dv] of def.nodeDirs) {
            const dir = u.clone().multiplyScalar(du).addScaledVector(v, dv).normalize().multiplyScalar(8.2);
            verts.push(-dir.x, -dir.y, 0.02, dir.x, dir.y, 0.02);
          }
          const geo = new Three.BufferGeometry();
          geo.setAttribute('position', new Three.BufferAttribute(Float32Array.from(verts), 3));
          nodeLines = new Three.LineSegments(geo, nodeMat);
          nodeLines.computeLineDistances();
          sliceGroup.add(nodeLines);
        }
        sliceGroup.visible = cur.slice === 1;
        cloudMat.clippingPlanes = cur.slice === 1 ? [clipPlane] : [];
        cloudMat.needsUpdate = true;
      };

      /* ── 运行状态 ── */
      let simTime = 0;
      let raf = 0;
      let running = false;
      let lastTs = 0;

      const applyColors = () => {
        pal = palette();
        scene.background = new Three.Color(pal.bg);
        const isDark = cur.surface === 'dark-window';
        cloudMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        cloudMat.uniforms.uOpacity.value = isDark ? 0.38 : 0.54;
        nucleusMat.color.set(pal.force);
        nucleusGlowMat.color.set(pal.force);
        nucleusGlowMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        spinArrow.setColor(new Three.Color(pal.kin));
        slicePlaneMat.color.set(pal.neutral);
        sliceEdgeMat.color.set(pal.neutral);
        nodeMat.color.set(pal.force);
        applyPost();
        rebuildCloud();
      };

      const applyHighlight = () => {
        const h = cur.highlighted;
        const cloudHi = h === 'psi' || h === 'cloud' || h === 'orbital';
        cloudMat.uniforms.uOpacity.value = (cur.surface === 'dark-window' ? 0.38 : 0.54) + (cloudHi ? 0.1 : 0);
        slicePlaneMat.opacity = h === 'slice' ? 0.14 : 0.05;
        sliceEdgeMat.opacity = h === 'slice' ? 0.85 : 0.4;
        spinArrow.setLength(h === 'spin' ? 1.5 : 1.15, 0.34, 0.2);
      };

      const updateHud = () => {
        const hud = hudRef.current;
        if (!hud) return;
        const def = ORBITALS[cur.orbital];
        const rExp = (3 * def.n * def.n - def.l * (def.l + 1)) / 2;
        hud.textContent = `${def.name}  n=${def.n} l=${def.l} m=${def.m}  径向节面=${def.n - def.l - 1} 角向节面=${def.l}  ⟨r⟩=${rExp.toFixed(1)}a₀  自旋${cur.spin ? '↑' : '↓'}${cur.slice ? '  · 切片开' : ''}`;
      };

      const update = (dt: number) => {
        if (cur.slice === 0) cloudGroup.rotation.y += dt * 0.12;
        if (cur.slice === 1) clipPlane.normal.copy(baseNormal).applyEuler(cloudGroup.rotation);
        spinArrow.setDirection(new Three.Vector3(0, cur.spin ? 1 : -1, 0));
      };

      const renderOnce = () => {
        controls.update();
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

      const dom = renderer.domElement;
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
        cloudMat.uniforms.uScale.value = renderer.getPixelRatio();
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        if (!running) renderOnce();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(root);

      const sync = () => {
        const p = propsRef.current;
        const orbital = clamp(Math.round(asNumber(p.params.orbital, 1)), 0, 4);
        const slice = asNumber(p.params.slice, 0) >= 0.5 ? 1 : 0;
        const spin = asNumber(p.params.spin, 1) >= 0.5 ? 1 : 0;
        const orbitalChanged = orbital !== cur.orbital;
        const sliceChanged = slice !== cur.slice;
        const surfaceChanged = p.surface !== cur.surface;
        if (p.resetSignal !== cur.reset) {
          cur.reset = p.resetSignal;
          simTime = 0;
          cloudGroup.rotation.y = 0;
        }
        cur.orbital = orbital;
        cur.slice = slice;
        cur.spin = spin;
        cur.surface = p.surface;
        cur.highlighted = p.highlightedSymbol;
        cur.active = p.active;
        cur.playing = p.isPlaying;
        if (surfaceChanged) applyColors();
        if (orbitalChanged) rebuildCloud();
        if (orbitalChanged || sliceChanged) rebuildSlice();
        spinArrow.setDirection(new Three.Vector3(0, spin ? 1 : -1, 0));
        applyHighlight();
        updateHud();
        setRunning(cur.active && !document.hidden);
        if (!running) renderOnce();
      };

      rebuildCloud();
      rebuildSlice();
      applyColors();
      updateHud();
      sync();

      let cleaned = false;
      const dispose = () => {
        if (cleaned) return;
        cleaned = true;
        setRunning(false);
        ro.disconnect();
        document.removeEventListener('visibilitychange', onVis);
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
        当前环境不支持 WebGL，无法渲染概率云。
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', touchAction: 'none' }}
      role="img"
      aria-label="氢原子电子概率云：九千颗粒子按波函数模方采样，体积辉光正负相位双色，可切开节面观察内部结构"
    >
      <div ref={mountRef} className="absolute inset-0" />
      <div
        ref={hudRef}
        className="pointer-events-none absolute bottom-2 left-3 font-mono text-[11px]"
        style={{ color: dark ? 'rgba(203,213,225,0.75)' : 'rgba(63,61,56,0.75)' }}
      />
      <div className="pointer-events-none absolute right-3 top-2 flex flex-col gap-1 text-[11px]" style={{ color: dark ? '#CBD5E1' : '#3F3D38' }}>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('field', props.surface) }} />
          ψ 正相位
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('energy', props.surface) }} />
          ψ 负相位
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('force', props.surface) }} />
          原子核 · 节线
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[7px] w-[7px] rounded-full" style={{ backgroundColor: semanticColor('kinematics', props.surface) }} />
          自旋 s
        </span>
      </div>
    </div>
  );
};

export default HydrogenOrbital3DLab;
