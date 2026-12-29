import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../types/lagrange';
import { semanticColor } from '../../lib/semantic';
import { CANVAS_FONT_MONO, CANVAS_FONT_SANS } from '../../lib/theme';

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
 * 简谐振动与单摆实验：A / L / g 参数驱动，小角近似下 T=2π√(L/g) 与振幅无关。
 * - 支持 dark-window / light-board、DPR 自适应
 * - active=false 时停止 RAF 休眠
 * - 悬停 A/L/g/T/ω/t/x 矢量触发 onHoverSymbol；highlightedSymbol 加粗高亮
 */
export const HarmonicPendulumLab: FC<LabRuntimeProps> = ({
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

  const A = clamp(asNumber(params.A, 8), 0.2, 45);
  const L = clamp(asNumber(params.L, 1), 0.05, 10);
  const g = clamp(asNumber(params.g, 9.8), 0.1, 80);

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
    const cAcc = semanticColor('acceleration', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const Arad = (A * Math.PI) / 180;
    const omega = Math.sqrt(g / L);
    const T = (2 * Math.PI) / omega;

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
    };

    const fitText = (text: string, maxWidth: number): string => {
      if (ctx.measureText(text).width <= maxWidth) return text;
      if (ctx.measureText('…').width > maxWidth) return '';
      let lo = 0;
      let hi = text.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        if (ctx.measureText(`${text.slice(0, mid)}…`).width <= maxWidth) lo = mid;
        else hi = mid - 1;
      }
      return lo <= 0 ? '…' : `${text.slice(0, lo)}…`;
    };

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center'
    ) => {
      const size = compact ? 11.5 : 12;
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${size}px ${CANVAS_FONT_SANS}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      const w = ctx.measureText(text).width;
      let drawX = x;
      if (align === 'center') drawX = x - w / 2;
      else if (align === 'right') drawX = x - w;
      const maxLeft = Math.max(16, width - 16 - w);
      drawX = clamp(drawX, 16, maxLeft);
      if (align === 'center') drawX += w / 2;
      else if (align === 'right') drawX += w;
      const drawY = clamp(y, 16 + size / 2, Math.max(16 + size / 2, height - 16 - size / 2));
      ctx.fillText(text, drawX, drawY);
      ctx.restore();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 36 : 48;
      const padR = compact ? 30 : 44;
      const padT = 60;
      const padB = compact ? 88 : 94;
      const groundY = height - padB;
      const pivotX = width * 0.5;
      const pivotY = padT + 12;
      const available = Math.max(40, groundY - pivotY - 16);
      const scale = Math.max(14, available / 3.25);
      const lenPx = clamp(L * scale, 28, available);

      const t = elapsedRef.current;
      const theta = Arad * Math.cos(omega * t);
      const bobX = pivotX + lenPx * Math.sin(theta);
      const bobY = pivotY + lenPx * Math.cos(theta);
      const bobR = compact ? 8 : 10;

      /* 背景细网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.08)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = pivotY + (available * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }
      ctx.restore();

      /* 悬点横梁与支点 */
      const beamHalf = Math.max(14, Math.min(38, pivotX - 16, width - 16 - pivotX));
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.3)' : 'rgba(63,61,56,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pivotX - beamHalf, pivotY - 10);
      ctx.lineTo(pivotX + beamHalf, pivotY - 10);
      ctx.stroke();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 平衡位置竖直虚线 */
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(pivotX, pivotY + lenPx + 14);
      ctx.stroke();
      ctx.restore();

      /* 振幅 A：±A 参考虚线与扇区弧线 */
      const aHi = hi('A');
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = aHi ? 0.7 : 0.34;
      ctx.lineWidth = aHi ? 2 : 1;
      for (const sign of [-1, 1]) {
        const ang = Math.PI / 2 - sign * Arad;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX + Math.cos(ang) * lenPx * 1.04, pivotY + Math.sin(ang) * lenPx * 1.04);
        ctx.stroke();
      }
      ctx.restore();

      const arcR = Math.max(34, lenPx * 0.48);
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = aHi ? 1 : 0.62;
      ctx.lineWidth = aHi ? 3 : 1.6;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = aHi ? 10 : 8;
      }
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, arcR, Math.PI / 2 - Arad, Math.PI / 2 + Arad);
      ctx.stroke();
      ctx.restore();
      const aLabelX = pivotX + Math.sin(Arad) * (arcR + 16);
      const aLabelY = pivotY + Math.cos(Arad) * (arcR + 16);
      label('A', aLabelX + 8, aLabelY, cKin, aHi, 'left');
      hitsRef.current.push({
        sym: 'A',
        x: pivotX + Math.sin(Arad) * arcR,
        y: pivotY + Math.cos(Arad) * arcR,
        r: 24
      });

      /* 相位角 ωt 弧线 */
      const omHi = hi('omega');
      const phaseR = 30;
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = omHi ? 1 : 0.72;
      ctx.lineWidth = omHi ? 3 : 1.5;
      if (dark && omHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      const startAng = Math.PI / 2;
      const endAng = Math.PI / 2 - theta;
      const anticlockwise = endAng < startAng;
      ctx.arc(pivotX, pivotY, phaseR, startAng, endAng, anticlockwise);
      ctx.stroke();
      ctx.restore();
      label('ω', pivotX + 44, pivotY + 10, cKin, omHi, 'left');
      hitsRef.current.push({ sym: 'omega', x: pivotX + 38, y: pivotY + 22, r: 22 });

      /* 摆线与摆长 L */
      const lHi = hi('L');
      ctx.save();
      if (dark && lHi) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = lHi ? 3.3 : 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(bobX, bobY);
      ctx.stroke();
      ctx.restore();

      const midX = (pivotX + bobX) / 2;
      const midY = (pivotY + bobY) / 2;
      label('L', midX + 14, midY, cNeutral, lHi, 'left');
      hitsRef.current.push({ sym: 'L', x: midX, y: midY, r: 26 });

      /* 切向位移 x */
      const xHi = hi('x');
      ctx.save();
      if (dark && xHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      if (Math.abs(bobX - pivotX) > 2) {
        arrow(pivotX, bobY, bobX, bobY, cKin, xHi ? 3 : 1.8, 6);
      } else {
        ctx.fillStyle = cKin;
        ctx.beginPath();
        ctx.arc(pivotX, bobY, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      const xLabelX = (pivotX + bobX) / 2;
      label('x', xLabelX, bobY - 15, cKin, xHi);
      hitsRef.current.push({ sym: 'x', x: (pivotX + bobX) / 2, y: bobY, r: 28 });

      /* 摆锤残影尾迹（按解析相位回溯，多段 alpha 0.06–0.35 渐隐） */
      if (t > 0.02) {
        const ghosts = 6;
        for (let k = ghosts; k >= 1; k--) {
          const tt = t - k * 0.045;
          const thetaPrev = Arad * Math.cos(omega * tt);
          const gx = pivotX + lenPx * Math.sin(thetaPrev);
          const gy = pivotY + lenPx * Math.cos(thetaPrev);
          const alpha = 0.06 + 0.29 * ((ghosts - k) / (ghosts - 1));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = cKin;
          if (dark) {
            ctx.shadowColor = cKin;
            ctx.shadowBlur = 8;
          }
          ctx.beginPath();
          ctx.arc(gx, gy, bobR * (0.35 + 0.4 * (k / ghosts)), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 摆锤（dark 下柔光） */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = cKin;
      ctx.beginPath();
      ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 重力 g 矢量 */
      const gHi = hi('g');
      const gLen = clamp(Math.min(54, groundY - bobY + 8), 24, 54);
      ctx.save();
      if (dark && gHi) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 10;
      }
      arrow(bobX, bobY, bobX, bobY + gLen, cAcc, gHi ? 3.4 : 2.1, 7);
      ctx.restore();
      label('g', bobX + 14, bobY + gLen * 0.62, cAcc, gHi, 'left');
      hitsRef.current.push({ sym: 'g', x: bobX, y: bobY + gLen * 0.7, r: 25 });

      /* 能量提示：摆锤到最低点的势能参考（轻量色标，不喧宾夺主） */
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.globalAlpha = 0.25;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.moveTo(pivotX - 30, pivotY + lenPx + 12);
      ctx.lineTo(pivotX + 30, pivotY + lenPx + 12);
      ctx.stroke();
      ctx.restore();

      /* 底部周期 T 标尺（距底边 >=16px） */
      const tHi = hi('T');
      const barY = Math.min(height - padB + 22, height - 30);
      const barHalf = Math.max(
        20,
        Math.min(compact ? 54 : 72, pivotX - 16, width - 16 - pivotX)
      );
      ctx.save();
      if (dark && tHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = cKin;
      ctx.lineWidth = tHi ? 3 : 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pivotX - barHalf, barY);
      ctx.lineTo(pivotX + barHalf, barY);
      ctx.stroke();
      arrow(pivotX - barHalf, barY, pivotX - barHalf - 1, barY, cKin, tHi ? 3 : 1.6, 6);
      arrow(pivotX + barHalf, barY, pivotX + barHalf + 1, barY, cKin, tHi ? 3 : 1.6, 6);
      ctx.restore();
      label('T', pivotX, barY - 16, cKin, tHi);
      hitsRef.current.push({ sym: 'T', x: pivotX, y: barY - 8, r: 26 });

      /* 顶部读数：t / T / ω（距四边 >=16px，窄画布自动换行并用 measureText 缩短） */
      const timeHi = hi('t');
      const hudSize = compact ? 11.5 : 12.5;
      const hudLineH = Math.ceil(hudSize * 1.65);
      const hudTop = 18;
      const leftX = Math.max(16, padL);
      const rightEdge = width - Math.max(16, padR);
      const availW = Math.max(1, rightEdge - leftX);
      const leftText = `t = ${t.toFixed(2)} s`;
      const rightText = `T = ${T.toFixed(2)} s   ω = ${omega.toFixed(2)} rad/s`;

      ctx.save();
      ctx.textBaseline = 'top';
      ctx.fillStyle = cKin;

      ctx.font = `500 ${hudSize}px ${CANVAS_FONT_MONO}`;
      const rightW = ctx.measureText(rightText).width;
      ctx.font = `${timeHi ? 700 : 500} ${hudSize}px ${CANVAS_FONT_MONO}`;
      const leftW = ctx.measureText(leftText).width;
      const gap = 16;

      if (leftW + rightW + gap <= availW) {
        ctx.textAlign = 'left';
        ctx.fillText(leftText, leftX, hudTop);
        ctx.globalAlpha = 0.85;
        ctx.font = `500 ${hudSize}px ${CANVAS_FONT_MONO}`;
        ctx.textAlign = 'right';
        ctx.fillText(rightText, rightEdge, hudTop);
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(fitText(leftText, availW), leftX, hudTop);
        ctx.globalAlpha = 0.85;
        ctx.font = `500 ${hudSize}px ${CANVAS_FONT_MONO}`;
        ctx.textAlign = 'right';
        ctx.fillText(fitText(rightText, availW), rightEdge, hudTop + hudLineH);
      }
      ctx.restore();
      hitsRef.current.push({ sym: 't', x: leftX + 28, y: hudTop + hudSize / 2, r: 22 });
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

    const hitAt = (ev: PointerEvent): string | null => {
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
      return best;
    };

    const onMove = (ev: PointerEvent) => {
      const best = hitAt(ev);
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
  }, [A, L, g, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="单摆简谐振动实验：振幅角、摆长与重力加速度驱动周期变化"
      />
    </div>
  );
};

export default HarmonicPendulumLab;
