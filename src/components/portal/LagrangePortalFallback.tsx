import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface LagrangePortalFallbackProps {
  /** 与 3D 版保持同一 Props 协议；true 时直接静态双星终帧 */
  skipIntro?: boolean;
  onEnterUniverse: (t: 'planet-a' | 'planet-b') => void;
  onPrefetch?: (t: 'planet-a' | 'planet-b') => void;
}

type Target = 'planet-a' | 'planet-b';

/* ── 真实限制性三体有效势（归一化：间距=1，质心原点，μ = mB/(mA+mB)） ── */
const MU = 0.72 / 1.72;
const ECC = 0.12;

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

const LEVELS: { level: number; opacity: number }[] = [
  { level: OMEGA_L1 + 1.2, opacity: 0.07 },
  { level: OMEGA_L1 + 0.55, opacity: 0.06 },
  { level: OMEGA_L1 + 0.18, opacity: 0.05 },
  { level: OMEGA_L1, opacity: 0.2 }, // 洛希瓣 8 字形（过 L1 的临界等势线）
  { level: OMEGA_L1 - 0.06, opacity: 0.1 },
  { level: OMEGA_OUT, opacity: 0.07 },
  { level: OMEGA_OUT - 0.12, opacity: 0.05 }
];

/** marching squares：把等势线提为 SVG 路径（静态版与 3D 版同一套物理） */
function contourPath(level: number, map: (x: number, z: number) => [number, number]): string {
  const n = 110;
  const ext = 2.05;
  const step = (2 * ext) / (n - 1);
  const f = new Float64Array(n * n);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) f[j * n + i] = potential(-ext + i * step, -ext + j * step);
  }
  let d = '';
  const seg = (a: [number, number], b: [number, number]) => {
    const [x0, y0] = map(a[0], a[1]);
    const [x1, y1] = map(b[0], b[1]);
    d += `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`;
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
      for (const [a, b] of pairs) seg(e[a], e[b]);
    }
  }
  return d;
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

/* 星 A 天球仪表面的星座刻线（确定性种子，相对星半径坐标） */
const CONSTELLATIONS: [number, number][][] = (() => {
  const rng = mulberry32(11);
  const figs: [number, number][][] = [];
  for (let f = 0; f < 4; f++) {
    let x = (rng() * 2 - 1) * 0.55;
    let y = (rng() * 2 - 1) * 0.55;
    const pts: [number, number][] = [];
    const n = 3 + Math.floor(rng() * 2);
    for (let i = 0; i < n; i++) {
      pts.push([x, y]);
      x += (rng() * 2 - 1) * 0.28;
      y += (rng() * 2 - 1) * 0.28;
    }
    figs.push(pts);
  }
  return figs;
})();

/* 第一幕星空：确定性种子的多层次繁星（全域星场 + 斜向银道带） */
const STARS: { x: number; y: number; r: number; o: number; c: string }[] = (() => {
  const rng = mulberry32(23);
  const arr: { x: number; y: number; r: number; o: number; c: string }[] = [];
  const palette = ['#FFF1D4', '#F2F5FA', '#BDD6FF', '#F0CFA0'];
  for (let i = 0; i < 560; i++) {
    const inBand = i < 210;
    const x = rng();
    const y = inBand
      ? Math.max(0.01, Math.min(0.99, 0.74 - x * 0.48 + (rng() + rng() - 1) * 0.14))
      : rng();
    const hero = !inBand && rng() > 0.91;
    arr.push({
      x,
      y,
      r: hero ? 1.65 + rng() * 0.95 : 0.6 + rng() * rng() * 1.35,
      o: hero ? 0.72 + rng() * 0.22 : 0.3 + rng() * 0.5,
      c: palette[Math.floor(rng() * palette.length)]
    });
  }
  return arr;
})();

/**
 * 低配设备 / WebGL 不可用时的静态 SVG 双星门户（四幕星空版）。
 * 与 3D 版同一套有效势数学：洛希瓣 8 字形 + 开普勒椭圆轨道；
 * 第一幕首帧即繁星天幕；第二幕 0.2–2.05s「物理」+ PHYSICS · LAGRANGE；第三幕 2.2–5.45s 副标题；
 * 第四幕 5.45s 起只剩双星；不悬停时 100% 纯净无字，
 * 仅悬停某星时底边浮现单行极简提示；俯冲底色读 --bg 零闪白。零 WebGL、零动画循环。
 */
