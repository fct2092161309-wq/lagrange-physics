import React, { useEffect, useRef, useState } from 'react';
import type * as THREE from 'three';
import LagrangePortalFallback from './LagrangePortalFallback';

export interface LagrangePortal3DProps {
  /** true 时直接进入双星交互态（二次访问 / 深链回门） */
  skipIntro?: boolean;
  onEnterUniverse: (t: 'planet-a' | 'planet-b') => void;
  /** 悬停 / 聚焦某星即静默预加载目标宇宙代码块 */
  onPrefetch?: (t: 'planet-a' | 'planet-b') => void;
}

type Target = 'planet-a' | 'planet-b';
type ThreeNS = typeof import('three');
type Gsap = typeof import('gsap')['gsap'];
type GsapTimeline = ReturnType<Gsap['timeline']>;
type GsapContext = ReturnType<Gsap['context']>;
type EffectComposerNS = typeof import('three/examples/jsm/postprocessing/EffectComposer.js');
type RenderPassNS = typeof import('three/examples/jsm/postprocessing/RenderPass.js');
type UnrealBloomPassNS = typeof import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
type OutputPassNS = typeof import('three/examples/jsm/postprocessing/OutputPass.js');

/* ────────────────────────────────────────────────────────────────
 * 物理常量（归一化限制性三体问题：间距=1，质心原点，ω=G(M)=1）
 * m_A = 1.00, m_B = 0.72 → μ = m_B/(m_A+m_B)
 * ──────────────────────────────────────────────────────────────── */
const MU = 0.72 / 1.72;
const SEP = 6.2; // 半长轴（世界单位）
const ECC = 0.12; // 偏心率：开普勒椭圆，质心为焦点
const PERIOD = 45; // 45s 慢公转（DESIGN §2：40–60s）
const R_A = 1.02;
const R_B = 0.84;
const TAU = Math.PI * 2;

function potential(x: number, z: number): number {
  const rA = Math.max(Math.hypot(x + MU, z), 0.045);
  const rB = Math.max(Math.hypot(x - (1 - MU), z), 0.045);
  return (1 - MU) / rA + MU / rB + 0.5 * (x * x + z * z);
}

function dOmegaDx(x: number): number {
  const h = 1e-5;
  return (potential(x + h, 0) - potential(x - h, 0)) / (2 * h);
}

function bisectRoot(lo: number, hi: number): number {
  let flo = dOmegaDx(lo);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const fm = dOmegaDx(mid);
    if (flo * fm <= 0) hi = mid;
    else {
      lo = mid;
      flo = fm;
    }
  }
  return (lo + hi) / 2;
}

const X_L1 = bisectRoot(-MU + 0.05, 1 - MU - 0.05);
const X_L2 = bisectRoot(1 - MU + 0.05, 1 - MU + 1.6);
const X_L3 = bisectRoot(-MU - 1.6, -MU - 0.05);
const OMEGA_L1 = potential(X_L1, 0);
const OMEGA_OUT = Math.min(potential(X_L2, 0), potential(X_L3, 0));

/** 等势线层级：内瓣 → 过 L1 的洛希瓣 8 字形 → 外花生 → 过 L2/L3 的外圈 */
const LEVELS: { level: number; opacity: number }[] = [
  { level: OMEGA_L1 + 1.2, opacity: 0.085 },
  { level: OMEGA_L1 + 0.55, opacity: 0.075 },
  { level: OMEGA_L1 + 0.18, opacity: 0.062 },
  { level: OMEGA_L1, opacity: 0.27 },
  { level: OMEGA_L1 - 0.06, opacity: 0.12 },
  { level: OMEGA_OUT, opacity: 0.085 },
  { level: OMEGA_OUT - 0.12, opacity: 0.06 }
];

/** marching squares 提取等势线段（共动系，z=0 平面），返回 [x,y,z,...] 顶点对 */
function contourSegments(level: number): Float32Array {
  const n = 168;
  const ext = 2.1;
  const step = (2 * ext) / (n - 1);
  const f = new Float64Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) f[j * n + i] = potential(-ext + i * step, -ext + j * step);
  }
  const out: number[] = [];
  const push = (ax: number, az: number, bx: number, bz: number) => {
    out.push(ax, 0, az, bx, 0, bz);
  };
  for (let j = 0; j < n - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const x0 = -ext + i * step;
      const x1 = x0 + step;
      const z0 = -ext + j * step;
      const z1 = z0 + step;
      const v00 = f[j * n + i];
      const v10 = f[j * n + i + 1];
      const v11 = f[(j + 1) * n + i + 1];
      const v01 = f[(j + 1) * n + i];
      const idx = (v00 > level ? 1 : 0) | (v10 > level ? 2 : 0) | (v11 > level ? 4 : 0) | (v01 > level ? 8 : 0);
      if (idx === 0 || idx === 15) continue;
      const t = (va: number, vb: number) => (level - va) / (vb - va);
      const e: [number, number][] = [
        [x0 + (x1 - x0) * t(v00, v10), z0],
        [x1, z0 + (z1 - z0) * t(v10, v11)],
        [x1 + (x0 - x1) * t(v11, v01), z1],
        [x0, z1 + (z0 - z1) * t(v01, v00)]
      ];
      const centerAbove = (v00 + v10 + v11 + v01) / 4 > level;
      let pairs: [number, number][];
      switch (idx) {
        case 1: pairs = [[3, 0]]; break;
        case 2: pairs = [[0, 1]]; break;
        case 3: pairs = [[3, 1]]; break;
        case 4: pairs = [[1, 2]]; break;
        case 5: pairs = centerAbove ? [[0, 1], [2, 3]] : [[3, 0], [1, 2]]; break;
        case 6: pairs = [[0, 2]]; break;
        case 7: pairs = [[3, 2]]; break;
        case 8: pairs = [[2, 3]]; break;
        case 9: pairs = [[2, 0]]; break;
        case 10: pairs = centerAbove ? [[3, 0], [1, 2]] : [[0, 1], [2, 3]]; break;
        case 11: pairs = [[1, 2]]; break;
        case 12: pairs = [[3, 1]]; break;
        case 13: pairs = [[0, 1]]; break;
        default: pairs = [[3, 0]]; break;
      }
      for (const [a, b] of pairs) push(e[a][0], e[a][1], e[b][0], e[b][1]);
    }
  }
  return Float32Array.from(out);
}

