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
 * 滑轮组机械效率实验：G / G0 / n / h 参数驱动，动定滑轮绕绳、拉升动画、
 * 拉力 F、绳端位移 s=nh 与机械效率 η。
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 F / G / n / eta / s 触发 onHoverSymbol；highlightedSymbol 高亮
 */
export const PulleyLeverLab: FC<LabRuntimeProps> = ({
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

  const G = clamp(asNumber(params.G, 4), 0.5, 50);
  const G0 = clamp(asNumber(params.G0, 1), 0, 20);
  const n = Math.round(clamp(asNumber(params.n, 3), 1, 5));
  const h = clamp(asNumber(params.h, 1), 0.1, 3);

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
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const HUD_MARGIN = 16;
    const minLabel = compact ? 11.5 : 12;

    const F = (G + G0) / n;
    const eta = G / (G + G0);
    const s = n * h;
    const Wuse = G * h;
    const Wtot = (G + G0) * h;
    const etaText = `${(eta * 100).toFixed(1)}%`;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const isCjk = (text: string): boolean => /[\u3400-\u9fff]/.test(text);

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
      head = 7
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

      const line1Parts: HudPart[] = [
        {
          text: compact ? `F=${F.toFixed(2)}N` : `F = ${F.toFixed(2)} N`,
          color: cForce,
          sym: 'F'
        },
        { text: '   ', color: cNeutral },
        {
          text: compact ? `η=${etaText}` : `η = ${etaText}`,
          color: cEnergy,
          sym: 'eta'
        }
      ];
      const line2Parts: HudPart[] = compact
        ? [
            { text: `s=${s.toFixed(2)}m`, color: cKin, sym: 's' },
            { text: '   ', color: cNeutral },
            { text: `W总=${Wtot.toFixed(1)}J`, color: cNeutral }
          ]
        : [
            { text: `s = n·h = ${s.toFixed(2)} m`, color: cKin, sym: 's' },
            { text: '   ', color: cNeutral },
            { text: `W有 = Gh = ${Wuse.toFixed(2)} J`, color: cEnergy },
            { text: '   ', color: cNeutral },
            { text: `W总 = Fs = ${Wtot.toFixed(2)} J`, color: cNeutral },
            { text: '   ', color: cNeutral },
            { text: 'η = W有/W总', color: cNeutral }
          ];
      const line1Wrapped = wrapParts(line1Parts, hudMaxW, hudFs);
      const line2Wrapped = wrapParts(line2Parts, hudMaxW, hudFs);

      const includeNote = !compact && width > 520;
      const noteText = '不计绳重与摩擦：F = (G + G0)/n，η = G/(G + G0)';
      const noteLines = includeNote ? wrapText(noteText, 500, hudFs, true, hudMaxW) : [];

      const totalHudLines = noteLines.length + line1Wrapped.length + line2Wrapped.length;
      const hudBottom = height - HUD_MARGIN;
      const hudTop = hudBottom - totalHudLines * hudLineH;
      const plotBottom = hudTop - (compact ? 10 : 14);

      const padT = compact ? 24 : 30;
      const yC = padT + (compact ? 8 : 10);
      const mx = width * 0.35;

      const blockH = compact ? 16 : 20;
      const blockW = compact
        ? Math.max(38, n * 14 + 14)
        : Math.max(48, n * 18 + 16);
      const rFix = compact ? 9 : 11;

      const attachSpan = Math.max(6, blockW - 24);
      const xs: number[] = [];
      for (let i = 0; i < n; i++) {
        if (n === 1) xs.push(mx);
        else xs.push(mx - attachSpan / 2 + (attachSpan * i) / (n - 1));
      }

      const my0 = plotBottom - 14 - (compact ? 46 : 58);
      const maxLift = Math.max(
        compact ? 22 : 28,
        my0 - (yC + (compact ? 64 : 82))
      );
      const fx = xs[n - 1] + rFix;
      const fy = yC + rFix + (compact ? 5 : 7);
      const freeX = fx + rFix;
      const freeStart = fy + (compact ? 18 : 24);
      const freeMax = Math.max(16, plotBottom - (compact ? 28 : 36) - freeStart);
      /* 严格遵守绳长守恒 s = n·h：重物上升 rise，自由端精确下拉 n·rise */
      const liftCap = Math.min(maxLift, freeMax / Math.max(1, n));
      const liftPx = clamp(h * (compact ? 36 : 48), Math.min(12, liftCap), liftCap);
      const frac = 0.5 - 0.5 * Math.cos(elapsedRef.current * 1.5);
      const rise = frac * liftPx;
      const my = my0 - rise;
      const visualPull = rise * n;
      const yFree = freeStart + visualPull;

      const ceilingX0 = Math.max(HUD_MARGIN + 8, mx - blockW / 2 - (compact ? 22 : 34));
      const ceilingX1 = Math.min(
        width - HUD_MARGIN,
        Math.max(fx + (compact ? 16 : 22), mx + blockW / 2 + 8)
      );
      const nHi = hi('n');
      const ropeColor = nHi ? cAcc : cNeutral;

      const traceBlock = (centerY: number) => {
        const b0x = mx - blockW / 2;
        const b0y = centerY - blockH / 2;
        const br = 5;
        ctx.beginPath();
        ctx.moveTo(b0x + br, b0y);
        ctx.lineTo(b0x + blockW - br, b0y);
        ctx.quadraticCurveTo(b0x + blockW, b0y, b0x + blockW, b0y + br);
        ctx.lineTo(b0x + blockW, b0y + blockH - br);
        ctx.quadraticCurveTo(b0x + blockW, b0y + blockH, b0x + blockW - br, b0y + blockH);
        ctx.lineTo(b0x + br, b0y + blockH);
        ctx.quadraticCurveTo(b0x, b0y + blockH, b0x, b0y + blockH - br);
        ctx.lineTo(b0x, b0y + br);
        ctx.quadraticCurveTo(b0x, b0y, b0x + br, b0y);
        ctx.closePath();
      };

      /* 背景淡网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = yC + ((plotBottom - yC) * i) / 5;
        ctx.beginPath();
        ctx.moveTo(HUD_MARGIN, yy);
        ctx.lineTo(width - HUD_MARGIN, yy);
        ctx.stroke();
      }
      ctx.restore();

      /* 天花板与斜线阴影 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ceilingX0, yC);
      ctx.lineTo(ceilingX1, yC);
      ctx.stroke();
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1;
      for (let x = ceilingX0 + 6; x < ceilingX1; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, yC);
        ctx.lineTo(x - 8, yC - 8);
        ctx.stroke();
      }
      ctx.restore();

      /* 动滑轮组块运动残影（深色下带柔光） */
      if (active && isPlaying) {
        for (let k = 3; k >= 1; k--) {
          const pastT = elapsedRef.current - k * 0.09;
          const pastFrac = 0.5 - 0.5 * Math.cos(pastT * 1.5);
          const pastMy = my0 - pastFrac * liftPx;
          if (Math.abs(pastMy - my) < 0.8) continue;
          ctx.save();
          ctx.globalAlpha = clamp(0.32 * (1 - k * 0.24), 0.06, 0.35);
          ctx.strokeStyle = cKin;
          ctx.lineWidth = 1.3;
          if (dark) {
            ctx.shadowColor = cKin;
            ctx.shadowBlur = 8;
          }
          traceBlock(pastMy);
          ctx.stroke();
          ctx.restore();
        }
      }

      /* 定滑轮（挂在天花板下） */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(fx, yC);
      ctx.lineTo(fx, fy - rFix);
      ctx.stroke();
      ctx.fillStyle = hexToRgba(cNeutral, 0.08);
      ctx.beginPath();
      ctx.arc(fx, fy, rFix, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = nHi ? cAcc : cNeutral;
      ctx.lineWidth = nHi ? 2.4 : 2;
      if (nHi && dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.arc(fx, fy, rFix, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 上方定滑轮组支架（当 n >= 2 时展示与动滑轮配对的定滑轮横架） */
      if (n >= 2) {
        const topBoxL = xs[0] - 8;
        const topBoxR = fx + rFix * 0.4;
        const topBoxY = fy - rFix * 0.7;
        const topBoxH = rFix * 1.4;
        ctx.save();
        ctx.fillStyle = hexToRgba(cNeutral, 0.08);
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.rect(topBoxL, topBoxY, Math.max(16, topBoxR - topBoxL), topBoxH);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo((topBoxL + topBoxR) / 2, yC);
        ctx.lineTo((topBoxL + topBoxR) / 2, topBoxY);
        ctx.stroke();
        ctx.restore();
      }

      /* 绳子：n 段承重绳在定/动滑轮组间往复绕行，最右段绕过定滑轮后自由端以精确 s=n·h 向下拉 */
      ctx.save();
      ctx.strokeStyle = ropeColor;
      ctx.lineWidth = nHi ? 2.6 : 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (dark && nHi) {
        ctx.shadowColor = ropeColor;
        ctx.shadowBlur = 10;
      }
      for (let i = 0; i < n - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(xs[i], fy);
        ctx.lineTo(xs[i], my - blockH / 2);
        ctx.stroke();
        // 顶部定滑轮绕绳小圆弧
        if (i > 0 && i % 2 === 1) {
          const midX = (xs[i - 1] + xs[i]) / 2;
          const rad = (xs[i] - xs[i - 1]) / 2;
          ctx.beginPath();
          ctx.arc(midX, fy, rad, Math.PI, Math.PI * 2, false);
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.moveTo(xs[n - 1], my - blockH / 2);
      ctx.lineTo(fx - rFix, fy);
      ctx.arc(fx, fy, rFix, Math.PI, Math.PI * 2, false);
      ctx.lineTo(freeX, yFree);
      ctx.stroke();
      ctx.restore();

      /* 绳子在动滑轮组上的挂点 */
      ctx.save();
      ctx.fillStyle = ropeColor;
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(xs[i], my - blockH / 2, nHi ? 2.8 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* 动滑轮组块 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 9;
      }
      traceBlock(my);
      ctx.fillStyle = hexToRgba(cNeutral, 0.09);
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, my, blockH * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 挂钩与重物 */
      const hookTop = my + blockH / 2;
      const objH = compact ? 20 : 26;
      const objW = compact ? 34 : 42;
      const objTop = hookTop + (compact ? 10 : 13);
      const objY = objTop + objH / 2;
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(mx, hookTop);
      ctx.lineTo(mx, objTop);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 9;
      }
      ctx.fillStyle = hexToRgba(cEnergy, 0.15);
      ctx.strokeStyle = cEnergy;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(mx - objW / 2, objTop, objW, objH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 重力 G 矢量 */
      const gHi = hi('G');
      const gLen = compact ? 22 : 30;
      ctx.save();
      if (gHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(mx, objY, mx, objY + gLen, cForce, gHi ? 3.2 : 2.2, 6);
      ctx.restore();
      label(
        compact ? 'G' : `G=${G.toFixed(1)}N`,
        mx + (compact ? 20 : 24),
        objY + gLen * 0.55,
        cForce,
        gHi,
        'left',
        'middle'
      );
      hitsRef.current.push({ sym: 'G', x: mx, y: objY + gLen * 0.5, r: compact ? 20 : 24 });

      /* 自由端拉力 F */
      const fHi = hi('F');
      const fLen = compact ? 20 : 26;
      ctx.save();
      if (fHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(freeX, yFree, freeX, yFree + fLen, cForce, fHi ? 3.2 : 2.2, 6);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(freeX, yFree, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      label(
        compact ? 'F' : `F=${F.toFixed(2)}N`,
        freeX + (compact ? 8 : 10),
        yFree + fLen * 0.5,
        cForce,
        fHi,
        'left',
        'middle'
      );
      hitsRef.current.push({ sym: 'F', x: freeX, y: yFree + fLen * 0.5, r: compact ? 22 : 26 });

      /* 绳段数 n 标注 */
      label(
        `n=${n}段`,
        mx - blockW / 2 - (compact ? 8 : 10),
        my,
        cAcc,
        nHi,
        'right',
        'middle',
        minLabel,
        nHi ? 700 : 500
      );
      hitsRef.current.push({
        sym: 'n',
        x: mx - blockW / 2 - (compact ? 18 : 26),
        y: my,
        r: compact ? 22 : 26
      });

      /* 拉升方向提示 */
      if (!compact && rise > 4) {
        const liftHi = false;
        const axL = Math.max(HUD_MARGIN + 28, mx - blockW / 2 - 52);
        const liftY1 = my + blockH / 2 + 4;
        const liftY2 = my - 6;
        arrow(axL, liftY1, axL, liftY2, dark ? 'rgba(203,213,225,0.45)' : 'rgba(63,61,56,0.4)', 1.4, 5);
        label('上升', axL - 4, (liftY1 + liftY2) / 2, cNeutral, liftHi, 'right', 'middle');
      }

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
              r: Math.max(18, w / 2 + 4)
            });
          }
          cursor += w;
        }
      };

      let lineIndex = 0;
      if (noteLines.length > 0) {
        ctx.save();
        ctx.font = `500 ${hudFs}px ${CANVAS_FONT_SANS}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = cNeutral;
        for (const line of noteLines) {
          ctx.fillText(line, width - HUD_MARGIN, hudTop + lineIndex * hudLineH + hudLineH / 2);
          lineIndex++;
        }
        ctx.restore();
      }
      for (const line of line1Wrapped) {
        if (line.length > 0) {
          renderTokenLine(line, hudTop + lineIndex * hudLineH + hudLineH / 2);
        }
        lineIndex++;
      }
      for (const line of line2Wrapped) {
        if (line.length > 0) {
          renderTokenLine(line, hudTop + lineIndex * hudLineH + hudLineH / 2);
        }
        lineIndex++;
      }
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
  }, [G, G0, n, h, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="滑轮组机械效率实验：绕绳段数、拉力、绳端位移与机械效率"
      />
    </div>
  );
};

export default PulleyLeverLab;
