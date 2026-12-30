import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Library, Search, X } from 'lucide-react';
import type { DomainLaneId, EraId, HistoricalEvent, HistoricalFigure, KnowledgeAtom } from '../../types/lagrange';
import { ATOMS, DOMAIN_LANES, ERAS, EVENTS, FIGURES } from '../../data';
import FigurePortrait from '../shared/FigurePortrait';
import EventPhoto from '../shared/EventPhoto';
import BinaryCompass from '../shared/BinaryCompass';
import ThemeCustomizer from '../shared/ThemeCustomizer';
import type { AtmosphereId, ThemeConfig } from '../../lib/theme';

const ATLAS_BG: Record<AtmosphereId, string> = {
  obsidian: '#09090B',
  ivory: '#F6F5F0',
  midnight: '#0A0F0D'
};

type ThreeNS = typeof import('three');
type Gsap = typeof import('gsap')['gsap'];
type GsapTimeline = ReturnType<Gsap['timeline']>;
type OrbitControlsNS = typeof import('three/examples/jsm/controls/OrbitControls.js');
type EffectComposerNS = typeof import('three/examples/jsm/postprocessing/EffectComposer.js');
type RenderPassNS = typeof import('three/examples/jsm/postprocessing/RenderPass.js');
type UnrealBloomPassNS = typeof import('three/examples/jsm/postprocessing/UnrealBloomPass.js');
type OutputPassNS = typeof import('three/examples/jsm/postprocessing/OutputPass.js');

/* ────────────────────────────────────────────────────────────────
 * 方案 A · 螺旋星系物理星海
 * 5 条旋臂 ↔ DOMAIN_LANES；径向由内向外 ↔ ERAS（古代在星核，现代在外臂）。
 * 42 原子亮星（双星环）+ 24 大师暖金星 + 30 事件小星 + ~1600 矿物星尘。
 * 极慢自转 0.014 rad/s；拖转/缩放/悬停即暂停。默认零常驻文字。
 * ──────────────────────────────────────────────────────────────── */
const TAU = Math.PI * 2;
const R_IN = 2.0;          // 星核内缘（古代）
const R_OUT = 15.2;        // 外臂尽头（当代前沿）
const WIND = 1.95;         // 对数旋臂缠绕系数
const SPIN_RATE = 0.014;   // rad/s，约 449s 一周
const DUST_N = 1600;
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/** 纪元径向权重：与旧版时间长河同一套权重，改为映射到半径 */
const ERA_WEIGHTS: Record<EraId, number> = {
  ancient: 1.05,
  'scientific-rev': 1.15,
  'classical-gold': 1.0,
  'relativity-quantum': 1.25,
  'modern-frontier': 1.55
};
const TOTAL_WEIGHT = ERAS.reduce((s, e) => s + ERA_WEIGHTS[e.id], 0);

function yearFraction(year: number): number {
  let acc = 0;
  for (const era of ERAS) {
    const w = ERA_WEIGHTS[era.id];
    if (year <= era.yearEnd || era.id === ERAS[ERAS.length - 1].id) {
      const span = Math.max(1, era.yearEnd - era.yearStart);
      const f = Math.min(1, Math.max(0, (year - era.yearStart) / span));
      return (acc + w * f) / TOTAL_WEIGHT;
    }
    acc += w;
  }
  return 1;
}

const radiusForYear = (year: number): number => R_IN + (R_OUT - R_IN) * yearFraction(year);
const laneIndex = (domain: DomainLaneId): number => Math.max(0, DOMAIN_LANES.findIndex((l) => l.id === domain));
const spiralAngle = (li: number, r: number): number =>
  (li * TAU) / DOMAIN_LANES.length + WIND * Math.log(Math.max(r, R_IN * 0.55) / R_IN);

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── 矿物色字典：与全站语义色同源，低饱和、零霓虹 ── */
const DOMAIN_HEX: Record<DomainLaneId, { light: string; dark: string }> = {
  'mechanics-action': { light: '#9A6B1F', dark: '#C8A86B' },
  'field-em-optics': { light: '#1E6F5C', dark: '#76B39D' },
  'thermo-stat': { light: '#B83B2A', dark: '#D47B6A' },
  'relativity-gravity': { light: '#235A8C', dark: '#7FA8CE' },
  'quantum-frontier': { light: '#634A8C', dark: '#A594C8' }
};
const FIGURE_HEX = { light: '#8A6524', dark: '#D9B87C' };
const EVENT_HEX = { light: '#57554E', dark: '#A7A49B' };
const COPPER_HEX = { light: '#9A6B1F', dark: '#C8A86B' };
const NEUTRAL_HEX = { light: '#3F3E3A', dark: '#C4C1B8' };

function starHex(kind: 'atom' | 'figure' | 'event', domain: DomainLaneId, dark: boolean): string {
  if (kind === 'figure') return dark ? FIGURE_HEX.dark : FIGURE_HEX.light;
  if (kind === 'event') return dark ? EVENT_HEX.dark : EVENT_HEX.light;
  return dark ? DOMAIN_HEX[domain].dark : DOMAIN_HEX[domain].light;
}

const LANE_TITLE = new Map(DOMAIN_LANES.map((l) => [l.id, l.title]));

/* ── 纯数据布局：3D 场景与无 WebGL 兜底共用同一套星位 ── */
interface LayoutStar {
  key: string;
  kind: 'atom' | 'figure' | 'event';
  id: string;
  domain: DomainLaneId;
  x: number;
  y: number;
  z: number;
  label: string;
  atom?: KnowledgeAtom;
  figure?: HistoricalFigure;
  event?: HistoricalEvent;
}
interface DustMote {
  x: number;
  y: number;
  z: number;
  arm: number;
  mix: number;
  bright: number;
  size: number;
  phase: number;
}
interface GalaxyLayout {
  stars: LayoutStar[];
  dust: DustMote[];
  segments: [string, string][];
  ringRadii: number[];
}

