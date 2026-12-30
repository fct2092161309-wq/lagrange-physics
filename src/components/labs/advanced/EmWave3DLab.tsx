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
const X_MIN = -6.5;
const X_MAX = 6.5;
const N_ARROWS = 26;
const N_ENV = 129;
const B_SCALE = 0.66; // B = E/c 的视觉比例
const SPAN = 14.4; // 波列总长
const PACKET_SIGMA = 0.95; // 光子波包宽度

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/* ── GLSL 发光体积丝带：横向软边衰减 + 光子波包高斯增亮 + 能量微闪 ── */
const RIBBON_VERT = /* glsl */ `
varying vec2 vUv;
varying float vX;
void main() {
  vUv = uv;
  vX = position.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const RIBBON_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;
uniform float uPacketX;
uniform float uPacketSigma;
uniform float uTime;
varying vec2 vUv;
varying float vX;
void main() {
  float edge = abs(vUv.y - 0.5) * 2.0;
  float soft = 1.0 - edge * edge;
  float packet = exp(-pow((vX - uPacketX) / uPacketSigma, 2.0));
  float shimmer = 0.85 + 0.15 * sin(vX * 3.0 - uTime * 4.0);
  vec3 col = uColor * (0.42 + 0.65 * packet) * soft * shimmer;
  float alpha = soft * uOpacity * (0.5 + 0.5 * packet);
  gl_FragColor = vec4(col, alpha);
}
`;

interface LabApi {
  sync: () => void;
  dispose: () => void;
}

/**
 * 三维电磁波（星球 A · 场与光）：
 * 正交振荡的 E/B 矢量阵列 + 包络线 + 发光体积丝带 + 光子波包脉冲 + 传播轴 S（坡印廷方向）；
 * 线偏振 / 圆偏振；UnrealBloomPass 柔和辉光。
 * 参数 wavelength / amplitude / freq / pol[0线|1圆]；OrbitControls；active 休眠；静止态 RAF 常驻可拖转缩放，仅 isPlaying=true 推进 simTime；完整 dispose。
 */
