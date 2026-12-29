import React, { useEffect, useId, useMemo, useState } from 'react';

export interface FigurePortraitProps {
  /** 物理学家 ID，对应 public/media/figures/<figureId>.jpg 高清肖像 */
  figureId?: string;
  /** HistoricalFigure.portraitSeed：降级版画纹理的确定性随机种子 */
  seed: number;
  /** HistoricalFigure.monogram：降级徽记字符（1–3 字） */
  monogram: string;
  /** 边长（px），默认 48 */
  size?: number;
  /** 圆形头像（默认）或博物馆矩形肖像框 */
  shape?: 'circle' | 'rect';
  /** 可访问名称（人物姓名），缺省用 monogram */
  title?: string;
  className?: string;
}

const INK = '#26221B';
const PAPER = '#F2ECDE';
const SERIF = '"Noto Serif SC", "Source Han Serif SC", Georgia, "Songti SC", "STSong", serif';

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function arcPath(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const large = Math.abs(a1 - a0) > Math.PI ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

interface PortraitGeometry {
  hatchAngle: number;
  hatchGap: number;
  hatchWeight: number;
  frameKind: number;
  polygon: string;
  arcs: string[];
  ticks: { x1: number; y1: number; x2: number; y2: number }[];
}

function buildGeometry(seed: number): PortraitGeometry {
  const rng = mulberry32(seed + 0x9e3779b9);
  const hatchAngle = -24 + rng() * 48;
  const hatchGap = 3 + rng() * 2.2;
  const hatchWeight = 0.7 + rng() * 0.6;
  const frameKind = Math.floor(rng() * 3);

  const sides = [6, 4, 3][Math.floor(rng() * 3)];
  const rot = rng() * Math.PI * 2;
  const polygon = Array.from({ length: sides }, (_, i) => {
    const a = rot + (i * 2 * Math.PI) / sides;
    return `${(48 + 27 * Math.cos(a)).toFixed(2)},${(44 + 27 * Math.sin(a)).toFixed(2)}`;
  }).join(' ');

  const arcs: string[] = [];
  const arcCount = 4 + Math.floor(rng() * 4);
  for (let i = 0; i < arcCount; i++) {
    const r = 19 + i * 3.1;
    const a0 = -Math.PI * 0.88 + rng() * 0.5;
    const span = Math.PI * (0.45 + rng() * 0.55);
    arcs.push(arcPath(48, 42, r, a0, a0 + span));
  }

  const ticks: PortraitGeometry['ticks'] = [];
  const tickCount = 8 + Math.floor(rng() * 7);
  for (let i = 0; i < tickCount; i++) {
    const a = rng() * Math.PI * 2;
    ticks.push({
      x1: 48 + 41.8 * Math.cos(a),
      y1: 48 + 41.8 * Math.sin(a),
      x2: 48 + 44.6 * Math.cos(a),
      y2: 48 + 44.6 * Math.sin(a)
    });
  }
  return { hatchAngle, hatchGap, hatchWeight, frameKind, polygon, arcs, ticks };
}

/**
 * 物理学家高清博物馆人像：
 * - 优先加载本地高清肖像 public/media/figures/<figureId>.jpg（object-top 精准裁脸，零外链防断图）；
 * - 图片缺失或加载失败时无缝回退至确定性双调版画 SVG。
 */
export const FigurePortrait: React.FC<FigurePortraitProps> = ({
  figureId,
  seed,
  monogram,
  size = 48,
  shape = 'circle',
  title,
  className = ''
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hatchId = `fp-hatch-${uid}`;
  const clipId = `fp-clip-${uid}`;
  const geo = useMemo(() => buildGeometry(seed), [seed]);
  const chars = Array.from(monogram);
  const fontSize = chars.length <= 1 ? 34 : chars.length === 2 ? 26 : 20;

  useEffect(() => {
    setImgFailed(false);
  }, [figureId]);

  const photoUrl = figureId ? `${import.meta.env.BASE_URL}media/figures/${figureId}.jpg` : null;

  if (photoUrl && !imgFailed) {
    const isRect = shape === 'rect';
    const w = size;
    const h = isRect ? Math.round(size * 1.18) : size;
    return (
      <span
        className={`relative inline-block shrink-0 overflow-hidden border select-none ${
          isRect ? 'rounded-[4px]' : 'rounded-full'
        } ${className}`}
        style={{
          width: w,
          height: h,
          borderColor: 'var(--hairline)',
          backgroundColor: 'var(--surface-2)'
        }}
      >
        <img
          src={photoUrl}
          alt={title ?? monogram}
          width={w}
          height={h}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label={title ?? monogram}
      className={`shrink-0 select-none ${className}`}
    >
      <defs>
        <pattern
          id={hatchId}
          width={geo.hatchGap}
          height={geo.hatchGap}
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${geo.hatchAngle.toFixed(2)})`}
        >
          <line x1="0" y1="0" x2="0" y2={geo.hatchGap} stroke={INK} strokeWidth={geo.hatchWeight} opacity="0.5" />
        </pattern>
        <clipPath id={clipId}>
          <circle cx="48" cy="48" r="43" />
        </clipPath>
      </defs>

      <circle cx="48" cy="48" r="45.2" fill={PAPER} stroke={INK} strokeWidth="1.3" />

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="58" width="96" height="38" fill={`url(#${hatchId})`} />
        <line x1="0" y1="58" x2="96" y2="58" stroke={INK} strokeWidth="0.8" opacity="0.55" />
        {geo.arcs.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={INK} strokeWidth="0.8" opacity="0.32" />
        ))}
        {geo.frameKind === 0 && (
          <polygon points={geo.polygon} fill="none" stroke={INK} strokeWidth="1" opacity="0.5" />
        )}
        {geo.frameKind === 1 && (
          <path d="M 25 68 L 25 42 A 23 23 0 0 1 71 42 L 71 68" fill="none" stroke={INK} strokeWidth="1" opacity="0.5" />
        )}
        {geo.frameKind === 2 && (
          <>
            <path d="M 48 17 L 79 44 L 48 71 L 17 44 Z" fill="none" stroke={INK} strokeWidth="1" opacity="0.5" />
            <path d="M 48 30.5 L 63.5 44 L 48 57.5 L 32.5 44 Z" fill="none" stroke={INK} strokeWidth="0.7" opacity="0.35" />
          </>
        )}
        <circle cx="48" cy="44" r="17.5" fill={PAPER} opacity="0.93" />
        <circle cx="48" cy="44" r="17.5" fill="none" stroke={INK} strokeWidth="0.7" opacity="0.6" />
        <text
          x="48"
          y="45"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={SERIF}
          fontWeight={600}
          fontSize={fontSize}
          letterSpacing={chars.length > 1 ? 1 : 0}
          fill={INK}
        >
          {monogram}
        </text>
      </g>

      <circle cx="48" cy="48" r="41" fill="none" stroke={INK} strokeWidth="0.55" opacity="0.5" />
      {geo.ticks.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={INK} strokeWidth="0.8" opacity="0.5" />
      ))}
    </svg>
  );
};

export default FigurePortrait;