function buildLayout(): GalaxyLayout {
  const rng = mulberry32(20260214);
  const gauss = (): number => (rng() + rng() + rng() - 1.5) / 1.5;
  const stars: LayoutStar[] = [];

  const place = (
    kind: LayoutStar['kind'],
    id: string,
    domain: DomainLaneId,
    year: number,
    spread: { r: number; a: number; y: number },
    label: string,
    payload: Partial<Pick<LayoutStar, 'atom' | 'figure' | 'event'>>
  ): LayoutStar => {
    const li = laneIndex(domain);
    const r = Math.min(R_OUT * 1.04, Math.max(R_IN * 0.82, radiusForYear(year) + (rng() * 2 - 1) * spread.r));
    const th = spiralAngle(li, r) + (rng() * 2 - 1) * spread.a;
    const thick = 0.5 * Math.exp(-r / 5.5) + 0.14;
    const s: LayoutStar = {
      key: `${kind}:${id}`,
      kind,
      id,
      domain,
      x: r * Math.cos(th),
      y: gauss() * thick * spread.y,
      z: r * Math.sin(th),
      label,
      ...payload
    };
    stars.push(s);
    return s;
  };

  for (const a of ATOMS) {
    place('atom', a.id, a.domain, a.year, { r: 0.36, a: 0.11, y: 0.9 },
      `${a.yearLabel} · ${a.title} · ${LANE_TITLE.get(a.domain) ?? ''}`, { atom: a });
  }
  for (const f of FIGURES) {
    const era = ERAS.find((e) => e.id === f.era);
    const midYear = era ? (era.yearStart + era.yearEnd) / 2 : 1900;
    place('figure', f.id, f.domain, midYear, { r: 0.65, a: 0.16, y: 1.15 },
      `${f.years} · ${f.name} · ${LANE_TITLE.get(f.domain) ?? ''}`, { figure: f });
  }
  for (const ev of EVENTS) {
    place('event', ev.id, ev.domain, ev.year, { r: 0.55, a: 0.14, y: 1.05 },
      `${ev.yearLabel} · ${ev.title} · ${LANE_TITLE.get(ev.domain) ?? ''}`, { event: ev });
  }

  /* 确定性 3D 最小间距松弛：保证 96 颗星辰及双星环绝不重合，同时保留 5 旋臂秩序 */
  const clearance = (s: LayoutStar): number =>
    s.kind === 'atom'
      ? s.atom?.labKind === '3d'
        ? 0.78
        : 0.62
      : s.kind === 'figure'
        ? 0.58
        : 0.42;

  for (let iter = 0; iter < 90; iter++) {
    let moved = false;
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      const ra = clearance(a);
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j];
        const minDist = ra + clearance(b) + 0.28;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dz = b.z - a.z;
        let distSq = dx * dx + dy * dy + dz * dz;
        if (distSq >= minDist * minDist) continue;
        moved = true;
        if (distSq < 1e-6) {
          const ang = ((i * 37 + j * 17) % 360) * (Math.PI / 180);
          dx = Math.cos(ang) * 0.01;
          dy = ((i + j) % 2 === 0 ? 1 : -1) * 0.004;
          dz = Math.sin(ang) * 0.01;
          distSq = dx * dx + dy * dy + dz * dz;
        }
        const dist = Math.sqrt(distSq);
        const push = (minDist - dist) * 0.52;
        const nx = dx / dist;
        const ny = dy / dist;
        const nz = dz / dist;
        // 优先在星盘 XZ 平面舒展开，Y 轴辅以柔和纵深错落
        a.x -= nx * push;
        a.y -= ny * push * 0.42;
        a.z -= nz * push;
        b.x += nx * push;
        b.y += ny * push * 0.42;
        b.z += nz * push;
      }
    }
    for (const s of stars) {
      const r = Math.hypot(s.x, s.z);
      const minR = R_IN * 0.78;
      const maxR = R_OUT * 1.1;
      if (r > 1e-5 && (r < minR || r > maxR)) {
        const targetR = r < minR ? minR : maxR;
        const scale = targetR / r;
        s.x *= scale;
        s.z *= scale;
      }
      if (s.y > 1.45) s.y = 1.45;
      else if (s.y < -1.45) s.y = -1.45;
    }
    if (!moved) break;
  }

  /* 星尘：沿 5 臂对数螺旋散布 + 16% 核球/晕族弥散 */
  const dust: DustMote[] = [];
  for (let i = 0; i < DUST_N; i++) {
    const arm = i % DOMAIN_LANES.length;
    let r: number;
    let th: number;
    if (rng() < 0.16) {
      r = Math.pow(rng(), 1.6) * R_OUT * 0.92;
      th = rng() * TAU;
    } else {
      r = R_IN * 0.5 + Math.pow(rng(), 0.72) * (R_OUT * 1.06 - R_IN * 0.5);
      const scatter = 0.1 + 0.3 * (r / R_OUT);
      th = spiralAngle(arm, r) + gauss() * scatter;
    }
    const thick = 0.5 * Math.exp(-r / 5.5) + 0.14;
    dust.push({
      x: r * Math.cos(th),
      y: gauss() * thick * 1.25,
      z: r * Math.sin(th),
      arm,
      mix: rng() * 0.55,
      bright: 0.45 + rng() * 0.5,
      size: (0.6 + rng() * 1.3) * (r < 2.6 ? 1.3 : 1),
      phase: rng() * TAU
    });
  }

  /* 星座连线：leadsTo（原子→原子）+ relatedAtomIds（大师→原子），去重 */
  const byId = new Map(stars.map((s) => [s.key, s]));
  const seen = new Set<string>();
  const segments: [string, string][] = [];
  const link = (a: string, b: string) => {
    if (!byId.has(a) || !byId.has(b) || a === b) return;
    const dedupe = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (seen.has(dedupe)) return;
    seen.add(dedupe);
    segments.push([a, b]);
  };
  for (const a of ATOMS) for (const t of a.leadsTo) link(`atom:${a.id}`, `atom:${t}`);
  for (const f of FIGURES) for (const t of f.relatedAtomIds) link(`figure:${f.id}`, `atom:${t}`);

  /* 3 道淡铜纪元同心环：黄金时代 / 相对论量子 / 当代前沿 的外缘 */
  const ringRadii = ERAS.slice(2).map((e) => radiusForYear(e.yearStart));

  return { stars, dust, segments, ringRadii };
}

const LAYOUT = buildLayout();
const STAR_BY_KEY = new Map(LAYOUT.stars.map((s) => [s.key, s]));

type FilterId = 'all' | DomainLaneId | 'figures' | 'lab3d';
const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: '全部' },
  ...DOMAIN_LANES.map((l) => ({ id: l.id as FilterId, label: l.title })),
  { id: 'figures', label: '大师' },
  { id: 'lab3d', label: '3D 实验' }
];

function filterMatches(s: LayoutStar, filter: FilterId): boolean {
  if (filter === 'all') return true;
  if (filter === 'figures') return s.kind === 'figure';
  if (filter === 'lab3d') return s.kind === 'atom' && s.atom?.labKind === '3d';
  return s.domain === filter;
}

