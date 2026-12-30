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

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 探究胡克定律实验：k / n（50 g 钩码数）/ limitMode（0 弹性内 … 1 超限度）。
 * - 左侧铁架台 +  zigzag 弹簧 + 钩码堆 + 刻度尺指针读数（L₀+x，cm）
 * - 右侧 F-x 图像：n=1..6 数据点、过原点拟合直线 k = ΔF/Δx、超限度弯曲与弹性限度边界
 * - limitMode=1 时塑性附加伸长 0.012·max(0,n−3) m，残余变形 0.008·max(0,n−3) m（刻度尺残余标记线）
 * - 播放时伸长量绕平衡位置 ±1.5% 轻振荡（周期约 1.2 s，确定性包络）
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 k / n / F / x / limitMode 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpHookeSpringLab: FC<LabRuntimeProps> = ({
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
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);

  const k = clamp(asNumber(params.k, 50), 20, 100);
  const hooks = clamp(Math.round(asNumber(params.hooks, 3)), 1, 6);
  const limitMode = clamp(Math.round(asNumber(params.limitMode, 0)), 0, 1);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 胡克定律物理量 ---------- */
    const g = 10; // m/s²
    const hookWeight = 0.05 * g; // 每只钩码 50 g → 0.5 N
    const L0cm = 10.0; // 弹簧原长 10.0 cm（画布固定）
    const F = hooks * hookWeight;
    const extM = (i: number): number =>
      (i * hookWeight) / k + (limitMode === 1 ? 0.012 * Math.max(0, i - 3) : 0);
    const xEq = extM(hooks); // 平衡伸长量（m）
    const xRes = limitMode === 1 ? 0.008 * Math.max(0, hooks - 3) : 0; // 残余变形（m）
    const xMaxCm = extM(6) * 100; // 当前 k / limitMode 下 n=6 的最大伸长（cm）

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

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

    const drawLabel = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      sizeOverride?: number,
      mono = false
    ) => {
      const minSize = compact ? 11.5 : 12;
      const size = Math.max(sizeOverride ?? minSize, minSize);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${size}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      /* HUD 安全区约束：四边 >= 16px，超宽自动省略 */
      const margin = 16;
      const maxW = Math.max(12, width - margin * 2);
      let content = text;
      if (ctx.measureText(content).width > maxW) {
        let lo = 0;
        let hi = content.length;
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          if (ctx.measureText(`${content.slice(0, mid)}…`).width <= maxW) lo = mid;
          else hi = mid - 1;
        }
        content = lo > 0 ? `${content.slice(0, lo)}…` : '';
      }
      const textW = ctx.measureText(content).width;
      let drawX = x;
      if (align === 'left') drawX = clamp(x, margin, Math.max(margin, width - margin - textW));
      else if (align === 'right') drawX = clamp(x, margin + textW, Math.max(margin + textW, width - margin));
      else if (align === 'center') {
        const half = textW / 2;
        drawX = clamp(x, margin + half, Math.max(margin + half, width - margin - half));
      }
      const drawY = clamp(
        y,
        margin + size / 2,
        Math.max(margin + size / 2, height - margin - size / 2)
      );
      ctx.fillText(content, drawX, drawY);
      ctx.restore();
    };

    const line = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const pill = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 18 : 30;
      const padR = compact ? 16 : 24;
      const titleSize = compact ? 11.5 : 12.5;
      const titleY = 16 + titleSize / 2 + 2;
      const padT = titleY + titleSize / 2 + (compact ? 10 : 12);
      const padB = compact ? 28 : 34;
      const contentBottom = height - padB;

      const xL = padL;
      const xR = width - padR;
      const contentW = Math.max(120, xR - xL);
      const splitX = xL + contentW * 0.45;
      const leftW = Math.max(90, splitX - xL);
      const rightX = splitX + (compact ? 10 : 16);
      const rightR = xR;
      const rightW = Math.max(80, rightR - rightX);

      const kHi = hi('k');
      const nHi = hi('n');
      const fHi = hi('F');
      const xHi = hi('x');
      const lmHi = hi('limitMode');

      /* ---------- 标题与关键读数 ---------- */
      drawLabel(
        '探究胡克定律 · 弹簧与钩码',
        xL,
        titleY,
        cNeutral,
        false,
        'left',
        titleSize
      );
      drawLabel(
        `k = ${k.toFixed(0)} N/m · n = ${hooks}`,
        xR,
        titleY,
        cForce,
        false,
        'right',
        titleSize,
        true
      );

      /* ---------- 左侧：铁架台 / 弹簧 / 刻度尺 / 钩码 ---------- */
      const t = elapsedRef.current;
      const env = 0.5 + 0.5 * Math.cos((2 * Math.PI * (t % 6)) / 6);
      const xNowCm = xEq * 100 * (1 + 0.015 * env * Math.sin((2 * Math.PI * t) / 1.2));

      const rodTop = padT + 4;
      const springTopY = rodTop + 8;
      const baseY = contentBottom - 8;
      const standX = xL + 10;
      const springX = xL + leftW * 0.36;
      const diskH = compact ? 12 : 13;
      const diskW = compact ? 30 : 36;
      const hookStackH = hooks * (diskH + 1) + 6;
      const arrowLen = clamp(14 + F * 6, 18, 30);
      const springMaxPx = Math.max(
        40,
        baseY - 10 - 16 - arrowLen - hookStackH - springTopY
      );
      const cmPx = springMaxPx / ((L0cm + xMaxCm) * 1.02);
      const springLenPx = (L0cm + xNowCm) * cmPx;
      const springBottomY = springTopY + springLenPx;
      const coilA = compact ? 6 : 8;
      const rulerX = springX + Math.max(coilA, diskW / 2) + (compact ? 12 : 16);

      /* 铁架台：底座 + 立杆 + 顶部夹持 */
      const cStand = dark ? 'rgba(203,213,225,0.55)' : 'rgba(63,61,56,0.55)';
      ctx.save();
      ctx.fillStyle = cStand;
      ctx.fillRect(standX - 12, baseY, 56, 7);
      ctx.strokeStyle = cStand;
      ctx.lineCap = 'round';
      ctx.lineWidth = 4;
      line(standX, baseY, standX, rodTop);
      ctx.lineWidth = 3;
      line(standX, rodTop, springX, rodTop);
      ctx.fillRect(springX - 5, rodTop - 1, 10, 9);
      ctx.restore();

      /* 弹簧：8 圈 zigzag 线圈 */
      ctx.save();
      ctx.strokeStyle = cForce;
      ctx.lineWidth = kHi ? 2.8 : 1.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (kHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      const lead = Math.min(6, springLenPx * 0.08);
      const coilTop = springTopY + lead;
      const coilBottom = springBottomY - lead;
      const segs = 16;
      ctx.beginPath();
      ctx.moveTo(springX, springTopY);
      ctx.lineTo(springX, coilTop);
      for (let i = 1; i < segs; i++) {
        const yy = coilTop + ((coilBottom - coilTop) * i) / segs;
        const xx = springX + (i % 2 === 1 ? coilA : -coilA);
        ctx.lineTo(xx, yy);
      }
      ctx.lineTo(springX, coilBottom);
      ctx.lineTo(springX, springBottomY);
      ctx.stroke();
      ctx.restore();
      hitsRef.current.push({
        sym: 'k',
        x: springX,
        y: (springTopY + springBottomY) / 2,
        r: Math.max(coilA + 14, springLenPx * 0.45)
      });

      /* 刻度尺：cm 刻度 + 指针读数 */
      const rulerCm = Math.ceil((L0cm + xMaxCm) * 1.02);
      const rulerBottomY = springTopY + rulerCm * cmPx;
      const pointerY = springBottomY;
      const resY = springTopY + (L0cm + xRes * 100) * cmPx;
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(196,193,184,0.65)' : 'rgba(63,62,58,0.60)';
      ctx.lineWidth = 1.4;
      line(rulerX, springTopY, rulerX, rulerBottomY);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= rulerCm; c++) {
        const yy = springTopY + c * cmPx;
        const tickLen = c % 5 === 0 ? 7 : 4;
        ctx.moveTo(rulerX, yy);
        ctx.lineTo(rulerX + tickLen, yy);
      }
      ctx.stroke();
      ctx.restore();
      drawLabel('cm', rulerX + 10, springTopY - 9, cNeutral, false, 'left', compact ? 11.5 : 12, true);
      for (let c = 0; c <= rulerCm; c += 5) {
        const yy = springTopY + c * cmPx;
        if (Math.abs(yy - pointerY) < 13) continue;
        if (limitMode === 1 && Math.abs(yy - resY) < 13) continue;
        drawLabel(`${c}`, rulerX + 10, yy, cNeutral, false, 'left', compact ? 11.5 : 12, true);
      }

      /* 指针：弹簧下端 → 刻度尺，读数 L₀+x（cm，1 位小数） */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      line(springX, pointerY, rulerX - 6, pointerY);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cNeutral;
      if (xHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(rulerX - 6, pointerY);
      ctx.lineTo(rulerX + 1, pointerY - 4);
      ctx.lineTo(rulerX + 1, pointerY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      drawLabel(
        `${(L0cm + xNowCm).toFixed(1)} cm`,
        rulerX + 10,
        pointerY,
        cNeutral,
        xHi,
        'left',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'x', x: rulerX + 16, y: pointerY, r: 24 });

      /* 残余变形标记线（超限度卸载后的回位位置） */
      if (limitMode === 1) {
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 3]);
        line(springX - coilA - 4, resY, rulerX + 8, resY);
        ctx.restore();
        if (Math.abs(resY - pointerY) >= 15) {
          drawLabel('残余', rulerX + 10, resY, cNeutral, lmHi, 'left', compact ? 11.5 : 12);
        }
      }

      /* 钩码堆：n 片 50 g 钩码 */
      const stackTop = springBottomY + 6;
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      line(springX, springBottomY, springX, stackTop);
      ctx.restore();
      for (let i = 0; i < hooks; i++) {
        const dy = stackTop + i * (diskH + 1);
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.22)' : 'rgba(63,62,58,0.14)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = nHi ? 2.4 : 1.5;
        if (nHi && dark) {
          ctx.shadowColor = cNeutral;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.rect(springX - diskW / 2, dy, diskW, diskH);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLabel('50 g', springX, dy + diskH / 2, cNeutral, nHi, 'center', compact ? 11.5 : 12, true);
      }
      hitsRef.current.push({
        sym: 'n',
        x: springX,
        y: stackTop + (hooks * (diskH + 1)) / 2,
        r: Math.max(24, (hooks * (diskH + 1)) / 2 + 8)
      });

      /* 拉力 F 箭头（竖直向下） */
      const aStart = stackTop + hooks * (diskH + 1) + 4;
      const aEnd = aStart + arrowLen;
      ctx.save();
      if (fHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      arrow(springX, aStart, springX, aEnd, cForce, fHi ? 3 : 2.1, 7);
      ctx.restore();
      drawLabel(
        `F = ${hooks}×0.5 N`,
        springX,
        aEnd + 12,
        cForce,
        fHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'F', x: springX, y: (aStart + aEnd + 12) / 2, r: 26 });

      /* ---------- 右侧：limitMode 徽章 ---------- */
      const badgeSize = compact ? 11.5 : 12;
      const badgeText = `limitMode=${limitMode} · ${limitMode === 0 ? '弹性内' : '超限度'}`;
      ctx.save();
      ctx.font = `500 ${badgeSize}px ${CANVAS_FONT_SANS}`;
      const badgeTW = ctx.measureText(badgeText).width;
      ctx.restore();
      const badgeW = Math.min(badgeTW + 18, rightW);
      const badgeX = rightX;
      const badgeY = padT + 8;
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.10)' : 'rgba(63,62,58,0.07)';
      pill(badgeX, badgeY - 11, badgeW, 22, 10);
      ctx.fill();
      ctx.globalAlpha = lmHi ? 0.95 : 0.45;
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = lmHi ? 1.8 : 1.2;
      if (lmHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      pill(badgeX, badgeY - 11, badgeW, 22, 10);
      ctx.stroke();
      ctx.restore();
      drawLabel(badgeText, badgeX + badgeW / 2, badgeY, cNeutral, lmHi, 'center', badgeSize);
      hitsRef.current.push({
        sym: 'limitMode',
        x: badgeX + badgeW / 2,
        y: badgeY,
        r: Math.max(22, badgeW / 2)
      });

      /* ---------- 右侧：F-x 图像 ---------- */
      const row2Y = contentBottom - 8;
      const row1Y = row2Y - (compact ? 15 : 17);
      const graphTop = badgeY + 16;
      const graphBottom = row1Y - (compact ? 12 : 14);
      const gx0 = rightX + (compact ? 30 : 36);
      const gx1 = rightR - (compact ? 8 : 12);
      const gy0 = graphTop + (compact ? 12 : 14);
      const gy1 = graphBottom - (compact ? 24 : 28);
      const fMax = 3.5;
      const xMaxAxis = Math.max(6, Math.ceil((xMaxCm * 1.15) / 2) * 2);
      const px = (xcm: number): number => gx0 + (xcm / xMaxAxis) * (gx1 - gx0);
      const py = (f: number): number => gy1 - (f / fMax) * (gy1 - gy0);

      /* 坐标轴 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.4;
      line(gx0, gy1, gx1, gy1);
      line(gx0, gy1, gx0, gy0);
      ctx.restore();
      arrow(gx0, gy1, gx1 + 6, gy1, cNeutral, 1.4, 5);
      arrow(gx0, gy1, gx0, gy0 - 6, cNeutral, 1.4, 5);

      /* 网格与刻度 */
      const xStep = xMaxAxis > 12 ? 5 : 2;
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.07;
      ctx.beginPath();
      for (let f = 0.5; f <= 3.01; f += 0.5) {
        const yy = py(f);
        ctx.moveTo(gx0, yy);
        ctx.lineTo(gx1, yy);
      }
      for (let c = xStep; c <= xMaxAxis; c += xStep) {
        const xx = px(c);
        ctx.moveTo(xx, gy0);
        ctx.lineTo(xx, gy1);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      for (let f = 0.5; f <= 3.01; f += 0.5) {
        const yy = py(f);
        ctx.moveTo(gx0 - 4, yy);
        ctx.lineTo(gx0, yy);
      }
      for (let c = 0; c <= xMaxAxis; c += xStep) {
        const xx = px(c);
        ctx.moveTo(xx, gy1);
        ctx.lineTo(xx, gy1 + 4);
      }
      ctx.stroke();
      ctx.restore();
      for (let f = 0.5; f <= 3.01; f += 0.5) {
        drawLabel(f.toFixed(1), gx0 - 7, py(f), cNeutral, false, 'right', compact ? 11.5 : 12, true);
      }
      for (let c = 0; c <= xMaxAxis; c += xStep) {
        drawLabel(`${c}`, px(c), gy1 + 13, cNeutral, false, 'center', compact ? 11.5 : 12, true);
      }
      drawLabel('F/N', gx0, gy0 - 10, cNeutral, false, 'center', compact ? 11.5 : 12, true);
      drawLabel('x/cm', gx1 + 6, gy1 + (compact ? 22 : 26), cNeutral, false, 'right', compact ? 11.5 : 12, true);

      /* 超限度：越界区淡染 + 弹性限度边界（n=3 附近） */
      const x3 = extM(3) * 100;
      if (limitMode === 1) {
        ctx.save();
        ctx.fillStyle = cForce;
        ctx.globalAlpha = dark ? 0.09 : 0.07;
        ctx.fillRect(px(x3), gy0, gx1 - px(x3), gy1 - gy0);
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([5, 4]);
        line(px(x3), gy0, px(x3), gy1);
        ctx.restore();
        drawLabel('弹性限度', px(x3) + 5, gy0 + 9, cNeutral, lmHi, 'left', compact ? 11.5 : 12);
        hitsRef.current.push({ sym: 'limitMode', x: px(x3), y: gy0 + 9, r: 22 });
      }

      /* 过原点拟合直线：F = k·x（弹性段实线，越界段虚线） */
      const xEndFull = Math.min(xMaxAxis, (fMax * 100) / k);
      const solidEnd = limitMode === 1 ? Math.min(x3, xEndFull) : xEndFull;
      ctx.save();
      ctx.strokeStyle = cForce;
      ctx.lineWidth = kHi ? 2.6 : 1.8;
      if (kHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      line(px(0), py(0), px(solidEnd), py((k * solidEnd) / 100));
      if (limitMode === 1 && xEndFull > x3) {
        ctx.setLineDash([5, 4]);
        ctx.globalAlpha = 0.6;
        line(px(x3), py((k * x3) / 100), px(xEndFull), py((k * xEndFull) / 100));
      }
      ctx.restore();
      const fitLabelX = px(solidEnd * 0.55);
      const fitLabelY = py((k * solidEnd * 0.55) / 100) - 12;
      drawLabel(
        `k = ΔF/Δx = ${k.toFixed(0)} N/m`,
        fitLabelX,
        fitLabelY,
        cForce,
        kHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'k', x: fitLabelX, y: fitLabelY, r: 26 });

      /* 数据点：n=1..6（超限度时 n≥4 偏离直线） */
      if (limitMode === 1) {
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 1; i <= 6; i++) {
          const xx = px(extM(i) * 100);
          const yy = py(i * hookWeight);
          if (i === 1) ctx.moveTo(xx, yy);
          else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 1; i <= 6; i++) {
        const cxp = px(extM(i) * 100);
        const cyp = py(i * hookWeight);
        const cur = i === hooks;
        if (cur) {
          ctx.save();
          ctx.strokeStyle = cNeutral;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 3]);
          line(cxp, cyp, cxp, gy1);
          line(cxp, cyp, gx0, cyp);
          ctx.restore();
        }
        ctx.save();
        ctx.fillStyle = cForce;
        ctx.globalAlpha = cur ? 1 : 0.55;
        if (cur && (nHi || fHi) && dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(cxp, cyp, cur ? (compact ? 5 : 6) : compact ? 3 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        if (cur) {
          hitsRef.current.push({ sym: 'n', x: cxp, y: cyp, r: 14 });
        }
      }

      /* ---------- 读数行：F / x / k / 残余变形 ---------- */
      drawLabel(`F = ${F.toFixed(1)} N`, rightX, row1Y, cForce, fHi, 'left', compact ? 11.5 : 12, true);
      drawLabel(
        `x = ${(xEq * 100).toFixed(1)} cm`,
        rightR,
        row1Y,
        cNeutral,
        xHi,
        'right',
        compact ? 11.5 : 12,
        true
      );
      drawLabel(`k = ${k.toFixed(0)} N/m`, rightX, row2Y, cForce, kHi, 'left', compact ? 11.5 : 12, true);
      if (limitMode === 1) {
        drawLabel(
          `${compact ? '残余' : '残余变形'} = ${(xRes * 100).toFixed(1)} cm`,
          rightR,
          row2Y,
          cNeutral,
          lmHi,
          'right',
          compact ? 11.5 : 12,
          true
        );
        hitsRef.current.push({ sym: 'limitMode', x: rightR - 50, y: row2Y, r: 26 });
      } else {
        drawLabel('L₀ = 10.0 cm', rightR, row2Y, cNeutral, false, 'right', compact ? 11.5 : 12, true);
      }
      hitsRef.current.push({ sym: 'F', x: rightX + 32, y: row1Y, r: 24 });
      hitsRef.current.push({ sym: 'x', x: rightR - 36, y: row1Y, r: 24 });
      hitsRef.current.push({ sym: 'k', x: rightX + 38, y: row2Y, r: 24 });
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
  }, [k, hooks, limitMode, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="探究胡克定律实验：铁架台弹簧钩码装置、刻度尺读数与 F-x 图像、弹性限度对比"
      />
    </div>
  );
};

export default ExpHookeSpringLab;