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
 * 弹性与完全非弹性碰撞实验：m₁ / m₂ / v₁ / e（0 完全非弹性 … 1 弹性）。
 * - 一维光滑轨道双球碰撞动画，速度矢量与碰撞闪光
 * - 总动量 p 守恒双条对比 + 动能 Ek / 热损失 ΔEk 堆叠能量条
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 m1 / m2 / v1 / p / Ek 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ElasticCollisionLab: FC<LabRuntimeProps> = ({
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

  const m1 = clamp(asNumber(params.m1, 1), 0.2, 10);
  const m2 = clamp(asNumber(params.m2, 2), 0.2, 10);
  const v1 = clamp(asNumber(params.v1, 4), 0.5, 20);
  const e = clamp(asNumber(params.e, 1), 0, 1);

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
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 碰撞物理量 ---------- */
    const p = m1 * v1;
    const Ek0 = 0.5 * m1 * v1 * v1;
    const v1f = ((m1 - e * m2) * v1) / (m1 + m2);
    const v2f = ((1 + e) * m1 * v1) / (m1 + m2);
    const pAfter = m1 * v1f + m2 * v2f;
    const Ekf = 0.5 * m1 * v1f * v1f + 0.5 * m2 * v2f * v2f;
    const dEk = Math.max(0, Ek0 - Ekf);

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
      const trackW = Math.max(60, xR - xL);
      const usableH = Math.max(80, contentBottom - padT);
      const trackY = padT + usableH * 0.27;

      const maxBallR = clamp((trackY - padT - (compact ? 26 : 30)) / 2, 11, 27);
      const r1Px = clamp((compact ? 10 : 12) + m1 * 1.8, 11, maxBallR);
      const r2Px = clamp((compact ? 10 : 12) + m2 * 1.8, 11, maxBallR);
      const x1Start = xL + trackW * 0.16;
      const x2Start = xL + trackW * 0.58;
      const gap = Math.max(16, x2Start - x1Start - (r1Px + r2Px));
      const speedScale = Math.max(8, (trackW / 520) * 22);
      const tHit = gap / Math.max(v1 * speedScale, 1);
      const x1Hit = x2Start - (r1Px + r2Px);
      const s1 = v1f * speedScale;
      const s2 = v2f * speedScale;
      const dist2 = Math.max(0, xR - r2Px - x2Start);
      const time2 = dist2 / Math.max(s2, 1e-6);
      let time1 = Infinity;
      if (v1f < -1e-6) {
        const dist1 = Math.max(0, x1Hit - (xL + r1Px));
        time1 = dist1 / Math.max(-s1, 1e-6);
      }
      const tEnd = Math.max(0.12, Math.min(time2, time1));
      const hold = 0.65;
      const cycle = tHit + tEnd + hold;
      const tt = elapsedRef.current % cycle;

      const stateAt = (t: number) => {
        let px1 = x1Start;
        let px2 = x2Start;
        let hit = false;
        let flashV = 0;
        if (t <= tHit) {
          px1 = x1Start + v1 * speedScale * t;
          px2 = x2Start;
        } else if (t <= tHit + tEnd) {
          hit = true;
          const tau = t - tHit;
          px1 = x1Hit + s1 * tau;
          px2 = x2Start + s2 * tau;
          flashV = Math.max(0, 1 - tau / 0.28);
        } else {
          hit = true;
          px1 = x1Hit + s1 * tEnd;
          px2 = x2Start + s2 * tEnd;
        }
        px1 = clamp(px1, xL + r1Px, xR - r1Px);
        px2 = clamp(px2, xL + r2Px, xR - r2Px);
        return { bx1: px1, bx2: px2, collided: hit, flash: flashV };
      };
      const current = stateAt(tt);
      const bx1 = current.bx1;
      const bx2 = current.bx2;
      const collided = current.collided;
      const flash = current.flash;

      /* ---------- 标题 ---------- */
      drawLabel(
        '一维碰撞 · 光滑水平轨道',
        xL,
        titleY,
        cNeutral,
        false,
        'left',
        titleSize
      );
      drawLabel(
        `e = ${e.toFixed(2)}`,
        xR,
        titleY,
        cAcc,
        false,
        'right',
        titleSize,
        true
      );

      /* ---------- 轨道 ---------- */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.42)' : 'rgba(63,61,56,0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xL, trackY);
      ctx.lineTo(xR, trackY);
      ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let hx = xL + 6; hx <= xR - 2; hx += 15) {
        ctx.moveTo(hx, trackY);
        ctx.lineTo(hx - 5, trackY + 6);
      }
      ctx.stroke();
      ctx.restore();

      /* ---------- 运动小球尾迹（仅 dark） ---------- */
      if (dark) {
        const trailN = 5;
        for (let k = trailN; k >= 1; k--) {
          const tPrev = tt - k * 0.05;
          if (tPrev < 0) continue;
          const prev = stateAt(tPrev);
          ctx.save();
          ctx.globalAlpha = 0.06 + 0.24 * (1 - k / (trailN + 1));
          ctx.fillStyle = cKin;
          if (Math.abs(prev.bx1 - bx1) > 0.5) {
            ctx.beginPath();
            ctx.arc(prev.bx1, trackY - r1Px, r1Px * (1 - k * 0.06), 0, Math.PI * 2);
            ctx.fill();
          }
          if (Math.abs(prev.bx2 - bx2) > 0.5) {
            ctx.beginPath();
            ctx.arc(prev.bx2, trackY - r2Px, r2Px * (1 - k * 0.06), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      /* ---------- 小球 ---------- */
      const drawBall = (
        xCenter: number,
        radius: number,
        sym: string,
        labelText: string
      ) => {
        const cy = trackY - radius;
        const isHi = hi(sym);
        ctx.save();
        ctx.beginPath();
        ctx.arc(xCenter, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = dark ? 'rgba(96,165,250,0.17)' : 'rgba(37,99,235,0.11)';
        ctx.fill();
        ctx.strokeStyle = cKin;
        ctx.lineWidth = isHi ? 2.8 : 1.8;
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = isHi ? 12 : 9;
        }
        ctx.stroke();
        ctx.restore();
        drawLabel(
          labelText,
          xCenter,
          cy,
          cNeutral,
          isHi,
          'center',
          compact ? 11.5 : 12,
          true
        );
        hitsRef.current.push({ sym, x: xCenter, y: cy, r: radius + 8 });
      };

      drawBall(bx1, r1Px, 'm1', 'm₁');
      drawBall(bx2, r2Px, 'm2', 'm₂');

      /* ---------- 速度矢量 ---------- */
      const drawVelocity = (
        xCenter: number,
        radius: number,
        vNow: number,
        sym: string | null,
        text: string
      ) => {
        const cy = trackY - radius;
        const arrowY = Math.max(padT + 14, cy - radius - 15);
        const rawLen =
          Math.abs(vNow) < 1e-3 ? 0 : clamp(Math.abs(vNow) * 8 + 10, 12, 72);
        const dir = vNow >= 0 ? 1 : -1;
        const maxLen = Math.max(0, (dir > 0 ? xR - xCenter : xCenter - xL) - 2);
        const len = Math.min(rawLen, maxLen);
        const isHi = sym ? hi(sym) : false;
        if (len > 2) {
          ctx.save();
          if (dark) {
            ctx.shadowColor = cKin;
            ctx.shadowBlur = isHi ? 12 : 8;
          }
          arrow(xCenter, arrowY, xCenter + dir * len, arrowY, cKin, isHi ? 3 : 2.1, 6);
          ctx.restore();
          const tipX = xCenter + dir * len;
          drawLabel(
            text,
            clamp(tipX, xL + 12, xR - 12),
            arrowY - 11,
            cKin,
            isHi,
            'center',
            compact ? 11.5 : 12,
            true
          );
        } else {
          drawLabel(
            text,
            xCenter,
            arrowY - 3,
            cKin,
            isHi,
            'center',
            compact ? 11.5 : 12,
            true
          );
        }
        if (sym) {
          hitsRef.current.push({
            sym,
            x: xCenter + (len > 2 ? dir * len * 0.5 : 0),
            y: arrowY,
            r: 24
          });
        }
      };

      drawVelocity(
        bx1,
        r1Px,
        collided ? v1f : v1,
        'v1',
        collided ? 'v₁′' : 'v₁'
      );
      drawVelocity(bx2, r2Px, collided ? v2f : 0, null, collided ? 'v₂′' : 'v₂=0');

      /* ---------- 碰撞闪光 ---------- */
      if (flash > 0) {
        const fx = x1Hit + r1Px;
        const fy = trackY - Math.min(r1Px, r2Px);
        ctx.save();
        ctx.strokeStyle = cAcc;
        ctx.fillStyle = cAcc;
        ctx.globalAlpha = flash;
        ctx.lineWidth = 2;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(fx, fy, 8 + (1 - flash) * 24, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + 0.3;
          const rA = 12 + (1 - flash) * 14;
          const rB = rA + 8 * flash + 4;
          ctx.beginPath();
          ctx.moveTo(fx + Math.cos(ang) * rA, fy + Math.sin(ang) * rA);
          ctx.lineTo(fx + Math.cos(ang) * rB, fy + Math.sin(ang) * rB);
          ctx.stroke();
        }
        ctx.restore();
      }

      /* ---------- 动量与能量条 ---------- */
      const barsTop = trackY + clamp((contentBottom - trackY) * 0.18, compact ? 24 : 30, 60);
      const barsH = Math.max(56, contentBottom - barsTop);
      const barH = clamp(barsH * 0.09, 6, 12);
      const labelW = compact ? 50 : 62;
      const valueW = compact ? 88 : 104;
      const barX = xL + labelW;
      const barW = Math.max(30, xR - barX - valueW);

      const sec1TitleY = barsTop + 5;
      const rowGapTitle = compact ? 15 : 17;
      const rowGap = compact ? 13 : 15;
      const secGap = compact ? 16 : 20;
      const momBeforeTop = sec1TitleY + rowGapTitle;
      const momAfterTop = momBeforeTop + barH + rowGap;
      const sec2TitleY = momAfterTop + barH + secGap;
      const enBeforeTop = sec2TitleY + rowGapTitle;
      const enAfterTop = enBeforeTop + barH + rowGap;

      const drawTrackRow = (y: number) => {
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.07)';
        ctx.fillRect(barX, y, barW, barH);
        ctx.restore();
      };

      const drawFill = (x: number, y: number, w: number, color: string, alpha = 1) => {
        if (w <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 8;
        }
        ctx.fillRect(x, y, w, barH);
        ctx.restore();
      };

      const pRowHi = hi('p');
      drawLabel(
        '总动量 p（守恒）',
        xL,
        sec1TitleY,
        cNeutral,
        pRowHi,
        'left',
        titleSize
      );
      drawTrackRow(momBeforeTop);
      drawFill(barX, momBeforeTop, barW, cEnergy, pRowHi ? 1 : 0.82);
      drawLabel('碰前', xL, momBeforeTop + barH / 2, cNeutral, false, 'left', compact ? 11.5 : 12);
      drawLabel(
        `p = ${p.toFixed(2)}`,
        xR,
        momBeforeTop + barH / 2,
        cEnergy,
        pRowHi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      drawTrackRow(momAfterTop);
      drawFill(
        barX,
        momAfterTop,
        barW * clamp(Math.abs(pAfter) / Math.max(Math.abs(p), 1e-6), 0, 1),
        cEnergy,
        pRowHi ? 1 : 0.82
      );
      drawLabel('碰后', xL, momAfterTop + barH / 2, cNeutral, false, 'left', compact ? 11.5 : 12);
      drawLabel(
        `p′ = ${pAfter.toFixed(2)}`,
        xR,
        momAfterTop + barH / 2,
        cEnergy,
        pRowHi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      const ekHi = hi('Ek');
      drawLabel(
        '动能与热损失',
        xL,
        sec2TitleY,
        cNeutral,
        ekHi,
        'left',
        titleSize
      );
      drawLabel(
        `ΔEk = ${dEk.toFixed(2)} J`,
        xR,
        sec2TitleY,
        cForce,
        ekHi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      drawTrackRow(enBeforeTop);
      drawFill(barX, enBeforeTop, barW, cEnergy, ekHi ? 1 : 0.82);
      drawLabel('动能', xL, enBeforeTop + barH / 2, cNeutral, false, 'left', compact ? 11.5 : 12);
      drawLabel(
        `Ek = ${Ek0.toFixed(2)} J`,
        xR,
        enBeforeTop + barH / 2,
        cEnergy,
        ekHi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      const frac = collided ? clamp((tt - tHit) / 0.32, 0, 1) : 0;
      const lossRatio = clamp(dEk / Math.max(Ek0, 1e-9), 0, 1) * frac;
      const lossW = barW * lossRatio;
      drawTrackRow(enAfterTop);
      drawFill(barX, enAfterTop, barW * (1 - lossRatio), cEnergy, ekHi ? 1 : 0.82);
      drawFill(barX + barW * (1 - lossRatio), enAfterTop, lossW, cForce, 0.9);
      drawLabel(
        '碰后',
        xL,
        enAfterTop + barH / 2,
        cNeutral,
        false,
        'left',
        compact ? 11.5 : 12
      );
      drawLabel(
        `Ek′ = ${Ekf.toFixed(2)} J`,
        xR,
        enAfterTop + barH / 2,
        cEnergy,
        ekHi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 悬停热区 ---------- */
      hitsRef.current.push({
        sym: 'p',
        x: barX + barW * 0.5,
        y: (momBeforeTop + momAfterTop + barH) / 2,
        r: 28
      });
      hitsRef.current.push({
        sym: 'Ek',
        x: barX + barW * 0.5,
        y: (enBeforeTop + enAfterTop + barH) / 2,
        r: 28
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
  }, [m1, m2, v1, e, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="弹性与完全非弹性碰撞实验：一维轨道双球碰撞、总动量守恒与动能损失能量条"
      />
    </div>
  );
};

export default ElasticCollisionLab;
