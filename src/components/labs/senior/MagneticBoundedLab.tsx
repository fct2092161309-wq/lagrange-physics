import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';
import { CANVAS_FONT_SANS, CANVAS_FONT_MONO } from '../../../lib/theme';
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

/**
 * 有界磁场圆周实验：B / v / q/m / 磁场宽度 d 参数驱动。
 * - × 磁场区、圆心 O 与虚线半径、r = mv/(qB)、洛伦兹力 F、多速放缩圆包络
 * - 穿出判定：r ≥ d 从右边界穿出（r = d 临界），r < d 从左边返回
 * - 支持 dark-window / light-board、DPR 自适应、active=false 休眠
 * - 悬停 B / v / r / F / T 触发 onHoverSymbol，highlightedSymbol 加粗高亮
 */
export const MagneticBoundedLab: FC<LabRuntimeProps> = ({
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

  const B = clamp(asNumber(params.B, 0.5), 0.05, 3);
  const v = clamp(asNumber(params.v, 1.2e6), 5e4, 5e6);
  const qm = clamp(asNumber(params.qm, 1e8), 1e7, 5e8);
  const stripWidthM = clamp(asNumber(params.width, 0.02), 0.005, 0.5);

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

    /* ---------- 物理量 ---------- */
    const rPhys = v / (qm * B);
    const Tperiod = (2 * Math.PI) / (qm * B);
    const ratio = rPhys / stripWidthM;
    const passes = ratio >= 1 - 1e-9;
    const critical = Math.abs(ratio - 1) <= 0.01;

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
      const padT = compact ? 68 : 76;
      const padB = compact ? 32 : 40;
      const plotW = Math.max(120, width - padL - padR);
      const availH = Math.max(80, height - padT - padB);
      const topY = padT;
      const botY = height - padB;
      const stripW = Math.min(
        plotW * 0.40,
        Math.max(60, (availH - (compact ? 18 : 26)) * 0.46)
      );
      const xL = padL + plotW * 0.24;
      const xR = xL + stripW;
      const yMid = botY - (compact ? 20 : 26);

      const pxPerM = stripW / stripWidthM;
      const rPx = rPhys * pxPerM;
      const thetaEnd = passes
        ? Math.asin(clamp(stripW / Math.max(rPx, 1e-6), 0, 1))
        : Math.PI;

      const pointAt = (rpx: number, th: number): { x: number; y: number } => ({
        x: xL + rpx * Math.sin(th),
        y: yMid - rpx * (1 - Math.cos(th))
      });

      const strokeArc = (
        rpx: number,
        th1: number,
        th2: number,
        steps: number
      ) => {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const th = th1 + ((th2 - th1) * i) / steps;
          const p = pointAt(rpx, th);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      };

      /* 背景网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = topY + (availH * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }

      /* 有界磁场区域 */
      ctx.save();
      ctx.fillStyle = dark
        ? 'rgba(45,212,191,0.08)'
        : 'rgba(13,148,136,0.06)';
      ctx.fillRect(xL, topY, stripW, botY - topY);
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.3;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(xL, topY);
      ctx.lineTo(xL, botY);
      ctx.moveTo(xR, topY);
      ctx.lineTo(xR, botY);
      ctx.stroke();
      ctx.restore();

      /* × 磁场符号阵列 */
      const xGap = compact ? 18 : 22;
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.3;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      for (let gy = topY + 14; gy < botY - 6; gy += xGap) {
        for (let gx = xL + 12; gx < xR - 6; gx += xGap) {
          const s = compact ? 3 : 3.5;
          ctx.beginPath();
          ctx.moveTo(gx - s, gy - s);
          ctx.lineTo(gx + s, gy + s);
          ctx.moveTo(gx + s, gy - s);
          ctx.lineTo(gx - s, gy + s);
          ctx.stroke();
        }
      }
      ctx.restore();

      /* B 标签 */
      const bHi = hi('B');
      const bLabelX = xL + (compact ? 22 : 28);
      const bLabelY = topY + (compact ? 16 : 18);
      ctx.save();
      ctx.font = `600 ${labelSize}px ${CANVAS_FONT_SANS}`;
      const bTextW = ctx.measureText('B ⊗').width;
      ctx.restore();
      const bBgW = bTextW + 12;
      const bBgH = labelSize + 8;
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(9,13,22,0.72)' : 'rgba(255,255,255,0.78)';
      ctx.fillRect(bLabelX - bBgW / 2, bLabelY - bBgH / 2, bBgW, bBgH);
      ctx.restore();
      label('B ⊗', bLabelX, bLabelY, cField, bHi);
      hitsRef.current.push({
        sym: 'B',
        x: bLabelX,
        y: bLabelY,
        r: 26
      });

      /* 多速放缩圆包络（0.5× ~ 2× v） */
      const factors = [0.5, 0.75, 1.25, 1.5, 2];
      ctx.save();
      ctx.beginPath();
      ctx.rect(xL, topY, stripW, botY - topY);
      ctx.clip();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      for (const k of factors) {
        const rk = rPx * k;
        const thK = rk >= stripW ? Math.asin(clamp(stripW / rk, 0, 1)) : Math.PI;
        ctx.strokeStyle = cKin;
        ctx.globalAlpha = 0.26;
        strokeArc(rk, 0, thK, 36);
      }
      ctx.restore();

      /* 入射虚线与 v 矢量 */
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(Math.max(padL, xL - (compact ? 58 : 74)), yMid);
      ctx.lineTo(xL, yMid);
      ctx.stroke();
      ctx.restore();

      const vEntryHi = hi('v');
      const vArrowStart = Math.max(padL, xL - (compact ? 48 : 62));
      const vArrowEnd = xL - 4;
      ctx.save();
      if (dark && vEntryHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(vArrowStart, yMid, vArrowEnd, yMid, cKin, vEntryHi ? 3.2 : 2.0, 7);
      ctx.restore();
      label(
        'v',
        (vArrowStart + vArrowEnd) / 2,
        yMid - (compact ? 12 : 15),
        cKin,
        vEntryHi
      );
      hitsRef.current.push({ sym: 'v', x: vArrowEnd, y: yMid, r: 24 });

      /* 入射线与出射点 */
      const entryX = xL;
      const entryY = yMid;

      /* 当前轨迹（理论虚线 + 已走实线） */
      const cyc = elapsedRef.current % 2.7;
      const prog = clamp(cyc / 2.1, 0, 1);
      const thCur = thetaEnd * prog;
      const curPt = pointAt(rPx, thCur);

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.5;
      strokeArc(rPx, 0, thetaEnd, 48);
      ctx.restore();

      /* dark-window 尾迹：沿圆弧渐隐 */
      if (dark && prog > 0.001) {
        const trailSpan = Math.min(thCur, 1.1);
        const segs = 6;
        for (let k = segs; k >= 1; k--) {
          const th1 = Math.max(0, thCur - (trailSpan * k) / segs);
          const th2 = Math.max(0, thCur - (trailSpan * (k - 1)) / segs);
          if (th2 <= th1) continue;
          ctx.save();
          ctx.globalAlpha = 0.06 + ((segs - k) / (segs - 1)) * 0.29;
          ctx.strokeStyle = cKin;
          ctx.lineWidth = 2.3;
          ctx.lineCap = 'round';
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 10;
          strokeArc(
            rPx,
            th1,
            th2,
            Math.max(2, Math.ceil((48 * (th2 - th1)) / Math.max(thetaEnd, 1e-6)))
          );
          ctx.restore();
        }
      }

      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      strokeArc(rPx, 0, thCur, Math.max(8, Math.round(48 * prog)));
      ctx.restore();

      /* 出射/返回延长虚线 */
      const endPt = pointAt(rPx, thetaEnd);
      const endDirX = Math.cos(thetaEnd);
      const endDirY = -Math.sin(thetaEnd);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(endPt.x, endPt.y);
      ctx.lineTo(
        endPt.x + endDirX * (passes ? (compact ? 26 : 38) : 26),
        endPt.y + endDirY * (passes ? (compact ? 26 : 38) : 26)
      );
      ctx.stroke();
      ctx.restore();

      /* 圆心 O 与半径虚线 */
      const oX = xL;
      const oY = yMid - rPx;
      const oVisible =
        oX >= -10 && oX <= width + 10 && oY >= -10 && oY <= height + 10;
      const rHi = hi('r');
      ctx.save();
      if (dark && rHi) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 9;
      }
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = cAcc;
      ctx.lineWidth = rHi ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(curPt.x, curPt.y);
      if (oVisible) {
        ctx.lineTo(oX, oY);
      } else {
        const len = Math.min(rPx, 72);
        const ux = (oX - curPt.x) / Math.max(rPx, 1e-6);
        const uy = (oY - curPt.y) / Math.max(rPx, 1e-6);
        ctx.lineTo(curPt.x + ux * len, curPt.y + uy * len);
      }
      ctx.stroke();
      ctx.restore();

      if (oVisible) {
        ctx.fillStyle = cAcc;
        ctx.beginPath();
        ctx.arc(oX, oY, 3, 0, Math.PI * 2);
        ctx.fill();
        label('O', oX - 10, oY - 10, cAcc, false, 'right');
      }

      const rLabelDist = Math.min(
        60,
        Math.max(14, Math.min(rPx * 0.5, 56))
      );
      const rUx = (oX - curPt.x) / Math.max(rPx, 1e-6);
      const rUy = (oY - curPt.y) / Math.max(rPx, 1e-6);
      const rLx = curPt.x + rUx * rLabelDist;
      const rLy = curPt.y + rUy * rLabelDist;
      label('r', rLx + 10, rLy - 6, cAcc, rHi, 'left');
      hitsRef.current.push({
        sym: 'r',
        x: clamp(rLx, 8, width - 8),
        y: clamp(rLy, 8, height - 8),
        r: 26
      });

      /* 洛伦兹力 F：指向圆心 */
      const fHi = hi('F');
      const fUx = -Math.sin(thCur);
      const fUy = -Math.cos(thCur);
      const fLen = compact ? 34 : 44;
      const fTipX = curPt.x + fUx * fLen;
      const fTipY = curPt.y + fUy * fLen;
      ctx.save();
      if (dark && fHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(
        curPt.x,
        curPt.y,
        fTipX,
        fTipY,
        cForce,
        fHi ? 3.4 : 2.1,
        7
      );
      ctx.restore();
      label(
        'F',
        fTipX + fUx * 12,
        fTipY + fUy * 12,
        cForce,
        fHi
      );
      hitsRef.current.push({
        sym: 'F',
        x: clamp(fTipX, 8, width - 8),
        y: clamp(fTipY, 8, height - 8),
        r: 24
      });

      /* 当前粒子与切线速度 v */
      const vPartHi = hi('v');
      const tUx = Math.cos(thCur);
      const tUy = -Math.sin(thCur);
      const vLen = compact ? 32 : 42;
      const vTipX = curPt.x + tUx * vLen;
      const vTipY = curPt.y + tUy * vLen;
      ctx.save();
      if (dark && vPartHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(curPt.x, curPt.y, vTipX, vTipY, cKin, vPartHi ? 3.2 : 2.0, 7);
      ctx.restore();
      label(
        'v',
        vTipX + tUx * 11,
        vTipY + tUy * 11,
        cKin,
        vPartHi
      );
      hitsRef.current.push({
        sym: 'v',
        x: clamp(vTipX, 8, width - 8),
        y: clamp(vTipY, 8, height - 8),
        r: 24
      });

      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = cKin;
      ctx.beginPath();
      ctx.arc(curPt.x, curPt.y, compact ? 4.5 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 入射点小标记 */
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(entryX, entryY, 3.2, 0, Math.PI * 2);
      ctx.stroke();

      /* 放缩圆小注 */
      const noteY = Math.min(botY - 16, topY + (compact ? 16 : 18));
      const noteRight = Math.min(xR - 6, width - 16);
      const noteMaxW = Math.max(0, noteRight - 16 - 12);
      ctx.save();
      ctx.font = `600 ${labelSize}px ${CANVAS_FONT_SANS}`;
      const noteText = fitText('放缩圆  v×0.5 ~ 2', noteMaxW);
      const noteW = ctx.measureText(noteText).width;
      ctx.restore();
      if (noteText) {
        const noteBgH = labelSize + 8;
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(9,13,22,0.72)' : 'rgba(255,255,255,0.78)';
        ctx.fillRect(noteRight - noteW - 10, noteY - noteBgH / 2, noteW + 14, noteBgH);
        ctx.restore();
        label(noteText, noteRight, noteY, cNeutral, false, 'right');
      }

      /* 临界 / 穿出判定角标 */
      const verdictY = Math.min(botY - 16, topY + (compact ? 40 : 44));
      const verdictRaw = critical
        ? 'r = d 临界 · 相切右边界'
        : passes
        ? 'r > d · 从右边界穿出'
        : 'r < d · 从左边返回';
      const verdictRight = Math.min(xR - 6, width - 16);
      const verdictMaxW = Math.max(0, verdictRight - 16 - 12);
      ctx.save();
      ctx.font = `600 ${labelSize}px ${CANVAS_FONT_SANS}`;
      const verdictText = fitText(verdictRaw, verdictMaxW);
      const verdictW = ctx.measureText(verdictText).width;
      ctx.restore();
      if (verdictText) {
        const verdictBgH = labelSize + 8;
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(9,13,22,0.72)' : 'rgba(255,255,255,0.78)';
        ctx.fillRect(
          verdictRight - verdictW - 10,
          verdictY - verdictBgH / 2,
          verdictW + 14,
          verdictBgH
        );
        ctx.restore();
        label(
          verdictText,
          verdictRight,
          verdictY,
          critical ? cEnergy : passes ? cEnergy : cForce,
          critical,
          'right'
        );
      }

      /* HUD */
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
      ctx.fillText(
        fitText(
          `B=${B.toFixed(2)} T  v=${(v / 1e6).toFixed(2)}×10⁶ m/s  q/m=${formatSci(qm, 1)} C/kg`,
          hudMaxW
        ),
        hudX,
        hudY
      );
      const line2 = hudY + lineH;
      ctx.fillStyle = cAcc;
      ctx.fillText(
        fitText(
          `r=mv/(qB)=${(rPhys * 1000).toFixed(2)}mm  d=${(stripWidthM * 1000).toFixed(1)}mm  r/d=${ratio.toFixed(3)}`,
          hudMaxW
        ),
        hudX,
        line2
      );
      const line3 = hudY + lineH * 2;
      ctx.fillStyle = critical ? cEnergy : passes ? cEnergy : cForce;
      ctx.fillText(
        fitText(
          critical
            ? '判定：r = d，轨迹与右边界相切（临界）'
            : passes
            ? '判定：r ≥ d，粒子穿出右侧磁场边界'
            : '判定：r < d，粒子转过半圆从左侧返回',
          hudMaxW
        ),
        hudX,
        line3
      );
      ctx.restore();

      /* 周期 T 读数（右下角） */
      const tHi = hi('T');
      const tTextX = width - 16;
      const tTextY = height - 16 - fs / 2;
      ctx.save();
      if (dark && tHi) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 9;
      }
      ctx.font = `${tHi ? 700 : 600} ${fs}px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = cEnergy;
      const tText = fitText(
        `T = 2πm/(qB) = ${formatSci(Tperiod, 2)} s`,
        Math.max(0, width - 32)
      );
      const tWidth = ctx.measureText(tText).width;
      ctx.fillText(tText, tTextX, tTextY);
      ctx.restore();
      hitsRef.current.push({
        sym: 'T',
        x: tTextX - tWidth / 2,
        y: tTextY,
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
        const dHit = Math.hypot(px - target.x, py - target.y);
        if (dHit <= target.r && dHit < bestD) {
          best = target.sym;
          bestD = dHit;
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
    B,
    v,
    qm,
    stripWidthM,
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
        aria-label="有界磁场圆周实验：磁场区、圆心、半径、洛伦兹力、放缩圆与穿出判定"
      />
    </div>
  );
};

export default MagneticBoundedLab;
