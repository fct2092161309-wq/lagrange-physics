import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';
import { CANVAS_FONT_MONO, CANVAS_FONT_SANS } from '../../../lib/theme';
import { formatSci } from '../../../lib/formatMath';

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

function solveKepler(meanAnomaly: number, ecc: number): number {
  const twoPi = Math.PI * 2;
  const m = ((meanAnomaly % twoPi) + twoPi) % twoPi;
  let E = m + ecc * Math.sin(m) * (1 + ecc * Math.cos(m) * 0.5);
  for (let i = 0; i < 6; i++) {
    const f = E - ecc * Math.sin(E) - m;
    const fp = 1 - ecc * Math.cos(E);
    E -= f / fp;
  }
  return E;
}

/**
 * 万有引力与霍曼卫星变轨实验：r₁ / r₂ / M / stage（0 近地圆轨道 / 1 转移椭圆 / 2 高轨圆轨道）。
 * - 中心天体、双圆轨道、霍曼转移椭圆、两次点火 Δv 标记与实时 v / ω / T 读数
 * - 统一真实时间比例慢放：高轨半径大 → 线速度小、角速度小、周期长
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 G / M / r / v / T 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const OrbitalTransferLab: FC<LabRuntimeProps> = ({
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

  const r1 = clamp(asNumber(params.r1, 6.8), 3, 30);
  const r2Raw = clamp(asNumber(params.r2, 42.2), 3, 100);
  const M = clamp(asNumber(params.M, 5.97), 0.2, 50);
  const stage = Math.round(clamp(asNumber(params.stage, 0), 0, 2));
  const r2 = Math.max(r2Raw, r1 * 1.12);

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
    const cField = semanticColor('field', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 引力参数（M 单位 10²⁴ kg，r 单位 10⁶ m） ---------- */
    const G = 6.674e-11;
    const mu = G * M * 1e24;
    const R1 = r1 * 1e6;
    const R2 = r2 * 1e6;

    const v1 = Math.sqrt(mu / R1);
    const v2 = Math.sqrt(mu / R2);
    const w1 = Math.sqrt(mu / (R1 * R1 * R1));
    const w2 = Math.sqrt(mu / (R2 * R2 * R2));
    const T1 = 2 * Math.PI * Math.sqrt((R1 * R1 * R1) / mu);
    const T2 = 2 * Math.PI * Math.sqrt((R2 * R2 * R2) / mu);

    const aSemi = (R1 + R2) / 2;
    const ecc = (R2 - R1) / (R2 + R1);
    const vPeri = Math.sqrt(mu * (2 / R1 - 1 / aSemi));
    const vApo = Math.sqrt(mu * (2 / R2 - 1 / aSemi));
    const dv1 = vPeri - v1;
    const dv2 = v2 - vApo;
    const Ttrans = 2 * Math.PI * Math.sqrt((aSemi * aSemi * aSemi) / mu);
    const hAng = Math.sqrt(mu * aSemi * (1 - ecc * ecc));

    /* 统一视觉时间比例：单轨观察时使用；stage=0 时 4.6s 内完成完整霍曼变轨（近地→点火1→椭圆→点火2→高轨） */
    const timeScale = Math.max(T1 / 3.2, T2 / 14);
    const TRANSFER_CYCLE = 4.6;
    const T_BURN1 = 0.9;
    const T_BURN2 = 3.05;
    const BURN_FLASH = 0.42;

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

    const fmtTime = (t: number): string =>
      t >= 3600 ? `${(t / 3600).toFixed(2)} h` : `${(t / 60).toFixed(1)} min`;
    const fmtOmega = (w: number): string =>
      w >= 1e-3 ? w.toFixed(5) : formatSci(w, 2);

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 16 : 20;
      const padR = compact ? 16 : 16;
      const padT = compact ? 20 : 24;
      const padB = compact ? 28 : 34;
      const contentBottom = height - padB;

      const panelX = width * (compact ? 0.56 : 0.64);
      const diagramLeft = padL;
      const diagramRight = panelX - (compact ? 8 : 14);
      const cx = (diagramLeft + diagramRight) / 2;
      const cy = padT + (contentBottom - padT) / 2;
      const Rmax = Math.max(
        34,
        Math.min((diagramRight - diagramLeft) / 2 - 10, (contentBottom - padT) / 2 - 10)
      );
      const pxPerM = Rmax / R2;
      const r1Px = R1 * pxPerM;
      const r2Px = Rmax;
      const aPx = (r1Px + r2Px) / 2;
      const bPx = Math.sqrt(Math.max(1, r1Px * r2Px));

      const elapsed = elapsedRef.current;

      /* ---------- 统一轨迹采样器：stage=0 执行完整霍曼三段变轨 ---------- */
      const sampleOrbit = (tSec: number) => {
        if (stage === 0) {
          const tc = tSec % TRANSFER_CYCLE;
          if (tc < T_BURN1) {
            // 阶段 1：近地圆轨道蓄势，从 -120° 滑向近地点 P (0°)
            const f = tc / T_BURN1;
            const ang = -((Math.PI * 2) / 3) * (1 - f);
            return {
              phase: 0 as 0 | 1 | 2,
              burn: 0 as 0 | 1 | 2,
              sx: cx + r1Px * Math.cos(ang),
              sy: cy - r1Px * Math.sin(ang),
              tx: -Math.sin(ang),
              ty: -Math.cos(ang),
              rCur: R1,
              vCur: v1,
              wCur: w1,
              TCur: T1
            };
          }
          if (tc < T_BURN2) {
            // 阶段 2：近地点点火 +Δv₁ 后沿霍曼转移椭圆由 P (E=0) 飞向远地点 A (E=π)
            const f = (tc - T_BURN1) / (T_BURN2 - T_BURN1);
            const meanAnomaly = f * Math.PI;
            const E = solveKepler(meanAnomaly, ecc);
            const ex = aPx * (Math.cos(E) - ecc);
            const ey = bPx * Math.sin(E);
            let dx = -aPx * Math.sin(E);
            let dy = -bPx * Math.cos(E);
            const norm = Math.hypot(dx, dy) || 1;
            dx /= norm;
            dy /= norm;
            const rNow = aSemi * (1 - ecc * Math.cos(E));
            const vNow = Math.sqrt(Math.max(0, mu * (2 / rNow - 1 / aSemi)));
            return {
              phase: 1 as 0 | 1 | 2,
              burn: tc - T_BURN1 < BURN_FLASH ? (1 as 0 | 1 | 2) : (0 as 0 | 1 | 2),
              sx: cx + ex,
              sy: cy - ey,
              tx: dx,
              ty: dy,
              rCur: rNow,
              vCur: vNow,
              wCur: hAng / (rNow * rNow),
              TCur: Ttrans
            };
          }
          // 阶段 3：远地点二次点火 +Δv₂ 后进入高轨圆轨道（从 π 逆时针巡航）
          const f = (tc - T_BURN2) / (TRANSFER_CYCLE - T_BURN2);
          const ang = Math.PI + f * (Math.PI * 0.72);
          return {
            phase: 2 as 0 | 1 | 2,
            burn: tc - T_BURN2 < BURN_FLASH ? (2 as 0 | 1 | 2) : (0 as 0 | 1 | 2),
            sx: cx + r2Px * Math.cos(ang),
            sy: cy - r2Px * Math.sin(ang),
            tx: -Math.sin(ang),
            ty: -Math.cos(ang),
            rCur: R2,
            vCur: v2,
            wCur: w2,
            TCur: T2
          };
        }
        if (stage === 2) {
          const ang = Math.PI + (tSec * 2 * Math.PI * timeScale) / T2;
          return {
            phase: 2 as 0 | 1 | 2,
            burn: 0 as 0 | 1 | 2,
            sx: cx + r2Px * Math.cos(ang),
            sy: cy - r2Px * Math.sin(ang),
            tx: -Math.sin(ang),
            ty: -Math.cos(ang),
            rCur: R2,
            vCur: v2,
            wCur: w2,
            TCur: T2
          };
        }
        const meanAnomaly = (tSec * 2 * Math.PI * timeScale) / Ttrans;
        const E = solveKepler(meanAnomaly, ecc);
        const ex = aPx * (Math.cos(E) - ecc);
        const ey = bPx * Math.sin(E);
        let dx = -aPx * Math.sin(E);
        let dy = -bPx * Math.cos(E);
        const norm = Math.hypot(dx, dy) || 1;
        dx /= norm;
        dy /= norm;
        const rNow = aSemi * (1 - ecc * Math.cos(E));
        const vNow = Math.sqrt(Math.max(0, mu * (2 / rNow - 1 / aSemi)));
        return {
          phase: 1 as 0 | 1 | 2,
          burn: 0 as 0 | 1 | 2,
          sx: cx + ex,
          sy: cy - ey,
          tx: dx,
          ty: dy,
          rCur: rNow,
          vCur: vNow,
          wCur: hAng / (rNow * rNow),
          TCur: Ttrans
        };
      };

      const cur = sampleOrbit(elapsed);
      const activePhase = cur.phase;
      const stageText =
        cur.burn === 1
          ? '一次点火 +Δv₁'
          : cur.burn === 2
            ? '二次点火 +Δv₂'
            : activePhase === 0
              ? '近地圆轨道'
              : activePhase === 1
                ? '霍曼转移椭圆'
                : '高轨圆轨道';

      /* ---------- 背景参考同心圆 ---------- */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (Rmax * i) / 3.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      /* ---------- 近地圆轨道 ---------- */
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = activePhase === 0 ? 0.92 : 0.36;
      ctx.lineWidth = activePhase === 0 ? 2.2 : 1.2;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = activePhase === 0 ? 10 : 6;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r1Px, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* ---------- 高轨圆轨道 ---------- */
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = activePhase === 2 ? 0.92 : 0.36;
      ctx.lineWidth = activePhase === 2 ? 2.2 : 1.2;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = activePhase === 2 ? 10 : 6;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r2Px, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* ---------- 霍曼转移椭圆（焦点在中心天体） ---------- */
      ctx.save();
      ctx.strokeStyle = cAcc;
      ctx.globalAlpha = activePhase === 1 ? 0.96 : 0.48;
      ctx.lineWidth = activePhase === 1 ? 2.3 : 1.4;
      ctx.setLineDash([6, 5]);
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = activePhase === 1 ? 12 : 6;
      }
      ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const E = (i / 96) * Math.PI * 2;
        const ex = aPx * (Math.cos(E) - ecc);
        const ey = bPx * Math.sin(E);
        const px = cx + ex;
        const py = cy - ey;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* ---------- 两次点火 Δv 标记 ---------- */
      const perigeeX = cx + r1Px;
      const apogeeX = cx - r2Px;
      ctx.save();
      ctx.globalAlpha = stage === 1 ? 1 : 0.72;
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = stage === 1 ? 12 : 8;
      }
      // 近地点顺行点火（向上）
      arrow(perigeeX, cy + 2, perigeeX, cy - 18, cAcc, 1.8, 5);
      // 远地点顺行点火（向下）
      arrow(apogeeX, cy - 2, apogeeX, cy + 18, cAcc, 1.8, 5);
      ctx.fillStyle = cAcc;
      ctx.beginPath();
      ctx.arc(perigeeX, cy, 3.4, 0, Math.PI * 2);
      ctx.arc(apogeeX, cy, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawLabel(
        `Δv₁=${(dv1 / 1000).toFixed(2)}`,
        Math.min(diagramRight, perigeeX + 8),
        cy + 26,
        cAcc,
        stage === 1,
        'right',
        compact ? 11.5 : 12,
        true
      );
      drawLabel(
        `Δv₂=${(dv2 / 1000).toFixed(2)}`,
        Math.max(diagramLeft, apogeeX - 4),
        cy - 26,
        cAcc,
        stage === 1,
        'left',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 中心天体 ---------- */
      const bodyR = clamp(Rmax * 0.11, compact ? 10 : 12, 16);
      const mHi = hi('M');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = mHi ? 14 : 10;
      }
      ctx.fillStyle = dark ? 'rgba(45,212,191,0.78)' : 'rgba(13,148,136,0.82)';
      ctx.beginPath();
      ctx.arc(cx, cy, bodyR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel(
        'M',
        cx,
        cy + 0.5,
        dark ? '#090D16' : '#FFFFFF',
        mHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'M', x: cx, y: cy, r: bodyR + 12 });

      /* ---------- 卫星位置与实时运动量 ---------- */
      const { rCur, vCur, wCur, TCur, sx, sy, tx, ty, burn } = cur;

      /* ---------- 卫星运动尾迹（深浅双底均可见） ---------- */
      {
        const trailN = 10;
        ctx.save();
        ctx.fillStyle = activePhase === 1 ? cAcc : cKin;
        for (let k = trailN; k >= 1; k--) {
          const back = elapsed - k * 0.045;
          if (back < 0) continue;
          const prev = sampleOrbit(back);
          ctx.globalAlpha = (dark ? 0.07 : 0.06) + (dark ? 0.30 : 0.24) * (1 - k / (trailN + 1));
          ctx.beginPath();
          ctx.arc(prev.sx, prev.sy, (compact ? 3.8 : 4.6) * (1 - k * 0.065), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      /* ---------- 点火推力焰（Burn 1 / Burn 2） ---------- */
      if (burn !== 0) {
        const bx = burn === 1 ? perigeeX : apogeeX;
        const by = cy;
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(bx, by, 13, 0, Math.PI * 2);
        ctx.stroke();
        // 反向喷焰锥（背离速度切向）
        const fx = sx - tx * 22;
        const fy = sy - ty * 22;
        const px = -ty * 5.5;
        const py = tx * 5.5;
        ctx.fillStyle = cForce;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(sx + px * 0.45, sy + py * 0.45);
        ctx.lineTo(fx, fy);
        ctx.lineTo(sx - px * 0.45, sy - py * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      /* ---------- 半径虚线 r ---------- */
      const rHi = hi('r');
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = rHi ? 0.85 : 0.42;
      ctx.lineWidth = rHi ? 1.9 : 1.1;
      ctx.setLineDash([4, 4]);
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = rHi ? 12 : 8;
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.restore();
      const rLabelX = cx + (sx - cx) * 0.6;
      const rLabelY = cy + (sy - cy) * 0.6;
      drawLabel(
        'r',
        rLabelX,
        rLabelY - 9,
        cNeutral,
        rHi,
        'center',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 卫星 ---------- */
      ctx.save();
      ctx.fillStyle = cKin;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.arc(sx, sy, compact ? 4 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(9,13,22,0.85)' : 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, compact ? 4 : 4.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* ---------- 万有引力矢量 G（指向中心天体） ---------- */
      const gHi = hi('G');
      const dxC = cx - sx;
      const dyC = cy - sy;
      const distC = Math.hypot(dxC, dyC) || 1;
      const ux = dxC / distC;
      const uy = dyC / distC;
      const gLen = clamp(18 + (R1 / rCur) * 16, 16, 34) * (compact ? 0.85 : 1);
      const gx2 = sx + ux * gLen;
      const gy2 = sy + uy * gLen;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = gHi ? 12 : 8;
      }
      arrow(sx, sy, gx2, gy2, cForce, gHi ? 3.1 : 2, 6);
      ctx.restore();
      drawLabel(
        'G',
        gx2 + ux * 9 + 2,
        gy2 + uy * 9,
        cForce,
        gHi,
        'center',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 线速度矢量 v（沿切线） ---------- */
      const vHi = hi('v');
      const vLen = clamp(vCur / 140, 20, 54) * (compact ? 0.85 : 1);
      const vx2 = sx + tx * vLen;
      const vy2 = sy + ty * vLen;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = vHi ? 12 : 8;
      }
      arrow(sx, sy, vx2, vy2, cKin, vHi ? 3.2 : 2.1, 7);
      ctx.restore();
      const nx = -ty;
      const ny = tx;
      drawLabel(
        'v',
        vx2 + tx * 10 + nx * 4,
        vy2 + ty * 10 + ny * 4,
        cKin,
        vHi,
        'center',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 轨道标签 ---------- */
      drawLabel(
        '近地',
        cx + r1Px * 0.72,
        cy - r1Px * 0.72 - 10,
        cKin,
        stage === 0,
        'center',
        compact ? 11.5 : 12
      );
      drawLabel(
        '高轨',
        cx + r2Px * 0.72,
        cy - r2Px * 0.72 - 10,
        cKin,
        stage === 2,
        'center',
        compact ? 11.5 : 12
      );

      /* ---------- 右侧读数面板 ---------- */
      const rowH = compact ? 16 : 18;
      const panelTop = padT + 2;
      const titleSize = compact ? 11.5 : 12.5;

      drawLabel('霍曼变轨', panelX, panelTop + 4, cNeutral, false, 'left', titleSize);
      drawLabel(
        stageText,
        panelX,
        panelTop + 4 + rowH + 2,
        burn !== 0 ? cForce : activePhase === 1 ? cAcc : cKin,
        true,
        'left',
        titleSize
      );

      const dividerY = panelTop + 4 + rowH * 2 + 5;
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.22)' : 'rgba(63,61,56,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(panelX, dividerY);
      ctx.lineTo(width - padR, dividerY);
      ctx.stroke();
      ctx.restore();

      interface Row {
        sym?: string;
        text: string;
        color: string;
      }
      const rows: Row[] = [
        { sym: 'M', text: `M = ${M.toFixed(2)} ×10²⁴ kg`, color: cNeutral },
        { sym: 'r', text: `r = ${(rCur / 1e6).toFixed(2)} ×10⁶ m`, color: cNeutral },
        { sym: 'v', text: `v = ${(vCur / 1000).toFixed(2)} km/s`, color: cKin },
        { text: `ω = ${fmtOmega(wCur)} rad/s`, color: cKin },
        { sym: 'T', text: `T = ${fmtTime(TCur)}`, color: cKin },
        { text: `Δv₁ = ${(dv1 / 1000).toFixed(2)} km/s`, color: cAcc },
        { text: `Δv₂ = ${(dv2 / 1000).toFixed(2)} km/s`, color: cAcc },
        { text: `v₁ = ${(v1 / 1000).toFixed(2)} km/s`, color: cKin },
        { text: `v₂ = ${(v2 / 1000).toFixed(2)} km/s`, color: cKin },
        { text: `T₁ = ${fmtTime(T1)}`, color: cKin },
        { text: `T₂ = ${fmtTime(T2)}`, color: cKin },
        { text: '高轨低速 · 大周期', color: cKin }
      ];

      const rowsTop = dividerY + rowH * 0.9;
      const maxRows = Math.max(1, Math.floor((contentBottom - rowsTop) / rowH));
      const shown = rows.slice(0, maxRows);
      shown.forEach((row, idx) => {
        const ry = rowsTop + idx * rowH + rowH * 0.35;
        drawLabel(
          row.text,
          panelX,
          ry,
          row.color,
          row.sym ? hi(row.sym) : false,
          'left',
          compact ? 11.5 : 12,
          true
        );
        if (row.sym) {
          hitsRef.current.push({ sym: row.sym, x: panelX + 40, y: ry, r: 12 });
        }
      });

      /* ---------- 画布悬停热区 ---------- */
      hitsRef.current.push({ sym: 'r', x: rLabelX, y: rLabelY, r: 22 });
      hitsRef.current.push({
        sym: 'G',
        x: (sx + gx2) / 2,
        y: (sy + gy2) / 2,
        r: 22
      });
      hitsRef.current.push({
        sym: 'v',
        x: (sx + vx2) / 2,
        y: (sy + vy2) / 2,
        r: 22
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
  }, [r1, r2Raw, M, stage, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="万有引力与霍曼卫星变轨实验：近地圆轨道、转移椭圆与高轨圆轨道的速度、角速度与周期对比"
      />
    </div>
  );
};

export default OrbitalTransferLab;
