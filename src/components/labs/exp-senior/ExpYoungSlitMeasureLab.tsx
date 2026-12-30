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

/** 标准 380–780nm 分段近似 + gamma，用于光源与干涉条纹着色 */
function wavelengthToRGB(nm: number): [number, number, number] {
  const w = clamp(nm, 380, 780);
  let r = 0;
  let g = 0;
  let b = 0;
  if (w < 440) {
    r = -(w - 440) / (440 - 380);
    b = 1;
  } else if (w < 490) {
    g = (w - 440) / (490 - 440);
    b = 1;
  } else if (w < 510) {
    g = 1;
    b = -(w - 510) / (510 - 490);
  } else if (w < 580) {
    r = (w - 510) / (580 - 510);
    g = 1;
  } else if (w < 645) {
    r = 1;
    g = -(w - 645) / (645 - 580);
  } else {
    r = 1;
  }
  let factor = 1;
  if (w < 420) factor = 0.3 + (0.7 * (w - 380)) / (420 - 380);
  else if (w > 700) factor = 0.3 + (0.7 * (780 - w)) / (780 - 700);
  const gamma = 0.8;
  const conv = (c: number) => Math.round(255 * Math.pow(Math.max(0, c * factor), gamma));
  return [conv(r), conv(g), conv(b)];
}

