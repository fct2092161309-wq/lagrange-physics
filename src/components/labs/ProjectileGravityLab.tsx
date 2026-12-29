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
 * 平抛与引力抛体实验：v₀ / h / g 参数驱动，5 色语义矢量与符号双向高亮。
 * - 支持 dark-window（星球 A 深空插页）与 light-board（星球 B 白板）
 * - DPR 自适应、active=false 时停止 RAF 休眠
 * - 悬停 v₀/h/g/t/x/v_y/v 矢量可触发 onHoverSymbol；highlightedSymbol 加粗高亮
 */
export const ProjectileGravityLab: FC<LabRuntimeProps> = ({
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

  const v0 = clamp(asNumber(params.v0, 15), 0.1, 200);
  const h = clamp(asNumber(params.h, 20), 0.2, 400);
  const g = clamp(asNumber(params.g, 10), 0.1, 80);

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

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const tFlight = Math.sqrt((2 * h) / g);
    const xMax = v0 * tFlight;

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

    const doubleArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number
    ) => {
      arrow(x1, y1, x2, y2, color, lineWidth, 6);
      arrow(x2, y2, x1, y1, color, lineWidth, 6);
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

      const padL = compact ? 44 : 60;
      const padR = compact ? 24 : 40;
      const padT = compact ? 42 : 50;
      const padB = compact ? 78 : 86;
      const groundY = height - padB;
      const plotW = Math.max(40, width - padL - padR);
      const plotH = Math.max(50, groundY - padT);
      const scale = Math.min(plotW / Math.max(xMax, 1), plotH / Math.max(h, 1)) * 0.8;
      const originX = padL + 18;
      const launchY = groundY - h * scale;
      const landingX = originX + xMax * scale;

      /* 背景网格与地面 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = padT + (plotH * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }
      for (let i = 1; i <= 6; i++) {
        const xx = padL + (plotW * i) / 7;
        ctx.beginPath();
        ctx.moveTo(xx, padT);
        ctx.lineTo(xx, groundY);
        ctx.stroke();
      }
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.36)' : 'rgba(63,61,56,0.34)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, groundY);
      ctx.lineTo(width - padR, groundY);
      ctx.stroke();
      ctx.restore();

      /* 完整轨迹虚线（dark 下细发光） */
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.4;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const tau = (i / 72) * tFlight;
        const px = originX + v0 * tau * scale;
        const py = groundY - (h - 0.5 * g * tau * tau) * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 高度 h 双箭头 */
      const hX = Math.max(padL - 4, originX - 16);
      const hHi = hi('h');
      ctx.save();
      if (dark && hHi) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      doubleArrow(hX, launchY, hX, groundY, cNeutral, hHi ? 3 : 1.5);
      ctx.restore();
      label('h', hX - 10, (launchY + groundY) / 2, cNeutral, hHi, 'right');
      hitsRef.current.push({ sym: 'h', x: hX, y: (launchY + groundY) / 2, r: 24 });

      /* 水平射程 x 双箭头 */
      const xY = groundY + 15;
      const xHi = hi('x');
      ctx.save();
      if (dark && xHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      doubleArrow(originX, xY, landingX, xY, cKin, xHi ? 3 : 1.5);
      ctx.restore();
      label('x', (originX + landingX) / 2, xY + 14, cKin, xHi);
      hitsRef.current.push({ sym: 'x', x: (originX + landingX) / 2, y: xY + 10, r: 26 });

      /* 初速度 v₀ 矢量（抛出点） */
      const v0Hi = hi('v0');
      const v0Len = clamp(v0 * 3.2, 30, 92);
      ctx.save();
      if (dark && v0Hi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(originX, launchY, originX + v0Len, launchY, cKin, v0Hi ? 3.4 : 2.1, 7);
      ctx.restore();
      label('v₀', originX + v0Len + 12, launchY - 12, cKin, v0Hi);
      hitsRef.current.push({ sym: 'v0', x: originX + v0Len, y: launchY, r: 26 });

      /* 重力加速度 g 矢量 */
      const gHi = hi('g');
      const gStartX = originX + 34;
      const gStartY = launchY + 10;
      ctx.save();
      if (dark && gHi) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 10;
      }
      arrow(gStartX, gStartY, gStartX, gStartY + 42, cAcc, gHi ? 3.4 : 2.1, 7);
      ctx.restore();
      label('g', gStartX + 14, gStartY + 24, cAcc, gHi);
      hitsRef.current.push({ sym: 'g', x: gStartX, y: gStartY + 26, r: 25 });

      /* 运动小球与速度分解 */
      const cycle = 3.0;
      const phase = (elapsedRef.current % cycle) / cycle;
      const frac = Math.min(1, phase / 0.72);
      const tau = frac * tFlight;
      const curX = originX + v0 * tau * scale;
      const curY = groundY - (h - 0.5 * g * tau * tau) * scale;

      /* 落点标记 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(landingX, groundY);
      ctx.lineTo(landingX, groundY - 8);
      ctx.stroke();
      ctx.restore();

      /* 已走过轨迹：多段 alpha 0.06–0.35 渐隐尾迹 + dark 细发光 */
      const trailN = 18;
      const trailPts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= trailN; i++) {
        const tt = (i / trailN) * tau;
        trailPts.push({
          x: originX + v0 * tt * scale,
          y: groundY - (h - 0.5 * g * tt * tt) * scale
        });
      }
      if (tau > 1e-4) {
        if (dark) {
          ctx.save();
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 9;
          ctx.strokeStyle = cKin;
          ctx.globalAlpha = 0.22;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          trailPts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.strokeStyle = cKin;
        ctx.lineWidth = 2.2;
        for (let i = 1; i < trailPts.length; i++) {
          const a = i / trailN;
          ctx.globalAlpha = 0.06 + 0.29 * Math.pow(a, 1.5);
          ctx.beginPath();
          ctx.moveTo(trailPts[i - 1].x, trailPts[i - 1].y);
          ctx.lineTo(trailPts[i].x, trailPts[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      /* 小球当前位置速度分量：v₀（水平匀速）、v_y（竖直加速）、v（合速度） */
      const vyNow = g * tau;
      const vNow = Math.sqrt(v0 * v0 + vyNow * vyNow);
      const vScale = 2.0;
      const vxPx = clamp(v0 * vScale, 16, 86);
      const vyPx = clamp(vyNow * vScale, 0, 86);
      const vyHi = hi('vy');
      const vHi = hi('v');

      const v0BallHi = hi('v0');
      ctx.save();
      if (dark && v0BallHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(curX, curY, curX + vxPx, curY, cKin, v0BallHi ? 3 : 1.8, 6);
      ctx.restore();

      ctx.save();
      if (dark && vyHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(curX, curY, curX, curY + vyPx, cKin, vyHi ? 3 : 1.8, 6);
      ctx.restore();
      label('v_y', curX - 14, curY + Math.max(vyPx, 12), cKin, vyHi, 'right');
      hitsRef.current.push({ sym: 'vy', x: curX, y: curY + Math.max(vyPx, 16), r: 24 });

      const resLen = clamp(vNow * vScale, 18, 108);
      const resAng = Math.atan2(vyNow, v0);
      const resX = curX + resLen * Math.cos(resAng);
      const resY = curY + resLen * Math.sin(resAng);
      ctx.save();
      if (dark && vHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(curX, curY, resX, resY, cKin, vHi ? 3.2 : 1.9, 7);
      ctx.restore();
      label('v', resX + 12, resY + 8, cKin, vHi, 'left');
      hitsRef.current.push({ sym: 'v', x: resX, y: resY, r: 25 });
      hitsRef.current.push({ sym: 'v0', x: curX + vxPx, y: curY, r: 22 });

      /* 小球（dark 下柔光） */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = cKin;
      ctx.beginPath();
      ctx.arc(curX, curY, compact ? 5 : 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(curX, curY, compact ? 5 : 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 时间 t 读数（HUD：距边 >=16px，measureText 约束宽度） */
      const tHi = hi('t');
      const hudSize = compact ? 11.5 : 12.5;
      const hudX = Math.max(16, padL);
      const hudY = 18;
      const hudMaxW = Math.max(1, width - Math.max(16, padR) - hudX);
      const hudText = `t = ${tau.toFixed(2)} s   x = ${(v0 * tau).toFixed(1)} m`;
      ctx.save();
      ctx.font = `${tHi ? 700 : 500} ${hudSize}px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = cKin;
      ctx.fillText(fitText(hudText, hudMaxW), hudX, hudY);
      ctx.restore();
      hitsRef.current.push({ sym: 't', x: hudX + 34, y: hudY + hudSize / 2, r: 22 });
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
  }, [v0, h, g, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="平抛运动实验：水平初速度、抛出高度与重力加速度的矢量示意"
      />
    </div>
  );
};

export default ProjectileGravityLab;