/** 开普勒方程 M = E - e·sinE（牛顿迭代），真近点角 ν 由 E 得出 */
function keplerE(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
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

/* ── 星体着色器：单主光 + 菲涅尔轮廓光 + 程序化刻线 + 细微表面斑驳 + 高光 ── */
const STAR_VERT = /* glsl */ `
varying vec3 vN;
varying vec3 vP;
varying vec3 vV;
void main() {
  vN = normalize(mat3(modelMatrix) * normal);
  vP = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const STAR_FRAG = /* glsl */ `
uniform vec3 uBase;
uniform vec3 uInk;
uniform vec3 uRim;
uniform vec3 uLightDir;
uniform float uMode;
uniform float uFlash;
uniform float uOpacity;
uniform float uHover;
varying vec3 vN;
varying vec3 vP;
varying vec3 vV;

float hash13(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i + vec3(0,0,0)), hash13(i + vec3(1,0,0)), f.x),
        mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x),
        mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 3; i++) { s += a * vnoise(p); p *= 2.02; a *= 0.5; }
  return s;
}
float lineMask(float coord, float spacing) {
  float f = coord / spacing;
  float d = abs(fract(f + 0.5) - 0.5);
  float w = fwidth(f);
  return 1.0 - smoothstep(0.0, max(w, 1e-4) * 1.35, d);
}

void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(vV);
  vec3 p = normalize(vP);
  float lat = asin(clamp(p.y, -1.0, 1.0));
  float lon = atan(p.z, p.x);

  vec3 L = normalize(uLightDir);
  float diff = max(dot(N, L), 0.0);
  float shade = 0.16 + 0.94 * pow(diff, 0.85);
  // 程序化表面斑驳：让象牙/石墨球面有细腻材质呼吸
  float m = fbm(p * 6.0 + uMode * 3.7);
  vec3 col = uBase * (0.94 + 0.10 * m) * shade;

  float mask;
  if (uMode < 0.5) {
    // 星 A：天球仪 15° 经纬 + 赤道/本初子午线略重
    float g = max(lineMask(lat, 0.2617993878), lineMask(lon, 0.2617993878));
    float eq = max(lineMask(lat, 3.14159265), lineMask(lon, 3.14159265));
    mask = g * 0.5 + eq * 0.55;
    col = mix(col, uInk * shade, clamp(mask, 0.0, 1.0) * 0.42);
  } else {
    // 星 B：7.5° 坐标方格纸，每 4 格主线略重，赤道/中轴即坐标轴
    float cell = 0.1308996939;
    float g = max(lineMask(lat, cell), lineMask(lon, cell));
    float major = max(lineMask(lat, cell * 4.0), lineMask(lon, cell * 4.0));
    mask = g * 0.4 + major * 0.6;
    col = mix(col, uInk * shade, clamp(mask, 0.0, 1.0) * 0.38);
  }

  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fr = pow(1.0 - ndv, 2.6);
  col += uRim * fr * (0.72 + 0.5 * uHover);
  col += uRim * pow(1.0 - ndv, 1.5) * 0.085;
  // 朝向主光的柔和高光，增添釉面质感
  vec3 H = normalize(L + V);
  col += uRim * pow(max(dot(N, H), 0.0), 26.0) * 0.12;
  col *= 1.0 + 0.05 * uHover;
  col += vec3(1.0, 0.98, 0.92) * uFlash * 1.2;

  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
}
`;

/* ── L1 拉格朗日潮汐粒子流：共动系中沿两星连线缓流，GPU 驱动 ── */
const STREAM_VERT = /* glsl */ `
attribute float aT;
attribute float aSeed;
uniform float uFlow;
uniform float uScale;
varying float vFade;
varying float vMix;
void main() {
  float t = fract(aT + uFlow);
  float x = mix(${(-MU + (R_A / SEP) * 1.1).toFixed(4)}, ${(1 - MU - (R_B / SEP) * 1.12).toFixed(4)}, t);
  float y = sin(3.14159265 * t) * (0.05 + 0.03 * aSeed);
  float z = sin(6.2831853 * t) * 0.04 * (aSeed - 0.5);
  vec4 mv = modelViewMatrix * vec4(x, y, z, 1.0);
  float fade = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.90, 1.0, t));
  vFade = fade;
  vMix = t;
  gl_PointSize = (0.9 + 1.4 * aSeed) * fade * uScale * (34.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}