/**
 * 双缝干涉测波长实验：λ / d / L / N（N 个条纹间距）。
 * - 左侧光具座示意：光源 → 单缝 → 双缝 → 光屏（波长着色干涉条纹，间距放大显示）
 * - 右侧目镜圆形视场 + 十字丝瞄准动画（约 4s 周期：第 1 条 → 第 N+1 条 → 保持）
 * - 测微鼓轮读数（主尺 mm + 鼓轮 0.01mm）与 x₁ / x₂ / a / Δx / λ测 计算面板
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 lambda / d / L / N / dx / a 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpYoungSlitMeasureLab: FC<LabRuntimeProps> = ({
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

  const wavelengthNm = clamp(asNumber(params.wavelength, 550), 420, 680);
  const dMm = clamp(asNumber(params.dMm, 0.3), 0.2, 0.6);
  const Lm = clamp(asNumber(params.Lm, 1.0), 0.6, 1.5);
  const fringeN = Math.round(clamp(asNumber(params.fringeN, 3), 1, 6));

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
    const cField = semanticColor('field', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 物理量（理想测量，无误差） ---------- */
    const dxMm = (wavelengthNm * 1e-9 * Lm) / (dMm * 1e-3) * 1e3; // Δx = λL/d，mm
    const aMm = fringeN * dxMm; // N 个条纹间距总长 a
    const x1Mm = 0.300; // 第 1 条亮纹的鼓轮初读数（固定偏置）
    const x2Mm = x1Mm + aMm;
    const dxMeas = aMm / fringeN;
    const lambdaMeas = (dxMeas * 1e-3 * (dMm * 1e-3)) / Lm * 1e9; // nm

    const [wr, wg, wb] = wavelengthToRGB(wavelengthNm);
    const rgbStr = `${wr},${wg},${wb}`;
    const lightScale = 0.72; // light-board 上压暗条纹颜色保证对比
    const fringeRGB = dark
      ? rgbStr
      : `${Math.round(wr * lightScale)},${Math.round(wg * lightScale)},${Math.round(wb * lightScale)}`;
    const crosshairColor = dark ? '#E6E4DC' : '#F2F0E8';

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

    /** 垂直亮纹带：横向渐变模拟光强分布（不使用 shadow，低眩光） */
    const fringeBand = (
      cx: number,
      top: number,
      bandH: number,
      halfW: number,
      rgb: string,
      alpha: number
    ) => {
      const grad = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
      grad.addColorStop(0, `rgba(${rgb},0)`);
      grad.addColorStop(0.5, `rgba(${rgb},${alpha})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      ctx.save();
      ctx.fillStyle = grad;
      ctx.fillRect(cx - halfW, top, halfW * 2, bandH);
      ctx.restore();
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
      const usableH = Math.max(80, contentBottom - padT);
      const splitX = xL + (xR - xL) * 0.55;
      const leftW = Math.max(120, splitX - xL - (compact ? 8 : 12));

      /* ---------- 动画相位：约 4s 周期（瞄准 2.6s + 保持 1.4s） ---------- */
      const cycle = 4.0;
      const slewT = 2.6;
      const tt = elapsedRef.current % cycle;
      const prog = clamp(tt / slewT, 0, 1);
      const eased = prog * prog * (3 - 2 * prog);
      const reading = x1Mm + aMm * eased;
      const kNow = 1 + fringeN * eased; // 十字丝当前瞄准的条纹级次（连续）

      /* ---------- 标题 ---------- */
      drawLabel('双缝干涉 · 测波长', xL, titleY, cNeutral, false, 'left', titleSize);
      const lambdaHi = hi('lambda');
      drawLabel(
        `λ = ${wavelengthNm.toFixed(0)} nm`,
        xR,
        titleY,
        cField,
        lambdaHi,
        'right',
        titleSize,
        true
      );
      hitsRef.current.push({ sym: 'lambda', x: xR - 40, y: titleY, r: 30 });

      /* ================= 左侧：光具座示意 ================= */
      const axisY = padT + usableH * 0.44;
      let screenH = clamp(usableH * 0.5, 60, 190);
      screenH = Math.min(
        screenH,
        2 * Math.min(axisY - padT - 26, contentBottom - axisY - 36)
      );
      screenH = Math.max(48, screenH);
      const screenTop = axisY - screenH / 2;
      const screenBottom = axisY + screenH / 2;

      const screenW = clamp(leftW * 0.3, 56, 130);
      const xScreenC = Math.min(xL + leftW * 0.78, xL + leftW - screenW / 2);
      const xScreenL = xScreenC - screenW / 2;
      const xSrc = xL + leftW * 0.05;
      const xSingle = xL + leftW * 0.22;
      const xSlit = xL + leftW * 0.4;
      const barrierH = clamp(screenH * 0.6, 36, 100);
      const slitGapPx = clamp(10 + dMm * 26, 12, 26); // 双缝间距（放大显示）
      const slitY1 = axisY - slitGapPx / 2;
      const slitY2 = axisY + slitGapPx / 2;

      /* 光源（波长着色辉光，径向渐变代替 shadow） */
      const glow = ctx.createRadialGradient(xSrc, axisY, 1, xSrc, axisY, 26);
      glow.addColorStop(0, `rgba(${rgbStr},${dark ? 0.85 : 0.7})`);
      glow.addColorStop(1, `rgba(${rgbStr},0)`);
      ctx.save();
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(xSrc, axisY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgb(${fringeRGB})`;
      ctx.beginPath();
      ctx.arc(xSrc, axisY, 6.5, 0, Math.PI * 2);
      ctx.fill();
      if (lambdaHi) {
        ctx.strokeStyle = cField;
        ctx.lineWidth = 2.6;
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(xSrc, axisY, 10.5, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawLabel('光源', xSrc, axisY + 20, cNeutral, false, 'center', compact ? 11.5 : 12);
      drawLabel(
        `λ = ${wavelengthNm.toFixed(0)} nm`,
        xSrc,
        axisY + 36,
        cField,
        lambdaHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'lambda', x: xSrc, y: axisY, r: 22 });
      hitsRef.current.push({ sym: 'lambda', x: xSrc, y: axisY + 36, r: 24 });

      /* 光束：光源 → 单缝 → 双缝 → 光屏 */
      ctx.save();
      ctx.strokeStyle = `rgba(${fringeRGB},${dark ? 0.5 : 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xSrc + 8, axisY);
      ctx.lineTo(xSingle, axisY);
      ctx.stroke();
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(xSingle, axisY);
      ctx.lineTo(xSlit, slitY1);
      ctx.moveTo(xSingle, axisY);
      ctx.lineTo(xSlit, slitY2);
      ctx.stroke();
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      for (const sy of [slitY1, slitY2]) {
        ctx.moveTo(xSlit, sy);
        ctx.lineTo(xScreenL, axisY - 10);
        ctx.moveTo(xSlit, sy);
        ctx.lineTo(xScreenL, axisY);
        ctx.moveTo(xSlit, sy);
        ctx.lineTo(xScreenL, axisY + 10);
      }
      ctx.stroke();
      ctx.restore();

      /* 单缝挡板 */
      const drawBarrier = (bx: number, bh: number, gaps: number[]) => {
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.55)' : 'rgba(63,62,58,0.5)';
        const top = axisY - bh / 2;
        const segs: [number, number][] = [];
        let cursor = top;
        for (const gy of gaps.slice().sort((a, b) => a - b)) {
          segs.push([cursor, gy - 2.5]);
          cursor = gy + 2.5;
        }
        segs.push([cursor, top + bh]);
        for (const [s0, s1] of segs) {
          if (s1 > s0) ctx.fillRect(bx - 2, s0, 4, s1 - s0);
        }
        ctx.restore();
      };
      drawBarrier(xSingle, barrierH * 0.8, [axisY]);
      drawLabel('单缝', xSingle, axisY + barrierH * 0.4 + 14, cNeutral, false, 'center', compact ? 11.5 : 12);

      /* 双缝挡板 + d 标注 */
      const dHi = hi('d');
      drawBarrier(xSlit, barrierH, [slitY1, slitY2]);
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = dHi ? 2.4 : 1.4;
      if (dHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(xSlit + 9, slitY1);
      ctx.lineTo(xSlit + 9, slitY2);
      ctx.moveTo(xSlit + 5, slitY1);
      ctx.lineTo(xSlit + 13, slitY1);
      ctx.moveTo(xSlit + 5, slitY2);
      ctx.lineTo(xSlit + 13, slitY2);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        `d = ${dMm.toFixed(2)} mm`,
        xSlit,
        axisY - barrierH / 2 - 12,
        cNeutral,
        dHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      drawLabel('双缝', xSlit, axisY + barrierH / 2 + 14, cNeutral, false, 'center', compact ? 11.5 : 12);
      hitsRef.current.push({ sym: 'd', x: xSlit, y: axisY - barrierH / 2 - 12, r: 26 });

      /* 波纹弧（双缝发出的子波，示意，随时间确定性推进） */
      ctx.save();
      ctx.beginPath();
      ctx.rect(xSlit + 3, screenTop, Math.max(1, xScreenL - xSlit - 6), screenH);
      ctx.clip();
      ctx.strokeStyle = `rgba(${fringeRGB},${dark ? 0.14 : 0.12})`;
      ctx.lineWidth = 1;
      const phase = (elapsedRef.current * 22) % 18;
      for (const sy of [slitY1, slitY2]) {
        for (let i = 0; i < 4; i++) {
          const rr = 8 + ((phase + i * 18) % 72);
          ctx.beginPath();
          ctx.arc(xSlit, sy, rr, -0.55, 0.55);
          ctx.stroke();
        }
      }
      ctx.restore();

      /* 光屏（正面视图）与波长着色干涉条纹 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.06)' : 'rgba(63,62,58,0.05)';
      ctx.strokeStyle = dark ? 'rgba(196,193,184,0.4)' : 'rgba(63,62,58,0.35)';
      ctx.lineWidth = 1.4;
      ctx.fillRect(xScreenL, screenTop, screenW, screenH);
      ctx.strokeRect(xScreenL, screenTop, screenW, screenH);
      ctx.restore();

      const maxOrder = fringeN + 1;
      const sPx = screenW / (2 * maxOrder + 2.5); // 条纹间距（放大显示）
      ctx.save();
      ctx.beginPath();
      ctx.rect(xScreenL + 1, screenTop + 1, screenW - 2, screenH - 2);
      ctx.clip();
      for (let k = -maxOrder; k <= maxOrder; k++) {
        const fx = xScreenC + k * sPx;
        const alpha = clamp(0.9 * Math.pow(0.88, Math.abs(k)) + 0.08, 0.1, 0.95);
        fringeBand(fx, screenTop + 2, screenH - 4, Math.max(1.6, sPx * 0.34), fringeRGB, alpha);
      }
      ctx.restore();
      drawLabel('光屏', xScreenC + screenW / 2 - 2, screenTop - 8, cNeutral, false, 'right', compact ? 11.5 : 12);

      /* 级次刻度与标注：0 与 ±1..±(N+1) */
      const labelAll = sPx >= 15;
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(196,193,184,0.5)' : 'rgba(63,62,58,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = -maxOrder; k <= maxOrder; k++) {
        const fx = xScreenC + k * sPx;
        ctx.moveTo(fx, screenBottom + 2);
        ctx.lineTo(fx, screenBottom + (k === 0 ? 8 : 5));
      }
      ctx.stroke();
      ctx.restore();
      for (let k = -maxOrder; k <= maxOrder; k++) {
        if (!labelAll && k !== 0 && Math.abs(k) !== maxOrder) continue;
        const fx = xScreenC + k * sPx;
        const txt = k === 0 ? '0' : `${k > 0 ? '+' : '−'}${Math.abs(k)}`;
        drawLabel(txt, fx, screenBottom + 15, cNeutral, k === 0, 'center', compact ? 11.5 : 12, true);
      }

      /* N 跨度括线：第 1 条 → 第 N+1 条 */
      const nHi = hi('N');
      const bx1 = xScreenC + sPx;
      const bx2 = xScreenC + (fringeN + 1) * sPx;
      const bracketY = screenTop - 13;
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = nHi ? 2.4 : 1.4;
      if (nHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(bx1, bracketY + 5);
      ctx.lineTo(bx1, bracketY);
      ctx.lineTo(bx2, bracketY);
      ctx.lineTo(bx2, bracketY + 5);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        `N=${fringeN}`,
        (bx1 + bx2) / 2,
        bracketY - 12,
        cNeutral,
        nHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'N', x: (bx1 + bx2) / 2, y: bracketY - 6, r: 26 });

      /* L 尺寸线：双缝 → 光屏 */
      const lHi = hi('L');
      const dimY = Math.min(screenBottom + 28, contentBottom - 6);
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xSlit, axisY + barrierH / 2 + 4);
      ctx.lineTo(xSlit, dimY + 4);
      ctx.moveTo(xScreenL, screenBottom + 4);
      ctx.lineTo(xScreenL, dimY + 4);
      ctx.stroke();
      ctx.restore();
      const lMid = (xSlit + xScreenL) / 2;
      arrow(lMid - 6, dimY, xSlit + 2, dimY, cNeutral, lHi ? 2.4 : 1.5, 6);
      arrow(lMid + 6, dimY, xScreenL - 2, dimY, cNeutral, lHi ? 2.4 : 1.5, 6);
      drawLabel(
        `L=${Lm.toFixed(2)}m`,
        lMid,
        dimY - 12,
        cNeutral,
        lHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'L', x: lMid, y: dimY - 6, r: 28 });

      /* ================= 右侧：目镜 + 鼓轮 + 读数面板 ================= */
      const rx0 = splitX + (compact ? 8 : 12);
      const rightW = Math.max(90, xR - rx0);
      const rowH = compact ? 13.5 : 15.5;
      const readH = rowH * 6;
      const drumH = compact ? 30 : 38;
      let rEye = clamp((usableH - readH - drumH - 48) / 2, 24, 72);
      rEye = Math.min(rEye, rightW * 0.44);
      const eyeCx = rx0 + rightW / 2;
      const eyeCy = padT + rEye + 2;

      /* 目镜圆形视场（暗场） */
      ctx.save();
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, rEye, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(10,14,13,0.92)';
      ctx.fill();
      ctx.clip();
      const midOrder = (fringeN + 2) / 2;
      const eyeSpacing = Math.min(rEye * 0.36, (rEye * 1.7) / Math.max(fringeN, 1));
      for (let k = -3; k <= fringeN + 4; k++) {
        const fx = eyeCx + (k - midOrder) * eyeSpacing;
        if (fx < eyeCx - rEye - eyeSpacing || fx > eyeCx + rEye + eyeSpacing) continue;
        const alpha = clamp(0.85 * Math.pow(0.9, Math.abs(k)) + 0.1, 0.12, 0.9);
        fringeBand(fx, eyeCy - rEye, rEye * 2, Math.max(2, eyeSpacing * 0.3), rgbStr, alpha);
      }
      /* 十字丝：从第 1 条扫到第 N+1 条 */
      const crossX = eyeCx + (kNow - midOrder) * eyeSpacing;
      ctx.strokeStyle = crosshairColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(crossX, eyeCy - rEye);
      ctx.lineTo(crossX, eyeCy + rEye);
      ctx.stroke();
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(eyeCx - rEye, eyeCy);
      ctx.lineTo(eyeCx + rEye, eyeCy);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = crosshairColor;
      ctx.beginPath();
      ctx.arc(crossX, eyeCy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      /* 被测条纹端点标记：1 与 N+1 */
      for (const k of [1, fringeN + 1]) {
        const fx = eyeCx + (k - midOrder) * eyeSpacing;
        ctx.beginPath();
        ctx.moveTo(fx, eyeCy + rEye * 0.82);
        ctx.lineTo(fx - 4, eyeCy + rEye * 0.82 + 7);
        ctx.lineTo(fx + 4, eyeCy + rEye * 0.82 + 7);
        ctx.closePath();
        ctx.globalAlpha = 0.85;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(eyeCx, eyeCy, rEye, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const eyeLabelY = eyeCy + rEye + 12;
      drawLabel(
        `目镜视场 · 读数 ${reading.toFixed(3)} mm`,
        eyeCx,
        eyeLabelY,
        cNeutral,
        false,
        'center',
        compact ? 11.5 : 12,
        true
      );

      /* 测微鼓轮：主尺 mm + 鼓轮 0.01mm 分度 */
      const drumTop = eyeLabelY + 10;
      const drumCy = drumTop + drumH / 2;
      const drumW = compact ? 26 : 32;
      const sleeveW = Math.max(50, rightW - drumW - 10);
      const drumLeft = rx0 + sleeveW + 4;
      const pxPerMm = clamp(sleeveW / 3.2, 14, 30);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.08)' : 'rgba(63,62,58,0.06)';
      ctx.fillRect(rx0, drumTop, sleeveW, drumH);
      ctx.strokeStyle = dark ? 'rgba(196,193,184,0.4)' : 'rgba(63,62,58,0.35)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(rx0, drumTop, sleeveW, drumH);
      /* 主尺刻线：整 mm 上刻线 + 数字，半 mm 下刻线 */
      ctx.beginPath();
      const mmLo = Math.floor(reading - sleeveW / pxPerMm) - 1;
      const mmHi = Math.ceil(reading) + 1;
      for (let mm = mmLo; mm <= mmHi; mm++) {
        const tx = drumLeft - (reading - mm) * pxPerMm;
        if (tx >= rx0 + 2 && tx <= drumLeft - 1) {
          ctx.moveTo(tx, drumCy);
          ctx.lineTo(tx, drumCy - 7);
        }
        const hx = drumLeft - (reading - mm - 0.5) * pxPerMm;
        if (hx >= rx0 + 2 && hx <= drumLeft - 1) {
          ctx.moveTo(hx, drumCy);
          ctx.lineTo(hx, drumCy + 5);
        }
      }
      ctx.stroke();
      for (let mm = mmLo; mm <= mmHi; mm++) {
        const tx = drumLeft - (reading - mm) * pxPerMm;
        if (tx >= rx0 + 8 && tx <= drumLeft - 8) {
          drawLabel(`${mm}`, tx, drumCy - 13, cNeutral, false, 'center', compact ? 11.5 : 12, true);
        }
      }
      /* 鼓轮筒身与旋转分度 */
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.12)' : 'rgba(63,62,58,0.09)';
      ctx.fillRect(drumLeft, drumTop - 3, drumW, drumH + 6);
      ctx.strokeRect(drumLeft, drumTop - 3, drumW, drumH + 6);
      ctx.beginPath();
      ctx.rect(drumLeft, drumTop - 3, drumW, drumH + 6);
      ctx.clip();
      const divPos = ((reading % 0.5) / 0.5) * 50;
      const divStep = (drumH + 6) / 14;
      ctx.beginPath();
      for (let i = -8; i <= 8; i++) {
        const div = Math.round(divPos) + i;
        const dy = drumCy + (div - divPos) * divStep;
        const major = ((div % 5) + 5) % 5 === 0;
        ctx.moveTo(drumLeft, dy);
        ctx.lineTo(drumLeft + (major ? 10 : 6), dy);
      }
      ctx.stroke();
      for (let i = -8; i <= 8; i++) {
        const div = Math.round(divPos) + i;
        if (((div % 5) + 5) % 5 !== 0) continue;
        const dy = drumCy + (div - divPos) * divStep;
        drawLabel(
          `${((div % 50) + 50) % 50}`,
          drumLeft + drumW - 3,
          dy,
          cNeutral,
          false,
          'right',
          compact ? 11.5 : 12,
          true
        );
      }
      ctx.restore();
      /* 基准索引线 */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(rx0 + 2, drumCy);
      ctx.lineTo(drumLeft + 10, drumCy);
      ctx.stroke();
      ctx.restore();

      /* 读数与计算面板 */
      const readTop = drumTop + drumH + 14;
      const rowY = (i: number) => readTop + i * rowH + rowH / 2;
      const aHi = hi('a');
      const dxHi = hi('dx');
      const valSize = compact ? 11.5 : 12;

      drawLabel('x₁（第 1 条）', rx0, rowY(0), cNeutral, aHi, 'left', valSize);
      drawLabel(`${x1Mm.toFixed(3)} mm`, xR, rowY(0), cNeutral, aHi, 'right', valSize, true);
      drawLabel(`x₂（第 ${fringeN + 1} 条）`, rx0, rowY(1), cNeutral, aHi, 'left', valSize);
      drawLabel(`${x2Mm.toFixed(3)} mm`, xR, rowY(1), cNeutral, aHi, 'right', valSize, true);
      drawLabel('a = x₂ − x₁', rx0, rowY(2), cNeutral, aHi, 'left', valSize);
      drawLabel(`${aMm.toFixed(3)} mm`, xR, rowY(2), cNeutral, aHi, 'right', valSize, true);
      drawLabel(`Δx = a / N`, rx0, rowY(3), cField, dxHi, 'left', valSize);
      drawLabel(`${dxMeas.toFixed(3)} mm`, xR, rowY(3), cField, dxHi, 'right', valSize, true);
      drawLabel('λ测 = Δx·d/L', rx0, rowY(4), cField, lambdaHi, 'left', valSize);
      drawLabel(`${lambdaMeas.toFixed(0)} nm`, xR, rowY(4), cField, lambdaHi, 'right', valSize, true);
      drawLabel(`对照 ${wavelengthNm.toFixed(0)}nm`, rx0, rowY(5), cNeutral, false, 'left', valSize);
      drawLabel(
        `Δ=${Math.abs(lambdaMeas - wavelengthNm).toFixed(0)}nm`,
        xR,
        rowY(5),
        cNeutral,
        false,
        'right',
        valSize,
        true
      );

      /* ---------- 悬停热区 ---------- */
      hitsRef.current.push({
        sym: 'a',
        x: rx0 + rightW / 2,
        y: (rowY(0) + rowY(2)) / 2,
        r: Math.max(26, rowH * 1.9)
      });
      hitsRef.current.push({
        sym: 'dx',
        x: rx0 + rightW / 2,
        y: rowY(3),
        r: Math.max(20, rowH * 1.3)
      });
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
  }, [wavelengthNm, dMm, Lm, fringeN, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="双缝干涉测波长实验：光路示意、干涉条纹、目镜十字丝与测量鼓轮读数、Δx 与 λ 计算"
      />
    </div>
  );
};

export default ExpYoungSlitMeasureLab;