/* ── 星尘点精灵着色器：低亮度微闪，绝不刺眼 ── */
const DUST_VERT = /* glsl */ `
attribute float aSize;
attribute float aPhase;
attribute vec3 aColor;
uniform float uTime;
uniform float uScale;
varying vec3 vColor;
varying float vTw;
void main() {
  vColor = aColor;
  vTw = 0.82 + 0.18 * sin(uTime * 0.6 + aPhase);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uScale * (26.0 / -mv.z), 0.8, 16.0);
  gl_Position = projectionMatrix * mv;
}
`;
const DUST_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vTw;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.06, d);
  gl_FragColor = vec4(vColor, a * vTw * uOpacity);
  #include <colorspace_fragment>
}
`;

export interface StarMapAtlasProps {
  /** 深链 #/a/atlas?figure=ID 时直接展开传记 */
  figureId?: string | null;
  theme?: ThemeConfig;
  onThemeChange?: (next: ThemeConfig) => void;
  preload?: (universe: 'planet-a' | 'planet-b') => void;
}

interface AtlasApi {
  setTheme: (theme: ThemeConfig) => void;
  setFilter: (filter: FilterId) => void;
  focusFigure: (id: string) => void;
  flyToAtom: (id: string) => void;
  setBioOpen: (open: boolean) => void;
}

interface StarRec {
  layout: LayoutStar;
  group: import('three').Group;
  spinGroup: import('three').Group | null;
  coreMat: import('three').MeshBasicMaterial;
  haloMat: import('three').SpriteMaterial | null;
  ringMats: import('three').MeshBasicMaterial[];
  hotzone: import('three').Mesh;
  hotBase: number;
  haloBase: number;
  ringBase: number;
  baseColor: import('three').Color;
  ringColor: import('three').Color;
  lift: number;
  focus: number;
}

/**
 * 3D 物理星海（全屏螺旋星系）。
 * 冷曜石墨 / 暗绿石板呈深空矿物星象仪；策展素纸呈宣纸深墨星象仪。
 * UnrealBloomPass(0.2, 0.4, 0.86) 异常安全回退直接渲染；无 WebGL 退化静态 SVG 星图。
 * 卸载完整 dispose（几何/材质/纹理/后处理/控制器/监听器/GSAP）。
 */
export const StarMapAtlas: React.FC<StarMapAtlasProps> = ({
  figureId = null,
  theme = { atmosphere: 'obsidian' },
  onThemeChange,
  preload
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<AtlasApi | null>(null);
  const pendingFocusRef = useRef<string | null>(null);
  const bioCloseRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const catalogBtnRef = useRef<HTMLButtonElement | null>(null);

  const [failed, setFailed] = useState(false);
  const [plate, setPlate] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterId>('all');
  const [bio, setBio] = useState<HistoricalFigure | null>(() => FIGURES.find((f) => f.id === figureId) ?? null);
  const [bioClosing, setBioClosing] = useState(false);
  const [activeEvent, setActiveEvent] = useState<HistoricalEvent | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogClosing, setCatalogClosing] = useState(false);
  const [query, setQuery] = useState('');

  const go = useCallback((hash: string) => {
    window.location.hash = hash;
  }, []);

  const openFigure = useCallback((f: HistoricalFigure) => {
    setCatalogOpen(false);
    setCatalogClosing(false);
    setActiveEvent(null);
    setBio(f);
    setBioClosing(false);
    if (apiRef.current) apiRef.current.focusFigure(f.id);
    else pendingFocusRef.current = f.id;
  }, []);

  const openEvent = useCallback((ev: HistoricalEvent) => {
    setCatalogOpen(false);
    setCatalogClosing(false);
    setBio(null);
    setBioClosing(false);
    setActiveEvent(ev);
  }, []);

  const cbRef = useRef({ go, openFigure, openEvent, onHover: (label: string | null) => setPlate(label) });
  cbRef.current = { go, openFigure, openEvent, onHover: (label) => setPlate(label) };
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const filterRef = useRef(filter);
  filterRef.current = filter;

  const pickAtom = useCallback((id: string) => {
    setCatalogOpen(false);
    setCatalogClosing(false);
    if (apiRef.current) apiRef.current.flyToAtom(id);
    else go(`#/a/${id}`);
  }, [go]);

  const closeBio = useCallback(() => setBioClosing(true), []);
  const closeCatalog = useCallback(() => {
    setCatalogClosing(true);
  }, []);

  /* 深链 figure：展开传记并排队镜头对焦（场景异步就绪后消费） */
  useEffect(() => {
    const f = figureId ? FIGURES.find((x) => x.id === figureId) ?? null : null;
    if (f) openFigure(f);
    else {
      setBio(null);
      setBioClosing(false);
      apiRef.current?.setBioOpen(false);
    }
  }, [figureId, openFigure]);

  /* Esc 关闭传记 / 目录 */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setBioClosing(true);
        setActiveEvent(null);
        setCatalogClosing(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (bio && !bioClosing) bioCloseRef.current?.focus();
  }, [bio, bioClosing]);
  useEffect(() => {
    if (catalogOpen && !catalogClosing) searchRef.current?.focus();
  }, [catalogOpen, catalogClosing]);

  /* 主题 / 筛选 → 场景 API */
  useEffect(() => {
    apiRef.current?.setTheme(theme);
  }, [theme]);
  useEffect(() => {
    apiRef.current?.setFilter(filter);
  }, [filter]);
  useEffect(() => {
    apiRef.current?.setBioOpen((Boolean(bio) && !bioClosing) || Boolean(activeEvent));
  }, [bio, bioClosing, activeEvent]);

  /* ── 3D 场景：动态导入 + 异常安全回退 ── */
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | null = null;

    const initScene = (
      Three: ThreeNS,
      gsap: Gsap,
      OC: OrbitControlsNS,
      EC: EffectComposerNS,
      RP: RenderPassNS,
      UB: UnrealBloomPassNS,
      OP: OutputPassNS
    ): (() => void) => {
      const container = containerRef.current;
      const mount = mountRef.current;
      if (!container || !mount) return () => undefined;

      let atmosphere: AtmosphereId = themeRef.current.atmosphere;
      let dark = atmosphere !== 'ivory';

      /* ── 渲染器 / 场景 / 相机 / 控制器 ── */
      const renderer = new Three.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = Three.NoToneMapping;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      mount.appendChild(renderer.domElement);

      const scene = new Three.Scene();
      const bgColor = new Three.Color(ATLAS_BG[atmosphere]);
      scene.background = bgColor;

      const camera = new Three.PerspectiveCamera(42, 1, 0.1, 240);
      const controls = new OC.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.enablePan = false;
      controls.rotateSpeed = 0.55;
      controls.zoomSpeed = 0.8;
      controls.minDistance = 2.5;
      controls.maxDistance = 80;
      controls.minPolarAngle = 0.12;
      controls.maxPolarAngle = 1.52;

      let overviewDist = 26;
      const placeOverview = () => {
        camera.position.set(0, overviewDist * 0.56, overviewDist * 0.83);
        controls.target.set(0, 0, 0);
        controls.update();
      };

      const galaxy = new Three.Group();
      scene.add(galaxy);

      /* ── 柔和光晕纹理（星体大气 / 星核辉光种子） ── */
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

      /* ── ~1600 颗低饱和矿物星尘 ── */
      const dustPos = new Float32Array(DUST_N * 3);
      const dustSize = new Float32Array(DUST_N);
      const dustPhase = new Float32Array(DUST_N);
      const dustCol = new Float32Array(DUST_N * 3);
      LAYOUT.dust.forEach((m, i) => {
        dustPos[i * 3] = m.x;
        dustPos[i * 3 + 1] = m.y;
        dustPos[i * 3 + 2] = m.z;
        dustSize[i] = m.size;
        dustPhase[i] = m.phase;
      });
      const dustGeo = new Three.BufferGeometry();
      dustGeo.setAttribute('position', new Three.BufferAttribute(dustPos, 3));
      dustGeo.setAttribute('aSize', new Three.BufferAttribute(dustSize, 1));
      dustGeo.setAttribute('aPhase', new Three.BufferAttribute(dustPhase, 1));
      dustGeo.setAttribute('aColor', new Three.BufferAttribute(dustCol, 3));
      const dustMat = new Three.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.8 },
          uScale: { value: renderer.getPixelRatio() }
        },
        vertexShader: DUST_VERT,
        fragmentShader: DUST_FRAG,
        transparent: true,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const dust = new Three.Points(dustGeo, dustMat);
      dust.frustumCulled = false;
      dust.renderOrder = -1;
      galaxy.add(dust);

      /* ── 3 道淡铜纪元同心环 + 仪器刻度 ── */
      const eraRingMats: import('three').LineBasicMaterial[] = [];
      for (const r of LAYOUT.ringRadii) {
        const pts: import('three').Vector3[] = [];
        for (let i = 0; i < 160; i++) {
          const a = (i / 160) * TAU;
          pts.push(new Three.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
        }
        const mat = new Three.LineBasicMaterial({ color: COPPER_HEX.dark, transparent: true, opacity: 0.14, depthWrite: false });
        const loop = new Three.LineLoop(new Three.BufferGeometry().setFromPoints(pts), mat);
        loop.renderOrder = -1;
        galaxy.add(loop);
        eraRingMats.push(mat);
      }
      const tickVerts: number[] = [];
      for (const r of LAYOUT.ringRadii) {
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * TAU;
          const len = i % 6 === 0 ? 0.22 : 0.11;
          tickVerts.push(Math.cos(a) * r, 0, Math.sin(a) * r, Math.cos(a) * (r + len), 0, Math.sin(a) * (r + len));
        }
      }
      const tickGeo = new Three.BufferGeometry();
      tickGeo.setAttribute('position', new Three.BufferAttribute(Float32Array.from(tickVerts), 3));
      const tickMat = new Three.LineBasicMaterial({ color: COPPER_HEX.dark, transparent: true, opacity: 0.1, depthWrite: false });
      const ticks = new Three.LineSegments(tickGeo, tickMat);
      ticks.renderOrder = -1;
      galaxy.add(ticks);

      /* ── 星核辉光：低透明度，经 Bloom 柔化，绝不眩目 ── */
      const coreMat = new Three.SpriteMaterial({
        map: glowTex,
        color: '#FFE9C4',
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const coreGlow = new Three.Sprite(coreMat);
      coreGlow.scale.setScalar(6.5);
      coreGlow.renderOrder = -2;
      galaxy.add(coreGlow);

      /* ── 96 颗星辰：42 原子（双星环）+ 24 大师（暖金）+ 30 事件（小星） ── */
      const atomCoreGeo = new Three.SphereGeometry(0.17, 20, 14);
      const figureCoreGeo = new Three.SphereGeometry(0.21, 20, 14);
      const eventGeo = new Three.OctahedronGeometry(0.095);
      const ring1Geo = new Three.TorusGeometry(0.42, 0.0085, 8, 110);
      const ring2Geo = new Three.TorusGeometry(0.56, 0.006, 8, 120);
      const beadGeo = new Three.SphereGeometry(0.035, 8, 6);
      const hotGeo = new Three.SphereGeometry(1, 12, 8);
      const hotMat = new Three.MeshBasicMaterial({ visible: false });

      const recs: StarRec[] = [];
      const byKey = new Map<string, StarRec>();
      const hotzones: import('three').Mesh[] = [];
      const tmpColor = new Three.Color();

      LAYOUT.stars.forEach((s, idx) => {
        const group = new Three.Group();
        group.position.set(s.x, s.y, s.z);
        const coreMatStar = new Three.MeshBasicMaterial({
          color: starHex(s.kind, s.domain, dark),
          transparent: true,
          opacity: 1,
          depthWrite: false
        });
        const core = new Three.Mesh(
          s.kind === 'atom' ? atomCoreGeo : s.kind === 'figure' ? figureCoreGeo : eventGeo,
          coreMatStar
        );
        core.renderOrder = 2;
        group.add(core);

        let haloMat: import('three').SpriteMaterial | null = null;
        if (s.kind !== 'event') {
          haloMat = new Three.SpriteMaterial({
            map: glowTex,
            color: starHex(s.kind, s.domain, dark),
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
            blending: Three.AdditiveBlending
          });
          const halo = new Three.Sprite(haloMat);
          halo.scale.setScalar(s.kind === 'atom' ? 1.3 : 1.5);
          halo.renderOrder = 1;
          group.add(halo);
        }

        let spinGroup: import('three').Group | null = null;
        const ringMats: import('three').MeshBasicMaterial[] = [];
        if (s.kind === 'atom') {
          spinGroup = new Three.Group();
          spinGroup.rotation.z = (idx % 5) * 0.12;
          const r1Mat = new Three.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.5, depthWrite: false });
          const r2Mat = new Three.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.38, depthWrite: false });
          const ring1 = new Three.Mesh(ring1Geo, r1Mat);
          ring1.rotation.x = Math.PI / 2 + 0.32;
          ring1.renderOrder = 2;
          const ring2 = new Three.Mesh(ring2Geo, r2Mat);
          ring2.rotation.x = Math.PI / 2 - 0.55;
          ring2.rotation.y = 0.5;
          ring2.renderOrder = 2;
          const bead = new Three.Mesh(beadGeo, r2Mat);
          bead.position.set(0.56, 0, 0);
          bead.renderOrder = 2;
          ring2.add(bead);
          spinGroup.add(ring1, ring2);
          group.add(spinGroup);
          ringMats.push(r1Mat, r2Mat);
        }

        const hotBase = s.kind === 'atom' ? 0.66 : s.kind === 'figure' ? 0.62 : 0.44;
        const hotzone = new Three.Mesh(hotGeo, hotMat);
        hotzone.scale.setScalar(hotBase);
        hotzone.userData.key = s.key;
        group.add(hotzone);
        hotzones.push(hotzone);

        galaxy.add(group);
        const rec: StarRec = {
          layout: s,
          group,
          spinGroup,
          coreMat: coreMatStar,
          haloMat,
          ringMats,
          hotzone,
          hotBase,
          haloBase: s.kind === 'atom' ? 0.16 : 0.2,
          ringBase: 0.5,
          baseColor: new Three.Color(starHex(s.kind, s.domain, dark)),
          ringColor: new Three.Color(),
          lift: 0,
          focus: 1
        };
        recs.push(rec);
        byKey.set(s.key, rec);
      });

      /* ── 极细半透明星座连线（leadsTo / relatedAtomIds），顶点色驱动悬停提亮 ── */
      const segCount = LAYOUT.segments.length;
      const segPos = new Float32Array(segCount * 6);
      const segCol = new Float32Array(segCount * 6);
      const adjacency = new Map<string, Set<string>>();
      LAYOUT.segments.forEach(([a, b], i) => {
        const sa = STAR_BY_KEY.get(a);
        const sb = STAR_BY_KEY.get(b);
        if (!sa || !sb) return;
        segPos[i * 6] = sa.x;
        segPos[i * 6 + 1] = sa.y;
        segPos[i * 6 + 2] = sa.z;
        segPos[i * 6 + 3] = sb.x;
        segPos[i * 6 + 4] = sb.y;
        segPos[i * 6 + 5] = sb.z;
        if (!adjacency.has(a)) adjacency.set(a, new Set());
        if (!adjacency.has(b)) adjacency.set(b, new Set());
        adjacency.get(a)?.add(b);
        adjacency.get(b)?.add(a);
      });
      const segGeo = new Three.BufferGeometry();
      segGeo.setAttribute('position', new Three.BufferAttribute(segPos, 3));
      segGeo.setAttribute('color', new Three.BufferAttribute(segCol, 3));
      const segMat = new Three.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: Three.AdditiveBlending
      });
      const constellation = new Three.LineSegments(segGeo, segMat);
      constellation.frustumCulled = false;
      constellation.renderOrder = 0;
      galaxy.add(constellation);

      /* ── 后处理：UnrealBloomPass(0.2, 0.4, 0.86)，异常/0 尺寸安全回退直接渲染 ── */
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
          const bp = new UB.UnrealBloomPass(new Three.Vector2(drawSize.x, drawSize.y), 0.2, 0.4, 0.86);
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
      let spin = 0;
      let dragging = false;
      let hoverKey: string | null = null;
      let connected = new Set<string>();
      let flying = false;
      let bioOpen = false;
      let filter: FilterId = filterRef.current;
      let dustTime = 0;
      let dirty = true;
      let inView = true;
      let docHidden = false;
      let camTl: GsapTimeline | null = null;
      let flyTl: GsapTimeline | null = null;
      const overlayProxy = { o: 0 };
      const highlight = new Three.Color(dark ? '#FFF4E2' : '#141413');
      const lineBase = new Three.Color();
      const raycaster = new Three.Raycaster();
      const ndc = new Three.Vector2();
      const worldTmp = new Three.Vector3();

      const refreshLines = () => {
        const hoverRec = hoverKey ? byKey.get(hoverKey) : null;
        for (let i = 0; i < segCount; i++) {
          const [a, b] = LAYOUT.segments[i];
          let c = lineBase;
          if (hoverRec && (a === hoverKey || b === hoverKey)) {
            tmpColor.copy(hoverRec.baseColor).multiplyScalar(dark ? 0.8 : 0.9);
            c = tmpColor;
          } else if (filter !== 'all') {
            const sa = STAR_BY_KEY.get(a);
            const sb = STAR_BY_KEY.get(b);
            const keep = sa && sb && filterMatches(sa, filter) && filterMatches(sb, filter);
            tmpColor.copy(lineBase).multiplyScalar(keep ? 1 : 0.35);
            c = tmpColor;
          }
          segCol[i * 6] = c.r;
          segCol[i * 6 + 1] = c.g;
          segCol[i * 6 + 2] = c.b;
          segCol[i * 6 + 3] = c.r;
          segCol[i * 6 + 4] = c.g;
          segCol[i * 6 + 5] = c.b;
        }
        segGeo.attributes.color.needsUpdate = true;
      };

      /* ── 全站氛围换色：冷曜石墨 / 策展素纸 / 暗绿石板，直接映射精确底色避免 CSS 变量竞态 ── */
      const applyPalette = () => {
        bgColor.set(ATLAS_BG[atmosphere]);
        highlight.set(dark ? '#FFF4E2' : '#141413');
        dustMat.blending = dark ? Three.AdditiveBlending : Three.NormalBlending;
        dustMat.uniforms.uOpacity.value = dark ? 0.8 : 0.38;
        dustMat.needsUpdate = true;
        const neutral = new Three.Color(dark ? NEUTRAL_HEX.dark : NEUTRAL_HEX.light);
        LAYOUT.dust.forEach((m, i) => {
          const lane = DOMAIN_LANES[m.arm % DOMAIN_LANES.length];
          tmpColor.set(dark ? DOMAIN_HEX[lane.id].dark : DOMAIN_HEX[lane.id].light).lerp(neutral, m.mix);
          if (dark) tmpColor.multiplyScalar(m.bright);
          dustCol[i * 3] = tmpColor.r;
          dustCol[i * 3 + 1] = tmpColor.g;
          dustCol[i * 3 + 2] = tmpColor.b;
        });
        dustGeo.attributes.aColor.needsUpdate = true;

        for (const rec of recs) {
          const hex = starHex(rec.layout.kind, rec.layout.domain, dark);
          rec.baseColor.set(hex);
          rec.ringColor.set(hex).lerp(highlight, dark ? 0.3 : 0.12);
          if (rec.haloMat) {
            rec.haloMat.color.set(hex);
            rec.haloMat.blending = dark ? Three.AdditiveBlending : Three.NormalBlending;
            rec.haloMat.needsUpdate = true;
          }
        }
        for (const mat of eraRingMats) {
          mat.color.set(dark ? COPPER_HEX.dark : COPPER_HEX.light);
          mat.opacity = dark ? 0.14 : 0.24;
        }
        tickMat.color.set(dark ? COPPER_HEX.dark : COPPER_HEX.light);
        tickMat.opacity = dark ? 0.1 : 0.18;
        coreMat.color.set(dark ? '#FFE9C4' : '#C8A86B');
        coreMat.opacity = dark ? 0.12 : 0.04;
        coreMat.blending = dark ? Three.AdditiveBlending : Three.NormalBlending;
        coreMat.needsUpdate = true;

        segMat.blending = dark ? Three.AdditiveBlending : Three.NormalBlending;
        segMat.opacity = dark ? 0.9 : 0.26;
        segMat.needsUpdate = true;
        if (dark) {
          lineBase.set('#8A7A5E').multiplyScalar(0.18);
        } else {
          lineBase.set('#5E5C56');
        }
        refreshLines();
        if (bloomPass) bloomPass.enabled = dark;
        dirty = true;
      };
      applyPalette();

      /* ── 悬停：提亮星体与相连星座线，暂停自转，底部浮现铭条 ── */
      const setHover = (key: string | null) => {
        if (hoverKey === key) return;
        hoverKey = key;
        connected = key ? adjacency.get(key) ?? new Set<string>() : new Set<string>();
        refreshLines();
        renderer.domElement.style.cursor = key ? 'pointer' : 'default';
        cbRef.current.onHover(key ? STAR_BY_KEY.get(key)?.label ?? null : null);
        dirty = true;
      };

      const pick = (clientX: number, clientY: number): string | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(hotzones, false);
        return hits.length ? (hits[0].object.userData.key as string) : null;
      };

      /* ── 运镜 ── */
      const applyOverlay = () => {
        const overlay = overlayRef.current;
        if (overlay) overlay.style.opacity = String(overlayProxy.o);
        dirty = true;
      };
      const stopCam = () => {
        camTl?.kill();
        camTl = null;
        flyTl?.kill();
        flyTl = null;
        flying = false;
        controls.enabled = true;
        overlayProxy.o = 0;
        applyOverlay();
      };

      const focusCamera = (positions: import('three').Vector3[], fixedDist?: number, panelShift = false) => {
        stopCam();
        if (positions.length === 0) return;
        flying = true;
        controls.enabled = false;
        const centroid = new Three.Vector3();
        for (const p of positions) centroid.add(p);
        centroid.divideScalar(positions.length);
        let boundR = 0;
        for (const p of positions) boundR = Math.max(boundR, p.distanceTo(centroid));
        const dist = fixedDist ?? Math.min(46, Math.max(6, boundR * 2.3 + 1.2));
        const dir = camera.position.clone().sub(controls.target);
        if (dir.lengthSq() < 1e-6) dir.set(0, 0.56, 0.83);
        dir.normalize();
        const endTarget = centroid.clone();
        const endCam = centroid.clone().addScaledVector(dir, dist);
        if (panelShift) {
          const w = container.clientWidth || 1;
          const panelW = Math.min(360, w * 0.88);
          const halfWidth = dist * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect;
          const forward = endTarget.clone().sub(endCam).normalize();
          const right = new Three.Vector3().crossVectors(forward, camera.up).normalize();
          const shift = halfWidth * Math.min(0.5, panelW / w) * 0.9;
          endTarget.addScaledVector(right, shift);
          endCam.addScaledVector(right, shift);
        }
        const dur = reduced ? 0.01 : 0.9;
        camTl = gsap.timeline({
          onComplete: () => {
            flying = false;
            controls.enabled = true;
            dirty = true;
          }
        });
        camTl.to(controls.target, { x: endTarget.x, y: endTarget.y, z: endTarget.z, duration: dur, ease: 'power2.inOut', onUpdate: () => { dirty = true; } }, 0);
        camTl.to(camera.position, { x: endCam.x, y: endCam.y, z: endCam.z, duration: dur, ease: 'power2.inOut' }, 0);
      };

      const setFilter = (f: FilterId) => {
        filter = f;
        refreshLines();
        galaxy.updateMatrixWorld(true);
        if (f === 'all') {
          focusCamera([new Three.Vector3(0, 0, 0)], overviewDist);
        } else {
          const positions = recs
            .filter((rec) => filterMatches(rec.layout, f))
            .map((rec) => rec.group.getWorldPosition(new Three.Vector3()));
          focusCamera(positions);
        }
        dirty = true;
      };

      const focusFigure = (id: string) => {
        const rec = byKey.get(`figure:${id}`);
        if (!rec) return;
        bioOpen = true;
        galaxy.updateMatrixWorld(true);
        focusCamera([rec.group.getWorldPosition(worldTmp.clone())], 4.8, true);
      };

      /* ── 点原子星：GSAP 飞入 ~550ms → 跳 #/a/:id，底色无缝衔接 ── */
      const flyToAtom = (id: string) => {
        const rec = byKey.get(`atom:${id}`);
        if (!rec) {
          cbRef.current.go(`#/a/${id}`);
          return;
        }
        stopCam();
        flying = true;
        controls.enabled = false;
        setHover(null);
        galaxy.updateMatrixWorld(true);
        const world = rec.group.getWorldPosition(new Three.Vector3());
        const dir = camera.position.clone().sub(controls.target);
        if (dir.lengthSq() < 1e-6) dir.set(0, 0.56, 0.83);
        dir.normalize();
        const endCam = world.clone().addScaledVector(dir, 2.6);
        const overlay = overlayRef.current;
        if (overlay) overlay.style.backgroundColor = 'var(--bg)';
        flyTl = gsap.timeline({
          onComplete: () => {
            if (!disposed) cbRef.current.go(`#/a/${id}`);
          }
        });
        if (reduced) {
          flyTl.to(overlayProxy, { o: 1, duration: 0.15, ease: 'none', onUpdate: applyOverlay }, 0);
        } else {
          flyTl.to(controls.target, { x: world.x, y: world.y, z: world.z, duration: 0.55, ease: 'power3.inOut', onUpdate: () => { dirty = true; } }, 0);
          flyTl.to(camera.position, { x: endCam.x, y: endCam.y, z: endCam.z, duration: 0.55, ease: 'power3.inOut' }, 0);
          flyTl.to(overlayProxy, { o: 1, duration: 0.22, ease: 'power2.in', onUpdate: applyOverlay }, 0.33);
        }
      };

      const setTheme = (t: ThemeConfig) => {
        atmosphere = t.atmosphere;
        dark = atmosphere !== 'ivory';
        applyPalette();
      };
      const setBioOpen = (open: boolean) => {
        bioOpen = open;
        dirty = true;
      };

      apiRef.current = { setTheme, setFilter, focusFigure, flyToAtom, setBioOpen };

      /* ── 事件 ── */
      const dom = renderer.domElement;
      let downX = 0;
      let downY = 0;
      const onControlsStart = () => {
        dragging = true;
        setHover(null);
        dirty = true;
      };
      const onControlsEnd = () => {
        dragging = false;
        dirty = true;
      };
      const onPointerMove = (e: PointerEvent) => {
        if (dragging || flying || e.pointerType === 'touch') return;
        setHover(pick(e.clientX, e.clientY));
      };
      const onPointerLeave = () => setHover(null);
      const onPointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
      };
      const onClick = (e: MouseEvent) => {
        if (flying) return;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // 拖转不触发点击
        const key = pick(e.clientX, e.clientY);
        if (!key) return;
        const s = STAR_BY_KEY.get(key);
        if (!s) return;
        if (s.kind === 'atom') flyToAtom(s.id);
        else if (s.kind === 'figure' && s.figure) cbRef.current.openFigure(s.figure);
        else if (s.kind === 'event' && s.event) cbRef.current.openEvent(s.event);
      };
      const onVis = () => {
        docHidden = document.hidden;
        dirty = true;
      };
      controls.addEventListener('start', onControlsStart);
      controls.addEventListener('end', onControlsEnd);
      dom.addEventListener('pointermove', onPointerMove);
      dom.addEventListener('pointerleave', onPointerLeave);
      dom.addEventListener('pointerdown', onPointerDown);
      dom.addEventListener('click', onClick);
      document.addEventListener('visibilitychange', onVis);

      /* ── 尺寸 / ResizeObserver 同步 composer ── */
      let firstResize = true;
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
        dustMat.uniforms.uScale.value = renderer.getPixelRatio();
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        overviewDist = 26 * Math.min(2.1, Math.max(1, 1.5 / camera.aspect));
        if (firstResize) {
          placeOverview();
          firstResize = false;
        }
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
        { threshold: 0.02 }
      );
      io.observe(container);

      /* 深链传记：场景就绪后消费排队对焦 */
      if (pendingFocusRef.current) {
        const id = pendingFocusRef.current;
        pendingFocusRef.current = null;
        focusFigure(id);
      }
      if (filterRef.current !== 'all') setFilter(filterRef.current);

      /* ── 主循环 ── */
      const clock = new Three.Clock();
      const tick = () => {
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!inView || docHidden) return;
        const moved = controls.update();
        if (reduced && !dirty && !moved) return;
        dirty = false;

        // 极慢自转：拖转/缩放/悬停/飞行/传记/筛选聚焦时暂停
        const spinTarget = reduced || dragging || hoverKey || flying || bioOpen || filter !== 'all' ? 0 : SPIN_RATE;
        spin += (spinTarget - spin) * (1 - Math.exp(-dt / 0.35));
        if (!reduced) {
          galaxy.rotation.y += spin * dt;
          dustTime += dt;
        }
        dustMat.uniforms.uTime.value = dustTime;

        const k = reduced ? 1 : 1 - Math.exp(-dt / 0.16);
        const ringSpeed = 0.12 * (spin / SPIN_RATE);
        for (const rec of recs) {
          const isHover = hoverKey === rec.layout.key;
          const targetLift = isHover ? 1 : connected.has(rec.layout.key) ? 0.45 : 0;
          const targetFocus = filterMatches(rec.layout, filter) || isHover ? 1 : 0;
          rec.lift += (targetLift - rec.lift) * k;
          rec.focus += (targetFocus - rec.focus) * k;
          rec.group.scale.setScalar((0.82 + 0.18 * rec.focus) * (1 + 0.22 * rec.lift));
          rec.coreMat.color.copy(rec.baseColor).lerp(highlight, 0.35 * rec.lift);
          rec.coreMat.opacity = 0.16 + 0.84 * rec.focus;
          if (rec.haloMat) rec.haloMat.opacity = dark ? rec.haloBase * rec.focus * (1 + 1.5 * rec.lift) : 0;
          rec.ringMats.forEach((mat, i) => {
            mat.opacity = (i === 0 ? rec.ringBase : rec.ringBase * 0.76) * rec.focus * (1 + 0.9 * rec.lift);
            mat.color.copy(rec.ringColor).lerp(highlight, 0.3 * rec.lift);
          });
          rec.hotzone.scale.setScalar(rec.hotBase * (1 + 0.5 * rec.lift));
          if (rec.spinGroup && !reduced) rec.spinGroup.rotation.y += dt * ringSpeed;
        }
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
        controls.removeEventListener('start', onControlsStart);
        controls.removeEventListener('end', onControlsEnd);
        controls.dispose();
        dom.removeEventListener('pointermove', onPointerMove);
        dom.removeEventListener('pointerleave', onPointerLeave);
        dom.removeEventListener('pointerdown', onPointerDown);
        dom.removeEventListener('click', onClick);
        document.removeEventListener('visibilitychange', onVis);
        camTl?.kill();
        flyTl?.kill();
        composer?.dispose();
        bloomPass?.dispose();
        outputPass?.dispose();
        renderPass?.dispose();
        const geos = new Set<import('three').BufferGeometry>();
        const mats = new Set<import('three').Material>();
        scene.traverse((obj) => {
          const mesh = obj as import('three').Mesh;
          if (mesh.geometry) geos.add(mesh.geometry);
          const material = mesh.material as import('three').Material | import('three').Material[] | undefined;
          if (Array.isArray(material)) material.forEach((m) => mats.add(m));
          else if (material) mats.add(material);
        });
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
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
      let OC: OrbitControlsNS;
      let EC: EffectComposerNS;
      let RP: RenderPassNS;
      let UB: UnrealBloomPassNS;
      let OP: OutputPassNS;
      try {
        const [threeMod, gsapMod, ocMod, ecMod, rpMod, ubMod, opMod] = await Promise.all([
          import('three'),
          import('gsap'),
          import('three/examples/jsm/controls/OrbitControls.js'),
          import('three/examples/jsm/postprocessing/EffectComposer.js'),
          import('three/examples/jsm/postprocessing/RenderPass.js'),
          import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
          import('three/examples/jsm/postprocessing/OutputPass.js')
        ]);
        Three = threeMod;
        gsap = gsapMod.gsap;
        OC = ocMod;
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
        cleanup = initScene(Three, gsap, OC, EC, RP, UB, OP);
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

  const dark = theme.atmosphere !== 'ivory';
  const bioRelated = bio
    ? (bio.relatedAtomIds.map((id) => ATOMS.find((a) => a.id === id)).filter(Boolean) as KnowledgeAtom[])
    : [];
  const q = query.trim().toLowerCase();
  const catalogAtoms = q
    ? ATOMS.filter((a) => `${a.title}${a.enTitle}${a.code}${a.yearLabel}`.toLowerCase().includes(q))
    : ATOMS;

  const activateEvent = (ev: HistoricalEvent) => {
    openEvent(ev);
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="3D 物理星海 · 螺旋星系星图"
      className="relative h-[100dvh] w-full select-none overflow-hidden"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)', touchAction: 'manipulation' }}
    >
      <style>{`
        @keyframes atlasSlideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes atlasSlideOut { from { transform: translateX(0); } to { transform: translateX(100%); } }
        .atlas-filter-scroll { scrollbar-width: none; }
        .atlas-filter-scroll::-webkit-scrollbar { display: none; }
      `}</style>

      {/* 3D 画布 / 无 WebGL 兜底 */}
      <div ref={mountRef} className="absolute inset-0" />
      {failed && (
        <GalaxyFallback
          dark={dark}
          filter={filter}
          onHover={setPlate}
          onPickAtom={pickAtom}
          onPickFigure={openFigure}
          onPickEvent={activateEvent}
        />
      )}

      <p className="sr-only">
        螺旋星系物理星海：5 条旋臂对应 5 大领域，星核为古代、外臂为当代。拖拽旋转、滚轮缩放；悬停星辰底部显示一行铭条；
        点击原子星进入知识原子，点击大师星展开传记。底部筛选条可聚焦领域、大师与 3D 实验。
      </p>

      {/* 顶栏：左双星罗盘（单击切应试 / 长按回星门），右目录 + 色调 */}
      <header
        className="absolute inset-x-0 top-0 z-20 flex h-[52px] items-center gap-2.5 border-b px-4"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
      >
        <span onMouseEnter={() => preload?.('planet-b')} className="inline-flex shrink-0">
          <BinaryCompass
            current="planet-a"
            onSwitch={(t) => go(t === 'planet-b' ? '#/b' : '#/a')}
            onReturnPortal={() => go('#/')}
          />
        </span>
        <span className="flex-1" />
        <button
          ref={catalogBtnRef}
          type="button"
          onClick={() => {
            setCatalogOpen(true);
            setCatalogClosing(false);
          }}
          aria-haspopup="dialog"
          aria-expanded={catalogOpen}
          aria-label={`打开知识目录：${ATOMS.length} 个知识原子`}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-2.5 text-[13px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
          style={{ color: 'var(--muted)' }}
        >
          <Library size={14} strokeWidth={1.7} aria-hidden="true" style={{ color: 'var(--brand)' }} />
          <span>目录</span>
        </button>
        {onThemeChange && <ThemeCustomizer theme={theme} onChange={onThemeChange} />}
      </header>

      {/* 底部居中单行极简铭条：仅悬停时浮现（年份 · 名称 · 领域） */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[58px] z-10 flex justify-center px-4">
        <div
          className="max-w-[min(92vw,640px)] truncate rounded-[4px] border px-3 py-1.5 text-[12.5px] tracking-[0.06em]"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg) 92%, transparent)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)',
            opacity: plate ? 1 : 0,
            transform: plate ? 'translateY(0)' : 'translateY(6px)',
            transition: `opacity 180ms ${EASE_OUT}, transform 180ms ${EASE_OUT}`
          }}
          aria-hidden={!plate}
        >
          {plate ?? ''}
        </div>
      </div>

      {/* 底栏极简细线筛选条：点击平滑运镜聚焦 */}
      <nav
        aria-label="星海筛选"
        className="atlas-filter-scroll absolute inset-x-0 bottom-0 z-20 flex h-[46px] items-center gap-0.5 overflow-x-auto border-t px-3"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
              className="h-8 shrink-0 whitespace-nowrap rounded-[3px] px-2.5 text-[12.5px] tracking-[0.08em] transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
              style={{
                color: active ? 'var(--brand)' : 'var(--muted)',
                boxShadow: active ? 'inset 0 -1px 0 var(--brand)' : 'none'
              }}
            >
              {f.label}
            </button>
          );
        })}
      </nav>

      {/* 大师传记：右侧滑出建筑感面板（实底 + 1px 细线，零玻璃套娃） */}
      {bio && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label={`${bio.name} 传记`}
          className="absolute bottom-[46px] right-0 top-[52px] z-30 flex w-[min(360px,88vw)] flex-col overflow-y-auto border-l"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--hairline)',
            animation: `${bioClosing ? 'atlasSlideOut 220ms' : 'atlasSlideIn 280ms'} ${EASE_OUT} forwards`
          }}
          onAnimationEnd={() => {
            if (bioClosing) {
              setBio(null);
              setBioClosing(false);
            }
          }}
        >
          <div className="flex items-start justify-between gap-3 p-5 pb-4">
            <FigurePortrait figureId={bio.id} seed={bio.portraitSeed} monogram={bio.monogram} size={96} shape="rect" title={bio.name} />
            <button
              ref={bioCloseRef}
              type="button"
              aria-label="关闭传记"
              onClick={closeBio}
              className="grid h-8 w-8 place-items-center rounded-[4px] transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
              style={{ color: 'var(--muted)' }}
            >
              <X size={16} strokeWidth={1.8} />
            </button>
          </div>
          <div className="border-t px-5 py-4" style={{ borderColor: 'var(--hairline)' }}>
            <h2 className="font-song m-0 text-[22px] font-semibold leading-7">{bio.name}</h2>
            <p className="m-0 mt-0.5 text-[13.5px] leading-5" style={{ color: 'var(--muted)' }}>
              {bio.enName} · <span className="font-mono-num">{bio.years}</span>
            </p>
            <p className="m-0 mt-3 text-[14px] leading-[1.7]">{bio.oneLiner}</p>
          </div>
          <div className="border-t px-5 py-4" style={{ borderColor: 'var(--hairline)' }}>
            <p className="font-song m-0 text-[14.5px] italic leading-[1.75]" style={{ color: 'var(--muted)' }}>
              {bio.quote}
            </p>
          </div>
          <div className="border-t px-5 py-4" style={{ borderColor: 'var(--hairline)' }}>
            <p className="m-0 whitespace-pre-line text-[14px] leading-[1.8]" style={{ color: 'var(--muted)' }}>
              {bio.biography}
            </p>
          </div>
          {bioRelated.length > 0 && (
            <div className="border-t px-5 py-4" style={{ borderColor: 'var(--hairline)' }}>
              <p className="m-0 text-[11px] tracking-[0.2em]" style={{ color: 'var(--muted)' }}>关联星辰</p>
              <div className="mt-2">
                {bioRelated.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => pickAtom(a.id)}
                    className="flex w-full items-center justify-between gap-2 rounded-[4px] px-2 py-2 text-left text-[14px] transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
                  >
                    <span className="font-song truncate">{a.title}</span>
                    <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" style={{ color: 'var(--muted)' }} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* 历史事件档案面板：高清历史照片 + 年代摘要 + 关联大师与原子直达 */}
      {activeEvent && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label={`历史事件：${activeEvent.title}`}
          className="absolute bottom-[46px] right-0 top-[52px] z-30 flex w-[min(380px,90vw)] flex-col overflow-y-auto border-l"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--hairline)',
            animation: `atlasSlideIn 260ms ${EASE_OUT} forwards`
          }}
        >
          <div className="flex items-center justify-between border-b px-5 py-3.5" style={{ borderColor: 'var(--hairline)' }}>
            <span className="font-mono-num text-[12.5px] font-semibold" style={{ color: 'var(--brand)' }}>
              {activeEvent.yearLabel}
            </span>
            <button
              type="button"
              aria-label="关闭历史事件"
              onClick={() => setActiveEvent(null)}
              className="grid h-8 w-8 place-items-center rounded-[4px] transition-colors duration-150 hover:bg-[var(--surface-2)]"
              style={{ color: 'var(--muted)' }}
            >
              <X size={16} strokeWidth={1.8} />
            </button>
          </div>
          <div className="p-5">
            <EventPhoto eventId={activeEvent.id} title={activeEvent.title} className="mb-4" />
            <h2 className="font-song m-0 text-[20px] font-semibold leading-7">{activeEvent.title}</h2>
            <p className="m-0 mt-3 text-[14px] leading-[1.8]" style={{ color: 'var(--muted)' }}>
              {activeEvent.summary}
            </p>
            {activeEvent.figureIds.length > 0 && (
              <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--hairline)' }}>
                <p className="m-0 text-[11px] tracking-[0.2em]" style={{ color: 'var(--muted)' }}>关联物理学家</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeEvent.figureIds
                    .map((fid) => FIGURES.find((f) => f.id === fid))
                    .filter((f): f is HistoricalFigure => Boolean(f))
                    .map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => openFigure(f)}
                        className="inline-flex items-center gap-2 rounded-[4px] border px-2.5 py-1.5 text-[13px] transition-colors duration-150 hover:bg-[var(--surface-2)]"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <FigurePortrait figureId={f.id} seed={f.portraitSeed} monogram={f.monogram} size={24} title={f.name} />
                        <span className="font-song font-medium">{f.name}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}
            {activeEvent.atomId && (
              <button
                type="button"
                onClick={() => {
                  const target = activeEvent.atomId!;
                  setActiveEvent(null);
                  pickAtom(target);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-[4px] px-4 py-2.5 text-[13.5px] font-semibold transition-opacity duration-150 hover:opacity-90"
                style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }}
              >
                飞入对应知识展厅
                <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
              </button>
            )}
          </div>
        </aside>
      )}

      {/* 目录：42 原子检索抽屉 */}
      {catalogOpen && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label="知识原子目录"
          className="absolute bottom-[46px] right-0 top-[52px] z-40 flex w-[min(360px,88vw)] flex-col border-l"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--hairline)',
            animation: `${catalogClosing ? 'atlasSlideOut 220ms' : 'atlasSlideIn 280ms'} ${EASE_OUT} forwards`
          }}
          onAnimationEnd={() => {
            if (catalogClosing) {
              setCatalogOpen(false);
              setCatalogClosing(false);
              catalogBtnRef.current?.focus();
            }
          }}
        >
          <div className="flex items-center gap-2 border-b p-4" style={{ borderColor: 'var(--hairline)' }}>
            <div className="relative flex-1">
              <Search
                size={14}
                strokeWidth={1.8}
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--muted)' }}
              />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="检索 42 个知识原子"
                aria-label="检索知识原子"
                className="h-9 w-full rounded-[4px] border pl-8 pr-3 text-[13px] outline-none focus:border-[var(--brand-border)]"
                style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--hairline)', color: 'var(--ink)' }}
              />
            </div>
            <button
              type="button"
              aria-label="关闭目录"
              onClick={closeCatalog}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-[4px] transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
              style={{ color: 'var(--muted)' }}
            >
              <X size={16} strokeWidth={1.8} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-2">
            {catalogAtoms.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => pickAtom(a.id)}
                className="flex w-full items-baseline justify-between gap-3 rounded-[4px] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ink)]"
              >
                <span className="min-w-0">
                  <span className="font-song block truncate text-[14px] leading-5">{a.title}</span>
                  <span className="block truncate text-[11.5px] leading-4" style={{ color: 'var(--muted)' }}>
                    {LANE_TITLE.get(a.domain)} · {a.labKind === '3d' ? '3D 实验' : '2D 实验'}
                  </span>
                </span>
                <span className="font-mono-num shrink-0 text-[11.5px]" style={{ color: 'var(--brand)' }}>
                  {a.yearLabel}
                </span>
              </button>
            ))}
            {catalogAtoms.length === 0 && (
              <p className="m-0 px-2.5 py-6 text-center text-[13px]" style={{ color: 'var(--muted)' }}>
                未找到匹配的知识原子
              </p>
            )}
          </div>
        </aside>
      )}

      {/* 飞入终点：目标底色无缝衔接，零闪白 */}
      <div ref={overlayRef} className="pointer-events-none absolute inset-0 z-[60]" style={{ opacity: 0 }} />
    </div>
  );
};

