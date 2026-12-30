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
 * 测电源电动势与内阻实验（伏安法）：E / r / Rload / conn（0 外接 … 1 内接）。
 * - 左侧电路：电源（E, r）、开关、电流表 A、滑动变阻器 R、电压表 V，按 conn 重绘拓扑
 * - 右侧 U-I 图：真实虚线 U=E−Ir 与 7 点测量拟合实线对比，E测 / r测 最小二乘读数与误差结论
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 E / r / R / U / I / conn 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpBatteryEmfLab: FC<LabRuntimeProps> = ({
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

  const E = clamp(asNumber(params.E, 3), 1.5, 6);
  const r = clamp(asNumber(params.r, 1), 0.5, 4);
  const Rload = clamp(asNumber(params.Rload, 5), 1, 20);
  const conn = Math.round(clamp(asNumber(params.conn, 0), 0, 1));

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
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 测量物理量 ---------- */
    const Rv = 300;
    const RA = 0.5;
    const gridR = [1, 2, 4, 6, 10, 16, 20];
    const measureAt = (R: number): { I: number; U: number } => {
      if (conn === 0) {
        const rp = (R * Rv) / (R + Rv);
        const U = (E * rp) / (r + rp);
        return { I: U / R, U };
      }
      const I = E / (r + RA + R);
      return { I, U: E - I * (r + RA) };
    };
    const pts = gridR.map(measureAt);
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let sxy = 0;
    for (const p of pts) {
      sx += p.I;
      sy += p.U;
      sxx += p.I * p.I;
      sxy += p.I * p.U;
    }
    const n = pts.length;
    const slope = (n * sxy - sx * sy) / Math.max(1e-9, n * sxx - sx * sx);
    const Efit = (sy - slope * sx) / n;
    const rfit = -slope;
    const op = measureAt(Rload);
    const Itrue = E / (Rload + r);
    const Utrue = E - Itrue * r;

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

    const wireColor = dark ? 'rgba(203,213,225,0.55)' : 'rgba(63,61,56,0.50)';
    const wirePath = (points: Array<[number, number]>, lineWidth = 1.6) => {
      ctx.save();
      ctx.strokeStyle = wireColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      points.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    const dot = (x: number, y: number, radius: number, color: string, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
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
      const lblSize = compact ? 11.5 : 12;

      const xL = padL;
      const xR = width - padR;
      const leftW = Math.max(120, (xR - xL) * 0.48);
      const panelR = xL + leftW;

      /* ---------- 标题与常量 ---------- */
      drawLabel('测电源电动势与内阻 · 伏安法', xL, titleY, cNeutral, false, 'left', titleSize);
      drawLabel(
        `E=${E.toFixed(1)} V · r=${r.toFixed(1)} Ω`,
        xR,
        titleY,
        cEnergy,
        false,
        'right',
        titleSize,
        true
      );
      drawLabel(
        'Rv=300 Ω · RA=0.5 Ω',
        xL,
        titleY + (compact ? 14 : 16),
        cNeutral,
        false,
        'left',
        lblSize,
        true
      );

      /* ---------- 左侧电路 ---------- */
      const cx0 = xL + (compact ? 14 : 22);
      const cx1 = panelR - (compact ? 30 : 40);
      const cy0 = padT + (compact ? 22 : 32);
      const cy1 = Math.max(cy0 + 50, contentBottom - (compact ? 56 : 74));
      const midY = (cy0 + cy1) / 2;
      const loopW = Math.max(60, cx1 - cx0);
      const meterR = compact ? 11 : 13;

      const drawMeter = (x: number, y: number, letter: string, sym: string) => {
        const isHi = hi(sym);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, meterR, 0, Math.PI * 2);
        ctx.fillStyle = dark ? 'rgba(118,179,157,0.12)' : 'rgba(30,111,92,0.08)';
        ctx.fill();
        ctx.strokeStyle = cField;
        ctx.lineWidth = isHi ? 2.6 : 1.7;
        if (isHi && dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 12;
        }
        ctx.stroke();
        ctx.restore();
        drawLabel(letter, x, y, cField, isHi, 'center', lblSize, true);
        hitsRef.current.push({ sym, x, y, r: meterR + 8 });
      };

      /* 导线（避开电流表与变阻器占位） */
      const ax = cx0 + loopW * 0.62;
      wirePath([[cx0, cy0], [ax - meterR, cy0]]);
      wirePath([[ax + meterR, cy0], [cx1, cy0]]);
      wirePath([[cx0, cy0], [cx0, midY - 6]]);
      wirePath([[cx0, midY + 6], [cx0, cy1]]);
      wirePath([[cx0, cy1], [cx1, cy1]]);
      const rhW = compact ? 10 : 12;
      const rhH = compact ? 44 : 56;
      wirePath([[cx1, cy0], [cx1, midY - rhH / 2]]);
      wirePath([[cx1, midY + rhH / 2], [cx1, cy1]]);

      /* 电源（E, r） */
      const batHi = hi('E');
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.lineCap = 'round';
      if (batHi && dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 12;
      }
      ctx.lineWidth = batHi ? 2.6 : 1.8;
      ctx.beginPath();
      ctx.moveTo(cx0 - 11, midY - 6);
      ctx.lineTo(cx0 + 11, midY - 6);
      ctx.stroke();
      ctx.lineWidth = (batHi ? 2.6 : 1.8) + 2;
      ctx.beginPath();
      ctx.moveTo(cx0 - 5.5, midY + 6);
      ctx.lineTo(cx0 + 5.5, midY + 6);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        compact ? 'E' : `E=${E.toFixed(1)} V`,
        cx0 + 16,
        midY - 13,
        cEnergy,
        hi('E'),
        'left',
        lblSize,
        true
      );
      drawLabel(
        compact ? 'r' : `r=${r.toFixed(1)} Ω`,
        cx0 + 16,
        midY + 13,
        cNeutral,
        hi('r'),
        'left',
        lblSize,
        true
      );
      hitsRef.current.push({ sym: 'E', x: cx0 + 34, y: midY - 13, r: 22 });
      hitsRef.current.push({ sym: 'r', x: cx0 + 34, y: midY + 13, r: 22 });

      /* 开关（闭合） */
      const swX = cx0 + loopW * 0.2;
      ctx.save();
      ctx.strokeStyle = wireColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(swX - 9, cy0);
      ctx.lineTo(swX - 9, cy0 - 5);
      ctx.lineTo(swX + 9, cy0 - 5);
      ctx.lineTo(swX + 9, cy0);
      ctx.stroke();
      ctx.restore();
      dot(swX - 9, cy0, 2, wireColor);
      dot(swX + 9, cy0, 2, wireColor);
      drawLabel('S', swX, cy0 - 14, cNeutral, false, 'center', lblSize);

      /* 电流表 A */
      drawMeter(ax, cy0, 'A', 'I');

      /* 滑动变阻器 R（滑片位置 ∝ Rload） */
      const rHi = hi('R');
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.10)' : 'rgba(63,62,58,0.06)';
      ctx.fillRect(cx1 - rhW / 2, midY - rhH / 2, rhW, rhH);
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = rHi ? 2.6 : 1.7;
      if (rHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 12;
      }
      ctx.strokeRect(cx1 - rhW / 2, midY - rhH / 2, rhW, rhH);
      ctx.restore();
      const frac = (Rload - 1) / 19;
      const sliderY = midY + rhH / 2 - frac * rhH;
      arrow(
        cx1 + (compact ? 18 : 24),
        sliderY,
        cx1 + rhW / 2 + 2,
        sliderY,
        cNeutral,
        rHi ? 2.8 : 1.8,
        6
      );
      drawLabel(
        compact ? 'R' : `R=${Rload.toFixed(1)} Ω`,
        cx1,
        midY - rhH / 2 - 12,
        cNeutral,
        rHi,
        'center',
        lblSize,
        true
      );
      hitsRef.current.push({ sym: 'R', x: cx1, y: midY, r: rhH / 2 + 10 });

      /* 电压表 V：conn=0 仅并联电源两端；conn=1 并联电源+电流表 */
      const tapX = conn === 0 ? cx0 + loopW * 0.42 : cx0 + loopW * 0.82;
      wirePath([[tapX, cy0], [tapX, midY - meterR]]);
      wirePath([[tapX, midY + meterR], [tapX, cy1]]);
      dot(tapX, cy0, 2.5, wireColor);
      dot(tapX, cy1, 2.5, wireColor);
      drawMeter(tapX, midY, 'V', 'U');

      /* 电流流动点（播放时沿回路移动） */
      const loopPts: Array<[number, number]> = [
        [cx0, midY - 6],
        [cx0, cy0],
        [cx1, cy0],
        [cx1, cy1],
        [cx0, cy1],
        [cx0, midY + 6]
      ];
      const segLens: number[] = [];
      let loopLen = 0;
      for (let i = 0; i < loopPts.length - 1; i++) {
        const d = Math.hypot(
          loopPts[i + 1][0] - loopPts[i][0],
          loopPts[i + 1][1] - loopPts[i][1]
        );
        segLens.push(d);
        loopLen += d;
      }
      const dotN = 9;
      const speed = 0.04 + clamp(op.I, 0, 6) * 0.045;
      for (let k = 0; k < dotN; k++) {
        let s = ((elapsedRef.current * speed + k / dotN) % 1) * loopLen;
        let px = loopPts[0][0];
        let py = loopPts[0][1];
        for (let i = 0; i < segLens.length; i++) {
          if (s <= segLens[i]) {
            const t = segLens[i] > 0 ? s / segLens[i] : 0;
            px = loopPts[i][0] + (loopPts[i + 1][0] - loopPts[i][0]) * t;
            py = loopPts[i][1] + (loopPts[i + 1][1] - loopPts[i][1]) * t;
            break;
          }
          s -= segLens[i];
        }
        dot(px, py, 2.2, cField, 0.85);
      }

      /* 电表读数与接法徽章 */
      const roY = cy1 + (compact ? 16 : 22);
      const halfW = leftW * 0.52;
      drawLabel(`U = ${op.U.toFixed(2)} V`, xL, roY, cField, hi('U'), 'left', lblSize, true);
      drawLabel(`I = ${op.I.toFixed(2)} A`, xL + halfW, roY, cField, hi('I'), 'left', lblSize, true);
      hitsRef.current.push({ sym: 'U', x: xL + 44, y: roY, r: 26 });
      hitsRef.current.push({ sym: 'I', x: xL + halfW + 44, y: roY, r: 26 });
      const connY = roY + (compact ? 15 : 18);
      drawLabel(
        `conn=${conn} · ${conn === 0 ? '外接' : '内接'}`,
        xL,
        connY,
        cNeutral,
        hi('conn'),
        'left',
        lblSize,
        true
      );
      hitsRef.current.push({ sym: 'conn', x: xL + 52, y: connY, r: 24 });

      /* ---------- 右侧 U-I 图 ---------- */
      const gx0 = panelR + (compact ? 24 : 32);
      const gx1 = Math.max(gx0 + 60, xR - (compact ? 6 : 10));
      const gy0 = padT + (compact ? 8 : 12);
      const gy1 = Math.max(gy0 + 50, contentBottom - (compact ? 44 : 58));
      const Umax = E * 1.15;
      const Imax = Math.max(0.5, op.I, Itrue, ...pts.map((p) => p.I)) * 1.2;
      const XI = (I: number) => gx0 + (I / Imax) * (gx1 - gx0);
      const YU = (U: number) => gy1 - (U / Umax) * (gy1 - gy0);

      /* 网格与坐标轴 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 1; k <= 3; k++) {
        const tx = XI((Imax * k) / 4);
        ctx.moveTo(tx, gy0);
        ctx.lineTo(tx, gy1);
        const ty = YU((Umax * k) / 4);
        ctx.moveTo(gx0, ty);
        ctx.lineTo(gx1, ty);
      }
      ctx.stroke();
      ctx.restore();
      wirePath([[gx0, gy0 + 6], [gx0, gy1], [gx1 - 6, gy1]], 1.5);
      arrow(gx1 - 12, gy1, gx1, gy1, wireColor, 1.5, 6);
      arrow(gx0, gy0 + 12, gx0, gy0, wireColor, 1.5, 6);
      for (let k = 1; k <= 3; k++) {
        const iv = (Imax * k) / 4;
        const uv = (Umax * k) / 4;
        drawLabel(iv.toFixed(1), XI(iv), gy1 + 12, cNeutral, false, 'center', lblSize, true);
        drawLabel(uv.toFixed(1), gx0 - 6, YU(uv), cNeutral, false, 'right', lblSize, true);
      }
      drawLabel('0', gx0 - 6, gy1 + 12, cNeutral, false, 'right', lblSize, true);
      drawLabel('I/A', gx1, gy1 + 12, cNeutral, false, 'right', lblSize);
      drawLabel('U/V', gx0, gy0 - 10, cNeutral, false, 'center', lblSize);

      /* 真实图线（虚线）U = E − I r */
      const trueHi = hi('E') || hi('r');
      const ItEnd = Math.min(Imax, E / r);
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = trueHi ? 2.6 : 1.8;
      if (trueHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(XI(0), YU(E));
      ctx.lineTo(XI(ItEnd), YU(E - r * ItEnd));
      ctx.stroke();
      ctx.restore();
      drawLabel(
        '真实 U=E−Ir',
        XI(ItEnd * 0.5),
        YU(E - r * ItEnd * 0.5) - 12,
        cNeutral,
        trueHi,
        'center',
        lblSize
      );
      drawLabel(`E=${E.toFixed(2)} V`, gx0 + 8, YU(E) - 10, cEnergy, hi('E'), 'left', lblSize, true);
      hitsRef.current.push({ sym: 'E', x: gx0 + 44, y: YU(E) - 10, r: 20 });
      const slopeX = XI(ItEnd * 0.72);
      const slopeY = YU(E - r * ItEnd * 0.72);
      drawLabel(`−r=−${r.toFixed(2)} Ω`, slopeX, slopeY + 16, cNeutral, hi('r'), 'center', lblSize, true);
      hitsRef.current.push({ sym: 'r', x: slopeX, y: slopeY + 16, r: 20 });

      /* 测量拟合实线与 7 个测量点 */
      const ImEnd = Math.min(Imax, Efit / Math.max(rfit, 1e-6));
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(XI(0), YU(Efit));
      ctx.lineTo(XI(ImEnd), YU(Efit - rfit * ImEnd));
      ctx.stroke();
      ctx.restore();
      drawLabel(
        '测量拟合',
        XI(ImEnd * 0.85),
        YU(Efit - rfit * ImEnd * 0.85) + 16,
        cField,
        false,
        'center',
        lblSize
      );
      const scanIdx = Math.floor(elapsedRef.current * 1.6) % n;
      pts.forEach((p, i) => {
        dot(XI(p.I), YU(p.U), 3, cField, 0.95);
        if (active && isPlaying && i === scanIdx) {
          ctx.save();
          ctx.strokeStyle = cField;
          ctx.lineWidth = 1.6;
          ctx.globalAlpha = 0.9;
          ctx.beginPath();
          ctx.arc(XI(p.I), YU(p.U), 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      });

      /* 真实工作点（空心）与测量工作点（脉冲强调） */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(XI(Itrue), YU(Utrue), 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const opX = XI(op.I);
      const opY = YU(op.U);
      const pulse = active && isPlaying ? (Math.sin(elapsedRef.current * 3.0) + 1) / 2 : 0.35;
      dot(opX, opY, 4.2, cField);
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(opX, opY, 7 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      const opAlignRight = opX > gx1 - 96;
      const opTx = opAlignRight ? opX - 12 : opX + 12;
      drawLabel(
        `U=${op.U.toFixed(2)} V`,
        opTx,
        opY - 10,
        cField,
        hi('U'),
        opAlignRight ? 'right' : 'left',
        lblSize,
        true
      );
      drawLabel(
        `I=${op.I.toFixed(2)} A`,
        opTx,
        opY + 8,
        cField,
        hi('I'),
        opAlignRight ? 'right' : 'left',
        lblSize,
        true
      );

      /* 拟合读数与误差结论 */
      const badgeY = gy1 + (compact ? 26 : 30);
      drawLabel(`E测=${Efit.toFixed(2)} V`, gx0, badgeY, cField, hi('E'), 'left', lblSize, true);
      drawLabel(`r测=${rfit.toFixed(2)} Ω`, gx1, badgeY, cField, hi('r'), 'right', lblSize, true);
      drawLabel(
        conn === 0
          ? '外接：E测<E，r测<r（电压表分流）'
          : '内接：E测=E，r测=r+RA（电流表分压）',
        gx0,
        badgeY + (compact ? 15 : 18),
        cForce,
        hi('conn'),
        'left',
        lblSize
      );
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
  }, [E, r, Rload, conn, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="测电源电动势与内阻实验：伏安法电路、U-I 真实图线与测量图线对比、E 与 r 的误差分析"
      />
    </div>
  );
};

export default ExpBatteryEmfLab;