export const LagrangePortalFallback: React.FC<LagrangePortalFallbackProps> = ({
  skipIntro = false,
  onEnterUniverse,
  onPrefetch
}) => {
  const [vertical, setVertical] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 720px)').matches
  );
  const [showTitle, setShowTitle] = useState(false);
  const [showSub, setShowSub] = useState(false);
  const [showSystem, setShowSystem] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [hovered, setHovered] = useState<Target | null>(null);
  const [leaving, setLeaving] = useState<Target | null>(null);
  const timersRef = useRef<number[]>([]);
  const leaveTimerRef = useRef<number | null>(null);
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const skip = useCallback(() => {
    clearTimers();
    setShowTitle(false);
    setShowSub(false);
    setShowSystem(true);
    setIntroDone(true);
  }, [clearTimers]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)');
    const onChange = (e: MediaQueryListEvent) => setVertical(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /* 四幕开场（与 3D 版同节奏）：星空首帧；0.2–2.05「物理」；2.2–5.45 副标题；5.45 起双星浮现 */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || skipIntro) {
      setShowSystem(true);
      setIntroDone(true);
      return;
    }
    timersRef.current = [
      window.setTimeout(() => setShowTitle(true), 200),
      window.setTimeout(() => setShowTitle(false), 1500),
      window.setTimeout(() => setShowSub(true), 2200),
      window.setTimeout(() => setShowSub(false), 4800),
      window.setTimeout(() => setShowSystem(true), 5450),
      window.setTimeout(() => setIntroDone(true), 6500)
    ];
    return clearTimers;
  }, [skipIntro, clearTimers]);

  useEffect(() => {
    const onKey = () => {
      if (!introDone && !leaving) skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introDone, leaving, skip]);

  useEffect(
    () => () => {
      clearTimers();
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    },
    [clearTimers]
  );

  const layout = useMemo(() => {
    const vbW = vertical ? 760 : 1200;
    const vbH = vertical ? 1040 : 760;
    const cx = vbW / 2;
    const cy = vbH / 2;
    const s = vertical ? 235 : 260;
    const map = (x: number, z: number): [number, number] =>
      vertical ? [cx + z * s, cy + x * s] : [cx + x * s, cy + z * s];
    const paths = LEVELS.map((l) => ({ d: contourPath(l.level, map), opacity: l.opacity }));
    const k = Math.sqrt(1 - ECC * ECC);
    return {
      vbW,
      vbH,
      s,
      map,
      paths,
      a: map(-MU, 0),
      b: map(1 - MU, 0),
      rA: 0.165 * s,
      rB: 0.135 * s,
      orbitA: { c: map(MU * ECC, 0), rx: MU * s * (vertical ? k : 1), ry: MU * s * (vertical ? 1 : k) },
      orbitB: {
        c: map(-(1 - MU) * ECC, 0),
        rx: (1 - MU) * s * (vertical ? k : 1),
        ry: (1 - MU) * s * (vertical ? 1 : k)
      }
    };
  }, [vertical]);

  const enter = (target: Target) => {
    if (leaving) return;
    if (!introDone) {
      skip();
      return;
    }
    setHovered(null);
    setLeaving(target);
    leaveTimerRef.current = window.setTimeout(() => onEnterUniverse(target), 260);
  };

  const starHover = (t: Target | null) => {
    setHovered(t);
    if (t) onPrefetch?.(t);
  };

  const { a, b, rA, rB } = layout;
  const gridCell = rB / 4.5;

  const hintStyle = (t: Target): React.CSSProperties => ({
    opacity: hovered === t ? 1 : 0,
    pointerEvents: hovered === t ? 'auto' : 'none',
    transition: 'opacity 180ms cubic-bezier(0.23,1,0.32,1)'
  });
  const hintText =
    'flex items-center gap-2.5 whitespace-nowrap text-[12.5px] tracking-[0.18em] text-[#C9CFDA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8E97A8]';

  return (
    <div
      className="relative h-[100dvh] w-full select-none overflow-hidden"
      style={{ backgroundColor: 'var(--portal-bg)', touchAction: 'manipulation' }}
      onPointerDown={() => {
        if (!introDone && !leaving) skip();
      }}
    >
      <style>{`
        .lpf-star { cursor: pointer; transform-box: fill-box; transform-origin: center; transition: transform 220ms cubic-bezier(0.23,1,0.32,1); outline: none; }
        @media (hover: hover) and (pointer: fine) { .lpf-star:hover { transform: scale(1.045); } }
        .lpf-star:focus-visible { transform: scale(1.045); }
        @media (prefers-reduced-motion: reduce) { .lpf-star { transition: none; } .lpf-star:hover, .lpf-star:focus-visible { transform: none; } }
      `}</style>

      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${layout.vbW} ${layout.vbH}`}
        preserveAspectRatio="xMidYMid meet"
        role="group"
        aria-label="拉格朗日双星门户（静态版）"
      >
        <defs>
          <radialGradient id={`${uid}-ga`} cx="38%" cy="34%" r="75%" fx="32%" fy="28%">
            <stop offset="0%" stopColor="#FDFAF3" />
            <stop offset="48%" stopColor="#F4EFE4" />
            <stop offset="100%" stopColor="#B4A98F" />
          </radialGradient>
          <radialGradient id={`${uid}-gb`} cx="38%" cy="34%" r="75%" fx="32%" fy="28%">
            <stop offset="0%" stopColor="#F4F8FC" />
            <stop offset="48%" stopColor="#DCE3EA" />
            <stop offset="100%" stopColor="#8E9BAA" />
          </radialGradient>
          <clipPath id={`${uid}-ca`}>
            <circle cx={a[0]} cy={a[1]} r={rA} />
          </clipPath>
          <clipPath id={`${uid}-cb`}>
            <circle cx={b[0]} cy={b[1]} r={rB} />
          </clipPath>
          <pattern id={`${uid}-grid`} width={gridCell} height={gridCell} patternUnits="userSpaceOnUse">
            <path d={`M ${gridCell} 0 L 0 0 0 ${gridCell}`} fill="none" stroke="#5E6E7E" strokeWidth="0.7" opacity="0.4" />
          </pattern>
        </defs>

        {/* 第一幕：深邃微光星空（首帧即现，克制细腻） */}
        <g>
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x * layout.vbW} cy={s.y * layout.vbH} r={s.r} fill={s.c} opacity={s.o} />
          ))}
        </g>

        {/* 第四幕 3.1s 起：双星系统整体浮现（此前完全隐藏且不可交互） */}
        <g
          style={{
            opacity: showSystem ? 1 : 0,
            visibility: showSystem ? 'visible' : 'hidden',
            transition: 'opacity 900ms cubic-bezier(0.23,1,0.32,1)',
            pointerEvents: showSystem ? 'auto' : 'none'
          }}
        >
          {/* 有效势等高线：极淡同心线 + 洛希瓣 8 字形 */}
          <g fill="none" stroke="#8E97A8" strokeWidth="1">
            {layout.paths.map((p, i) => (
              <path key={i} d={p.d} opacity={p.opacity} />
            ))}
          </g>

          {/* 开普勒绕质心椭圆轨道（质心为焦点） */}
          <ellipse cx={layout.orbitA.c[0]} cy={layout.orbitA.c[1]} rx={layout.orbitA.rx} ry={layout.orbitA.ry} fill="none" stroke="#8E97A8" strokeWidth="1" opacity="0.1" />
          <ellipse cx={layout.orbitB.c[0]} cy={layout.orbitB.c[1]} rx={layout.orbitB.rx} ry={layout.orbitB.ry} fill="none" stroke="#8E97A8" strokeWidth="1" opacity="0.09" />

          {/* 星 A：象牙暖白 + 天球仪经纬与星座刻线 */}
          <g
            className="lpf-star"
            role="button"
            tabIndex={0}
            aria-label="进入星球 A · 探索与高阶物理宇宙"
            onClick={() => enter('planet-a')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                enter('planet-a');
              }
            }}
            onMouseEnter={() => starHover('planet-a')}
            onMouseLeave={() => starHover(null)}
            onFocus={() => starHover('planet-a')}
            onBlur={() => starHover(null)}
          >
            <circle cx={a[0]} cy={a[1]} r={rA} fill={`url(#${uid}-ga)`} />
            <g clipPath={`url(#${uid}-ca)`} fill="none" stroke="#7A6A4F">
              {[0.32, 0.66, 0.9].map((f, i) => (
                <ellipse key={i} cx={a[0]} cy={a[1]} rx={rA * f} ry={rA} strokeWidth="0.9" opacity="0.3" />
              ))}
              {[-0.75, -0.45, 0.45, 0.75].map((f, i) => {
                const hw = rA * Math.sqrt(1 - f * f);
                return <line key={i} x1={a[0] - hw} y1={a[1] + rA * f} x2={a[0] + hw} y2={a[1] + rA * f} strokeWidth="0.8" opacity="0.22" />;
              })}
              <line x1={a[0] - rA} y1={a[1]} x2={a[0] + rA} y2={a[1]} strokeWidth="1" opacity="0.35" />
              {CONSTELLATIONS.map((pts, i) => (
                <g key={i}>
                  <polyline
                    points={pts.map(([x, y]) => `${(a[0] + x * rA).toFixed(1)},${(a[1] + y * rA).toFixed(1)}`).join(' ')}
                    strokeWidth="0.9"
                    opacity="0.45"
                  />
                  {pts.map(([x, y], j) => (
                    <circle key={j} cx={a[0] + x * rA} cy={a[1] + y * rA} r={1.4} fill="#6E5C3E" stroke="none" opacity="0.6" />
                  ))}
                </g>
              ))}
            </g>
            <circle cx={a[0]} cy={a[1]} r={rA} fill="none" stroke="#FFF3DC" strokeWidth="1.6" opacity="0.5" />
          </g>

          {/* 星 B：冷白石墨 + 坐标方格纸刻线 */}
          <g
            className="lpf-star"
            role="button"
            tabIndex={0}
            aria-label="进入星球 B · 中国初高中应试精研"
            onClick={() => enter('planet-b')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                enter('planet-b');
              }
            }}
            onMouseEnter={() => starHover('planet-b')}
            onMouseLeave={() => starHover(null)}
            onFocus={() => starHover('planet-b')}
            onBlur={() => starHover(null)}
          >
            <circle cx={b[0]} cy={b[1]} r={rB} fill={`url(#${uid}-gb)`} />
            <g clipPath={`url(#${uid}-cb)`}>
              <circle cx={b[0]} cy={b[1]} r={rB} fill={`url(#${uid}-grid)`} />
              <line x1={b[0] - rB} y1={b[1]} x2={b[0] + rB} y2={b[1]} stroke="#5E6E7E" strokeWidth="1" opacity="0.5" />
              <line x1={b[0]} y1={b[1] - rB} x2={b[0]} y2={b[1] + rB} stroke="#5E6E7E" strokeWidth="1" opacity="0.5" />
            </g>
            <circle cx={b[0]} cy={b[1]} r={rB} fill="none" stroke="#E8F1FF" strokeWidth="1.6" opacity="0.5" />
          </g>
        </g>
      </svg>

      {/* 边缘暗角 */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 62%, rgba(5,7,13,0.36) 100%)' }}
      />

      <p className="sr-only">
        双星门户：Tab 键选择星球并回车进入对应宇宙；悬停星球会在底边显示一行提示。任意点击或按键可跳过序幕。
      </p>

      {/* 四幕开场：第二幕「物理」+ 英文，第三幕副标题（各自彻底淡出，只留双星） */}
      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
        <div
          className="px-6 text-center"
          style={{ opacity: showTitle ? 1 : 0, transition: 'opacity 500ms cubic-bezier(0.23,1,0.32,1)' }}
        >
          <h1
            className="font-song m-0 text-[clamp(64px,11vw,120px)] font-medium text-[#F4EFE4]"
            style={{ letterSpacing: '0.08em', textIndent: '0.08em', textShadow: '0 1px 24px rgba(5,7,13,0.9)' }}
          >
            物理
          </h1>
          <div className="mt-[10px] text-[12px] font-medium text-[#AEB6C4]" style={{ letterSpacing: '0.5em', textIndent: '0.5em' }}>
            PHYSICS · LAGRANGE
          </div>
        </div>
        <div className="absolute inset-0 grid place-items-center">
          <div
            className="font-song px-6 text-center text-[clamp(24px,3.2vw,44px)] font-normal leading-relaxed text-[#F0ECE2]"
            style={{
              opacity: showSub ? 1 : 0,
              letterSpacing: '0.24em',
              textIndent: '0.24em',
              transition: 'opacity 650ms cubic-bezier(0.23,1,0.32,1)',
              textShadow: '0 2px 28px rgba(5,7,13,0.92)'
            }}
          >
            物理，看见世界的工具。
          </div>
        </div>
      </div>

      {/* 底边单行极简提示：仅悬停/聚焦某星时浮现 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-10 flex justify-center">
        <button
          type="button"
          aria-label="进入星球 A · 探索与高阶物理宇宙"
          className={`absolute ${hintText}`}
          style={hintStyle('planet-a')}
          onMouseEnter={() => starHover('planet-a')}
          onMouseLeave={() => starHover(null)}
          onFocus={() => starHover('planet-a')}
          onBlur={() => starHover(null)}
          onClick={() => enter('planet-a')}
        >
          <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ backgroundColor: '#F4EFE4', boxShadow: '0 0 8px rgba(244,239,228,0.6)' }} />
          星 A · 探索与高阶物理宇宙
        </button>
        <button
          type="button"
          aria-label="进入星球 B · 中国初高中应试精研"
          className={`absolute ${hintText}`}
          style={hintStyle('planet-b')}
          onMouseEnter={() => starHover('planet-b')}
          onMouseLeave={() => starHover(null)}
          onFocus={() => starHover('planet-b')}
          onBlur={() => starHover(null)}
          onClick={() => enter('planet-b')}
        >
          <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ backgroundColor: '#DCE3EA', boxShadow: '0 0 8px rgba(159,212,228,0.6)' }} />
          星 B · 中国初高中应试精研
        </button>
      </div>

      {/* 进入宇宙的底色衔接（--bg，零闪白，覆盖整个容器含 letterbox 区域） */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: 'var(--bg)',
          opacity: leaving ? 1 : 0,
          transition: 'opacity 240ms cubic-bezier(0.77,0,0.175,1)'
        }}
      />
    </div>
  );
};

export default LagrangePortalFallback;