export const EmWave3DLab: FC<LabRuntimeProps> = (props) => {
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
        wavelength: clamp(asNumber(p0.params.wavelength, 2.6), 1.2, 6),
        amplitude: clamp(asNumber(p0.params.amplitude, 0.9), 0.2, 1.8),
        freq: clamp(asNumber(p0.params.freq, 0.6), 0.1, 2.5),
        pol: asNumber(p0.params.pol, 0) >= 0.5 ? 1 : 0,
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
      const camera = new Three.PerspectiveCamera(42, 1, 0.1, 200);
      camera.position.set(8.5, 6, 12.5);
      const controls = new OC.OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0, 0);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.minDistance = 5;
      controls.maxDistance = 45;
      controls.update();

      const palette = () => ({
        bg: cur.surface === 'dark-window' ? '#09090B' : '#FFFFFF',
        force: semanticColor('force', cur.surface),
        kin: semanticColor('kinematics', cur.surface),
        energy: semanticColor('energy', cur.surface),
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
          const bp = new UB.UnrealBloomPass(new Three.Vector2(drawSize.x, drawSize.y), 0.09, 0.26, 0.92);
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

      /* ── 传播轴 + S 箭头 ── */
      const axisMat = new Three.LineBasicMaterial({ color: pal.neutral, transparent: true, opacity: 0.5 });
      const axisGeo = new Three.BufferGeometry().setFromPoints([
        new Three.Vector3(-7.4, 0, 0),
        new Three.Vector3(7.4, 0, 0)
      ]);
      const axis = new Three.Line(axisGeo, axisMat);
      axis.userData.sym = 'S';
      scene.add(axis);
      const sArrow = new Three.ArrowHelper(new Three.Vector3(1, 0, 0), new Three.Vector3(6.9, 0, 0), 0.9, pal.energy, 0.36, 0.22);
      scene.add(sArrow);

      /* ── E / B 矢量阵列 ── */
      interface ArrowPair {
        e: THREE.ArrowHelper;
        b: THREE.ArrowHelper;
        x: number;
      }
      const arrows: ArrowPair[] = [];
      const styleArrow = (a: THREE.ArrowHelper, color: string) => {
        a.setColor(new Three.Color(color));
        (a.line.material as THREE.LineBasicMaterial).transparent = true;
        (a.line.material as THREE.LineBasicMaterial).opacity = 0.9;
        (a.cone.material as THREE.MeshBasicMaterial).transparent = true;
        (a.cone.material as THREE.MeshBasicMaterial).opacity = 0.9;
      };
      for (let i = 0; i < N_ARROWS; i++) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / (N_ARROWS - 1);
        const e = new Three.ArrowHelper(new Three.Vector3(0, 1, 0), new Three.Vector3(x, 0, 0), 0.5, pal.force, 0.18, 0.11);
        const b = new Three.ArrowHelper(new Three.Vector3(0, 0, 1), new Three.Vector3(x, 0, 0), 0.33, pal.kin, 0.15, 0.1);
        styleArrow(e, pal.force);
        styleArrow(b, pal.kin);
        scene.add(e, b);
        arrows.push({ e, b, x });
      }

      /* ── 包络线 ── */
      const eEnvPos = new Float32Array(N_ENV * 3);
      const bEnvPos = new Float32Array(N_ENV * 3);
      const eEnvGeo = new Three.BufferGeometry();
      eEnvGeo.setAttribute('position', new Three.BufferAttribute(eEnvPos, 3));
      const bEnvGeo = new Three.BufferGeometry();
      bEnvGeo.setAttribute('position', new Three.BufferAttribute(bEnvPos, 3));
      const eEnvMat = new Three.LineBasicMaterial({ color: pal.force, transparent: true, opacity: 0.85 });
      const bEnvMat = new Three.LineBasicMaterial({ color: pal.kin, transparent: true, opacity: 0.85 });
      const eEnv = new Three.Line(eEnvGeo, eEnvMat);
      const bEnv = new Three.Line(bEnvGeo, bEnvMat);
      eEnv.userData.sym = 'E';
      bEnv.userData.sym = 'B';
      eEnv.frustumCulled = false;
      bEnv.frustumCulled = false;
      scene.add(eEnv, bEnv);

      /* ── 发光体积丝带（E / B 各一条，横向软边 + 光子波包增亮） ── */
      const makeRibbon = (color: string, halfWidth: number) => {
        const pos = new Float32Array(N_ENV * 2 * 3);
        const uv = new Float32Array(N_ENV * 2 * 2);
        const idx: number[] = [];
        for (let i = 0; i < N_ENV; i++) {
          const u = i / (N_ENV - 1);
          uv[i * 4] = u;
          uv[i * 4 + 1] = 0;
          uv[i * 4 + 2] = u;
          uv[i * 4 + 3] = 1;
          if (i < N_ENV - 1) {
            const a = i * 2;
            idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
          }
        }
        const geo = new Three.BufferGeometry();
        geo.setAttribute('position', new Three.BufferAttribute(pos, 3));
        geo.setAttribute('uv', new Three.BufferAttribute(uv, 2));
        geo.setIndex(idx);
        const mat = new Three.ShaderMaterial({
          uniforms: {
            uColor: { value: new Three.Color(color) },
            uOpacity: { value: 0.34 },
            uPacketX: { value: 0 },
            uPacketSigma: { value: PACKET_SIGMA },
            uTime: { value: 0 }
          },
          vertexShader: RIBBON_VERT,
          fragmentShader: RIBBON_FRAG,
          transparent: true,
          side: Three.DoubleSide,
          depthWrite: false,
          blending: Three.AdditiveBlending
        });
        const mesh = new Three.Mesh(geo, mat);
        mesh.frustumCulled = false;
        mesh.renderOrder = 1;
        scene.add(mesh);
        return { pos, geo, mat, halfWidth };
      };
      const eRibbon = makeRibbon(pal.force, 0.16);
      const bRibbon = makeRibbon(pal.kin, 0.12);

      /* ── 光子波包脉冲（发光 sprite） ── */
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = 64;
      glowCanvas.height = 64;
      const gctx = glowCanvas.getContext('2d');
      if (gctx) {
        const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.4)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 64, 64);
      }
      const glowTex = new Three.CanvasTexture(glowCanvas);
      const photonMat = new Three.SpriteMaterial({
        map: glowTex,
        color: pal.energy,
        transparent: true,
        opacity: 0.46,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const photon = new Three.Sprite(photonMat);
      photon.scale.setScalar(0.52);
      scene.add(photon);

      /* ── λ / A 标注 ── */
      const bracketMat = new Three.LineBasicMaterial({ color: pal.neutral, transparent: true, opacity: 0.65 });
      const lambdaPos = new Float32Array(18);
      const lambdaGeo = new Three.BufferGeometry();
      lambdaGeo.setAttribute('position', new Three.BufferAttribute(lambdaPos, 3));
      const lambdaLine = new Three.LineSegments(lambdaGeo, bracketMat);
      lambdaLine.userData.sym = 'lambda';
      lambdaLine.frustumCulled = false;
      scene.add(lambdaLine);
      const ampPos = new Float32Array(18);
      const ampGeo = new Three.BufferGeometry();
      ampGeo.setAttribute('position', new Three.BufferAttribute(ampPos, 3));
      const ampLine = new Three.LineSegments(ampGeo, bracketMat);
      ampLine.userData.sym = 'A';
      ampLine.frustumCulled = false;
      scene.add(ampLine);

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
      const labelLambda = makeLabel('λ', pal.neutral);
      const labelA = makeLabel('A', pal.neutral);
      const labelS = makeLabel('S', pal.energy);
      const labelE = makeLabel('E', pal.force);
      const labelB = makeLabel('B', pal.kin);
      scene.add(labelLambda, labelA, labelS, labelE, labelB);

      /* ── 运行状态 ── */
      let simTime = 0;
      let raf = 0;
      let running = false;
      let lastTs = 0;
      let hovered: string | null = null;

      const dirTmp = new Three.Vector3();
      const xAxis = new Three.Vector3(1, 0, 0);
      const eVec = new Three.Vector3();
      const bVec = new Three.Vector3();
      const wDir = new Three.Vector3();

      const fillRibbon = (
        ribbon: { pos: Float32Array; geo: THREE.BufferGeometry; halfWidth: number },
        comp: 'e' | 'b'
      ) => {
        const k = TAU / cur.wavelength;
        const omega = TAU * cur.freq;
        const A = cur.amplitude;
        const w = ribbon.halfWidth;
        for (let i = 0; i < N_ENV; i++) {
          const x = -7.2 + (SPAN * i) / (N_ENV - 1);
          const phi = k * x - omega * simTime;
          let cy: number, cz: number;
          if (comp === 'e') {
            if (cur.pol === 0) { cy = A * Math.sin(phi); cz = 0; }
            else { cy = A * Math.cos(phi); cz = A * Math.sin(phi); }
            eVec.set(0, cy, cz);
            if (eVec.lengthSq() < 1e-6) wDir.set(0, 0, 1);
            else wDir.crossVectors(xAxis, eVec).normalize();
          } else {
            if (cur.pol === 0) { cy = 0; cz = B_SCALE * A * Math.sin(phi); }
            else { cy = -B_SCALE * A * Math.sin(phi); cz = B_SCALE * A * Math.cos(phi); }
            bVec.set(0, cy, cz);
            if (bVec.lengthSq() < 1e-6) wDir.set(0, 1, 0);
            else wDir.crossVectors(xAxis, bVec).normalize();
          }
          ribbon.pos[i * 6] = x;
          ribbon.pos[i * 6 + 1] = cy + wDir.y * w;
          ribbon.pos[i * 6 + 2] = cz + wDir.z * w;
          ribbon.pos[i * 6 + 3] = x;
          ribbon.pos[i * 6 + 4] = cy - wDir.y * w;
          ribbon.pos[i * 6 + 5] = cz - wDir.z * w;
        }
        ribbon.geo.attributes.position.needsUpdate = true;
      };

      const updateWave = () => {
        const k = TAU / cur.wavelength;
        const omega = TAU * cur.freq;
        const A = cur.amplitude;
        for (const { e, b, x } of arrows) {
          const phi = k * x - omega * simTime;
          if (cur.pol === 0) {
            const s = Math.sin(phi);
            const eLen = Math.max(0.02, A * Math.abs(s));
            dirTmp.set(0, s >= 0 ? 1 : -1, 0);
            e.setDirection(dirTmp);
            e.setLength(eLen, Math.min(0.18, eLen * 0.4), 0.11);
            const bLen = Math.max(0.02, B_SCALE * A * Math.abs(s));
            dirTmp.set(0, 0, s >= 0 ? 1 : -1);
            b.setDirection(dirTmp);
            b.setLength(bLen, Math.min(0.15, bLen * 0.4), 0.1);
          } else {
            const cy = Math.cos(phi);
            const sz = Math.sin(phi);
            dirTmp.set(0, cy, sz).normalize();
            e.setDirection(dirTmp);
            e.setLength(A, 0.2, 0.12);
            dirTmp.set(0, -sz, cy).normalize();
            b.setDirection(dirTmp);
            b.setLength(B_SCALE * A, 0.16, 0.1);
          }
        }
        for (let i = 0; i < N_ENV; i++) {
          const x = -7.2 + (SPAN * i) / (N_ENV - 1);
          const phi = k * x - omega * simTime;
          if (cur.pol === 0) {
            const s = A * Math.sin(phi);
            eEnvPos[i * 3] = x;
            eEnvPos[i * 3 + 1] = s;
            eEnvPos[i * 3 + 2] = 0;
            bEnvPos[i * 3] = x;
            bEnvPos[i * 3 + 1] = 0;
            bEnvPos[i * 3 + 2] = B_SCALE * s;
          } else {
            eEnvPos[i * 3] = x;
            eEnvPos[i * 3 + 1] = A * Math.cos(phi);
            eEnvPos[i * 3 + 2] = A * Math.sin(phi);
            bEnvPos[i * 3] = x;
            bEnvPos[i * 3 + 1] = -B_SCALE * A * Math.sin(phi);
            bEnvPos[i * 3 + 2] = B_SCALE * A * Math.cos(phi);
          }
        }
        eEnvGeo.attributes.position.needsUpdate = true;
        bEnvGeo.attributes.position.needsUpdate = true;
        eEnvGeo.computeBoundingSphere();
        bEnvGeo.computeBoundingSphere();

        // 发光丝带 + 光子波包
        fillRibbon(eRibbon, 'e');
        fillRibbon(bRibbon, 'b');
        const packetX = ((simTime * cur.freq * cur.wavelength) % SPAN) - SPAN / 2;
        eRibbon.mat.uniforms.uPacketX.value = packetX;
        bRibbon.mat.uniforms.uPacketX.value = packetX;
        eRibbon.mat.uniforms.uTime.value = simTime;
        bRibbon.mat.uniforms.uTime.value = simTime;
        const phiP = k * packetX - omega * simTime;
        if (cur.pol === 0) photon.position.set(packetX, A * Math.sin(phiP), 0);
        else photon.position.set(packetX, A * Math.cos(phiP), A * Math.sin(phiP));

        // λ 标尺：相邻波峰间距 = λ（随振幅抬升）
        const yL = A + 0.65;
        const lam = cur.wavelength;
        lambdaPos.set([
          0, yL, 0, lam, yL, 0,
          0, yL - 0.16, 0, 0, yL + 0.16, 0,
          lam, yL - 0.16, 0, lam, yL + 0.16, 0
        ]);
        lambdaGeo.attributes.position.needsUpdate = true;
        labelLambda.position.set(lam / 2, yL + 0.45, 0);
        // A 标尺
        const xA = -7.05;
        ampPos.set([
          xA, 0, 0, xA, A, 0,
          xA - 0.14, 0, 0, xA + 0.14, 0, 0,
          xA - 0.14, A, 0, xA + 0.14, A, 0
        ]);
        ampGeo.attributes.position.needsUpdate = true;
        labelA.position.set(xA - 0.55, A / 2, 0);
        labelS.position.set(7.85, 0.55, 0);
        labelE.position.set(-7.05, A + 0.55, 0);
        labelB.position.set(-7.05, 0, B_SCALE * A + 0.55);
      };

      const applyColors = () => {
        pal = palette();
        scene.background = new Three.Color(pal.bg);
        const isDark = cur.surface === 'dark-window';
        axisMat.color.set(pal.neutral);
        sArrow.setColor(new Three.Color(pal.energy));
        for (const { e, b } of arrows) {
          styleArrow(e, pal.force);
          styleArrow(b, pal.kin);
        }
        eEnvMat.color.set(pal.force);
        bEnvMat.color.set(pal.kin);
        eRibbon.mat.uniforms.uColor.value.set(pal.force);
        bRibbon.mat.uniforms.uColor.value.set(pal.kin);
        eRibbon.mat.uniforms.uOpacity.value = isDark ? 0.34 : 0.32;
        bRibbon.mat.uniforms.uOpacity.value = isDark ? 0.3 : 0.28;
        eRibbon.mat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        bRibbon.mat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        photonMat.color.set(pal.energy);
        photonMat.blending = isDark ? Three.AdditiveBlending : Three.NormalBlending;
        bracketMat.color.set(pal.neutral);
        labelLambda.material.color.set(pal.neutral);
        labelA.material.color.set(pal.neutral);
        labelS.material.color.set(pal.energy);
        labelE.material.color.set(pal.force);
        labelB.material.color.set(pal.kin);
        applyPost();
      };

      const applyHighlight = () => {
        const h = cur.highlighted;
        eEnvMat.opacity = h === 'E' ? 1 : 0.85;
        bEnvMat.opacity = h === 'B' ? 1 : 0.85;
        axisMat.opacity = h === 'S' ? 0.95 : 0.5;
        bracketMat.opacity = h === 'lambda' || h === 'wavelength' || h === 'A' || h === 'amplitude' ? 1 : 0.65;
        const isDark = cur.surface === 'dark-window';
        eRibbon.mat.uniforms.uOpacity.value = (isDark ? 0.34 : 0.32) + (h === 'E' ? 0.16 : 0);
        bRibbon.mat.uniforms.uOpacity.value = (isDark ? 0.3 : 0.28) + (h === 'B' ? 0.16 : 0);
        for (const { e, b } of arrows) {
          (e.line.material as THREE.LineBasicMaterial).opacity = h === 'E' ? 1 : 0.9;
          (e.cone.material as THREE.MeshBasicMaterial).opacity = h === 'E' ? 1 : 0.9;
          (b.line.material as THREE.LineBasicMaterial).opacity = h === 'B' ? 1 : 0.9;
          (b.cone.material as THREE.MeshBasicMaterial).opacity = h === 'B' ? 1 : 0.9;
        }
      };

      const updateHud = () => {
        const hud = hudRef.current;
        if (!hud) return;
        hud.textContent = `λ=${cur.wavelength.toFixed(2)}  A=${cur.amplitude.toFixed(2)}  f=${cur.freq.toFixed(2)}Hz  v=λf=${(cur.wavelength * cur.freq).toFixed(2)}  ${cur.pol ? '圆偏振' : '线偏振'}  S=E×B`;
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
          updateWave();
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
      raycaster.params.Line = { threshold: 0.32 };
      const ndc = new Three.Vector2();
      const dom = renderer.domElement;
      const onPointerMove = (e: PointerEvent) => {
        const rect = dom.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects([eEnv, bEnv, axis, lambdaLine, ampLine], false);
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
        if (p.resetSignal !== cur.reset) {
          cur.reset = p.resetSignal;
          simTime = 0;
        }
        cur.wavelength = clamp(asNumber(p.params.wavelength, 2.6), 1.2, 6);
        cur.amplitude = clamp(asNumber(p.params.amplitude, 0.9), 0.2, 1.8);
        cur.freq = clamp(asNumber(p.params.freq, 0.6), 0.1, 2.5);
        cur.pol = asNumber(p.params.pol, 0) >= 0.5 ? 1 : 0;
        const surfaceChanged = p.surface !== cur.surface;
        cur.surface = p.surface;
        cur.highlighted = p.highlightedSymbol;
        cur.active = p.active;
        cur.playing = p.isPlaying;
        if (surfaceChanged) applyColors();
        applyHighlight();
        updateWave();
        updateHud();
        setRunning(cur.active && !document.hidden);
        if (!running) renderOnce();
      };

      applyColors();
      updateWave();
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
        当前环境不支持 WebGL，无法渲染电磁波。
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', touchAction: 'none' }}
      role="img"
      aria-label="三维电磁波：电场与磁场正交振荡，发光丝带与光子波包沿传播轴前进，支持线偏振与圆偏振"
    >
      <div ref={mountRef} className="absolute inset-0" />
      <div
        ref={hudRef}
        className="pointer-events-none absolute bottom-2 left-3 font-mono text-[11px]"
        style={{ color: dark ? 'rgba(203,213,225,0.75)' : 'rgba(63,61,56,0.75)' }}
      />
      <div className="pointer-events-none absolute right-3 top-2 flex flex-col gap-1 text-[11px]" style={{ color: dark ? '#CBD5E1' : '#3F3D38' }}>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[3px] w-4" style={{ backgroundColor: semanticColor('force', props.surface) }} />
          电场 E
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[3px] w-4" style={{ backgroundColor: semanticColor('kinematics', props.surface) }} />
          磁场 B
        </span>
        <span className="flex items-center gap-1.5">
          <i className="inline-block h-[3px] w-4" style={{ backgroundColor: semanticColor('energy', props.surface) }} />
          能流 S = E×B
        </span>
      </div>
    </div>
  );
};

export default EmWave3DLab;
