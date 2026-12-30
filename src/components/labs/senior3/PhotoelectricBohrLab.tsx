import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';
import { CANVAS_FONT_MONO, CANVAS_FONT_SANS } from '../../../lib/theme';

interface HitTarget {
  sym: string;
  x: number;
  y: number;
  r: number;
}

interface LevelHit {
  level: number;
  x1: number;
  x2: number;
  y: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const v = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(v) ? v : fallback;
}

function rgba(hex: string, alpha: number): string {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const SPECTRUM_STOPS: { nm: number; hex: string }[] = [
  { nm: 380, hex: '#7C3AED' },
  { nm: 430, hex: '#3B82F6' },
  { nm: 470, hex: '#06B6D4' },
  { nm: 500, hex: '#22C55E' },
  { nm: 530, hex: '#84CC16' },
  { nm: 570, hex: '#FDE047' },
  { nm: 600, hex: '#FB923C' },
  { nm: 650, hex: '#EF4444' },
  { nm: 780, hex: '#B91C1C' }
];

function hexToRgbTuple(hex: string): [number, number, number] {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16)
  ];
}

function spectrumHex(nm: number): string {
  if (!Number.isFinite(nm)) return '#7C3AED';
  if (nm <= SPECTRUM_STOPS[0].nm) return SPECTRUM_STOPS[0].hex;
  const lastStop = SPECTRUM_STOPS[SPECTRUM_STOPS.length - 1];
  if (nm >= lastStop.nm) return lastStop.hex;
  const toHex = (v: number): string => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  for (let idx = 0; idx < SPECTRUM_STOPS.length - 1; idx++) {
    const a = SPECTRUM_STOPS[idx];
    const b = SPECTRUM_STOPS[idx + 1];
    if (nm >= a.nm && nm <= b.nm) {
      const tVal = (nm - a.nm) / (b.nm - a.nm);
      const [r1, g1, b1] = hexToRgbTuple(a.hex);
      const [r2, g2, b2] = hexToRgbTuple(b.hex);
      return `#${toHex(r1 + (r2 - r1) * tVal)}${toHex(g1 + (g2 - g1) * tVal)}${toHex(b1 + (b2 - b1) * tVal)}`;
    }
  }
  return lastStop.hex;
}

/**
 * 光电效应与玻尔能级实验
 * 参数：nu（入射光频率 ν / ×10¹⁴ Hz）/ W0（逸出功 W₀ / eV）/ nLevel（激发能级 n，2–5）
 * - 左侧：光电效应 I-U 曲线，遏止电压 Uc = (hν − W₀)/e（ν≤ν₀ 时无光电流）；
 * - 右侧：氢原子玻尔能级（Eₙ = −13.6/n² eV）、发光跃迁与可见光谱色带；
 *   点击任意能级触发光子跃迁（n≥3 → 2 为巴耳末可见线，n=2 → 1 为紫外莱曼线）。
 * 悬停 h / nu / W0 / Uc / E 触发 onHoverSymbol。
 */