/* ────────────────────────────────────────────────────────────────
 * 无 WebGL 兜底：同一套星位数据的静态 SVG 俯视星象仪。
 * 悬停铭条 / 点击进原子 / 大师传记 / 筛选减淡全部可用；SMIL 极慢自转可暂停。
 * ──────────────────────────────────────────────────────────────── */
interface GalaxyFallbackProps {
  dark: boolean;
  filter: FilterId;
  onHover: (label: string | null) => void;
  onPickAtom: (id: string) => void;
  onPickFigure: (f: HistoricalFigure) => void;
  onPickEvent: (ev: HistoricalEvent) => void;
}

const GalaxyFallback: React.FC<GalaxyFallbackProps> = ({ dark, filter, onHover, onPickAtom, onPickFigure, onPickEvent }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const pause = () => {
    if (!reduced) svgRef.current?.pauseAnimations();
  };
  const resume = () => {
    if (!reduced) svgRef.current?.unpauseAnimations();
  };
  const enter = (s: LayoutStar) => {
    setHoverKey(s.key);
    onHover(s.label);
    pause();
  };
  const leave = () => {
    setHoverKey(null);
    onHover(null);
    resume();
  };
  const activate = (s: LayoutStar) => {
    if (s.kind === 'atom') onPickAtom(s.id);
    else if (s.kind === 'figure' && s.figure) onPickFigure(s.figure);
    else if (s.kind === 'event' && s.event) onPickEvent(s.event);
  };

  const copper = dark ? COPPER_HEX.dark : COPPER_HEX.light;
  const ink = dark ? NEUTRAL_HEX.dark : NEUTRAL_HEX.light;
  const connected = hoverKey
    ? new Set(LAYOUT.segments.filter(([a, b]) => a === hoverKey || b === hoverKey).flat())
    : new Set<string>();

  const armPaths = DOMAIN_LANES.map((lane, li) => {
    const pts: string[] = [];
    for (let r = R_IN; r <= R_OUT * 1.02; r += 0.35) {
      const a = spiralAngle(li, r);
      pts.push(`${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`);
    }
    return { id: lane.id, d: `M ${pts.join(' L ')}`, color: dark ? DOMAIN_HEX[lane.id].dark : DOMAIN_HEX[lane.id].light };
  });

  return (
    <div className="absolute inset-0" style={{ backgroundColor: dark ? 'var(--canvas-bg)' : 'var(--bg)' }}>
      <svg
        ref={svgRef}
        viewBox="-15.5 -15.5 31 31"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full"
        role="img"
        aria-label="物理星海静态星图（当前设备不支持 WebGL）"
        onMouseLeave={leave}
      >
        <g>
          {!reduced && (
            <animateTransform attributeName="transform" attributeType="XML" type="rotate" from="0 0 0" to="360 0 0" dur="449s" repeatCount="indefinite" />
          )}
          {/* 旋臂导引 */}
          {armPaths.map((p) => (
            <path key={p.id} d={p.d} fill="none" stroke={p.color} strokeWidth={0.05} opacity={dark ? 0.14 : 0.18} />
          ))}
          {/* 纪元同心环 */}
          {LAYOUT.ringRadii.map((r) => (
            <circle key={r} cx={0} cy={0} r={r} fill="none" stroke={copper} strokeWidth={0.035} opacity={dark ? 0.2 : 0.28} />
          ))}
          {/* 矿物星尘（抽稀 1/4） */}
          {LAYOUT.dust.filter((_, i) => i % 4 === 0).map((m, i) => (
            <circle
              key={i}
              cx={m.x}
              cy={m.z}
              r={0.028 + m.size * 0.02}
              fill={dark ? DOMAIN_HEX[DOMAIN_LANES[m.arm].id].dark : DOMAIN_HEX[DOMAIN_LANES[m.arm].id].light}
              opacity={(dark ? 0.4 : 0.5) * m.bright}
            />
          ))}
          {/* 星座连线 */}
          {LAYOUT.segments.map(([a, b], i) => {
            const sa = STAR_BY_KEY.get(a);
            const sb = STAR_BY_KEY.get(b);
            if (!sa || !sb) return null;
            const hot = hoverKey !== null && (a === hoverKey || b === hoverKey);
            return (
              <line
                key={i}
                x1={sa.x}
                y1={sa.z}
                x2={sb.x}
                y2={sb.z}
                stroke={hot ? (dark ? '#FFF4E2' : '#141413') : ink}
                strokeWidth={hot ? 0.05 : 0.025}
                opacity={hot ? 0.65 : dark ? 0.16 : 0.22}
              />
            );
          })}
          {/* 星辰 */}
          {LAYOUT.stars.map((s) => {
            const match = filterMatches(s, filter);
            const hot = hoverKey === s.key || connected.has(s.key);
            const scale = hot ? 1.3 : 1;
            const color = starHex(s.kind, s.domain, dark);
            return (
              <g
                key={s.key}
                transform={`translate(${s.x} ${s.z}) scale(${scale})`}
                opacity={match || hot ? 1 : 0.15}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => enter(s)}
                onFocus={() => enter(s)}
                onBlur={leave}
                onClick={() => activate(s)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activate(s);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={s.label}
              >
                {s.kind === 'atom' && (
                  <>
                    <circle r={0.5} fill="none" stroke={color} strokeWidth={0.03} opacity={0.55} />
                    <ellipse rx={0.62} ry={0.24} fill="none" stroke={color} strokeWidth={0.025} opacity={0.4} transform="rotate(-24)" />
                    <circle r={0.2} fill={color} />
                  </>
                )}
                {s.kind === 'figure' && <circle r={0.26} fill={color} opacity={0.95} />}
                {s.kind === 'event' && <rect x={-0.1} y={-0.1} width={0.2} height={0.2} fill={color} transform="rotate(45)" opacity={0.85} />}
                {/* 扩大命中区 */}
                <circle r={0.62} fill="transparent" />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

export default StarMapAtlas;