`;

const STREAM_FRAG = /* glsl */ `
uniform float uOpacity;
varying float vFade;
varying float vMix;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.08, d);
  vec3 warm = vec3(0.957, 0.937, 0.894);
  vec3 cool = vec3(0.62, 0.78, 0.86);
  gl_FragColor = vec4(mix(warm, cool, vMix), a * vFade * uOpacity);
  #include <colorspace_fragment>
}
`;

/* ── 第一幕星空：天文级多星等繁星，锐利星核 + 柔和光晕 + 缓慢闪烁 ── */
const FIELD_VERT = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uScale;
varying vec3 vColor;
varying float vTw;
varying float vBright;
void main() {
  vColor = aColor;
  float rate = 0.5 + 0.65 * fract(aPhase * 1.37);
  vTw = 0.76 + 0.24 * sin(uTime * rate + aPhase);
  vBright = max(aColor.r, max(aColor.g, aColor.b));
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float px = aSize * uScale * (58.0 / max(-mv.z, 14.0));
  gl_PointSize = clamp(px, 1.35 * uScale, 9.5 * uScale);
  gl_Position = projectionMatrix * mv;
}
`;
const FIELD_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vTw;
varying float vBright;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float core = exp(-d * d * 28.0) * 0.92;
  float halo = smoothstep(0.5, 0.06, d) * 0.52;
  // 一等导星附加极细微的十字星芒，增强星空精致感且绝不刺眼
  float crossSpike = step(0.84, vBright) * (exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 6.0) + exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 6.0)) * 0.35;
  float a = clamp(core + halo + crossSpike, 0.0, 1.0);
  gl_FragColor = vec4(vColor, a * vTw * uOpacity);
  #include <colorspace_fragment>
}
`;

interface StarRig {
  group: THREE.Group;
  mesh: THREE.Mesh;
  uniforms: { [k: string]: THREE.IUniform };
  hotzone: THREE.Mesh;
  extraMats: { mat: THREE.Material; base: number }[];
}

interface PortalApi {
  dive: (t: Target) => void;
  /** 明确进入意图：序幕未走完则直接补完再俯冲 */
  enter: (t: Target) => void;
  hover: (t: Target | null) => void;
  skip: () => void;
  isIntroDone: () => boolean;
}

/**
 * 拉格朗日 3D 双星门户（四幕星空版）。
 * 第一幕：首帧即深邃繁星天幕（全域星场 + 倾斜银道微尘带 + 导星层次）；
 * 第二幕 0.2–2.05s 中央「物理」+ PHYSICS · LAGRANGE 渐隐；
 * 第三幕 2.2–5.45s 副标题「物理，看见世界的工具。」醒目停留后渐隐；
 * 第四幕 5.45s 起文字彻底消失，只剩两颗相互吸引环绕的 3D 星球与满天星辰。不悬停时 100% 纯净无字；仅悬停某星时底边浮现单行极简提示。
 * 真实有效势等高线（洛希瓣 8 字形）+ 开普勒绕质心椭圆轨道 + L1 潮汐粒子流；
 * EffectComposer + UnrealBloomPass 温润低辉光（异常安全回退直接渲染）；任意点击/按键跳至双星态；
 * 俯冲淡出底色读 CSS 变量 --bg，零闪白无缝入站。卸载完整 dispose；WebGL 不可用退化静态 SVG。
 */
export const LagrangePortal3D: React.FC<LagrangePortal3DProps> = ({
  skipIntro = false,
  onEnterUniverse,
  onPrefetch
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const titleLockRef = useRef<HTMLDivElement | null>(null);
  const lagrangeRef = useRef<HTMLDivElement | null>(null);
  const subRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<PortalApi | null>(null);
  const cbRef = useRef({ onEnterUniverse, onPrefetch });
  cbRef.current = { onEnterUniverse, onPrefetch };

  const [hovered, setHovered] = useState<Target | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | null = null;

    const initScene = (
      Three: ThreeNS,
      gsap: Gsap,
      EC: EffectComposerNS,
      RP: RenderPassNS,
      UB: UnrealBloomPassNS,
      OP: OutputPassNS
    ): (() => void) => {
      const container = containerRef.current;
      const mount = mountRef.current;
      if (!container || !mount) return () => undefined;

      /* ── 渲染器 / 场景 / 相机 ── */
      const renderer = new Three.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = Three.NoToneMapping;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mount.appendChild(renderer.domElement);

      const scene = new Three.Scene();
      // 场景底色与容器 --portal-bg 完全一致，避免任何接缝
      const portalBg = getComputedStyle(document.documentElement).getPropertyValue('--portal-bg').trim() || '#05070D';
      scene.background = new Three.Color(portalBg);
      const camera = new Three.PerspectiveCamera(40, 1, 0.1, 120);

      /* ── 第一幕：天文级深邃繁星天幕（对准相机视锥的银道带 + 全天球星场 + 一等导星） ── */
      const STAR_N = 9000;
      const starPos = new Float32Array(STAR_N * 3);
      const starSizes = new Float32Array(STAR_N);
      const starPhase = new Float32Array(STAR_N);
      const starCols = new Float32Array(STAR_N * 3);
      const rngStar = mulberry32(23);
      const warmStar = new Three.Color('#FFF1D4');
      const pureStar = new Three.Color('#F2F5FA');
      const coolStar = new Three.Color('#BDD6FF');
      const amberStar = new Three.Color('#F0CFA0');
      const tmpStar = new Three.Color();
      // 与相机默认视线 (0, -sin(0.46), -cos(0.46)) 正交的背景基底，确保斜向银道带穿过双星背后
      const viewF = new Three.Vector3(0, -Math.sin(0.46), -Math.cos(0.46)).normalize();
      const viewR = new Three.Vector3(1, 0, 0);
      const viewU = new Three.Vector3().crossVectors(viewR, viewF).normalize();
      const mwAngle = 0.42; // 约 24° 斜向银道
      const mwT = viewR.clone().multiplyScalar(Math.cos(mwAngle)).addScaledVector(viewU, Math.sin(mwAngle)).normalize();
      const mwN = viewR.clone().multiplyScalar(-Math.sin(mwAngle)).addScaledVector(viewU, Math.cos(mwAngle)).normalize();
      const dir = new Three.Vector3();
      for (let i = 0; i < STAR_N; i++) {
        let r = 56;
        let size = 1.8;
        let bright = 0.72;
        if (i < 3000) {
          // 1. 斜向银道星尘带（横贯主视锥后方，自然高低起伏，无人工直线感）
          const along = (rngStar() * 2 - 1) * 1.15;
          const across = (rngStar() + rngStar() + rngStar() - 1.5) * 0.19;
          const wave = Math.sin(along * 2.4) * 0.045;
          dir.copy(viewF)
            .addScaledVector(mwT, Math.tan(along * 0.78))
            .addScaledVector(mwN, across + wave)
            .normalize();
          r = 42 + rngStar() * 44;
          const p = rngStar();
          size = p > 0.94 ? 2.8 + rngStar() * 1.8 : 1.15 + p * p * 2.0;
          bright = p > 0.94 ? 0.76 + rngStar() * 0.18 : 0.46 + rngStar() * 0.36;
        } else if (i < 5400) {
          // 2. 主视锥宽域星场（确保双星四周星点丰盈、疏密自然、绝不空旷）
          const ax = (rngStar() * 2 - 1) * 1.05;
          const ay = (rngStar() * 2 - 1) * 0.72;
          dir.copy(viewF).addScaledVector(viewR, ax).addScaledVector(viewU, ay).normalize();
          r = 26 + rngStar() * 58;
          const p = rngStar();
          if (p > 0.975) {
            // 极少数一等导星：锐利高光带微十字星芒
            size = 4.2 + rngStar() * 2.2;
            bright = 0.88 + rngStar() * 0.14;
          } else if (p > 0.86) {
            // 二至三等星
            size = 2.5 + rngStar() * 1.6;
            bright = 0.72 + rngStar() * 0.18;
          } else {
            // 四至六等细密繁星
            size = 1.25 + p * p * 1.8;
            bright = 0.48 + rngStar() * 0.36;
          }
        } else {
          // 3. 全天球 360° 深空星场（俯冲入站与任意镜头角度均满天星辰）
          const u = rngStar() * 2 - 1;
          const t = rngStar() * TAU;
          const s = Math.sqrt(1 - u * u);
          dir.set(s * Math.cos(t), u, s * Math.sin(t));
          r = 34 + rngStar() * 60;
          const p = rngStar();
          size = p > 0.93 ? 3.1 + rngStar() * 1.8 : 1.35 + p * p * 2.1;
          bright = p > 0.93 ? 0.78 + rngStar() * 0.16 : 0.48 + rngStar() * 0.34;
        }
        starPos[i * 3] = dir.x * r;
        starPos[i * 3 + 1] = dir.y * r;
        starPos[i * 3 + 2] = dir.z * r;
        starSizes[i] = size;
        starPhase[i] = rngStar() * TAU;
        const temp = rngStar();
        if (temp < 0.32) tmpStar.copy(warmStar).lerp(pureStar, rngStar());
        else if (temp < 0.82) tmpStar.copy(pureStar).lerp(coolStar, rngStar());
        else tmpStar.copy(amberStar).lerp(warmStar, rngStar());
        tmpStar.multiplyScalar(bright);
        starCols[i * 3] = tmpStar.r;
        starCols[i * 3 + 1] = tmpStar.g;
        starCols[i * 3 + 2] = tmpStar.b;
      }
      const starGeo = new Three.BufferGeometry();
      starGeo.setAttribute('position', new Three.BufferAttribute(starPos, 3));
      starGeo.setAttribute('aSize', new Three.BufferAttribute(starSizes, 1));
      starGeo.setAttribute('aPhase', new Three.BufferAttribute(starPhase, 1));
      starGeo.setAttribute('aColor', new Three.BufferAttribute(starCols, 3));
      const starMat = new Three.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.98 },
          uScale: { value: renderer.getPixelRatio() }
        },
        vertexShader: FIELD_VERT,
        fragmentShader: FIELD_FRAG,
        transparent: true,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const starfield = new Three.Points(starGeo, starMat);
      starfield.frustumCulled = false;
      starfield.renderOrder = -3;
      scene.add(starfield);

      const systemGroup = new Three.Group();
      scene.add(systemGroup);
      const contourGroup = new Three.Group();
      systemGroup.add(contourGroup);

      /* ── 有效势等高线（共动系，随轨道旋转、随间距脉动） ── */
      const contourMats: { mat: THREE.LineBasicMaterial; base: number }[] = [];
      for (const { level, opacity } of LEVELS) {
        const geo = new Three.BufferGeometry();
        geo.setAttribute('position', new Three.BufferAttribute(contourSegments(level), 3));
        const mat = new Three.LineBasicMaterial({
          color: new Three.Color(level === OMEGA_L1 ? '#C7BDA6' : '#8E97A8'),
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const lines = new Three.LineSegments(geo, mat);
        lines.renderOrder = -1;
        contourGroup.add(lines);
        contourMats.push({ mat, base: opacity });
      }

      /* ── 开普勒绕质心椭圆轨道（惯性系，质心为焦点） ── */
      const orbitMats: { mat: THREE.LineBasicMaterial; base: number }[] = [];
      const makeOrbit = (aStar: number, centerX: number, base: number) => {
        const curve = new Three.EllipseCurve(centerX, 0, aStar, aStar * Math.sqrt(1 - ECC * ECC), 0, TAU, false, 0);
        const pts = curve.getPoints(180).map((p) => new Three.Vector3(p.x, 0, p.y));
        const geo = new Three.BufferGeometry().setFromPoints(pts);
        const mat = new Three.LineBasicMaterial({
          color: new Three.Color('#8E97A8'),
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const loop = new Three.LineLoop(geo, mat);
        loop.renderOrder = -1;
        systemGroup.add(loop);
        orbitMats.push({ mat, base });
      };
      makeOrbit(MU * SEP, MU * SEP * ECC, 0.1);
      makeOrbit((1 - MU) * SEP, -(1 - MU) * SEP * ECC, 0.09);

      /* ── 柔和光晕纹理（星体大气 / 辉光种子） ── */
      const glowCanvas = document.createElement('canvas');
      glowCanvas.width = 128;
      glowCanvas.height = 128;
      const gctx = glowCanvas.getContext('2d');
      if (gctx) {
        const grad = gctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,0.85)');
        grad.addColorStop(0.32, 'rgba(255,255,255,0.24)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        gctx.fillStyle = grad;
        gctx.fillRect(0, 0, 128, 128);
      }
      const glowTex = new Three.CanvasTexture(glowCanvas);

      /* ── 双星 ── */
      const makeStar = (opts: {
        radius: number;
        base: string;
        ink: string;
        rim: string;
        halo: string;
        mode: number;
        target: Target;
      }): StarRig => {
        const uniforms: { [k: string]: THREE.IUniform } = {
          uBase: { value: new Three.Color(opts.base) },
          uInk: { value: new Three.Color(opts.ink) },
          uRim: { value: new Three.Color(opts.rim) },
          uLightDir: { value: new Three.Vector3(0.55, 0.8, 0.45).normalize() },
          uMode: { value: opts.mode },
          uFlash: { value: 0 },
          uOpacity: { value: 0 },
          uHover: { value: 0 }
        };
        const mat = new Three.ShaderMaterial({
          uniforms,
          vertexShader: STAR_VERT,
          fragmentShader: STAR_FRAG,
          transparent: true
        });
        const mesh = new Three.Mesh(new Three.SphereGeometry(opts.radius, 72, 54), mat);
        const group = new Three.Group();
        group.add(mesh);

        // 大气光晕：低透明度加色，经 Bloom 柔化成电影级轮廓辉光
        const haloMat = new Three.SpriteMaterial({
          map: glowTex,
          color: new Three.Color(opts.halo),
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: Three.AdditiveBlending
        });
        const halo = new Three.Sprite(haloMat);
        halo.scale.setScalar(opts.radius * 4.6);
        halo.renderOrder = -2;
        group.add(halo);

        const hotzone = new Three.Mesh(
          new Three.SphereGeometry(opts.radius * 1.75, 16, 12),
          new Three.MeshBasicMaterial({ visible: false })
        );
        hotzone.userData.target = opts.target;
        group.add(hotzone);

        const extraMats: StarRig['extraMats'] = [{ mat: haloMat, base: 0.16 }];
        if (opts.mode === 0) {
          // 星 A 天球仪：星座刻线（确定性种子）
          const rng = mulberry32(5);
          const randDir = () => {
            const u = rng() * 2 - 1;
            const t = rng() * TAU;
            const s = Math.sqrt(1 - u * u);
            return new Three.Vector3(s * Math.cos(t), u, s * Math.sin(t));
          };
          const verts: number[] = [];
          const dots: number[] = [];
          const rr = opts.radius * 1.004;
          for (let f = 0; f < 6; f++) {
            const c = randDir();
            const ref = Math.abs(c.y) > 0.9 ? new Three.Vector3(1, 0, 0) : new Three.Vector3(0, 1, 0);
            const t1 = new Three.Vector3().crossVectors(c, ref).normalize();
            const t2 = new Three.Vector3().crossVectors(c, t1).normalize();
            const count = 3 + Math.floor(rng() * 3);
            const pts: THREE.Vector3[] = [];
            for (let i = 0; i < count; i++) {
              const p = c
                .clone()
                .addScaledVector(t1, (rng() - 0.5) * 0.7)
                .addScaledVector(t2, (rng() - 0.5) * 0.7)
                .normalize()
                .multiplyScalar(rr);
              pts.push(p);
              dots.push(p.x, p.y, p.z);
            }
            for (let i = 0; i < pts.length - 1; i++) {
              verts.push(pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z);
            }
          }
          const lineGeo = new Three.BufferGeometry();
          lineGeo.setAttribute('position', new Three.BufferAttribute(Float32Array.from(verts), 3));
          const lineMat = new Three.LineBasicMaterial({
            color: new Three.Color('#6E5C3E'),
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const lines = new Three.LineSegments(lineGeo, lineMat);
          lines.renderOrder = 2;
          group.add(lines);
          extraMats.push({ mat: lineMat, base: 0.5 });

          const dotGeo = new Three.BufferGeometry();
          dotGeo.setAttribute('position', new Three.BufferAttribute(Float32Array.from(dots), 3));
          const dotMat = new Three.PointsMaterial({
            color: new Three.Color('#5C4C32'),
            size: 0.045,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const points = new Three.Points(dotGeo, dotMat);
          points.renderOrder = 2;
          group.add(points);
          extraMats.push({ mat: dotMat, base: 0.75 });
        }
        return { group, mesh, uniforms, hotzone, extraMats };
      };

      const starA = makeStar({ radius: R_A, base: '#F4EFE4', ink: '#7A6A4F', rim: '#FFF3DC', halo: '#FFE9C4', mode: 0, target: 'planet-a' });
      const starB = makeStar({ radius: R_B, base: '#DCE3EA', ink: '#5E6E7E', rim: '#E8F1FF', halo: '#CFE6FF', mode: 1, target: 'planet-b' });
      systemGroup.add(starA.group, starB.group);

      /* ── 仪器外环：鎏金天球仪（星 A）与星蓝坐标陀螺（星 B） ── */
      const makeRing = (radius: number, tube: number, color: string, boost = 1) => {
        const mat = new Three.MeshBasicMaterial({
          color: new Three.Color(color).multiplyScalar(boost),
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const mesh = new Three.Mesh(new Three.TorusGeometry(radius, tube, 10, 200), mat);
        mesh.renderOrder = 1;
        return { mesh, mat };
      };
      const makeTicks = (count: number, r0: number, r1Major: number, r1Minor: number, every: number, color: string) => {
        const verts: number[] = [];
        for (let i = 0; i < count; i++) {
          const a = (i / count) * TAU;
          const r1 = i % every === 0 ? r1Major : r1Minor;
          verts.push(Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * r1, 0, Math.sin(a) * r1);
        }
        const geo = new Three.BufferGeometry();
        geo.setAttribute('position', new Three.BufferAttribute(Float32Array.from(verts), 3));
        const mat = new Three.LineBasicMaterial({ color: new Three.Color(color), transparent: true, opacity: 0, depthWrite: false });
        const lines = new Three.LineSegments(geo, mat);
        lines.renderOrder = 1;
        return { lines, mat };
      };

      // 星 A：23.4° 黄赤交角倾斜的鎏金天球仪，赤道环 + 子午环 + 24 刻度
      const armillaryTilt = new Three.Group();
      armillaryTilt.rotation.z = 0.409;
      const armillarySpin = new Three.Group();
      armillaryTilt.add(armillarySpin);
      const eqA = makeRing(R_A * 1.5, 0.0075, '#D4AF70', 1.3);
      eqA.mesh.rotation.x = Math.PI / 2;
      const merA = makeRing(R_A * 1.5, 0.0045, '#C9A96A', 1.15);
      merA.mesh.rotation.y = Math.PI / 2;
      const ticksA = makeTicks(24, R_A * 1.44, R_A * 1.58, R_A * 1.52, 6, '#D4AF70');
      armillarySpin.add(eqA.mesh, merA.mesh, ticksA.lines);
      starA.group.add(armillaryTilt);
      starA.extraMats.push({ mat: eqA.mat, base: 0.62 }, { mat: merA.mat, base: 0.34 }, { mat: ticksA.mat, base: 0.5 });

      // 星 B：三轴星蓝坐标陀螺，赤道环 + 双正交子午环 + 12 刻度
      const gyroTilt = new Three.Group();
      gyroTilt.rotation.x = 0.42;
      gyroTilt.rotation.z = -0.16;
      const gyroSpin = new Three.Group();
      gyroTilt.add(gyroSpin);
      const eqB = makeRing(R_B * 1.56, 0.006, '#9FD4E4', 1.25);
      eqB.mesh.rotation.x = Math.PI / 2;
      const merB1 = makeRing(R_B * 1.44, 0.004, '#7FB8CC', 1.1);
      const merB2 = makeRing(R_B * 1.44, 0.004, '#7FB8CC', 1.1);
      merB2.mesh.rotation.y = Math.PI / 2;
      const ticksB = makeTicks(12, R_B * 1.5, R_B * 1.62, R_B * 1.57, 3, '#9FD4E4');
      gyroSpin.add(eqB.mesh, merB1.mesh, merB2.mesh, ticksB.lines);
      starB.group.add(gyroTilt);
      starB.extraMats.push({ mat: eqB.mat, base: 0.55 }, { mat: merB1.mat, base: 0.36 }, { mat: merB2.mat, base: 0.3 }, { mat: ticksB.mat, base: 0.42 });

      /* ── L1 潮汐粒子流（共动系，随轨道旋转与间距脉动） ── */
      const STREAM_N = 300;
      const streamT = new Float32Array(STREAM_N);
      const streamSeed = new Float32Array(STREAM_N);
      const rngS = mulberry32(11);
      for (let i = 0; i < STREAM_N; i++) {
        streamT[i] = i / STREAM_N + rngS() * 0.004;
        streamSeed[i] = rngS();
      }
      const streamGeo = new Three.BufferGeometry();
      streamGeo.setAttribute('position', new Three.BufferAttribute(new Float32Array(STREAM_N * 3), 3));
      streamGeo.setAttribute('aT', new Three.BufferAttribute(streamT, 1));
      streamGeo.setAttribute('aSeed', new Three.BufferAttribute(streamSeed, 1));
      const streamMat = new Three.ShaderMaterial({
        uniforms: {
          uFlow: { value: 0 },
          uOpacity: { value: 0 },
          uScale: { value: renderer.getPixelRatio() }
        },
        vertexShader: STREAM_VERT,
        fragmentShader: STREAM_FRAG,
        transparent: true,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const stream = new Three.Points(streamGeo, streamMat);
      stream.frustumCulled = false;
      stream.renderOrder = 0;
      contourGroup.add(stream);

      /* ── 后处理：EffectComposer + UnrealBloomPass 温润低辉光（异常/0 尺寸安全回退直接渲染，永不崩） ── */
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
          const bp = new UB.UnrealBloomPass(new Three.Vector2(drawSize.x, drawSize.y), 0.26, 0.4, 0.82);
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

      /* ── 运行状态 ── */
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const visited = (() => {
        try {
          return sessionStorage.getItem('lagrange:portal-intro-done') === '1';
        } catch {
          return false;
        }
      })();
      const markVisited = () => {
        try {
          sessionStorage.setItem('lagrange:portal-intro-done', '1');
        } catch {
          /* 隐私模式下忽略 */
        }
      };

      const intro = { starScale: 0.92, starOpacity: 0, flash: 0, contourFade: 0 };
      const cam = { dist: 16.2, elev: 0.46, tx: 0, ty: 0, tz: 0 };
      const overlayProxy = { o: 0 };
      let introDone = false;
      let diving = false;
      let diveTarget: Target | null = null;
      let hover: Target | null = null;
      let speed = 1;
      let liftA = 0;
      let liftB = 0;
      let meanAnomaly = 0.9; // 首帧即公转，且初始相位不在轴上
      let ringAngleA = 0;
      let ringAngleB = 0;
      let streamFlow = 0;
      let starTime = 0;
      let inView = true;
      let docHidden = false;
      let dirty = true;
      let distScale = 1;
      let vertical = false;
      let firstResize = true;
      let diveTl: GsapTimeline | null = null;
      let resizeTl: GsapTimeline | null = null;

      const finishIntro = () => {
        if (!introDone) {
          introDone = true;
          markVisited();
        }
      };

      /* ── GSAP 四幕序幕：星空 →「物理」→ 副标题 → 双星（0–6.5s） ── */
      const ctx: GsapContext = gsap.context(() => undefined, container);
      const tl = gsap.timeline({ onComplete: finishIntro });
      ctx.add(() => {
        const lock = titleLockRef.current;
        const span = lagrangeRef.current;
        const sub = subRef.current;
        // 第二幕 0.2–2.05s：中央「物理」+ PHYSICS · LAGRANGE 浮现停留后渐隐
        if (lock) {
          tl.to(lock, { autoAlpha: 1, duration: 0.7, ease: 'power2.out' }, 0.2);
          tl.to(lock, { autoAlpha: 0, duration: 0.55, ease: 'power2.inOut' }, 1.5);
        }
        if (span) tl.to(span, { letterSpacing: '0.42em', textIndent: '0.42em', duration: 0.9, ease: 'power2.out' }, 0.2);
        // 第三幕 2.2–5.45s：副标题醒目浮现，清晰停留约 1.85s 后从容渐隐
        if (sub) {
          tl.to(sub, { autoAlpha: 1, duration: 0.75, ease: 'power1.out' }, 2.2);
          tl.to(sub, { autoAlpha: 0, duration: 0.65, ease: 'power2.inOut' }, 4.8);
        }
        // 第四幕 5.45s 起：文字彻底消失，双星升亮至纯净终态
        tl.to(intro, { starOpacity: 1, duration: 0.95, ease: 'power1.out' }, 5.45);
        tl.to(intro, { starScale: 1, duration: 1.05, ease: 'expo.out' }, 5.45);
        tl.to(intro, { contourFade: 1, duration: 1.0, ease: 'power1.out' }, 5.55);
        // 全程缓慢推近相机
        tl.to(cam, { dist: 13.6, duration: 6.5, ease: 'power1.inOut' }, 0);
      });
      if (reduced || skipIntro || visited) {
        tl.progress(1); // 减弱动效 / 二次访问：直接静态双星终帧
        finishIntro();
      }

      /* ── 悬停 / 预加载 ── */
      const setHover = (t: Target | null) => {
        if (hover === t) return;
        hover = t;
        dirty = true;
        setHovered(t);
        if (t) cbRef.current.onPrefetch?.(t);
      };

      const raycaster = new Three.Raycaster();
      const ndc = new Three.Vector2();
      const pick = (clientX: number, clientY: number): Target | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects([starA.hotzone, starB.hotzone], false);
        return hits.length ? (hits[0].object.userData.target as Target) : null;
      };

      /* ── 1s 俯冲跃迁：底色读 --bg，零闪白无缝入站 ── */
      const dive = (t: Target) => {
        if (diving || !introDone) return;
        diving = true;
        diveTarget = t;
        speed = 0;
        resizeTl?.kill(); // 俯冲期间冻结布局过渡，保证相机落点与星体一致
        setHover(null);
        markVisited();
        const rig = t === 'planet-a' ? starA : starB;
        const wp = rig.group.getWorldPosition(new Three.Vector3());
        const overlay = overlayRef.current;
        if (overlay) overlay.style.backgroundColor = 'var(--bg)';
        const applyOverlay = () => {
          if (overlay) overlay.style.opacity = String(overlayProxy.o);
          dirty = true;
        };
        diveTl = gsap.timeline({
          onComplete: () => {
            if (!disposed) cbRef.current.onEnterUniverse(t);
          }
        });
        if (reduced) {
          diveTl.to(overlayProxy, { o: 1, duration: 0.2, ease: 'none', onUpdate: applyOverlay }, 0);
        } else {
          diveTl.to(cam, { dist: 2.35, tx: wp.x, ty: wp.y, tz: wp.z, elev: 0.3, duration: 1.0, ease: 'power3.inOut' }, 0);
          diveTl.to(overlayProxy, { o: 1, duration: 0.5, ease: 'power2.in', onUpdate: applyOverlay }, 0.5);
        }
      };

      const skip = () => {
        if (!introDone && !diving) {
          tl.progress(1);
          finishIntro();
        }
      };
      const enter = (t: Target) => {
        if (diving) return;
        if (!introDone) {
          tl.progress(1);
          finishIntro();
        }
        dive(t);
      };
      apiRef.current = { dive, enter, hover: setHover, skip, isIntroDone: () => introDone };

      /* ── 事件 ── */
      const dom = renderer.domElement;
      const onPointerMove = (e: PointerEvent) => {
        if (diving || !introDone) return;
        const t = pick(e.clientX, e.clientY);
        setHover(t);
        dom.style.cursor = t ? 'pointer' : 'default';
      };
      const onPointerLeave = () => {
        setHover(null);
        dom.style.cursor = 'default';
      };
      const onClick = (e: MouseEvent) => {
        if (!introDone || diving) return;
        const t = pick(e.clientX, e.clientY);
        if (t) dive(t);
      };
      const onPointerDownCapture = () => {
        if (!introDone && !diving) skip();
      };
      const onKey = () => {
        if (!introDone && !diving) skip();
      };
      const onVis = () => {
        docHidden = document.hidden;
        dirty = true;
      };
      dom.addEventListener('pointermove', onPointerMove);
      dom.addEventListener('pointerleave', onPointerLeave);
      dom.addEventListener('click', onClick);
      container.addEventListener('pointerdown', onPointerDownCapture, true);
      window.addEventListener('keydown', onKey);
      document.addEventListener('visibilitychange', onVis);

      /* ── 尺寸 / 窄屏上下布局（ResizeObserver 同步 composer） ── */
      const resize = () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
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
        streamMat.uniforms.uScale.value = renderer.getPixelRatio();
        starMat.uniforms.uScale.value = renderer.getPixelRatio();
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        distScale = camera.aspect < 1.5 ? Math.min(2.1, 1.5 / camera.aspect) : 1;
        const vert = w < 720;
        if (vert !== vertical || firstResize) {
          vertical = vert;
          const targetY = vert ? Math.PI / 2 : 0;
          const targetElev = vert ? 0.5 : 0.46;
          if (firstResize || reduced) {
            systemGroup.rotation.y = targetY;
            cam.elev = targetElev;
          } else {
            resizeTl?.kill();
            resizeTl = gsap.timeline();
            resizeTl.to(systemGroup.rotation, { y: targetY, duration: 0.9, ease: 'power2.inOut' }, 0);
            if (!diving) resizeTl.to(cam, { elev: targetElev, duration: 0.9, ease: 'power2.inOut' }, 0);
          }
        }
        firstResize = false;
        dirty = true;
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(container);
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) inView = entry.isIntersecting;
          dirty = true;
        },
        { threshold: 0.05 }
      );
      io.observe(container);

      /* ── 主循环 ── */
      const clock = new Three.Clock();
      const tick = () => {
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!inView || docHidden) return;
        if (reduced && !dirty) return;
        dirty = false;

        // 星空：微光闪烁 + 极慢整体旋转（减弱动效时冻结）
        if (!reduced) {
          starTime += dt;
          starfield.rotation.y += dt * 0.004;
        }
        starMat.uniforms.uTime.value = starTime;

        // 时间膨胀：悬停时轨道角速度趋近 0
        const speedTarget = diving ? 0 : hover ? 0.02 : 1;
        if (reduced) speed = speedTarget;
        else speed += (speedTarget - speed) * (1 - Math.exp(-dt / 0.32));
        if (!reduced) meanAnomaly += (TAU / PERIOD) * speed * dt;

        const E = keplerE(meanAnomaly, ECC);
        const rel = SEP * (1 - ECC * Math.cos(E));
        const nu = Math.atan2(Math.sqrt(1 - ECC * ECC) * Math.sin(E), Math.cos(E) - ECC);
        const cosNu = Math.cos(nu);
        const sinNu = Math.sin(nu);
        starA.group.position.set(-MU * rel * cosNu, 0, -MU * rel * sinNu);
        starB.group.position.set((1 - MU) * rel * cosNu, 0, (1 - MU) * rel * sinNu);
        contourGroup.rotation.y = -nu;
        contourGroup.scale.setScalar(rel);

        // 仪器外环慢旋、星体自转与潮汐流（悬停时间膨胀同步生效；减弱动效时静止）
        if (!reduced) {
          ringAngleA += dt * 0.1 * speed;
          ringAngleB += dt * 0.14 * speed;
          streamFlow += dt * 0.022 * speed;
          starA.mesh.rotation.y += dt * 0.05 * speed;
          starB.mesh.rotation.y -= dt * 0.04 * speed;
        }
        armillarySpin.rotation.y = ringAngleA;
        gyroSpin.rotation.y = -ringAngleB;
        streamMat.uniforms.uFlow.value = streamFlow;
        streamMat.uniforms.uOpacity.value = 0.55 * intro.contourFade;

        const tA = hover === 'planet-a' ? 1 : 0;
        const tB = hover === 'planet-b' ? 1 : 0;
        if (reduced) {
          liftA = tA;
          liftB = tB;
        } else {
          liftA += (tA - liftA) * (1 - Math.exp(-dt / 0.18));
          liftB += (tB - liftB) * (1 - Math.exp(-dt / 0.18));
        }
        starA.group.scale.setScalar(intro.starScale * (1 + 0.055 * liftA));
        starB.group.scale.setScalar(intro.starScale * (1 + 0.055 * liftB));
        starA.hotzone.scale.setScalar(1 + 0.85 * liftA);
        starB.hotzone.scale.setScalar(1 + 0.85 * liftB);
        for (const rig of [starA, starB]) {
          rig.uniforms.uOpacity.value = intro.starOpacity;
          rig.uniforms.uFlash.value = intro.flash;
          for (const { mat, base } of rig.extraMats) mat.opacity = base * intro.starOpacity;
        }
        starA.uniforms.uHover.value = Math.max(liftA, diveTarget === 'planet-a' ? 1 : 0);
        starB.uniforms.uHover.value = Math.max(liftB, diveTarget === 'planet-b' ? 1 : 0);
        for (const { mat, base } of contourMats) mat.opacity = base * intro.contourFade;
        for (const { mat, base } of orbitMats) mat.opacity = base * intro.contourFade;

        camera.position.set(
          cam.tx,
          cam.ty + cam.dist * distScale * Math.sin(cam.elev),
          cam.tz + cam.dist * distScale * Math.cos(cam.elev)
        );
        camera.lookAt(cam.tx, cam.ty, cam.tz);
        renderScene();
      };
      renderer.setAnimationLoop(tick);

      /* ── 完整 dispose ── */
      let cleaned = false;
      const dispose = () => {
        if (cleaned) return;
        cleaned = true;
        disposed = true;
        renderer.setAnimationLoop(null);
        ro.disconnect();
        io.disconnect();
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerleave', onPointerLeave);
        dom.removeEventListener('click', onClick);
        container.removeEventListener('pointerdown', onPointerDownCapture, true);
        window.removeEventListener('keydown', onKey);
        document.removeEventListener('visibilitychange', onVis);
        tl.kill();
        diveTl?.kill();
        resizeTl?.kill();
        ctx.revert();
        composer?.dispose();
        bloomPass?.dispose();
        outputPass?.dispose();
        renderPass?.dispose();
        scene.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
          if (Array.isArray(material)) material.forEach((m) => m.dispose());
          else material?.dispose();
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
        setFailed(true);
      };
      dom.addEventListener('webglcontextlost', onContextLost);
      return dispose;
    };

    (async () => {
      let Three: ThreeNS;
      let gsap: Gsap;
      let EC: EffectComposerNS;
      let RP: RenderPassNS;
      let UB: UnrealBloomPassNS;
      let OP: OutputPassNS;
      try {
        const [threeMod, gsapMod, ecMod, rpMod, ubMod, opMod] = await Promise.all([
          import('three'),
          import('gsap'),
          import('three/examples/jsm/postprocessing/EffectComposer.js'),
          import('three/examples/jsm/postprocessing/RenderPass.js'),
          import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
          import('three/examples/jsm/postprocessing/OutputPass.js')
        ]);
        Three = threeMod;
        gsap = gsapMod.gsap;
        EC = ecMod;
        RP = rpMod;
        UB = ubMod;
        OP = opMod;
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) return;
      try {
        cleanup = initScene(Three, gsap, EC, RP, UB, OP);
      } catch {
        if (!disposed) setFailed(true);
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) {
    return <LagrangePortalFallback skipIntro={skipIntro} onEnterUniverse={onEnterUniverse} onPrefetch={onPrefetch} />;
  }

  const hintHandlers = (t: Target) => ({
    onMouseEnter: () => apiRef.current?.hover(t),
    onMouseLeave: () => apiRef.current?.hover(null),
    onFocus: () => apiRef.current?.hover(t),
    onBlur: () => apiRef.current?.hover(null),
    onClick: () => apiRef.current?.enter(t)
  });

  const hintStyle = (t: Target): React.CSSProperties => ({
    opacity: hovered === t ? 1 : 0,
    pointerEvents: hovered === t ? 'auto' : 'none',
    transition: 'opacity 180ms cubic-bezier(0.23,1,0.32,1)'
  });

  const hintText =
    'flex items-center gap-2.5 whitespace-nowrap text-[12.5px] tracking-[0.18em] text-[#C9CFDA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8E97A8]';

  return (
    <div
      ref={containerRef}
      role="region"
      className="relative h-[100dvh] w-full select-none overflow-hidden"
      style={{ backgroundColor: 'var(--portal-bg)', touchAction: 'manipulation' }}
      aria-label="拉格朗日双星门户"
    >
      <div ref={mountRef} className="absolute inset-0" />

      {/* 边缘暗角：轻度收拢注意力，同时保留四周星辰层次 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 62%, rgba(5,7,13,0.36) 100%)' }}
      />

      <p className="sr-only">
        双星门户：Tab 键选择星球并回车进入对应宇宙；悬停星球会使时间减速并在底边显示一行提示。任意点击或按键可跳过序幕。
      </p>

      {/* 四幕开场：第二幕「物理」+ 英文，第三幕副标题（各自彻底淡出，只留双星） */}
      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
        <div ref={titleLockRef} className="px-6 text-center" style={{ opacity: 0, visibility: 'hidden' }}>
          <h1
            className="font-song m-0 text-[clamp(64px,11vw,120px)] font-medium text-[#F4EFE4]"
            style={{ letterSpacing: '0.08em', textIndent: '0.08em', textShadow: '0 1px 24px rgba(5,7,13,0.9)' }}
          >
            物理
          </h1>
          <div
            ref={lagrangeRef}
            className="mt-[10px] text-[12px] font-medium text-[#AEB6C4]"
            style={{ letterSpacing: '0.62em', textIndent: '0.62em' }}
          >
            PHYSICS · LAGRANGE
          </div>
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <div
            ref={subRef}
            className="font-song px-6 text-center text-[clamp(24px,3.2vw,44px)] font-normal leading-relaxed text-[#F0ECE2]"
            style={{
              opacity: 0,
              visibility: 'hidden',
              letterSpacing: '0.24em',
              textIndent: '0.24em',
              textShadow: '0 2px 28px rgba(5,7,13,0.92)'
            }}
          >
            物理，看见世界的工具。
          </div>
        </div>
      </div>

      {/* 底边单行极简提示：仅悬停/聚焦某星时浮现，不悬停时 100% 纯净无字 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex justify-center">
        <button
          type="button"
          aria-label="进入星球 A · 探索与高阶物理宇宙"
          className={`absolute ${hintText}`}
          style={hintStyle('planet-a')}
          {...hintHandlers('planet-a')}
        >
          <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ backgroundColor: '#F4EFE4', boxShadow: '0 0 8px rgba(244,239,228,0.6)' }} />
          星 A · 探索与高阶物理宇宙
        </button>
        <button
          type="button"
          aria-label="进入星球 B · 中国初高中应试精研"
          className={`absolute ${hintText}`}
          style={hintStyle('planet-b')}
          {...hintHandlers('planet-b')}
        >
          <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ backgroundColor: '#DCE3EA', boxShadow: '0 0 8px rgba(159,212,228,0.6)' }} />
          星 B · 中国初高中应试精研
        </button>
      </div>

      {/* 俯冲终点：目标宇宙底色（--bg）无缝衔接，零闪白 */}
      <div ref={overlayRef} className="pointer-events-none absolute inset-0" style={{ opacity: 0 }} />
    </div>
  );
};

export default LagrangePortal3D;
