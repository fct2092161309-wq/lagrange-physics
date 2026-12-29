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
 * 简谐波双图联动实验：A / lambda / T / xP 参数驱动。
 * - 左栏：右行简谐横波 y–x 波形图，标出波长 λ、振幅 A、波速 v 与质点 P 的上下坡速度箭头
 * - 右栏：质点 P 同步振动图像 y–t（时间窗随当前时刻滚动），与左栏质点位移虚线联动
 * - y(x,t) = A·sin(2π(x/λ − t/T))，v = λ/T
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 A / lambda / T / v / y 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const WaveVibrationDualLab: FC<LabRuntimeProps> = ({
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

  const A = clamp(asNumber(params.A, 2), 0.5, 5);
  const lambda = clamp(asNumber(params.lambda, 2), 0.5, 5);
  const T = clamp(asNumber(params.T, 2), 0.5, 5);
  const xPRaw = asNumber(params.xP, 1.2);
  const xP = clamp(xPRaw, 0, lambda);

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
    const cKin = semanticColor('kinematics', surface);
    const cField = semanticColor('field', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const vWave = lambda / T;
    const omega = (2 * Math.PI) / T;
    const kNum = (2 * Math.PI) / lambda;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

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

    const drawLabel = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      sizeOverride?: number,
      mono = false,
      maxWidth?: number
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
      const canvasMaxW = Math.max(12, width - margin * 2);
      const maxW = Math.max(12, Math.min(canvasMaxW, maxWidth ?? canvasMaxW));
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

    /* 质点 P 处的空间相位（与时间无关的常数部分） */
    const kPhaseAtX = (xPos: number): number => kNum * xPos;

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 16 : 18;
      const padR = compact ? 16 : 18;
      const padT = compact ? 18 : 22;
      const padB = compact ? 26 : 32;
      const contentBottom = height - padB;

      const midX = width / 2;
      const gapMid = compact ? 16 : 26;
      const leftX0 = padL + (compact ? 26 : 34);
      const leftX1 = midX - gapMid / 2 - (compact ? 4 : 8);
      const rightX0 = midX + gapMid / 2 + (compact ? 8 : 12);
      const rightX1 = width - padR - 4;

      const plotTop = padT + (compact ? 24 : 30);
      const plotBottom = contentBottom - (compact ? 26 : 30);
      const yC = (plotTop + plotBottom) / 2;
      const halfH = Math.max(16, (plotBottom - plotTop) / 2);
      const aMax = 5;
      const yScale = (halfH * 0.92) / aMax;

      const elapsed = elapsedRef.current;
      const tNow = elapsed;

      const titleY = padT + (compact ? 8 : 10);
      const titleSize = compact ? 11.5 : 12.5;
      drawLabel(
        '波动图像 y–x（行波）',
        (leftX0 + leftX1) / 2,
        titleY,
        cField,
        false,
        'center',
        titleSize,
        false,
        Math.max(24, leftX1 - leftX0 + 6)
      );
      drawLabel(
        '振动图像 y–t（质点 P）',
        (rightX0 + rightX1) / 2,
        titleY,
        cEnergy,
        false,
        'center',
        titleSize,
        false,
        Math.max(24, rightX1 - rightX0 + 6)
      );

      /* ---------- 中轴分隔线 ---------- */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.16)' : 'rgba(63,61,56,0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(midX, plotTop - 6);
      ctx.lineTo(midX, plotBottom + 18);
      ctx.stroke();
      ctx.restore();

      /* ---------- 左栏：行波 y–x ---------- */
      const xMax = lambda * 1.35;
      const xPix = (x: number): number =>
        leftX0 + (clamp(x, 0, xMax) / xMax) * (leftX1 - leftX0);

      // 坐标轴
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.35)' : 'rgba(63,61,56,0.32)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(leftX0, yC);
      ctx.lineTo(leftX1, yC);
      ctx.moveTo(leftX0, plotTop);
      ctx.lineTo(leftX0, plotBottom);
      ctx.stroke();
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      const lamPx = xPix(lambda);
      ctx.moveTo(lamPx, plotTop);
      ctx.lineTo(lamPx, plotBottom);
      ctx.stroke();
      ctx.restore();

      drawLabel(
        'x/m',
        leftX1,
        yC + 12,
        cNeutral,
        false,
        'right',
        compact ? 11.5 : 12,
        true
      );

      // 行波波形
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = compact ? 2 : 2.3;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('v') ? 12 : 9;
      }
      ctx.beginPath();
      const samples = 140;
      for (let i = 0; i <= samples; i++) {
        const x = (i / samples) * xMax;
        const y = A * Math.sin(kNum * x - omega * tNow);
        const px = xPix(x);
        const py = yC - y * yScale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // 波速 v 箭头
      const vHi = hi('v');
      const vArrowY = plotTop + (compact ? 9 : 12);
      const vArrowLen = compact ? 26 : 44;
      const vArrowX0 = leftX0 + (compact ? 4 : 8);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = vHi ? 12 : 8;
      }
      arrow(vArrowX0, vArrowY, vArrowX0 + vArrowLen, vArrowY, cKin, vHi ? 2.8 : 2, 6);
      ctx.restore();
      drawLabel(
        `v=${vWave.toFixed(2)} m/s`,
        vArrowX0 + vArrowLen + (compact ? 5 : 8),
        vArrowY,
        cKin,
        vHi,
        'left',
        compact ? 11.5 : 12,
        true,
        Math.max(24, leftX1 - (vArrowX0 + vArrowLen + (compact ? 5 : 8)) - 2)
      );
      hitsRef.current.push({ sym: 'v', x: vArrowX0 + vArrowLen * 0.5, y: vArrowY, r: 24 });

      // 振幅 A 双箭头
      const aHi = hi('A');
      const xA = leftX0 - (compact ? 12 : 16);
      const yA = yC - A * yScale;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = aHi ? 12 : 8;
      }
      doubleArrow(xA, yC, xA, yA, cNeutral, aHi ? 2.8 : 1.5);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(xA, yA);
      ctx.lineTo(leftX1, yA);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        'A',
        xA - 5,
        (yC + yA) / 2,
        cNeutral,
        aHi,
        'right',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'A', x: xA, y: (yC + yA) / 2, r: 22 });

      // 波长 λ 双箭头
      const lamHi = hi('lambda');
      const yLam = plotBottom + 12;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = lamHi ? 12 : 8;
      }
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = lamHi ? 2.6 : 1.5;
      const lamTick = lamHi ? 5 : 4;
      ctx.beginPath();
      ctx.moveTo(leftX0, yLam - lamTick);
      ctx.lineTo(leftX0, yLam + lamTick);
      ctx.moveTo(lamPx, yLam - lamTick);
      ctx.lineTo(lamPx, yLam + lamTick);
      ctx.stroke();
      doubleArrow(leftX0, yLam, lamPx, yLam, cNeutral, lamHi ? 2.6 : 1.5);
      ctx.restore();
      drawLabel(
        `λ=${lambda.toFixed(1)} m`,
        (leftX0 + lamPx) / 2,
        yLam - (compact ? 9 : 10),
        cNeutral,
        lamHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({
        sym: 'lambda',
        x: (leftX0 + lamPx) / 2,
        y: yLam,
        r: 26
      });

      // 质点 P 及其速度矢量
      const yHi = hi('y');
      const xpPx = xPix(xP);
      const phaseP = kNum * xP - omega * tNow;
      const yPNow = A * Math.sin(phaseP);
      const pyP = yC - yPNow * yScale;
      const vyP = -A * omega * Math.cos(phaseP);
      const vyMax = A * omega;

      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.globalAlpha = yHi ? 0.85 : 0.45;
      ctx.lineWidth = yHi ? 1.8 : 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xpPx, yC);
      ctx.lineTo(xpPx, pyP);
      ctx.stroke();
      ctx.restore();

      // 上下坡速度箭头
      const vyLen = Math.max(0, Math.abs(vyP) / Math.max(vyMax, 1e-9)) * (compact ? 18 : 24);
      if (vyLen > 1.5) {
        const dirY = vyP > 0 ? -1 : 1;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = yHi ? 12 : 8;
        }
        arrow(xpPx, pyP, xpPx, pyP + dirY * vyLen, cKin, 2, 6);
        ctx.restore();
        drawLabel(
          vyP > 0 ? '↑' : '↓',
          xpPx + 12,
          pyP + (dirY * vyLen) / 2,
          cKin,
          false,
          'left',
          compact ? 11.5 : 12,
          true
        );
      }

      /* 质点 P 运动尾迹（仅 dark） */
      if (dark && elapsed > 0.02) {
        for (let k = 5; k >= 1; k--) {
          const tPast = tNow - k * 0.045;
          if (tPast < 0) continue;
          const phPast = kNum * xP - omega * tPast;
          const pyPast = yC - A * Math.sin(phPast) * yScale;
          ctx.save();
          ctx.globalAlpha = 0.06 + 0.24 * (1 - k / 6);
          ctx.fillStyle = cEnergy;
          ctx.beginPath();
          ctx.arc(
            xpPx,
            pyPast,
            (compact ? 2.6 : 3.2) * (1 - k * 0.06),
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.fillStyle = cEnergy;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = yHi ? 14 : 10;
      }
      ctx.beginPath();
      ctx.arc(xpPx, pyP, yHi ? (compact ? 5 : 6) : compact ? 4 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel(
        'P',
        xpPx + 10,
        pyP - 10,
        cEnergy,
        yHi,
        'left',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'y', x: xpPx, y: pyP, r: 22 });

      /* ---------- 右栏：质点 P 的振动 y–t ---------- */
      const windowT = 1.6 * T;
      const tLeft = tNow - windowT;
      const tPix = (tt: number): number =>
        rightX0 + ((tt - tLeft) / windowT) * (rightX1 - rightX0);

      // 坐标轴与半周期参考线
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.35)' : 'rgba(63,61,56,0.32)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(rightX0, yC);
      ctx.lineTo(rightX1, yC);
      ctx.moveTo(rightX0, plotTop);
      ctx.lineTo(rightX0, plotBottom);
      ctx.stroke();
      ctx.globalAlpha = 0.4;
      ctx.setLineDash([3, 4]);
      for (let k = 1; k <= 3; k++) {
        const tx = tPix(tNow - (k * T) / 2);
        if (tx > rightX0 + 2) {
          ctx.beginPath();
          ctx.moveTo(tx, plotTop);
          ctx.lineTo(tx, plotBottom);
          ctx.stroke();
        }
      }
      ctx.restore();
      drawLabel(
        't/s',
        rightX1,
        yC + 12,
        cNeutral,
        false,
        'right',
        compact ? 11.5 : 12,
        true
      );

      // 同步虚线：连接左栏质点 P 与右栏当前时刻点
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.globalAlpha = yHi ? 0.55 : 0.26;
      ctx.lineWidth = yHi ? 1.6 : 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(xpPx, pyP);
      ctx.lineTo(rightX1, pyP);
      ctx.stroke();
      ctx.restore();

      // 振动曲线（时间窗滚动）
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.lineWidth = compact ? 2 : 2.3;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = yHi ? 12 : 9;
      }
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const tau = tLeft + (i / samples) * windowT;
        const yy = A * Math.sin(kPhaseAtX(xP) - omega * tau);
        const px = rightX0 + ((rightX1 - rightX0) * i) / samples;
        const py = yC - yy * yScale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 右栏当前时刻点尾迹（仅 dark） */
      if (dark && elapsed > 0.02) {
        for (let k = 5; k >= 1; k--) {
          const tPast = tNow - k * 0.045;
          if (tPast < tLeft) continue;
          const yyPast = A * Math.sin(kPhaseAtX(xP) - omega * tPast);
          const pxPast = tPix(tPast);
          const pyPast = yC - yyPast * yScale;
          ctx.save();
          ctx.globalAlpha = 0.06 + 0.24 * (1 - k / 6);
          ctx.fillStyle = cEnergy;
          ctx.beginPath();
          ctx.arc(pxPast, pyPast, compact ? 2.4 : 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 当前时刻点
      ctx.save();
      ctx.fillStyle = cEnergy;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = yHi ? 14 : 10;
      }
      ctx.beginPath();
      ctx.arc(rightX1, pyP, yHi ? (compact ? 5 : 6) : compact ? 4 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      hitsRef.current.push({ sym: 'y', x: rightX1, y: pyP, r: 22 });

      // 瞬时位移读数
      drawLabel(
        `y_P=${yPNow.toFixed(2)} cm`,
        rightX1 - (compact ? 2 : 4),
        plotTop + (compact ? 9 : 11),
        cEnergy,
        yHi,
        'right',
        compact ? 11.5 : 12,
        true,
        Math.max(24, rightX1 - rightX0 - 4)
      );
      hitsRef.current.push({
        sym: 'y',
        x: rightX1 - (compact ? 30 : 36),
        y: plotTop + (compact ? 9 : 11),
        r: 22
      });

      // 周期 T 双箭头
      const tHi = hi('T');
      const yPer = plotBottom + 12;
      const tStartX = tPix(tNow - T);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = tHi ? 12 : 8;
      }
      ctx.strokeStyle = cKin;
      ctx.lineWidth = tHi ? 2.6 : 1.5;
      const tTick = tHi ? 5 : 4;
      ctx.beginPath();
      ctx.moveTo(tStartX, yPer - tTick);
      ctx.lineTo(tStartX, yPer + tTick);
      ctx.moveTo(rightX1, yPer - tTick);
      ctx.lineTo(rightX1, yPer + tTick);
      ctx.stroke();
      doubleArrow(tStartX, yPer, rightX1, yPer, cKin, tHi ? 2.6 : 1.5);
      ctx.restore();
      drawLabel(
        `T=${T.toFixed(1)} s`,
        (tStartX + rightX1) / 2,
        yPer - (compact ? 9 : 10),
        cKin,
        tHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({
        sym: 'T',
        x: (tStartX + rightX1) / 2,
        y: yPer,
        r: 26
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
  }, [A, lambda, T, xP, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="简谐波双图联动实验：左侧行波波形图与质点 P 速度箭头，右侧同步振动图像 y-t"
      />
    </div>
  );
};

export default WaveVibrationDualLab;
