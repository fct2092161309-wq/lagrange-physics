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
 * 欧姆定律与电功率极值实验：U / r0 / R 参数驱动，实时 P-R 曲线标出 R=r0 极值点
 * 与电流、电压、电功率读数。
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 P / U / I / R 触发 onHoverSymbol；highlightedSymbol 高亮
 */
export const OhmsPowerLab: FC<LabRuntimeProps> = ({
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

  const U = clamp(asNumber(params.U, 6), 1, 24);
  const r0 = clamp(asNumber(params.r0, 2), 0.2, 12);
  const R = clamp(asNumber(params.R, 4), 0.1, 40);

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
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const HUD_MARGIN = 16;
    const minLabel = compact ? 11.5 : 12;

    const I = U / (R + r0);
    const UR = I * R;
    const P = I * I * R;
    const Pmax = (U * U) / (4 * r0);
    const Rplot = Math.max(R * 1.35, r0 * 4.5, 8);
    const yMax = Pmax * 1.1;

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
      head = 7,
      dashed = false
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([5, 4]);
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
            { text: `U=${U.toFixed(1)}V`, color: cField, sym: 'U' },
            { text: '  ', color: cNeutral },
            { text: `I=${I.toFixed(2)}A`, color: cKin, sym: 'I' },
            { text: '  ', color: cNeutral },
            { text: `R=${R.toFixed(1)}Ω`, color: cAcc, sym: 'R' },
            { text: '  ', color: cNeutral },
            { text: `P=${P.toFixed(2)}W`, color: cEnergy, sym: 'P' }
          ]
        : [
            { text: `U = ${U.toFixed(1)} V`, color: cField, sym: 'U' },
            { text: '   ', color: cNeutral },
            { text: `I = ${I.toFixed(2)} A`, color: cKin, sym: 'I' },
            { text: '   ', color: cNeutral },
            { text: `U_R = ${UR.toFixed(2)} V`, color: cField },
            { text: '   ', color: cNeutral },
            { text: `R = ${R.toFixed(1)} Ω`, color: cAcc, sym: 'R' },
            { text: '   ', color: cNeutral },
            { text: `P = ${P.toFixed(2)} W`, color: cEnergy, sym: 'P' }
          ];
      const tokenLines = wrapParts(tokenParts, hudMaxW, hudFs);
      const formulaText = compact
        ? `Pmax=${Pmax.toFixed(2)}W @R=r0=${r0.toFixed(1)}Ω`
        : `P = I²R = U²R/(R+r0)²；当 R = r0 = ${r0.toFixed(1)} Ω 时 P 最大，Pmax = U²/(4r0) = ${Pmax.toFixed(2)} W`;
      const formulaLines = wrapText(formulaText, 500, hudFs, false, hudMaxW);

      const totalHudLines = tokenLines.length + formulaLines.length;
      const hudBottom = height - HUD_MARGIN;
      const hudTop = hudBottom - totalHudLines * hudLineH;
      const plotBottom = hudTop - (compact ? 12 : 16);

      const padT = compact ? 26 : 30;
      const leftW = width * (compact ? 0.34 : 0.33);

      /* ---------- 左侧迷你电路图 ---------- */
      const lx0 = Math.max(HUD_MARGIN, leftW * 0.16);
      const lx1 = Math.max(lx0 + 40, leftW * 0.86);
      const ly0 = padT + (compact ? 18 : 22);
      const ly1 = plotBottom - (compact ? 28 : 34);
      const loopW = Math.max(40, lx1 - lx0);
      const loopH = Math.max(50, ly1 - ly0);
      const bx = lx0 + loopW * 0.26;
      const rx0 = lx0 + loopW * 0.6;
      const midY = (ly0 + ly1) / 2;

      const wireColor = dark ? 'rgba(203,213,225,0.72)' : 'rgba(63,61,56,0.72)';
      const wire = (x1: number, y1: number, x2: number, y2: number) => {
        ctx.save();
        ctx.strokeStyle = wireColor;
        ctx.lineWidth = compact ? 1.6 : 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
      };

      wire(lx0, ly0, bx - 5, ly0);
      wire(bx + 5, ly0, rx0 - 11, ly0);
      wire(rx0 + 11, ly0, lx1, ly0);
      wire(lx1, ly0, lx1, midY - 19);
      wire(lx1, midY + 19, lx1, ly1);
      wire(lx0, ly1, lx1, ly1);
      wire(lx0, ly0, lx0, ly1);

      /* 电流流动点（沿回路，带渐隐尾迹） */
      if (I > 1e-6) {
        const per = 2 * (loopW + loopH);
        const speed = clamp(28 + I * 42, 28, 180);
        const count = compact ? 8 : 12;
        const offset = (elapsedRef.current * speed) % per;
        const pointOnCircuit = (d: number): [number, number] => {
          let t = ((d % per) + per) % per;
          if (t <= loopH) return [lx0, ly0 + t];
          t -= loopH;
          if (t <= loopW) return [lx0 + t, ly1];
          t -= loopW;
          if (t <= loopH) return [lx1, ly1 - t];
          t -= loopH;
          return [lx1 - t, ly0];
        };
        const skipDot = (px: number, py: number): boolean =>
          Math.hypot(px - bx, py - ly0) < 12 ||
          Math.hypot(px - rx0, py - ly0) < 14 ||
          Math.hypot(px - lx1, py - midY) < 22;
        const baseR = compact ? 1.9 : 2.3;
        const dots: Array<{ d: number; px: number; py: number }> = [];
        for (let k = 0; k < count; k++) {
          const d = (offset + (k * per) / count) % per;
          const [px, py] = pointOnCircuit(d);
          if (skipDot(px, py)) continue;
          dots.push({ d, px, py });
        }
        ctx.save();
        ctx.fillStyle = cKin;
        const trailStep = compact ? 5 : 6.5;
        for (const dot of dots) {
          for (let tr = 3; tr >= 1; tr--) {
            const td = ((dot.d - tr * trailStep) % per + per) % per;
            const [tx, ty] = pointOnCircuit(td);
            if (skipDot(tx, ty)) continue;
            ctx.globalAlpha = clamp(0.35 * (1 - tr * 0.24), 0.06, 0.35);
            ctx.beginPath();
            ctx.arc(tx, ty, Math.max(1, baseR * (1 - tr * 0.16)), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        ctx.save();
        ctx.fillStyle = cKin;
        ctx.globalAlpha = 0.88;
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 9;
        }
        ctx.beginPath();
        for (const dot of dots) {
          ctx.moveTo(dot.px + baseR, dot.py);
          ctx.arc(dot.px, dot.py, baseR, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }

      /* 电源 U */
      const uHi = hi('U');
      ctx.save();
      if (uHi && dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = cField;
      ctx.lineWidth = uHi ? 3.2 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 5, ly0 - 10);
      ctx.lineTo(bx - 5, ly0 + 10);
      ctx.moveTo(bx + 5, ly0 - 5);
      ctx.lineTo(bx + 5, ly0 + 5);
      ctx.stroke();
      ctx.restore();
      label(
        `U=${U.toFixed(1)}V`,
        bx,
        ly0 - (compact ? 13 : 14),
        cField,
        uHi,
        'center',
        'middle'
      );
      hitsRef.current.push({ sym: 'U', x: bx, y: ly0 - 4, r: compact ? 20 : 24 });

      /* 内阻 r0 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(rx0 - 11, ly0 - 5, 22, 10);
      ctx.restore();
      label(
        'r0',
        rx0,
        ly0 + (compact ? 13 : 14),
        cNeutral,
        false,
        'center',
        'middle'
      );

      /* 外电阻 R */
      const rHi = hi('R');
      ctx.save();
      ctx.fillStyle = hexToRgba(cAcc, 0.1);
      ctx.strokeStyle = cAcc;
      ctx.lineWidth = rHi ? 2.8 : 2;
      if (rHi && dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.rect(lx1 - 6, midY - 19, 12, 38);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      label(
        compact ? `R=${R.toFixed(1)}` : `R=${R.toFixed(1)}Ω`,
        lx1 - (compact ? 10 : 12),
        midY,
        cAcc,
        rHi,
        'right',
        'middle'
      );
      hitsRef.current.push({ sym: 'R', x: lx1, y: midY, r: compact ? 20 : 24 });

      /* 电流箭头与读数 */
      const iHi = hi('I');
      const arrowX = lx0 + loopW * 0.5;
      ctx.save();
      if (iHi && dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(arrowX - (compact ? 10 : 14), ly1, arrowX + (compact ? 10 : 14), ly1, cKin, iHi ? 2.8 : 2, 6);
      ctx.restore();
      label(
        compact ? `I=${I.toFixed(2)}` : `I=${I.toFixed(2)}A`,
        arrowX,
        ly1 - (compact ? 12 : 14),
        cKin,
        iHi,
        'center',
        'middle'
      );
      hitsRef.current.push({ sym: 'I', x: arrowX, y: ly1 - 4, r: compact ? 20 : 24 });

      /* ---------- 右侧 P-R 曲线 ---------- */
      const axisFs = minLabel;
      const axisHalf = axisFs * 0.55;
      const bottomAxisSpace = Math.ceil(2 * axisHalf + 18);
      const gx1 = width - (compact ? 24 : 36);
      const gx0Raw = leftW + (compact ? 16 : 26);
      const gx0 = Math.min(gx0Raw, gx1 - 60);
      const gy0 = padT + (compact ? 28 : 32);
      const gy1 = plotBottom - bottomAxisSpace;
      const gw = Math.max(40, gx1 - gx0);
      const gh = Math.max(40, gy1 - gy0);

      const mapX = (r: number): number => gx0 + (clamp(r, 0, Rplot) / Rplot) * gw;
      const mapY = (pValue: number): number => gy1 - (clamp(pValue, 0, yMax) / yMax) * gh;

      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.09)' : 'rgba(63,61,56,0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = gy0 + (gh * i) / 5;
        ctx.beginPath();
        ctx.moveTo(gx0, yy);
        ctx.lineTo(gx1, yy);
        ctx.stroke();
      }
      for (let i = 1; i <= 4; i++) {
        const xx = gx0 + (gw * i) / 5;
        ctx.beginPath();
        ctx.moveTo(xx, gy0);
        ctx.lineTo(xx, gy1);
        ctx.stroke();
      }
      ctx.restore();

      /* 坐标轴 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.5)' : 'rgba(63,61,56,0.46)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0 - 4);
      ctx.lineTo(gx0, gy1);
      ctx.lineTo(gx1 + 4, gy1);
      ctx.stroke();
      ctx.restore();
      label('P/W', gx0 + 5, padT, cNeutral, false, 'left', 'middle');
      label('R/Ω', gx1, padT, cNeutral, false, 'right', 'middle');
      const axisLabelY = gy1 + bottomAxisSpace - 4 - axisHalf;
      label('0', gx0 - 4, axisLabelY, cNeutral, false, 'right', 'middle');
      label(Rplot.toFixed(0), gx1, axisLabelY, cNeutral, false, 'right', 'middle');

      /* 曲线下浅填充 */
      const samples = 96;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(gx0, gy1);
      for (let i = 0; i <= samples; i++) {
        const r = (Rplot * i) / samples;
        const pValue = (U * U * r) / ((r + r0) * (r + r0));
        ctx.lineTo(mapX(r), mapY(pValue));
      }
      ctx.lineTo(gx1, gy1);
      ctx.closePath();
      ctx.fillStyle = hexToRgba(cEnergy, dark ? 0.12 : 0.08);
      ctx.fill();
      ctx.restore();

      /* P-R 曲线 */
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.lineWidth = compact ? 1.9 : 2.4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const r = (Rplot * i) / samples;
        const pValue = (U * U * r) / ((r + r0) * (r + r0));
        if (i === 0) ctx.moveTo(mapX(r), mapY(pValue));
        else ctx.lineTo(mapX(r), mapY(pValue));
      }
      ctx.stroke();
      ctx.restore();

      /* 极值点 R = r0 */
      const peakX = mapX(r0);
      const peakY = mapY(Pmax);
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.34)' : 'rgba(63,61,56,0.3)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX, gy1);
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(gx0, peakY);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cEnergy;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(peakX, peakY, compact ? 3.4 : 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.75)' : 'rgba(63,61,56,0.7)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const peakText = compact
        ? `Pmax=${Pmax.toFixed(1)}W`
        : `Pmax=${Pmax.toFixed(2)}W（R=r0）`;
      const peakSans = isCjk(peakText);
      const peakW = measureTextWidth(peakText, 500, minLabel, peakSans);
      const peakXMin = Math.max(HUD_MARGIN, gx0) + peakW / 2 + 4;
      const peakXMax = Math.min(width - HUD_MARGIN, gx1) - peakW / 2 - 4;
      const peakLabelX = peakXMax > peakXMin ? clamp(peakX, peakXMin, peakXMax) : width / 2;
      const peakLabelY = Math.max(
        HUD_MARGIN + minLabel * 0.6 + 2,
        peakY - (compact ? 12 : 14)
      );
      label(peakText, peakLabelX, peakLabelY, cEnergy, false, 'center', 'middle');
      label('r0', peakX, axisLabelY, cEnergy, false, 'center', 'middle');
      hitsRef.current.push({ sym: 'P', x: peakX, y: peakY, r: compact ? 18 : 22 });

      /* 当前工作点 */
      const curX = mapX(R);
      const curY = mapY(P);
      const pHi = hi('P');
      ctx.save();
      ctx.strokeStyle = cAcc;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(curX, curY);
      ctx.lineTo(curX, gy1);
      ctx.moveTo(curX, curY);
      ctx.lineTo(gx0, curY);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = pHi ? 12 : 10;
      }
      ctx.fillStyle = cEnergy;
      ctx.beginPath();
      ctx.arc(curX, curY, compact ? 4.4 : 5.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark ? '#0B1220' : '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      const pText = compact ? `P=${P.toFixed(1)}W` : `P=${P.toFixed(2)}W`;
      const pSans = isCjk(pText);
      const pWeight = pHi ? 700 : 500;
      const pW = measureTextWidth(pText, pWeight, minLabel, pSans);
      const nearPeak =
        Math.abs(curX - peakX) < peakW / 2 + pW / 2 + 10 &&
        Math.abs(curY - peakY) < minLabel * 2;
      const pLabelRight = curX < gx0 + gw * 0.58;
      const pLabelX = curX + (pLabelRight ? 10 : -10);
      const pLabelY = curY + (nearPeak ? (compact ? 16 : 18) : -(compact ? 13 : 15));
      label(pText, pLabelX, pLabelY, cEnergy, pHi, pLabelRight ? 'left' : 'right', 'middle');
      hitsRef.current.push({ sym: 'P', x: curX, y: curY, r: compact ? 20 : 24 });

      /* 底部 HUD 读数（可悬停 token，按宽度自动换行） */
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
  }, [U, r0, R, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="欧姆定律与电功率极值实验：实时 P-R 曲线、R=r0 极值点与电压电流读数"
      />
    </div>
  );
};

export default OhmsPowerLab;