export const PhotoelectricBohrLab: FC<LabRuntimeProps> = ({
  params,
  surface,
  isPlaying,
  resetSignal,
  active,
  highlightedSymbol,
  onHoverSymbol,
  onParamChange,
  compact = false
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef(0);
  const hitsRef = useRef<HitTarget[]>([]);
  const levelHitsRef = useRef<LevelHit[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);
  const pulseUntilRef = useRef(0);
  const transitionStartRef = useRef(0);

  const nu = clamp(asNumber(params.nu, 7.5), 4, 20);
  const W0 = clamp(asNumber(params.W0, 2.0), 1.5, 5.5);
  const nLevel = Math.round(clamp(asNumber(params.nLevel, 3), 2, 5));

  const H_EV = 4.135667696e-15; // eV·s
  const photonE = H_EV * nu * 1e14; // eV
  const ekMax = Math.max(0, photonE - W0);
  const hasPhoto = photonE > W0 + 1e-9;
  const Uc = hasPhoto ? ekMax : 0;
  const thresholdNu = W0 / (H_EV * 1e14);
  const photonWavelength = 1239.84 / Math.max(photonE, 1e-6);
  const lightColor = spectrumHex(photonWavelength);

  const upperLevel = nLevel;
  const lowerLevel = nLevel > 2 ? 2 : 1;
  const deltaE = 13.6 * (1 / (lowerLevel * lowerLevel) - 1 / (upperLevel * upperLevel));
  const transitionWavelength = 1239.84 / Math.max(deltaE, 1e-6);
  const transitionColor = spectrumHex(transitionWavelength);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      hoverRef.current = null;
      pulseUntilRef.current = 0;
      transitionStartRef.current = 0;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);
    const cField = semanticColor('field', surface);

    const hi = (sym: string): boolean => highlightedSymbol === sym || hoverRef.current === sym;

    const arrow = (
      ax1: number,
      ay1: number,
      ax2: number,
      ay2: number,
      color: string,
      lw: number,
      head = 6
    ) => {
      const ang = Math.atan2(ay2 - ay1, ax2 - ax1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax2, ay2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax2, ay2);
      ctx.lineTo(ax2 - head * Math.cos(ang - 0.42), ay2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(ax2 - head * Math.cos(ang + 0.42), ay2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const rrPath = (rx: number, ry: number, rw: number, rh: number, rad: number) => {
      const r = Math.max(0, Math.min(rad, rw / 2, rh / 2));
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
      ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
      ctx.arcTo(rx, ry + rh, rx, ry, r);
      ctx.arcTo(rx, ry, rx + rw, ry, r);
      ctx.closePath();
    };

    let width = 640;
    let height = 400;

    const drawLabel = (
      text: string,
      lx: number,
      ly: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      mono = false,
      sizeOverride?: number,
      maxWidth?: number
    ) => {
      const minSize = compact ? 11.5 : 12;
      const fontSize = Math.max(sizeOverride ?? minSize, minSize);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${fontSize}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      const margin = 14;
      const limitW = Math.max(12, Math.min(width - margin * 2, maxWidth ?? width - margin * 2));
      let out = text;
      if (ctx.measureText(out).width > limitW) {
        let lo = 0;
        let hiIdx = out.length;
        while (lo < hiIdx) {
          const mid = Math.ceil((lo + hiIdx) / 2);
          if (ctx.measureText(`${out.slice(0, mid)}…`).width <= limitW) lo = mid;
          else hiIdx = mid - 1;
        }
        out = lo > 0 ? `${out.slice(0, lo)}…` : '';
      }
      const textW = ctx.measureText(out).width;
      let drawX = lx;
      if (align === 'left') drawX = clamp(lx, margin, Math.max(margin, width - margin - textW));
      else if (align === 'right') drawX = clamp(lx, margin + textW, Math.max(margin + textW, width - margin));
      else {
        const half = textW / 2;
        drawX = clamp(lx, margin + half, Math.max(margin + half, width - margin - half));
      }
      const drawY = clamp(ly, margin + fontSize / 2, Math.max(margin + fontSize / 2, height - margin - fontSize / 2));
      ctx.fillText(out, drawX, drawY);
      ctx.restore();
    };

    const pushHit = (sym: string, hx: number, hy: number, hr: number) => {
      hitsRef.current.push({ sym, x: hx, y: hy, r: hr });
    };

    const drawWave = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      amp: number,
      color: string,
      alpha: number,
      phase: number,
      lw: number,
      glow: boolean
    ) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 2) return;
      const ux = (x2 - x1) / len;
      const uy = (y2 - y1) / len;
      const nx = -uy;
      const ny = ux;
      ctx.save();
      ctx.strokeStyle = rgba(color, alpha);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      if (dark && glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      const steps = Math.max(28, Math.round(len / 3));
      for (let sIdx = 0; sIdx <= steps; sIdx++) {
        const frac = sIdx / steps;
        const envelope = Math.sin(Math.PI * frac);
        const wave = Math.sin(frac * len * 0.32 - phase) * amp * envelope;
        const wx = x1 + ux * len * frac + nx * wave;
        const wy = y1 + uy * len * frac + ny * wave;
        if (sIdx === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      hitsRef.current = [];
      levelHitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 12 : 16;
      const padB = compact ? 10 : 14;
      const contentW = Math.max(160, width - padL - padR);
      const contentH = Math.max(140, height - padT - padB);

      const stripH = compact ? 40 : 46;
      const row2Y = padT + (compact ? 27 : 30);
      const mainTop = padT + stripH;
      const mainH = Math.max(120, contentH - stripH);

      const colW = contentW / 3;
      const col1X = padL + 2;
      const col2X = padL + colW + 2;
      const col3X = padL + colW * 2 + 2;

      const pulseActive = !isPlaying && performance.now() < pulseUntilRef.current;
      let animPhase: number;
      if (isPlaying) {
        const cyc = elapsedRef.current % 3.4;
        animPhase = clamp(cyc / 1.5, 0, 1);
      } else if (pulseActive) {
        const sinceClick = elapsedRef.current - transitionStartRef.current;
        animPhase = clamp(sinceClick / 0.95, 0, 1);
      } else {
        animPhase = 0.72;
      }

      /* ── 顶部信息条 ── */
      drawLabel(
        '光电效应 & 玻尔能级 · E = hν，Eₙ = −13.6/n² eV',
        padL + 2,
        padT + 9,
        cEnergy,
        true,
        'left',
        false,
        compact ? 11.5 : 12.5,
        contentW * 0.62
      );
      const statusText = hasPhoto
        ? `Ekmax = ${ekMax.toFixed(2)} eV · Uc = ${Uc.toFixed(2)} V`
        : `ν = ${nu.toFixed(1)} < ν₀ = ${thresholdNu.toFixed(1)} · 无光电子`;
      drawLabel(
        statusText,
        padL + contentW,
        padT + 9,
        hasPhoto ? cForce : cNeutral,
        hasPhoto,
        'right',
        true,
        compact ? 11 : 12,
        contentW * 0.4
      );
      pushHit('Uc', padL + contentW - 36, padT + 9, 30);

      drawLabel(
        compact ? 'h=4.14×10⁻¹⁵' : 'h = 4.136×10⁻¹⁵ eV·s',
        col1X,
        row2Y,
        hi('h') ? cKin : rgba(cKin, 0.95),
        hi('h'),
        'left',
        true,
        compact ? 11 : 12,
        colW - 6
      );
      drawLabel(
        compact ? `ν=${nu.toFixed(1)}×10¹⁴` : `ν = ${nu.toFixed(1)}×10¹⁴ Hz`,
        col2X,
        row2Y,
        hi('nu') ? (hasPhoto ? lightColor : cNeutral) : hasPhoto ? lightColor : rgba(cNeutral, 0.9),
        hi('nu'),
        'left',
        true,
        compact ? 11 : 12,
        colW - 6
      );
      drawLabel(
        compact ? `W₀=${W0.toFixed(2)}` : `W₀ = ${W0.toFixed(2)} eV`,
        col3X,
        row2Y,
        hi('W0') ? cEnergy : rgba(cEnergy, 0.95),
        hi('W0'),
        'left',
        true,
        compact ? 11 : 12,
        colW - 6
      );
      pushHit('h', col1X + 30, row2Y, 26);
      pushHit('nu', col2X + 30, row2Y, 26);
      pushHit('W0', col3X + 26, row2Y, 26);

      /* ── 左右分栏 ── */
      const gapBetween = compact ? 8 : 10;
      const leftW = Math.max(160, contentW * 0.51 - gapBetween / 2);
      const rightW = Math.max(160, contentW - leftW - gapBetween);
      const leftX = padL - 2;
      const rightX = padL + leftW + gapBetween;

      /* ══════════════ 左：光电效应 I-U 曲线 ══════════════ */
      ctx.save();
      const leftBg = ctx.createLinearGradient(0, mainTop, 0, mainTop + mainH);
      leftBg.addColorStop(0, dark ? 'rgba(167,139,250,0.055)' : 'rgba(124,58,237,0.04)');
      leftBg.addColorStop(1, dark ? 'rgba(45,212,191,0.03)' : 'rgba(13,148,136,0.025)');
      ctx.fillStyle = leftBg;
      rrPath(leftX, mainTop, leftW, mainH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const gx = leftX + (compact ? 32 : 38);
      const gy = mainTop + (compact ? 44 : 48);
      const gx2 = leftX + leftW - 14;
      const gy2 = mainTop + mainH - (compact ? 28 : 32);
      const gw = Math.max(50, gx2 - gx);
      const gh = Math.max(40, gy2 - gy);
      const uLimit = Math.max(1.6, Uc + 0.8);
      const uMin = -uLimit;
      const uMax = 1.8;
      const mapU = (uVal: number): number => gx + ((clamp(uVal, uMin, uMax) - uMin) / (uMax - uMin)) * gw;
      const mapI = (iVal: number): number => gy2 - (clamp(iVal, 0, 1.08) / 1.08) * gh;
      const soft = 0.32;
      const currentAt = (uVal: number): number => {
        if (!hasPhoto) return 0;
        if (uVal <= -Uc) return 0;
        return 1 - Math.exp(-(uVal + Uc) / soft);
      };

      /* 标题与读数 */
      drawLabel(
        '光电效应 · I-U 遏止电压曲线',
        leftX + 10,
        mainTop + 14,
        cEnergy,
        true,
        'left',
        false,
        compact ? 11 : 11.5,
        leftW * 0.62
      );
      drawLabel(
        `Uc = ${Uc.toFixed(2)} V`,
        leftX + leftW - 10,
        mainTop + 14,
        hi('Uc') ? cForce : rgba(cForce, 0.95),
        hi('Uc'),
        'right',
        true,
        compact ? 11 : 11.5,
        leftW * 0.36
      );
      pushHit('Uc', leftX + leftW - 38, mainTop + 14, 28);

      /* 光子能量 E = hν 与光波 */
      drawLabel(
        `E = hν = ${photonE.toFixed(2)} eV`,
        gx + 2,
        mainTop + 30,
        hi('E') ? cEnergy : rgba(cEnergy, 0.95),
        hi('E'),
        'left',
        true,
        compact ? 10.5 : 11.5,
        gw * 0.46
      );
      pushHit('E', gx + 40, mainTop + 30, 28);
      const waveX1 = gx + gw * 0.62;
      const waveX2 = gx2 - 2;
      drawWave(
        waveX1,
        mainTop + 30,
        waveX2,
        mainTop + 30,
        4.2,
        lightColor,
        0.92,
        isPlaying ? elapsedRef.current * 5.2 : 0.8,
        1.8,
        true
      );
      if (!hasPhoto) {
        ctx.save();
        ctx.strokeStyle = rgba(lightColor, dark ? 0.7 : 0.6);
        ctx.lineWidth = 1.3;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(gx + 18, mainTop + 30, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      pushHit('nu', (waveX1 + waveX2) / 2, mainTop + 30, 26);

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.14 : 0.12);
      ctx.lineWidth = 1;
      for (let gIdx = 1; gIdx <= 4; gIdx++) {
        const gxx = gx + (gw * gIdx) / 5;
        ctx.beginPath();
        ctx.moveTo(gxx, gy);
        ctx.lineTo(gxx, gy2);
        ctx.stroke();
      }
      for (let gIdx = 1; gIdx <= 3; gIdx++) {
        const gyy = gy2 - (gh * gIdx) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, gyy);
        ctx.lineTo(gx2, gyy);
        ctx.stroke();
      }
      ctx.restore();

      /* 坐标轴 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.5);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy2);
      ctx.lineTo(gx2, gy2);
      ctx.stroke();
      ctx.restore();
      drawLabel('I', gx + 4, gy - 8, rgba(cNeutral, dark ? 0.82 : 0.72), false, 'left', true, compact ? 11 : 11.5);
      drawLabel('U / V', gx2, gy2 + 12, rgba(cNeutral, dark ? 0.82 : 0.72), false, 'right', true, compact ? 11 : 11.5);

      /* U 轴刻度 */
      drawLabel(
        `${uMin.toFixed(1)}`,
        mapU(uMin),
        gy2 + 11,
        rgba(cNeutral, dark ? 0.66 : 0.58),
        false,
        'center',
        true,
        compact ? 10 : 10.5
      );
      drawLabel(
        '0',
        mapU(0),
        gy2 + 11,
        rgba(cNeutral, dark ? 0.66 : 0.58),
        false,
        'center',
        true,
        compact ? 10 : 10.5
      );
      drawLabel(
        `${uMax.toFixed(1)}`,
        mapU(uMax),
        gy2 + 11,
        rgba(cNeutral, dark ? 0.66 : 0.58),
        false,
        'center',
        true,
        compact ? 10 : 10.5
      );

      ctx.save();
      ctx.beginPath();
      ctx.rect(gx, gy - 1, gw + 2, gh + 2);
      ctx.clip();

      /* 由光强决定的对照曲线（淡） */
      if (hasPhoto) {
        for (let gCurve = 0; gCurve < 2; gCurve++) {
          const scaleVal = gCurve === 0 ? 0.62 : 0.34;
          ctx.save();
          ctx.strokeStyle = rgba(cEnergy, dark ? 0.22 : 0.16);
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let sIdx = 0; sIdx <= 90; sIdx++) {
            const uVal = uMin + ((uMax - uMin) * sIdx) / 90;
            const iVal = currentAt(uVal) * scaleVal;
            if (sIdx === 0) ctx.moveTo(mapU(uVal), mapI(iVal));
            else ctx.lineTo(mapU(uVal), mapI(iVal));
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      /* 曲线下面积淡填充 */
      if (hasPhoto) {
        ctx.beginPath();
        ctx.moveTo(mapU(uMin), mapI(0));
        for (let sIdx = 0; sIdx <= 100; sIdx++) {
          const uVal = uMin + ((uMax - uMin) * sIdx) / 100;
          ctx.lineTo(mapU(uVal), mapI(currentAt(uVal)));
        }
        ctx.lineTo(mapU(uMax), mapI(0));
        ctx.closePath();
        ctx.fillStyle = rgba(cEnergy, dark ? 0.14 : 0.09);
        ctx.fill();
      }

      /* 遏止电压竖线 */
      if (hasPhoto) {
        const ucX = mapU(-Uc);
        ctx.save();
        ctx.strokeStyle = rgba(cForce, hi('Uc') ? 0.96 : 0.72);
        ctx.lineWidth = hi('Uc') ? 2.2 : 1.5;
        ctx.setLineDash([5, 4]);
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = hi('Uc') ? 10 : 4;
        }
        ctx.beginPath();
        ctx.moveTo(ucX, gy);
        ctx.lineTo(ucX, gy2);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = cForce;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(ucX, mapI(0), 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 主 I-U 曲线 */
      ctx.save();
      ctx.strokeStyle = hasPhoto ? cEnergy : cNeutral;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = hasPhoto ? cEnergy : cNeutral;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      for (let sIdx = 0; sIdx <= 120; sIdx++) {
        const uVal = uMin + ((uMax - uMin) * sIdx) / 120;
        const iVal = currentAt(uVal);
        if (sIdx === 0) ctx.moveTo(mapU(uVal), mapI(iVal));
        else ctx.lineTo(mapU(uVal), mapI(iVal));
      }
      ctx.stroke();
      ctx.restore();

      /* 饱和电流标注 */
      if (hasPhoto) {
        drawLabel(
          '饱和光电流',
          mapU(1.1),
          mapI(0.93),
          rgba(cEnergy, dark ? 0.85 : 0.75),
          false,
          'center',
          true,
          compact ? 10 : 10.5,
          gw * 0.38
        );
      }

      ctx.restore();

      /* Uc 标签与未发生提示 */
      if (hasPhoto) {
        drawLabel(
          `-Uc = ${(-Uc).toFixed(2)} V`,
          mapU(-Uc),
          gy + 12,
          hi('Uc') ? cForce : rgba(cForce, 0.95),
          hi('Uc'),
          'center',
          true,
          compact ? 10.5 : 11,
          gw * 0.46
        );
        pushHit('Uc', mapU(-Uc), gy + 12, 24);
        pushHit('Uc', mapU(-Uc), gy2 - gh * 0.4, 22);
      } else {
        drawLabel(
          'ν < ν₀：未发生光电效应',
          gx + gw / 2,
          gy + gh * 0.36,
          rgba(cNeutral, dark ? 0.86 : 0.76),
          false,
          'center',
          true,
          compact ? 10.5 : 11,
          gw * 0.9
        );
        drawLabel(
          `ν₀ = W₀/h = ${thresholdNu.toFixed(1)}×10¹⁴ Hz`,
          gx + gw / 2,
          gy + gh * 0.52,
          rgba(cNeutral, dark ? 0.72 : 0.62),
          false,
          'center',
          true,
          compact ? 10 : 10.5,
          gw * 0.9
        );
      }

      /* 光电子发射小示意 */
      if (hasPhoto) {
        const emitX = mapU(0.9);
        const emitY = mapI(0.5);
        for (let eIdx = 0; eIdx < 3; eIdx++) {
          const ePhase = (((isPlaying ? elapsedRef.current * 0.7 : 0.3) + eIdx * 0.31) % 1 + 1) % 1;
          const ex = emitX + ePhase * 22;
          const ey = emitY - Math.sin(ePhase * Math.PI) * 10 + (eIdx - 1) * 5;
          ctx.save();
          ctx.fillStyle = lightColor;
          ctx.globalAlpha = 0.4 + 0.5 * Math.sin(ePhase * Math.PI);
          ctx.shadowColor = lightColor;
          ctx.shadowBlur = dark ? 7 : 2;
          ctx.beginPath();
          ctx.arc(ex, ey, 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      pushHit('E', gx + gw * 0.5, gy + gh * 0.5, 18);

      /* ══════════════ 右：玻尔能级 + 光谱色带 ══════════════ */
      ctx.save();
      const rightBg = ctx.createLinearGradient(0, mainTop, 0, mainTop + mainH);
      rightBg.addColorStop(0, dark ? 'rgba(96,165,250,0.05)' : 'rgba(37,99,235,0.035)');
      rightBg.addColorStop(1, dark ? 'rgba(251,191,36,0.03)' : 'rgba(217,119,6,0.025)');
      ctx.fillStyle = rightBg;
      rrPath(rightX, mainTop, rightW, mainH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      drawLabel(
        '玻尔能级 · 点击能级发光跃迁',
        rightX + 10,
        mainTop + 14,
        cField,
        true,
        'left',
        false,
        compact ? 11 : 11.5,
        rightW * 0.92
      );

      const levelsShown = [1, 2, 3, 4, 5];
      const levelFracs = [0.04, 0.3, 0.54, 0.72, 0.86];
      const levelAreaTop = mainTop + 38;
      const levelAreaBot = mainTop + mainH * 0.6;
      const axisX = rightX + 24;
      const levelX1 = rightX + 52;
      const levelX2 = rightX + rightW - 78;
      const levelW = Math.max(30, levelX2 - levelX1);
      const levelYFor = (lvl: number): number => {
        const idxPos = Math.max(0, Math.min(levelFracs.length - 1, lvl - 1));
        return levelAreaBot - levelFracs[idxPos] * (levelAreaBot - levelAreaTop);
      };

      /* 竖直能量轴 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.48);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(axisX, levelAreaBot + 6);
      ctx.lineTo(axisX, levelAreaTop - 4);
      ctx.stroke();
      ctx.restore();
      arrow(axisX, levelAreaTop + 8, axisX, levelAreaTop - 8, rgba(cNeutral, dark ? 0.7 : 0.6), 1.6, 5);
      drawLabel('E/eV', axisX + 6, levelAreaTop - 2, rgba(cNeutral, dark ? 0.82 : 0.72), hi('E'), 'left', true, compact ? 10 : 10.5);

      /* 五条能级 */
      for (let lvlIdx = 0; lvlIdx < levelsShown.length; lvlIdx++) {
        const lvl = levelsShown[lvlIdx];
        const lvlY = levelYFor(lvl);
        const energyVal = -13.6 / (lvl * lvl);
        const isUpper = lvl === upperLevel;
        const isLower = lvl === lowerLevel;
        const activeLevel = isUpper || isLower;
        const lvlHi = hi('E') || activeLevel;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = lvlHi ? 12 : 4;
        }
        ctx.strokeStyle = isUpper
          ? transitionColor
          : isLower
          ? cEnergy
          : rgba(cField, dark ? 0.72 : 0.58);
        ctx.lineWidth = lvlHi ? 2.6 : 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(levelX1, lvlY);
        ctx.lineTo(levelX2, lvlY);
        ctx.stroke();
        ctx.restore();

        drawLabel(
          `n=${lvl}`,
          axisX + 8,
          lvlY,
          lvlHi ? cField : rgba(cNeutral, dark ? 0.86 : 0.76),
          lvlHi,
          'left',
          true,
          compact ? 10.5 : 11
        );
        drawLabel(
          `${energyVal.toFixed(2)} eV`,
          rightX + rightW - 10,
          lvlY,
          lvlHi ? cEnergy : rgba(cNeutral, dark ? 0.78 : 0.68),
          lvlHi,
          'right',
          true,
          compact ? 10 : 10.5,
          rightW * 0.3
        );
        pushHit('E', levelX1 + levelW * 0.25, lvlY, 22);
        pushHit('E', levelX1 + levelW * 0.72, lvlY, 22);
        levelHitsRef.current.push({ level: lvl, x1: levelX1 - 10, x2: levelX2 + 8, y: lvlY });
      }

      /* 跃迁箭头、电子与光子 */
      const transX = levelX1 + levelW * 0.64;
      const yUpper = levelYFor(upperLevel);
      const yLower = levelYFor(lowerLevel);
      const electronY = yUpper + (yLower - yUpper) * animPhase;
      ctx.save();
      const transGrad = ctx.createLinearGradient(0, yUpper, 0, yLower);
      transGrad.addColorStop(0, rgba(transitionColor, 0.35));
      transGrad.addColorStop(1, rgba(transitionColor, 0.95));
      ctx.strokeStyle = transGrad;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = transitionColor;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(transX, yUpper);
      ctx.lineTo(transX, yLower - 4);
      ctx.stroke();
      ctx.restore();
      arrow(transX, yLower + 12, transX, yLower + 2, transitionColor, 2.2, 6);

      /* 电子光点 */
      ctx.save();
      const eHalo = ctx.createRadialGradient(transX, electronY, 0.5, transX, electronY, 13);
      eHalo.addColorStop(0, dark ? 'rgba(255,255,255,0.98)' : '#FFFFFF');
      eHalo.addColorStop(0.4, rgba(transitionColor, 0.85));
      eHalo.addColorStop(1, rgba(transitionColor, 0));
      ctx.fillStyle = eHalo;
      ctx.beginPath();
      ctx.arc(transX, electronY, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = dark ? '#FFFFFF' : transitionColor;
      ctx.shadowColor = transitionColor;
      ctx.shadowBlur = dark ? 12 : 3;
      ctx.beginPath();
      ctx.arc(transX, electronY, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 发射光子波包（向右传播） */
      const photonX1 = levelX1 + levelW * 0.86;
      const photonX2 = rightX + rightW - 16;
      const photonY = (yUpper + yLower) / 2;
      const wavePhase = isPlaying ? elapsedRef.current * 6 : pulseActive ? animPhase * 8 : 1.2;
      drawWave(photonX1, photonY, photonX2, photonY, 4.5, transitionColor, 0.95, wavePhase, 2, true);
      drawLabel(
        `ΔE = ${deltaE.toFixed(2)} eV`,
        levelX1 + levelW * 0.3,
        yUpper + (yLower - yUpper) * 0.5,
        transitionColor,
        true,
        'center',
        true,
        compact ? 10.5 : 11,
        levelW * 0.62
      );
      pushHit('E', transX, (yUpper + yLower) / 2, 22);
      pushHit('E', (photonX1 + photonX2) / 2, photonY, 20);

      /* 光谱色带 */
      const bandX1 = rightX + 12;
      const bandX2 = rightX + rightW - 12;
      const bandW = Math.max(60, bandX2 - bandX1);
      const bandY = mainTop + mainH - (compact ? 50 : 56);
      const bandH = compact ? 14 : 18;
      drawLabel(
        '可见光谱 · 发射线 λ / nm',
        bandX1,
        bandY - 22,
        rgba(cNeutral, dark ? 0.82 : 0.72),
        false,
        'left',
        false,
        compact ? 10 : 10.5,
        bandW * 0.7
      );
      const mapNm = (nmVal: number): number => bandX1 + ((clamp(nmVal, 380, 780) - 380) / 400) * bandW;

      ctx.save();
      rrPath(bandX1, bandY, bandW, bandH, 4);
      ctx.clip();
      const bandGrad = ctx.createLinearGradient(bandX1, 0, bandX2, 0);
      for (const stop of SPECTRUM_STOPS) {
        bandGrad.addColorStop(clamp((stop.nm - 380) / 400, 0, 1), stop.hex);
      }
      ctx.fillStyle = bandGrad;
      ctx.fillRect(bandX1, bandY, bandW, bandH);
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.18)' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(bandX1, bandY, bandW, bandH * 0.42);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.25)' : 'rgba(63,61,56,0.28)';
      ctx.lineWidth = 1;
      rrPath(bandX1, bandY, bandW, bandH, 4);
      ctx.stroke();
      ctx.restore();

      /* 可见谱静态标记 410 / 434 / 486 / 656 */
      const staticLines = [410, 434, 486, 656];
      for (const nmLine of staticLines) {
        const mx = mapNm(nmLine);
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(mx, bandY + 1);
        ctx.lineTo(mx, bandY + bandH - 1);
        ctx.stroke();
        ctx.restore();
      }

      /* 当前跃迁谱线 */
      const activeInVisible = transitionWavelength >= 380 && transitionWavelength <= 780;
      const activeMarkerX = activeInVisible
        ? mapNm(transitionWavelength)
        : transitionWavelength < 380
        ? bandX1 + 6
        : bandX2 - 6;
      ctx.save();
      if (dark) {
        ctx.shadowColor = transitionColor;
        ctx.shadowBlur = 12;
      }
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(activeMarkerX, bandY - 2);
      ctx.lineTo(activeMarkerX, bandY + bandH + 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = transitionColor;
      if (dark) {
        ctx.shadowColor = transitionColor;
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(activeMarkerX, bandY + bandH / 2, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 波长读数 */
      const wlLabel =
        transitionWavelength < 380
          ? `λ = ${transitionWavelength.toFixed(1)} nm（紫外）`
          : transitionWavelength > 780
          ? `λ = ${transitionWavelength.toFixed(0)} nm（红外）`
          : `λ = ${transitionWavelength.toFixed(0)} nm`;
      drawLabel(
        wlLabel,
        activeInVisible ? activeMarkerX : transitionWavelength < 380 ? bandX1 + 4 : bandX2 - 4,
        bandY + bandH + 12,
        transitionColor,
        true,
        activeInVisible ? 'center' : transitionWavelength < 380 ? 'left' : 'right',
        true,
        compact ? 10.5 : 11,
        bandW * 0.6
      );
      /* 波长刻度 */
      for (let tickIdx = 0; tickIdx < 5; tickIdx++) {
        const nmTick = 400 + tickIdx * 100;
        drawLabel(
          `${nmTick}`,
          mapNm(nmTick),
          bandY - 6,
          rgba(cNeutral, dark ? 0.55 : 0.48),
          false,
          'center',
          true,
          compact ? 9 : 9.5
        );
      }
      pushHit('E', activeMarkerX, bandY + bandH / 2, 24);
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width || 640));
      height = Math.max(1, Math.round(rect.height || 400));
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const findLevelHit = (px: number, py: number): number | null => {
      let bestLevel: number | null = null;
      let bestDist = Infinity;
      for (const hit of levelHitsRef.current) {
        if (px >= hit.x1 && px <= hit.x2 && Math.abs(py - hit.y) <= 15) {
          const dist = Math.abs(py - hit.y);
          if (dist < bestDist) {
            bestDist = dist;
            bestLevel = hit.level;
          }
        }
      }
      return bestLevel;
    };

    const triggerTransition = (clickLevel: number) => {
      const nextLevel = clickLevel === 1 ? 2 : clickLevel;
      transitionStartRef.current = elapsedRef.current;
      pulseUntilRef.current = performance.now() + 1400;
      onParamChange?.('nLevel', nextLevel);
      ensureTick();
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      const hitLevel = findLevelHit(px, py);
      if (hitLevel == null) return;
      ev.preventDefault();
      triggerTransition(hitLevel);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      let best: string | null = null;
      let bestDist = Infinity;
      const levelHit = findLevelHit(px, py);
      if (levelHit != null) {
        best = 'E';
        bestDist = 0;
      }
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
        }
      }
      canvas.style.cursor = levelHit != null ? 'pointer' : best ? 'pointer' : 'default';
      if (best !== hoverRef.current) {
        hoverRef.current = best;
        onHoverSymbol?.(best);
        if (!active || !isPlaying) draw();
      }
    };

    const onLeave = () => {
      canvas.style.cursor = 'default';
      if (hoverRef.current !== null) {
        hoverRef.current = null;
        onHoverSymbol?.(null);
        if (!active || !isPlaying) draw();
      }
    };

    let raf = 0;
    let stopped = false;
    let running = false;
    let lastTs: number | null = null;

    function ensureTick() {
      if (running || stopped) return;
      running = true;
      lastTs = null;
      raf = requestAnimationFrame(tick);
    }

    const shouldAnimate = (): boolean => isPlaying || performance.now() < pulseUntilRef.current;

    function tick(now: number) {
      if (stopped) {
        running = false;
        return;
      }
      if (lastTs == null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dt;
      draw();
      if (shouldAnimate()) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
        draw();
      }
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onLeave);
    resize();
    draw();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => resize());
      ro.observe(root);
    } else {
      window.addEventListener('resize', resize);
    }

    if (active && shouldAnimate()) {
      ensureTick();
    } else {
      draw();
    }

    return () => {
      stopped = true;
      running = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [
    nu,
    W0,
    nLevel,
    photonE,
    ekMax,
    hasPhoto,
    Uc,
    thresholdNu,
    photonWavelength,
    lightColor,
    upperLevel,
    lowerLevel,
    deltaE,
    transitionWavelength,
    transitionColor,
    surface,
    active,
    isPlaying,
    resetSignal,
    highlightedSymbol,
    compact,
    onHoverSymbol,
    onParamChange
  ]);

  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="光电效应与玻尔能级实验：左侧 I-U 遏止电压曲线，右侧点击能级触发光子跃迁与光谱色带"
      />
    </div>
  );
};

export default PhotoelectricBohrLab;
