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

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 斜面正交分解实验：m / θ / μ / g 参数驱动，实时判自锁 tanθ ≤ μ。
 * - 悬挂矢量：G / N / f / Gx / Gy 与加速度 a
 * - 支持 dark-window / light-board、DPR 自适应、active=false 休眠
 * - 悬停 G / N / f / θ / a 触发 onHoverSymbol，highlightedSymbol 加粗高亮
 */
export const InclinedPlaneLab: FC<LabRuntimeProps> = ({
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

  const m = clamp(asNumber(params.m, 2), 0.2, 50);
  const thetaDeg = clamp(asNumber(params.theta, 30), 5, 80);
  const mu = clamp(asNumber(params.mu, 0.3), 0, 1.5);
  const g = clamp(asNumber(params.g, 10), 1, 30);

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
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cField = semanticColor('field', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const theta = (thetaDeg * Math.PI) / 180;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const tanT = Math.tan(theta);
    const G = m * g;
    const N = G * cosT;
    const Gx = G * sinT;
    const Gy = G * cosT;
    const locked = tanT <= mu + 1e-9;
    const f = locked ? Gx : mu * N;
    const a = locked ? 0 : Math.max(0, g * (sinT - mu * cosT));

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

    const dashedArrow = (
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
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
    };

    const labelSize = compact ? 11.5 : 12.5;
    const hudSize = compact ? 11.5 : 12;

    const fitText = (text: string, maxWidth: number): string => {
      if (maxWidth <= 0) return '';
      if (ctx.measureText(text).width <= maxWidth) return text;
      let lo = 0;
      let hi = text.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (ctx.measureText(`${text.slice(0, mid)}…`).width <= maxWidth) lo = mid;
        else hi = mid - 1;
      }
      return lo > 0 ? `${text.slice(0, lo)}…` : '';
    };

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center'
    ) => {
      ctx.save();
      ctx.font = `${emphasized ? 700 : 600} ${labelSize}px ${CANVAS_FONT_SANS}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      const margin = 16;
      let drawText = text;
      let tw = ctx.measureText(drawText).width;
      const maxTextW = Math.max(0, width - margin * 2);
      if (tw > maxTextW) {
        drawText = fitText(drawText, maxTextW);
        tw = ctx.measureText(drawText).width;
      }
      let tx = x;
      if (align === 'center') {
        tx = clamp(x, tw / 2 + margin, Math.max(tw / 2 + margin, width - tw / 2 - margin));
      } else if (align === 'left') {
        tx = clamp(x, margin, Math.max(margin, width - tw - margin));
      } else if (align === 'right') {
        tx = clamp(x, tw + margin, Math.max(tw + margin, width - margin));
      }
      if (dark && emphasized) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      ctx.fillText(drawText, tx, y);
      ctx.restore();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 30 : 46;
      const padR = compact ? 20 : 34;
      const padT = compact ? 72 : 78;
      const padB = compact ? 42 : 54;
      const groundY = height - padB;
      const plotW = Math.max(80, width - padL - padR);
      const plotH = Math.max(60, groundY - padT);

      /* 背景网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.08)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = padT + (plotH * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }

      /* 直角三角形斜面：A 直角在左下，B 为右下角（θ 在 B），C 为左上顶点 */
      const Bx = width - padR;
      let base = plotW * 0.82;
      let H = base * Math.tan(theta);
      if (H > plotH * 0.86) {
        H = plotH * 0.86;
        base = H / Math.max(Math.tan(theta), 0.01);
      }
      const Ax = Bx - base;
      const Cx = Ax;
      const Cy = groundY - H;
      const Ls = Math.hypot(base, H);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(Ax, groundY);
      ctx.lineTo(Cx, Cy);
      ctx.lineTo(Bx, groundY);
      ctx.closePath();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.04)';
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.45)' : 'rgba(63,61,56,0.42)';
      ctx.lineWidth = 1.6;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.stroke();
      ctx.restore();

      /* 地面与剖面线 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.36)' : 'rgba(63,61,56,0.34)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, groundY);
      ctx.lineTo(width - padR, groundY);
      ctx.stroke();
      for (let hx = padL + 10; hx < width - padR; hx += 16) {
        ctx.beginPath();
        ctx.moveTo(hx, groundY);
        ctx.lineTo(hx - 6, groundY + 7);
        ctx.stroke();
      }

      /* θ 角弧 */
      const arcR = clamp(Math.min(base, H) * 0.34, 18, 48);
      const thHi = hi('theta');
      ctx.save();
      if (dark && thHi) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 9;
      }
      ctx.strokeStyle = cField;
      ctx.lineWidth = thHi ? 2.8 : 1.5;
      ctx.beginPath();
      ctx.arc(Bx, groundY, arcR, Math.PI, Math.PI + theta);
      ctx.stroke();
      ctx.restore();
      const midAng = Math.PI + theta / 2;
      label(
        'θ',
        Bx + (arcR + (compact ? 12 : 16)) * Math.cos(midAng),
        groundY + (arcR + (compact ? 12 : 16)) * Math.sin(midAng),
        cField,
        thHi
      );
      hitsRef.current.push({
        sym: 'theta',
        x: Bx + arcR * Math.cos(midAng),
        y: groundY + arcR * Math.sin(midAng),
        r: 24
      });

      /* 滑块位置（未自锁时从静止沿斜面匀加速下滑 s ∝ ½at²） */
      const sMax = 0.66;
      const sMin = 0.14;
      const period = 2.8;
      const activeSpan = period * 0.82;
      const phase = elapsedRef.current % period;
      let s = 0.42;
      const inMotion = !locked && phase < activeSpan;
      if (!locked) {
        const prog = Math.min(1, phase / activeSpan);
        s = sMax - prog * prog * (sMax - sMin);
      }
      const slopeX = Bx + s * (Cx - Bx);
      const slopeY = groundY + s * (Cy - groundY);
      const nx = sinT;
      const ny = -cosT;
      const bh = clamp(Ls * 0.11, compact ? 16 : 20, compact ? 28 : 36);
      const bw = bh * 1.95;
      const cx = slopeX + nx * (bh / 2);
      const cy = slopeY + ny * (bh / 2);

      /* dark-window 运动尾迹：沿斜面渐隐 */
      if (dark && inMotion) {
        const step = 0.075;
        const segs = 6;
        for (let k = segs; k >= 1; k--) {
          const t0 = Math.max(0, phase - k * step);
          const t1 = Math.min(activeSpan, phase - (k - 1) * step);
          if (t1 <= t0) continue;
          const p0 = t0 / activeSpan;
          const p1 = t1 / activeSpan;
          const s0 = sMax - p0 * p0 * (sMax - sMin);
          const s1 = sMax - p1 * p1 * (sMax - sMin);
          const x0 = Bx + s0 * (Cx - Bx);
          const y0 = groundY + s0 * (Cy - groundY);
          const x1 = Bx + s1 * (Cx - Bx);
          const y1 = groundY + s1 * (Cy - groundY);
          ctx.save();
          ctx.globalAlpha = 0.06 + ((segs - k) / (segs - 1)) * 0.29;
          ctx.strokeStyle = cKin;
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(2, bh * 0.28);
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.restore();
        }
      }

      /* 滑块本体 */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(theta);
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.16)' : 'rgba(63,61,56,0.10)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.rect(-bw / 2, -bh / 2, bw, bh);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 矢量长度比例 */
      const vec = (compact ? 68 : 92) / Math.max(G, 1e-6);
      const minLen = (v: number, lo: number, hiLen: number): number =>
        clamp(v, lo, hiLen);

      /* G：竖直向下 */
      const gLen = minLen(G * vec, 18, compact ? 78 : 100);
      const gHi = hi('G');
      const gTipX = cx;
      const gTipY = cy + gLen;
      ctx.save();
      if (dark && gHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(cx, cy, gTipX, gTipY, cForce, gHi ? 3.4 : 2.1, 7);
      ctx.restore();
      label('G', gTipX + 12, gTipY - 2, cForce, gHi, 'left');
      hitsRef.current.push({ sym: 'G', x: gTipX, y: gTipY, r: 24 });

      /* N：垂直斜面向上 */
      const nLen = minLen(N * vec, 14, compact ? 78 : 100);
      const nHi = hi('N');
      const nTipX = cx + nx * nLen;
      const nTipY = cy + ny * nLen;
      ctx.save();
      if (dark && nHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(cx, cy, nTipX, nTipY, cForce, nHi ? 3.4 : 2.1, 7);
      ctx.restore();
      label('N', nTipX + 12, nTipY - 6, cForce, nHi, 'left');
      hitsRef.current.push({ sym: 'N', x: nTipX, y: nTipY, r: 24 });

      /* f：沿斜面向上（自锁时为静摩擦，滑动时为滑动摩擦） */
      const fLen = minLen(f * vec, f > 1e-6 ? 10 : 0, compact ? 70 : 88);
      const fHi = hi('f');
      const fxDir = -cosT;
      const fyDir = -sinT;
      if (f > 1e-6) {
        const fTipX = cx + fxDir * fLen;
        const fTipY = cy + fyDir * fLen;
        ctx.save();
        if (dark && fHi) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        arrow(cx, cy, fTipX, fTipY, cForce, fHi ? 3.4 : 2.1, 7);
        ctx.restore();
        label('f', fTipX - 12, fTipY - 4, cForce, fHi, 'right');
        hitsRef.current.push({ sym: 'f', x: fTipX, y: fTipY, r: 24 });
      } else {
        label('f=0', cx - 34, cy - 6, cForce, fHi, 'right');
        hitsRef.current.push({ sym: 'f', x: cx - 28, y: cy - 6, r: 24 });
      }

      /* Gx：沿斜面向下的分量（虚线） */
      const gxLen = minLen(Gx * vec, 8, compact ? 76 : 96);
      const gxTipX = cx + cosT * gxLen;
      const gxTipY = cy + sinT * gxLen;
      ctx.save();
      ctx.globalAlpha = 0.85;
      dashedArrow(cx, cy, gxTipX, gxTipY, cForce, 1.6, 6);
      ctx.restore();
      label('Gx', gxTipX + 14, gxTipY + 8, cForce, false, 'left');

      /* Gy：垂直斜面向下的分量（虚线） */
      const gyLen = minLen(Gy * vec, 8, compact ? 78 : 100);
      const gyTipX = cx - nx * gyLen;
      const gyTipY = cy - ny * gyLen;
      ctx.save();
      ctx.globalAlpha = 0.85;
      dashedArrow(cx, cy, gyTipX, gyTipY, cForce, 1.6, 6);
      ctx.restore();
      label('Gy', gyTipX - 14, gyTipY + 8, cForce, false, 'right');

      /* 加速度 a：沿斜面向下（自锁时 a=0） */
      const aStartX = cx + nx * (bh / 2 + (compact ? 14 : 20));
      const aStartY = cy + ny * (bh / 2 + (compact ? 14 : 20));
      const aHi = hi('a');
      if (a > 1e-6) {
        const aLen = clamp(26 + a * 6, 26, compact ? 58 : 74);
        const aTipX = aStartX + cosT * aLen;
        const aTipY = aStartY + sinT * aLen;
        ctx.save();
        if (dark && aHi) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        arrow(aStartX, aStartY, aTipX, aTipY, cAcc, aHi ? 3.2 : 2.0, 7);
        ctx.restore();
        label('a', aTipX + 12, aTipY + 8, cAcc, aHi, 'left');
        hitsRef.current.push({ sym: 'a', x: aTipX, y: aTipY, r: 24 });
      } else {
        label('a=0', aStartX + 14, aStartY - 4, cAcc, aHi, 'left');
        hitsRef.current.push({ sym: 'a', x: aStartX + 18, y: aStartY - 4, r: 24 });
      }

      /* HUD 读数 */
      const hudX = Math.max(16, padL);
      const hudY = 16;
      const fs = hudSize;
      const lineH = fs + (compact ? 4 : 5);
      const hudMaxW = Math.max(0, width - hudX - 16);
      ctx.save();
      ctx.font = `600 ${fs}px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = cNeutral;
      const line1 = fitText(
        `G=${G.toFixed(1)}N  N=${N.toFixed(1)}N  f=${f.toFixed(1)}N`,
        hudMaxW
      );
      ctx.fillText(line1, hudX, hudY);
      const line1W = ctx.measureText(line1).width;
      ctx.fillStyle = locked ? cEnergy : cAcc;
      ctx.fillText(
        fitText(
          `tanθ=${tanT.toFixed(2)} ${locked ? '≤' : '>'} μ=${mu.toFixed(2)} → ${
            locked ? '自锁·静止' : '沿斜面下滑'
          }`,
          hudMaxW
        ),
        hudX,
        hudY + lineH
      );
      ctx.fillStyle = cAcc;
      ctx.fillText(
        fitText(
          `a=${a.toFixed(2)} m/s²   θ=${thetaDeg.toFixed(0)}°`,
          hudMaxW
        ),
        hudX,
        hudY + lineH * 2
      );
      ctx.restore();

      /* 判据提示（右上角小标，按可用宽度缩短避免与 HUD 重叠） */
      const verdictColor = locked ? cEnergy : cAcc;
      const verdictFull = locked ? 'tanθ ≤ μ · 自锁' : 'tanθ > μ · 下滑';
      const verdictShort = locked ? '自锁' : '下滑';
      const verdictMaxW = width - 32 - hudX - line1W - 12;
      ctx.save();
      ctx.font = `600 ${labelSize}px ${CANVAS_FONT_SANS}`;
      const vFullW = ctx.measureText(verdictFull).width;
      const vShortW = ctx.measureText(verdictShort).width;
      ctx.restore();
      const verdictText =
        vFullW <= verdictMaxW
          ? verdictFull
          : vShortW <= verdictMaxW
          ? verdictShort
          : '';
      if (verdictText) {
        label(verdictText, width - 16, 16 + labelSize / 2, verdictColor, locked, 'right');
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
  }, [
    m,
    thetaDeg,
    mu,
    g,
    surface,
    active,
    isPlaying,
    resetSignal,
    highlightedSymbol,
    compact,
    onHoverSymbol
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
        aria-label="斜面正交分解实验：重力、支持力、摩擦力与分力矢量，实时判定自锁条件"
      />
    </div>
  );
};

export default InclinedPlaneLab;
