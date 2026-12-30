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
 * 竖直圆周实验：v₀ / R / g / mode（0=轻绳, 1=轻杆）参数驱动（m = 1 kg 示值）。
 * - 轨道、拉力 T / 重力 G / 向心力 Fn / 速度 v 矢量
 * - 最高点临界判定：轻绳 √(gR)，轻杆 0；不足则绳松弛脱轨或摆回
 * - 支持 dark-window / light-board、DPR 自适应、active=false 休眠
 * - 悬停 v / R / T / G / Fn 触发 onHoverSymbol，highlightedSymbol 加粗高亮
 */
export const VerticalCircleLab: FC<LabRuntimeProps> = ({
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

  const v0 = clamp(asNumber(params.v0, 8), 0, 40);
  const R = clamp(asNumber(params.R, 0.8), 0.2, 5);
  const g = clamp(asNumber(params.g, 10), 1, 30);
  const mode = asNumber(params.mode, 0) < 0.5 ? 0 : 1;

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
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 能量守恒与临界判据（m = 1 kg 示值） ---------- */
    const m = 1;
    const gR = g * R;
    const v0sq = v0 * v0;
    const vTopSq = v0sq - 4 * gR;
    const staticCase = v0sq < 1e-6;
    const fullLoop = mode === 0 ? v0sq >= 5 * gR - 1e-9 : v0sq > 4 * gR * 1.0001;
    const slack =
      mode === 0 && v0sq > 2 * gR + 1e-9 && v0sq < 5 * gR - 1e-9;
    const cosPhiSlack = clamp((2 * gR - v0sq) / (3 * gR), -1, 1);
    const phiSlack = Math.acos(cosPhiSlack);

    let phiMax: number;
    if (fullLoop) phiMax = 2 * Math.PI;
    else if (slack) phiMax = phiSlack;
    else if (staticCase) phiMax = 0;
    else phiMax = Math.acos(clamp(1 - v0sq / (2 * gR), -1, 1));

    /* 角度—时间表（用能量守恒积分） */
    const M = 300;
    const phiArr: number[] = new Array(M + 1);
    const tArr: number[] = new Array(M + 1);
    let tAcc = 0;
    const dPhi = phiMax / M;
    for (let i = 0; i <= M; i++) {
      phiArr[i] = phiMax * (i / M);
      tArr[i] = tAcc;
      if (i < M) {
        const phiMid = phiMax * ((i + 0.5) / M);
        const vMidSq = Math.max(v0sq - 2 * gR * (1 - Math.cos(phiMid)), 0);
        const vMid = Math.max(
          Math.sqrt(vMidSq),
          Math.max(0.05, v0 * 0.04)
        );
        tAcc += (R * dPhi) / vMid;
      }
    }
    const tHalf = tArr[M];

    const lookupPhi = (tt: number): number => {
      if (tt <= 0) return 0;
      if (tt >= tHalf) return phiMax;
      let lo = 0;
      let hi = M;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (tArr[mid] <= tt) lo = mid;
        else hi = mid;
      }
      const f = (tt - tArr[lo]) / Math.max(tArr[hi] - tArr[lo], 1e-9);
      return phiArr[lo] + f * (phiArr[hi] - phiArr[lo]);
    };

    const vSlack = slack
      ? Math.sqrt(
          Math.max(v0sq - 2 * gR * (1 - Math.cos(phiSlack)), 0)
        )
      : 0;
    const tProj = slack
      ? clamp((1.8 * R) / Math.max(vSlack, 0.1), 0.1, 0.55)
      : 0;
    const posSlackX = slack ? R * Math.sin(phiSlack) : 0;
    const posSlackY = slack ? -R * Math.cos(phiSlack) : -R;
    const velSlackX = slack ? vSlack * Math.cos(phiSlack) : 0;
    const velSlackY = slack ? vSlack * Math.sin(phiSlack) : 0;

    const rawCycle = staticCase
      ? 1
      : fullLoop
      ? tHalf
      : slack
      ? tHalf + tProj + 0.5
      : 2 * tHalf;
    const cycleTime = Math.max(rawCycle, 1e-3);
    const visualScale = staticCase
      ? 1
      : cycleTime < 1.5
      ? 1.5 / cycleTime
      : 1;

    interface State {
      bx: number;
      by: number;
      vx: number;
      vy: number;
      speed: number;
      v2: number;
      T: number;
      Fn: number;
      onTrack: boolean;
      visible: boolean;
      dir: number;
    }

    const stateAt = (tt: number): State => {
      if (staticCase) {
        return {
          bx: 0,
          by: -R,
          vx: 0,
          vy: 0,
          speed: 0,
          v2: 0,
          T: m * g,
          Fn: 0,
          onTrack: true,
          visible: true,
          dir: 0
        };
      }
      if (fullLoop) {
        const phi = lookupPhi(tt % cycleTime);
        const c = Math.cos(phi);
        const s = Math.sin(phi);
        const v2 = Math.max(0, v0sq - 2 * gR * (1 - c));
        const vv = Math.sqrt(v2);
        return {
          bx: R * s,
          by: -R * c,
          vx: vv * c,
          vy: vv * s,
          speed: vv,
          v2,
          T: m * (v2 / R + g * c),
          Fn: m * v2 / R,
          onTrack: true,
          visible: true,
          dir: 1
        };
      }
      if (slack) {
        if (tt <= tHalf) {
          const phi = lookupPhi(tt);
          const c = Math.cos(phi);
          const s = Math.sin(phi);
          const v2 = Math.max(0, v0sq - 2 * gR * (1 - c));
          const vv = Math.sqrt(v2);
          return {
            bx: R * s,
            by: -R * c,
            vx: vv * c,
            vy: vv * s,
            speed: vv,
            v2,
            T: m * (v2 / R + g * c),
            Fn: m * v2 / R,
            onTrack: true,
            visible: true,
            dir: 1
          };
        }
        const dtp = tt - tHalf;
        if (dtp <= tProj) {
          const bx = posSlackX + velSlackX * dtp;
          const by = posSlackY + velSlackY * dtp - 0.5 * g * dtp * dtp;
          const vx = velSlackX;
          const vy = velSlackY - g * dtp;
          const v2 = vx * vx + vy * vy;
          return {
            bx,
            by,
            vx,
            vy,
            speed: Math.sqrt(v2),
            v2,
            T: 0,
            Fn: 0,
            onTrack: false,
            visible: true,
            dir: 1
          };
        }
        return {
          bx: posSlackX + velSlackX * tProj,
          by: posSlackY + velSlackY * tProj - 0.5 * g * tProj * tProj,
          vx: 0,
          vy: 0,
          speed: 0,
          v2: 0,
          T: 0,
          Fn: 0,
          onTrack: false,
          visible: true,
          dir: 1
        };
      }
      /* 摆回（含轻杆未过顶 / 轻绳未到松弛角） */
      const inHalf = tt <= tHalf;
      const phi = lookupPhi(inHalf ? tt : Math.max(0, 2 * tHalf - tt));
      const dir = inHalf ? 1 : -1;
      const c = Math.cos(phi);
      const s = Math.sin(phi);
      const v2 = Math.max(0, v0sq - 2 * gR * (1 - c));
      const vv = Math.sqrt(v2);
      return {
        bx: R * s,
        by: -R * c,
        vx: vv * dir * c,
        vy: vv * dir * s,
        speed: vv,
        v2,
        T: m * (v2 / R + g * c),
        Fn: m * v2 / R,
        onTrack: true,
        visible: true,
        dir
      };
    };

    const vCrit = mode === 0 ? Math.sqrt(gR) : 0;
    const nearCrit =
      mode === 0
        ? Math.abs(v0sq - 5 * gR) <= Math.max(0.01 * 5 * gR, 1e-4)
        : Math.abs(v0sq - 4 * gR) <= Math.max(0.01 * 4 * gR, 1e-4);

    let status = '';
    let statusColor = cEnergy;
    if (staticCase) {
      status = '静止于最低点';
      statusColor = cNeutral;
    } else if (mode === 0) {
      if (fullLoop) {
        status = nearCrit ? '恰好过顶 · T顶=0 临界' : '能过最高点 · 绳绷紧';
        statusColor = cEnergy;
      } else if (slack) {
        status = '绳松弛脱轨 · 未到最高点';
        statusColor = cForce;
      } else {
        status = '摆回 · 不能到最高点';
        statusColor = cForce;
      }
    } else {
      if (fullLoop) {
        status = nearCrit ? '恰好到顶 · v顶=0 临界' : '能过最高点 · 杆可支撑';
        statusColor = cEnergy;
      } else {
        status = '摆回 · 不能过最高点';
        statusColor = cForce;
      }
    }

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

      const padL = compact ? 22 : 34;
      const padR = compact ? 16 : 26;
      const hudX = Math.max(16, padL);
      const fs = hudSize;
      const lineH = fs + (compact ? 4 : 5);
      const topSafe = 16 + lineH * 2 + fs + 12;
      const rPx = Math.max(
        36,
        Math.min(
          width * (compact ? 0.24 : 0.26),
          height * 0.31,
          Math.max(32, height * 0.5 - topSafe - 4)
        )
      );
      const cx = width * 0.53;
      const cy = height * 0.5;

      /* 背景网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = height * 0.14 + (height * 0.72 * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }

      /* 运动周期相位 */
      const tt = (elapsedRef.current * visualScale) % cycleTime;
      const st = stateAt(tt);

      /* 圆形轨道虚线 */
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = cField;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.4;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 最高点 / 最低点参考线 */
      ctx.save();
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - rPx - 26, cy - rPx);
      ctx.lineTo(cx + rPx + 26, cy - rPx);
      ctx.moveTo(cx - rPx - 26, cy + rPx);
      ctx.lineTo(cx + rPx + 26, cy + rPx);
      ctx.stroke();
      ctx.restore();
      label('最高点', cx - rPx - 28, cy - rPx, cNeutral, false, 'right');
      label('最低点', cx - rPx - 28, cy + rPx, cNeutral, false, 'right');

      /* 圆心 */
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
      label('O', cx - 12, cy - 10, cNeutral, false, 'right');

      const p2s = rPx / R;
      const sx = cx + st.bx * p2s;
      const sy = cy - st.by * p2s;
      const ballR = compact ? 5.5 : 7;

      /* dark-window 尾迹：运动小球残影渐隐 */
      if (dark && !staticCase) {
        const trailSpan = Math.min(tt, cycleTime * 0.16);
        const segs = 6;
        for (let k = segs; k >= 1; k--) {
          const tPrev = tt - (trailSpan * k) / segs;
          if (tPrev < 0) continue;
          const sPrev = stateAt(tPrev);
          if (!sPrev.visible) continue;
          const px = cx + sPrev.bx * p2s;
          const py = cy - sPrev.by * p2s;
          ctx.save();
          ctx.globalAlpha = 0.06 + ((segs - k) / (segs - 1)) * 0.29;
          ctx.fillStyle = cKin;
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 9;
          ctx.beginPath();
          ctx.arc(
            px,
            py,
            ballR * (0.45 + (0.55 * (segs - k + 1)) / segs),
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
        }
      }

      /* 轨道约束（轻绳 / 轻杆；轻绳脱轨失张力后真实松弛下垂，绝不消失或拉长） */
      if (st.visible) {
        if (st.onTrack) {
          ctx.save();
          ctx.strokeStyle = cNeutral;
          ctx.globalAlpha = mode === 0 ? 0.78 : 0.9;
          ctx.lineWidth = mode === 0 ? 1.6 : 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(sx, sy);
          ctx.stroke();
          ctx.restore();
        } else if (mode === 0) {
          const dist = Math.hypot(sx - cx, sy - cy);
          const slack = Math.max(0, rPx - dist);
          const sag = Math.min(rPx * 0.55, Math.sqrt(slack * rPx) * 0.75 + 6);
          const midX = (cx + sx) / 2;
          const midY = (cy + sy) / 2 + sag;
          ctx.save();
          ctx.strokeStyle = cNeutral;
          ctx.globalAlpha = 0.6;
          ctx.lineWidth = 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.quadraticCurveTo(midX, midY, sx, sy);
          ctx.stroke();
          ctx.restore();
        }
      }

      /* 半径 R 虚线（仅在圆周轨道上且到圆心距离为 R 时标注） */
      const rHi = hi('R');
      const rDirX = sx - cx;
      const rDirY = sy - cy;
      const rMidX = cx + rDirX * 0.55;
      const rMidY = cy + rDirY * 0.55;
      if (st.onTrack) {
        ctx.save();
        if (dark && rHi) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 9;
        }
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = cField;
        ctx.lineWidth = rHi ? 2.6 : 1.3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.restore();
        const perpX = -(rDirY / Math.max(Math.hypot(rDirX, rDirY), 1e-6));
        const perpY = rDirX / Math.max(Math.hypot(rDirX, rDirY), 1e-6);
        label(
          'R',
          rMidX + perpX * (compact ? 12 : 15),
          rMidY + perpY * (compact ? 12 : 15),
          cField,
          rHi
        );
        hitsRef.current.push({ sym: 'R', x: rMidX, y: rMidY, r: 24 });
      }

      /* 矢量绘制 */
      const G = m * g;
      const scaleF = (compact ? 44 : 58) / Math.max(G, 1e-6);

      const inLen = Math.hypot(cx - sx, cy - sy);
      const inX = (cx - sx) / Math.max(inLen, 1e-6);
      const inY = (cy - sy) / Math.max(inLen, 1e-6);
      const tanX = -inY;
      const tanY = inX;

      /* G：竖直向下 */
      const gHi = hi('G');
      const gLen = clamp(G * scaleF, 22, compact ? 52 : 66);
      const gTipX = sx;
      const gTipY = sy + gLen;
      ctx.save();
      if (dark && gHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(sx, sy, gTipX, gTipY, cForce, gHi ? 3.4 : 2.1, 7);
      ctx.restore();
      label('G', gTipX + 11, gTipY - 2, cForce, gHi, 'left');
      hitsRef.current.push({ sym: 'G', x: gTipX, y: gTipY, r: 24 });

      /* T：拉力（沿半径指向圆心；轻杆可为负 → 向外支撑） */
      const tHi = hi('T');
      if (st.T > 0.05 || st.T < -0.05) {
        const sign = st.T >= 0 ? 1 : -1;
        const tLen = clamp(Math.abs(st.T) * scaleF, 12, compact ? 68 : 92);
        const tOff = compact ? 7 : 9;
        const tStartX = sx - tanX * tOff;
        const tStartY = sy - tanY * tOff;
        const tTipX = tStartX + inX * sign * tLen;
        const tTipY = tStartY + inY * sign * tLen;
        ctx.save();
        if (dark && tHi) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        arrow(tStartX, tStartY, tTipX, tTipY, cForce, tHi ? 3.4 : 2.1, 7);
        ctx.restore();
        label(
          'T',
          tTipX + inX * sign * 12,
          tTipY + inY * sign * 12,
          cForce,
          tHi
        );
        hitsRef.current.push({ sym: 'T', x: tTipX, y: tTipY, r: 24 });
      } else {
        const lx = sx + inX * 30;
        const ly = sy + inY * 30;
        label('T=0', lx, ly, cForce, tHi);
        hitsRef.current.push({ sym: 'T', x: lx, y: ly, r: 24 });
      }

      /* Fn：向心力（沿半径指向圆心） */
      const fnHi = hi('Fn');
      if (st.Fn > 0.05) {
        const fnLen = clamp(st.Fn * scaleF, 12, compact ? 64 : 88);
        const off = compact ? 8 : 11;
        const oX = sx + tanX * off;
        const oY = sy + tanY * off;
        const fnTipX = oX + inX * fnLen;
        const fnTipY = oY + inY * fnLen;
        ctx.save();
        if (dark && fnHi) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        arrow(oX, oY, fnTipX, fnTipY, cAcc, fnHi ? 3.2 : 2.0, 7);
        ctx.restore();
        label(
          'Fn',
          fnTipX + inX * 13,
          fnTipY + inY * 13,
          cAcc,
          fnHi
        );
        hitsRef.current.push({ sym: 'Fn', x: fnTipX, y: fnTipY, r: 24 });
      } else {
        const lx = sx - inX * 34 + tanX * 8;
        const ly = sy - inY * 34 + tanY * 8;
        label('Fn=0', lx, ly, cAcc, fnHi);
        hitsRef.current.push({ sym: 'Fn', x: lx, y: ly, r: 24 });
      }

      /* v：切线速度 */
      const vHi = hi('v');
      if (st.speed > 0.05) {
        const vDirLen = Math.hypot(st.vx, -st.vy);
        const ux = st.vx / Math.max(vDirLen, 1e-6);
        const uy = -st.vy / Math.max(vDirLen, 1e-6);
        const vLen = clamp(st.speed * 10, 18, compact ? 56 : 78);
        const vTipX = sx + ux * vLen;
        const vTipY = sy + uy * vLen;
        ctx.save();
        if (dark && vHi) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 10;
        }
        arrow(sx, sy, vTipX, vTipY, cKin, vHi ? 3.2 : 2.0, 7);
        ctx.restore();
        label('v', vTipX + ux * 12, vTipY + uy * 12, cKin, vHi);
        hitsRef.current.push({ sym: 'v', x: vTipX, y: vTipY, r: 24 });
      } else {
        const lx = sx + (compact ? 20 : 26);
        const ly = sy - 10;
        label('v=0', lx, ly, cKin, vHi, 'left');
        hitsRef.current.push({ sym: 'v', x: lx, y: ly, r: 24 });
      }

      /* 小球 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = vHi ? 14 : 12;
      }
      ctx.fillStyle = cKin;
      ctx.beginPath();
      ctx.arc(sx, sy, ballR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, ballR, 0, Math.PI * 2);
      ctx.stroke();

      /* 脱轨提示 */
      if (!st.onTrack && st.visible) {
        label('脱轨', sx + 14, sy - 12, cForce, true, 'left');
      }

      /* HUD */
      const hudY = 16;
      const hudMaxW = Math.max(0, width - hudX - 16);
      ctx.save();
      ctx.font = `600 ${fs}px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = cNeutral;
      const hudLine1 = fitText(
        `${mode === 0 ? '轻绳' : '轻杆'}  v₀=${v0.toFixed(1)}m/s  R=${R.toFixed(2)}m  g=${g.toFixed(1)}`,
        hudMaxW
      );
      ctx.fillText(hudLine1, hudX, hudY);
      const hudLine1W = ctx.measureText(hudLine1).width;
      const vTopShown = vTopSq >= 0 ? Math.sqrt(vTopSq) : null;
      ctx.fillStyle = statusColor;
      ctx.fillText(
        fitText(
          `v顶=${vTopShown != null ? vTopShown.toFixed(2) : '未达'}  ${
            mode === 0
              ? `临√(gR)=${vCrit.toFixed(2)}`
              : '临 v顶=0'
          }  ${status}`,
          hudMaxW
        ),
        hudX,
        hudY + lineH
      );
      ctx.fillStyle = cKin;
      ctx.fillText(
        fitText(
          `v=${st.speed.toFixed(2)}m/s  T=${st.T.toFixed(1)}N  Fn=${st.Fn.toFixed(1)}N`,
          hudMaxW
        ),
        hudX,
        hudY + lineH * 2
      );
      ctx.restore();

      /* 顶部临界判据小标（按可用宽度缩短，避免与 HUD 重叠） */
      const topMsgFull =
        mode === 0
          ? `最高点临界：v顶 ≥ √(gR) ≈ ${vCrit.toFixed(2)} m/s`
          : '最高点临界：轻杆只需 v顶 ≥ 0';
      const topMsgShort =
        mode === 0 ? `临界 v顶≥${vCrit.toFixed(2)}` : '临界 v顶≥0';
      const topMsgMaxW = width - 32 - hudX - hudLine1W - 12;
      ctx.save();
      ctx.font = `600 ${labelSize}px ${CANVAS_FONT_SANS}`;
      const topFullW = ctx.measureText(topMsgFull).width;
      const topShortW = ctx.measureText(topMsgShort).width;
      ctx.restore();
      const topMsg =
        topFullW <= topMsgMaxW
          ? topMsgFull
          : topShortW <= topMsgMaxW
          ? topMsgShort
          : '';
      if (topMsg) {
        label(
          topMsg,
          width - 16,
          16 + labelSize / 2,
          mode === 0 && !fullLoop && v0sq > 2 * gR ? cForce : cField,
          false,
          'right'
        );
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
      const dtFrame = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dtFrame;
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
    v0,
    R,
    g,
    mode,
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
        aria-label="竖直圆周实验：轻绳与轻杆轨道、拉力重力向心力矢量与最高点临界判定"
      />
    </div>
  );
};

export default VerticalCircleLab;
