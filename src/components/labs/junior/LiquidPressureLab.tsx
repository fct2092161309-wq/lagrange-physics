import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';
import { CANVAS_FONT_SANS, CANVAS_FONT_MONO } from '../../../lib/theme';

interface HitTarget {
  sym: string;
  x: number;
  y: number;
  r: number;
}

interface HudPart {
  text: string;
  color: string;
  sym?: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 液体压强与连通器实验：h / rho / shape 参数驱动，测深探头、U形管 Δh 与底部压强，
 * 并用三种容器轮廓对照证明同一深度同种液体底部压强与形状无关。
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 p / rho / g / h 触发 onHoverSymbol；highlightedSymbol 高亮
 */
export const LiquidPressureLab: FC<LabRuntimeProps> = ({
  params,
  surface,
  isPlaying,
  resetSignal,
  active,
  highlightedSymbol,
  onHoverSymbol,
  compact = false
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);

  const h = clamp(asNumber(params.h, 0.5), 0.05, 1.5);
  const rho = clamp(asNumber(params.rho, 1000), 500, 2000);
  const shape = Math.round(clamp(asNumber(params.shape, 0), 0, 2));

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      lastTimeRef.current = null;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cField = semanticColor('field', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const HUD_MARGIN = 16;
    const minLabel = compact ? 11.5 : 12;

    const g = 10;
    const p = rho * g * h;
    const pKpa = p / 1000;
    const deltaH = (p / (1000 * g)) * 100; // cm 水柱
    const shapeNames = ['直筒', '上宽', '上窄'];

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const isCjk = (text: string): boolean => /[\u3400-\u9fff]/.test(text);

    const measureTextWidth = (
      text: string,
      weight: number,
      size: number,
      sans: boolean
    ): number => {
      ctx.save();
      ctx.font = `${weight} ${size}px ${sans ? CANVAS_FONT_SANS : CANVAS_FONT_MONO}`;
      const w = ctx.measureText(text).width;
      ctx.restore();
      return w;
    };

    const truncateToWidth = (
      text: string,
      maxW: number,
      weight: number,
      size: number,
      sans: boolean
    ): string => {
      if (measureTextWidth(text, weight, size, sans) <= maxW) return text;
      let t = text;
      while (t.length > 1 && measureTextWidth(`${t}…`, weight, size, sans) > maxW) {
        t = t.slice(0, -1);
      }
      return `${t}…`;
    };

    const wrapText = (
      text: string,
      weight: number,
      size: number,
      sans: boolean,
      maxW: number
    ): string[] => {
      ctx.save();
      ctx.font = `${weight} ${size}px ${sans ? CANVAS_FONT_SANS : CANVAS_FONT_MONO}`;
      const out: string[] = [];
      let line = '';
      for (const ch of text) {
        const next = line + ch;
        if (line && ctx.measureText(next).width > maxW) {
          out.push(line);
          line = ch;
        } else {
          line = next;
        }
      }
      if (line) out.push(line);
      ctx.restore();
      return out;
    };

    const wrapParts = (parts: HudPart[], maxW: number, fontSize: number): HudPart[][] => {
      ctx.save();
      ctx.font = `700 ${fontSize}px ${CANVAS_FONT_MONO}`;
      const lines: HudPart[][] = [[]];
      let curW = 0;
      let has = false;
      for (const part of parts) {
        const w = ctx.measureText(part.text).width;
        const isSpace = part.text.trim() === '' && !part.sym;
        if (isSpace) {
          if (has && curW + w <= maxW) {
            lines[lines.length - 1].push(part);
            curW += w;
          }
          continue;
        }
        if (has && curW + w > maxW) {
          lines.push([]);
          curW = 0;
          has = false;
        }
        lines[lines.length - 1].push(part);
        curW += w;
        has = true;
      }
      ctx.restore();
      return lines.length > 0 && lines[lines.length - 1].length > 0 ? lines : [[]];
    };

    const arrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number,
      head = 6
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const doubleArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number
    ) => {
      arrow(x1, y1, x2, y2, color, lineWidth, 5);
      arrow(x2, y2, x1, y1, color, lineWidth, 5);
    };

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      baseline: CanvasTextBaseline = 'middle',
      sizeOverride?: number,
      weightOverride?: number
    ) => {
      const size = Math.max(minLabel, sizeOverride ?? minLabel);
      const weight = weightOverride ?? (emphasized ? 700 : 500);
      const sans = isCjk(text);
      ctx.save();
      ctx.font = `${weight} ${size}px ${sans ? CANVAS_FONT_SANS : CANVAS_FONT_MONO}`;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.fillStyle = color;
      const maxW = Math.max(24, width - HUD_MARGIN * 2);
      let txt = text;
      if (ctx.measureText(txt).width > maxW) {
        while (txt.length > 1 && ctx.measureText(`${txt}…`).width > maxW) {
          txt = txt.slice(0, -1);
        }
        txt = `${txt}…`;
      }
      const tw = ctx.measureText(txt).width;
      let drawX = x;
      const left = align === 'right' ? drawX - tw : align === 'center' ? drawX - tw / 2 : drawX;
      if (left < HUD_MARGIN) drawX += HUD_MARGIN - left;
      else if (left + tw > width - HUD_MARGIN) drawX -= left + tw - (width - HUD_MARGIN);
      const yMin = HUD_MARGIN + size * 0.6;
      const yMax = height - HUD_MARGIN - size * 0.6;
      const drawY = yMax > yMin ? clamp(y, yMin, yMax) : y;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      ctx.fillText(txt, drawX, drawY);
      ctx.restore();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const hudFs = minLabel;
      const hudLineH = Math.max(18, Math.round(hudFs * 1.55));
      const hudMaxW = Math.max(20, width - HUD_MARGIN * 2);

      const tokenParts: HudPart[] = compact
        ? [
            { text: `p=${p.toFixed(0)}Pa`, color: cForce, sym: 'p' },
            { text: '  ', color: cNeutral },
            { text: `ρ=${rho}`, color: cField, sym: 'rho' },
            { text: '  ', color: cNeutral },
            { text: 'g=10', color: cAcc, sym: 'g' },
            { text: '  ', color: cNeutral },
            { text: `h=${h.toFixed(2)}`, color: cKin, sym: 'h' }
          ]
        : [
            { text: `p = ${p.toFixed(0)} Pa`, color: cForce, sym: 'p' },
            { text: '   ', color: cNeutral },
            { text: `ρ = ${rho} kg/m³`, color: cField, sym: 'rho' },
            { text: '   ', color: cNeutral },
            { text: 'g = 10 N/kg', color: cAcc, sym: 'g' },
            { text: '   ', color: cNeutral },
            { text: `h = ${h.toFixed(2)} m`, color: cKin, sym: 'h' }
          ];
      const tokenLines = wrapParts(tokenParts, hudMaxW, hudFs);
      const formulaText = compact
        ? `p=ρgh 与形状无关(${shapeNames[shape]})`
        : `p = ρgh = ${rho} × 10 × ${h.toFixed(2)} = ${p.toFixed(0)} Pa（${pKpa.toFixed(1)} kPa）；同深度同液体，底部压强与形状无关`;
      const formulaLines = wrapText(formulaText, 500, hudFs, false, hudMaxW);

      const totalHudLines = tokenLines.length + formulaLines.length;
      const hudBottom = height - HUD_MARGIN;
      const hudTop = hudBottom - totalHudLines * hudLineH;
      const plotBottom = hudTop - (compact ? 10 : 14);

      const padT = compact ? 24 : 28;
      const cx = width * 0.29;
      const containerW = clamp(width * 0.2, compact ? 68 : 92, 176);
      const yTop = padT + (compact ? 18 : 24);
      const yBottom = plotBottom - 8;
      const innerH = Math.max(60, yBottom - yTop);
      const capacity = 1.6;
      const sY = innerH / capacity;

      const wRatio = (s: number): [number, number] => {
        if (s === 1) return [1, 0.58];
        if (s === 2) return [0.58, 1];
        return [1, 1];
      };
      const [topRatio, botRatio] = wRatio(shape);
      const topW = containerW * topRatio;
      const botW = containerW * botRatio;
      const leftTop = cx - topW / 2;
      const rightTop = cx + topW / 2;
      const leftBot = cx - botW / 2;
      const rightBot = cx + botW / 2;
      const maxRight = cx + containerW / 2;
      const minLeft = cx - containerW / 2;

      const surfaceY = yBottom - h * sY;
      const frac = h / capacity;
      const leftAt = leftBot + (leftTop - leftBot) * frac;
      const rightAt = rightBot + (rightTop - rightBot) * frac;

      /* 主容器液体 */
      ctx.save();
      ctx.fillStyle = hexToRgba(cField, dark ? 0.2 : 0.16);
      ctx.beginPath();
      ctx.moveTo(leftBot, yBottom);
      ctx.lineTo(rightBot, yBottom);
      ctx.lineTo(rightAt, surfaceY);
      ctx.lineTo(leftAt, surfaceY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      /* 液面（微微波动） */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 2;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      const segs = 12;
      for (let i = 0; i <= segs; i++) {
        const px = leftAt + ((rightAt - leftAt) * i) / segs;
        const amp = active && isPlaying ? 1.1 : 0;
        const py = surfaceY + Math.sin(i * 0.8 + elapsedRef.current * 2.2) * amp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 容器壁 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = compact ? 1.8 : 2.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(leftTop, yTop);
      ctx.lineTo(leftBot, yBottom);
      ctx.lineTo(rightBot, yBottom);
      ctx.lineTo(rightTop, yTop);
      ctx.stroke();
      ctx.restore();

      /* 深度 h 支架（容器左侧） */
      const hHi = hi('h');
      const bracketX = minLeft - (compact ? 10 : 16);
      ctx.save();
      if (hHi && dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      doubleArrow(bracketX, surfaceY, bracketX, yBottom, cKin, hHi ? 2.8 : 1.5);
      ctx.restore();

      const hText = compact ? `h=${h.toFixed(2)}` : `h=${h.toFixed(2)}m`;
      const hWeight = hHi ? 700 : 500;
      const hTextW = measureTextWidth(hText, hWeight, minLabel, false);
      const hCanSide = bracketX - 4 - hTextW >= HUD_MARGIN;
      if (hCanSide) {
        label(hText, bracketX - 4, (surfaceY + yBottom) / 2, cKin, hHi, 'right', 'middle');
      } else {
        label(
          hText,
          HUD_MARGIN,
          Math.max(HUD_MARGIN + minLabel * 0.6 + 2, surfaceY - (minLabel + 6)),
          cKin,
          hHi,
          'left',
          'middle'
        );
      }
      hitsRef.current.push({
        sym: 'h',
        x: bracketX,
        y: (surfaceY + yBottom) / 2,
        r: compact ? 20 : 24
      });

      /* 测深探头（容器底部） */
      const probeX = cx;
      const probeY = yBottom - 8;
      const pForceHi = hi('p');
      ctx.save();
      if (pForceHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = hexToRgba(cForce, 0.82);
      ctx.strokeStyle = cForce;
      ctx.lineWidth = 1.4;
      const pw = compact ? 16 : 22;
      const ph = compact ? 8 : 10;
      const pr = 3;
      const px0 = probeX - pw / 2;
      const py0 = probeY - ph / 2;
      const px1 = px0 + pw;
      const py1 = py0 + ph;
      ctx.beginPath();
      ctx.moveTo(px0 + pr, py0);
      ctx.lineTo(px1 - pr, py0);
      ctx.quadraticCurveTo(px1, py0, px1, py0 + pr);
      ctx.lineTo(px1, py1 - pr);
      ctx.quadraticCurveTo(px1, py1, px1 - pr, py1);
      ctx.lineTo(px0 + pr, py1);
      ctx.quadraticCurveTo(px0, py1, px0, py1 - pr);
      ctx.lineTo(px0, py0 + pr);
      ctx.quadraticCurveTo(px0, py0, px0 + pr, py0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (active && isPlaying) {
        const basePhase = (elapsedRef.current % 1.4) / 1.4;
        for (let k = 3; k >= 0; k--) {
          const ph2 = (basePhase - k * 0.18 + 2) % 1;
          const ringR = (compact ? 8 : 11) + ph2 * (compact ? 10 : 14);
          const mainAlpha = (1 - ph2) * 0.5;
          const trailAlpha = (1 - ph2) * 0.35 * (1 - k * 0.22);
          if (k > 0 && trailAlpha < 0.05) continue;
          ctx.save();
          ctx.strokeStyle = cForce;
          ctx.globalAlpha = k === 0 ? mainAlpha : clamp(trailAlpha, 0.06, 0.35);
          ctx.lineWidth = k === 0 ? 1.4 : 1.1;
          if (dark) {
            ctx.shadowColor = cForce;
            ctx.shadowBlur = 9;
          }
          ctx.beginPath();
          ctx.arc(probeX, probeY, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      /* 底部压强读数 */
      const pText = compact ? `p=${p.toFixed(0)}` : `p=${p.toFixed(0)} Pa`;
      const pLabelY = yBottom - (compact ? 22 : 28);
      label(pText, cx, pLabelY, cForce, pForceHi, 'center', 'middle', minLabel, pForceHi ? 700 : 600);
      hitsRef.current.push({ sym: 'p', x: probeX, y: probeY, r: compact ? 22 : 26 });
      hitsRef.current.push({
        sym: 'p',
        x: cx,
        y: pLabelY,
        r: compact ? 20 : 24
      });

      /* U 形管压强计 */
      const ucx = width * 0.6;
      const limbOffset = compact ? 10 : 14;
      const ulx = ucx - limbOffset;
      const urx = ucx + limbOffset;
      const uTopY = yTop + (compact ? 2 : 4);
      const uBotY = yBottom;
      const arcCy = uBotY - limbOffset;
      const tubeW = compact ? 6 : 8;

      const baseFill = innerH * 0.34;
      const baseLevelY = yBottom - baseFill;
      const visDelta = clamp(p / 12000, 0, 1) * (innerH * 0.4);
      const leftLevel = baseLevelY + visDelta / 2;
      const rightLevel = baseLevelY - visDelta / 2;

      /* 三种形状对照小图（先算坐标，供 Δh 标签让位） */
      const miniX0 = width * (compact ? 0.74 : 0.77);
      const miniX1 = width - HUD_MARGIN;
      const miniW = Math.max(36, miniX1 - miniX0);
      const miniTop = padT + (compact ? 12 : 16);
      const miniBottom = padT + (compact ? 46 : 62);
      const miniH = Math.max(20, miniBottom - miniTop);
      const cellW = miniW / 3;

      /* 连接软管：探头 → U 形管左管顶端 */
      const hoseX = maxRight + (compact ? 12 : 18);
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.45)' : 'rgba(63,61,56,0.4)';
      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(probeX + (compact ? 7 : 10), probeY);
      ctx.lineTo(hoseX, probeY);
      ctx.lineTo(hoseX, uTopY);
      ctx.lineTo(ulx, uTopY);
      ctx.stroke();
      ctx.restore();

      /* U 形玻璃管外廓 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.45)' : 'rgba(63,61,56,0.4)';
      ctx.lineWidth = tubeW;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(ulx, uTopY);
      ctx.lineTo(ulx, arcCy);
      ctx.arc(ucx, arcCy, limbOffset, Math.PI, 0, true);
      ctx.lineTo(urx, uTopY);
      ctx.stroke();
      ctx.restore();

      /* U 形管内液体 */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = tubeW * 0.58;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(ulx, leftLevel);
      ctx.lineTo(ulx, arcCy);
      ctx.arc(ucx, arcCy, limbOffset, Math.PI, 0, true);
      ctx.lineTo(urx, rightLevel);
      ctx.stroke();
      ctx.restore();

      /* 液面小横线 */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ulx - tubeW / 2, leftLevel);
      ctx.lineTo(ulx + tubeW / 2, leftLevel);
      ctx.moveTo(urx - tubeW / 2, rightLevel);
      ctx.lineTo(urx + tubeW / 2, rightLevel);
      ctx.stroke();
      ctx.restore();

      /* U 形管 Δh 标注 */
      const dhHi = hi('p') || hi('rho') || hi('g') || hi('h');
      const dhX = urx + (compact ? 9 : 13);
      ctx.save();
      if (dhHi && dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 10;
      }
      doubleArrow(dhX, rightLevel, dhX, leftLevel, cAcc, dhHi ? 2.4 : 1.4);
      ctx.restore();

      const rawDeltaText = compact
        ? `Δh=${deltaH.toFixed(1)}cm`
        : `Δh=${deltaH.toFixed(1)}cm（水柱）`;
      const deltaSans = isCjk(rawDeltaText);
      const deltaAvail = Math.max(40, miniX0 - 8 - HUD_MARGIN);
      const deltaText = truncateToWidth(
        rawDeltaText,
        deltaAvail,
        dhHi ? 700 : 500,
        minLabel,
        deltaSans
      );
      const deltaW = measureTextWidth(deltaText, dhHi ? 700 : 500, minLabel, deltaSans);
      const deltaY = uTopY - (compact ? 12 : 14);
      const deltaX = clamp(
        ucx,
        HUD_MARGIN + deltaW / 2,
        Math.max(HUD_MARGIN + deltaW / 2, Math.min(width - HUD_MARGIN, miniX0 - 8) - deltaW / 2)
      );
      label(deltaText, deltaX, deltaY, cAcc, dhHi, 'center', 'middle');

      /* 三种形状对照小图 */
      label('p 相同', (miniX0 + miniX1) / 2, padT, cNeutral, false, 'center', 'middle');
      for (let s = 0; s < 3; s++) {
        const mcx = miniX0 + cellW * (s + 0.5);
        const mw = cellW * 0.56;
        const [tr, br] = wRatio(s);
        const mtw = mw * tr;
        const mbw = mw * br;
        const mLeftT = mcx - mtw / 2;
        const mRightT = mcx + mtw / 2;
        const mLeftB = mcx - mbw / 2;
        const mRightB = mcx + mbw / 2;
        const mFrac = h / capacity;
        const mSurf = miniBottom - mFrac * miniH;
        const ml = mLeftB + (mLeftT - mLeftB) * mFrac;
        const mr = mRightB + (mRightT - mRightB) * mFrac;
        ctx.save();
        ctx.fillStyle = hexToRgba(cField, s === shape ? 0.26 : 0.14);
        ctx.beginPath();
        ctx.moveTo(mLeftB, miniBottom);
        ctx.lineTo(mRightB, miniBottom);
        ctx.lineTo(mr, mSurf);
        ctx.lineTo(ml, mSurf);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = s === shape ? (hi('p') ? cForce : cField) : cNeutral;
        ctx.globalAlpha = s === shape ? 1 : 0.5;
        ctx.lineWidth = s === shape ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.moveTo(mLeftT, miniTop);
        ctx.lineTo(mLeftB, miniBottom);
        ctx.lineTo(mRightB, miniBottom);
        ctx.lineTo(mRightT, miniTop);
        ctx.stroke();
        ctx.restore();
        label(
          shapeNames[s],
          mcx,
          miniBottom + (compact ? 12 : 14),
          s === shape ? cField : cNeutral,
          false,
          'center',
          'middle'
        );
      }

      /* 底部 HUD 读数（可悬停 token） */
      const renderTokenLine = (parts: HudPart[], y: number) => {
        let cursor = HUD_MARGIN;
        for (const part of parts) {
          const emphasized = part.sym ? hi(part.sym) : false;
          const weight = emphasized ? 700 : 500;
          ctx.save();
          ctx.font = `${weight} ${hudFs}px ${CANVAS_FONT_MONO}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = part.color;
          if (emphasized && dark) {
            ctx.shadowColor = part.color;
            ctx.shadowBlur = 9;
          }
          ctx.fillText(part.text, cursor, y);
          const w = ctx.measureText(part.text).width;
          ctx.restore();
          if (part.sym) {
            hitsRef.current.push({
              sym: part.sym,
              x: cursor + w / 2,
              y,
              r: Math.max(16, w / 2 + 4)
            });
          }
          cursor += w;
        }
      };

      let lineIndex = 0;
      for (const line of tokenLines) {
        if (line.length > 0) {
          renderTokenLine(line, hudTop + lineIndex * hudLineH + hudLineH / 2);
        }
        lineIndex++;
      }
      ctx.save();
      ctx.font = `500 ${hudFs}px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = cNeutral;
      for (const line of formulaLines) {
        ctx.fillText(line, HUD_MARGIN, hudTop + lineIndex * hudLineH + hudLineH / 2);
        lineIndex++;
      }
      ctx.restore();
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

    const onMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      let best: string | null = null;
      let bestD = Infinity;
      for (const target of hitsRef.current) {
        const d = Math.hypot(px - target.x, py - target.y);
        if (d <= target.r && d < bestD) {
          best = target.sym;
          bestD = d;
        }
      }
      canvas.style.cursor = best ? 'pointer' : 'default';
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

    const tick = (now: number) => {
      if (stopped) return;
      if (lastTs == null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dt;
      lastTimeRef.current = now;
      draw();
      raf = requestAnimationFrame(tick);
    };

    canvas.addEventListener('pointermove', onMove);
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

    if (active && isPlaying) {
      lastTs = null;
      raf = requestAnimationFrame(tick);
    } else {
      draw();
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [h, rho, shape, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="液体压强与连通器实验：测深探头、U形管液面差、底部压强与容器形状无关"
      />
    </div>
  );
};

export default LiquidPressureLab;
