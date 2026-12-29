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
 * 单杆切割磁感线实验：B / L / v / R 参数驱动，E=BLv、I=E/R、F=BIL 与收尾速度。
 * - 支持 dark-window / light-board、DPR 自适应
 * - active=false 时停止 RAF 休眠
 * - 悬停 B/L/v/R/E/I/F/P/v_m/F₀ 矢量触发 onHoverSymbol；highlightedSymbol 加粗高亮
 */
export const EmInductionRodLab: FC<LabRuntimeProps> = ({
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

  const B = clamp(asNumber(params.B, 0.5), 0.01, 20);
  const L = clamp(asNumber(params.L, 1), 0.05, 10);
  const v = clamp(asNumber(params.v, 2), 0.05, 50);
  const R = clamp(asNumber(params.R, 1), 0.05, 100);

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

    const E = B * L * v;
    const I = E / R;
    const F = B * I * L;
    const P = E * I;
    const vmUnit = R / (B * B * L * L);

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

      const padL = compact ? 48 : 64;
      const padR = compact ? 34 : 52;
      const padT = compact ? 70 : 78;
      const padB = compact ? 82 : 90;
      const availableH = Math.max(80, height - padT - padB);
      const railMax = Math.max(48, availableH - 34);
      const railGap = clamp((L / 2) * railMax * 0.78, 40, railMax);
      const midY = padT + availableH / 2;
      const topRail = midY - railGap / 2;
      const bottomRail = midY + railGap / 2;

      const railLeft = padL + 10;
      const railRight = width - padR - 8;
      const resistorX = railRight;
      const fieldLeft = railLeft + 18;
      const fieldRight = Math.max(fieldLeft + 24, resistorX - 58);
      const amp = Math.max(14, (fieldRight - fieldLeft) / 2);
      const centerX = (fieldLeft + fieldRight) / 2;

      const phaseSpeed = 0.75 + Math.min(v, 12) * 0.075;
      const phase = elapsedRef.current * phaseSpeed;
      const rodX = centerX + amp * Math.sin(phase);
      const dir = Math.cos(phase) >= 0 ? 1 : -1;

      /* 磁场区域：垂直纸面向外的点阵（dark 下细发光） */
      const bHi = hi('B');
      const fieldX1 = Math.max(16, fieldLeft - 16);
      const fieldX2 = Math.min(width - 16, fieldRight + 16);
      const fieldY1 = Math.max(padT - 6, topRail - 26);
      const fieldY2 = Math.min(
        height - 16,
        Math.max(fieldY1 + 24, Math.min(height - padB + 8, bottomRail + 26))
      );
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(45,212,191,0.045)' : 'rgba(13,148,136,0.04)';
      ctx.fillRect(fieldX1, fieldY1, Math.max(0, fieldX2 - fieldX1), Math.max(0, fieldY2 - fieldY1));
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = cField;
      ctx.globalAlpha = bHi ? 0.55 : 0.25;
      ctx.lineWidth = bHi ? 1.8 : 1;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.strokeRect(fieldX1, fieldY1, Math.max(0, fieldX2 - fieldX1), Math.max(0, fieldY2 - fieldY1));
      ctx.restore();

      const dotStep = compact ? 22 : 28;
      ctx.save();
      ctx.fillStyle = cField;
      ctx.globalAlpha = bHi ? 0.95 : 0.52;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      for (let yy = fieldY1 + 14; yy <= fieldY2 - 10; yy += dotStep) {
        for (let xx = fieldX1 + 14; xx <= fieldX2 - 10; xx += dotStep) {
          const dr = bHi ? 2.3 : 1.5;
          ctx.moveTo(xx + dr, yy);
          ctx.arc(xx, yy, dr, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      ctx.restore();

      /* 导轨 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(railLeft, topRail);
      ctx.lineTo(railRight, topRail);
      ctx.moveTo(railLeft, bottomRail);
      ctx.lineTo(railRight, bottomRail);
      ctx.stroke();
      ctx.restore();

      /* 右侧电阻 R（锯齿） */
      const rHi = hi('R');
      const pGlow = hi('P');
      ctx.save();
      if (dark && (rHi || pGlow)) {
        ctx.shadowColor = pGlow ? cEnergy : cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = rHi ? 3.2 : 2;
      ctx.lineJoin = 'round';
      const zigTop = topRail + Math.min(12, railGap * 0.14);
      const zigBottom = bottomRail - Math.min(12, railGap * 0.14);
      const zigs = 6;
      const zigAmp = 9;
      ctx.beginPath();
      ctx.moveTo(resistorX, topRail);
      ctx.lineTo(resistorX, zigTop);
      for (let i = 0; i < zigs; i++) {
        const y0 = zigTop + ((zigBottom - zigTop) * i) / zigs;
        const y1 = zigTop + ((zigBottom - zigTop) * (i + 1)) / zigs;
        const sx = resistorX + (i % 2 === 0 ? zigAmp : -zigAmp);
        ctx.lineTo(sx, (y0 + y1) / 2);
        if (i === zigs - 1) ctx.lineTo(resistorX, y1);
      }
      ctx.lineTo(resistorX, bottomRail);
      ctx.stroke();
      ctx.restore();

      /* 导体棒运动残影尾迹（多段 alpha 0.06–0.35 渐隐） */
      if (elapsedRef.current > 0.02) {
        const ghosts = 5;
        for (let k = ghosts; k >= 1; k--) {
          const ghostPhase = phase - k * 0.09;
          const gx = centerX + amp * Math.sin(ghostPhase);
          const alpha = 0.06 + 0.29 * ((ghosts - k) / (ghosts - 1));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = cKin;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          if (dark) {
            ctx.shadowColor = cKin;
            ctx.shadowBlur = 8;
          }
          ctx.beginPath();
          ctx.moveTo(gx, topRail);
          ctx.lineTo(gx, bottomRail);
          ctx.stroke();
          ctx.restore();
        }
      }

      /* 金属棒（dark 下柔光） */
      const rodHi = hi('L') || hi('E') || hi('v');
      ctx.save();
      if (dark) {
        ctx.shadowColor = hi('E') ? cEnergy : cNeutral;
        ctx.shadowBlur = 12;
      }
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = rodHi ? 7 : 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rodX, topRail);
      ctx.lineTo(rodX, bottomRail);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cKin;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(rodX + 3.4, topRail);
      ctx.arc(rodX, topRail, 3.4, 0, Math.PI * 2);
      ctx.moveTo(rodX + 3.4, bottomRail);
      ctx.arc(rodX, bottomRail, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 感应电流回路方向（B 垂直纸面向外：向右运动时棒内电流向下） */
      const iHi = hi('I');
      const loop: Array<[number, number]> = dir > 0
        ? [
            [rodX, topRail],
            [rodX, bottomRail],
            [resistorX, bottomRail],
            [resistorX, topRail],
            [rodX, topRail]
          ]
        : [
            [rodX, bottomRail],
            [rodX, topRail],
            [resistorX, topRail],
            [resistorX, bottomRail],
            [rodX, bottomRail]
          ];

      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = iHi ? 3.6 : 2.1;
      ctx.globalAlpha = 0.9;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = iHi ? 12 : 8;
      }
      ctx.setLineDash([7, 7]);
      ctx.lineDashOffset = -elapsedRef.current * 70 * dir;
      ctx.beginPath();
      ctx.moveTo(loop[0][0], loop[0][1]);
      for (let i = 1; i < loop.length; i++) ctx.lineTo(loop[i][0], loop[i][1]);
      ctx.stroke();
      ctx.restore();

      /* 电流方向小箭头 */
      const arrows: Array<[number, number, number, number]> = dir > 0
        ? [
            [rodX, midY - 12, rodX, midY + 12],
            [(rodX + resistorX) / 2 - 10, bottomRail, (rodX + resistorX) / 2 + 10, bottomRail],
            [resistorX, midY + 12, resistorX, midY - 12],
            [(rodX + resistorX) / 2 + 10, topRail, (rodX + resistorX) / 2 - 10, topRail]
          ]
        : [
            [rodX, midY + 12, rodX, midY - 12],
            [(rodX + resistorX) / 2 + 10, bottomRail, (rodX + resistorX) / 2 - 10, bottomRail],
            [resistorX, midY - 12, resistorX, midY + 12],
            [(rodX + resistorX) / 2 - 10, topRail, (rodX + resistorX) / 2 + 10, topRail]
          ];
      ctx.save();
      if (dark && iHi) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 10;
      }
      for (const [x1, y1, x2, y2] of arrows) {
        arrow(x1, y1, x2, y2, cField, iHi ? 3 : 2, 6);
      }
      ctx.restore();
      const iLabelX = (rodX + resistorX) / 2;
      const iLabelY = bottomRail - 14;
      label('I', iLabelX, iLabelY, cField, iHi);
      hitsRef.current.push({ sym: 'I', x: iLabelX, y: iLabelY + 6, r: 26 });

      /* 速度 v 矢量 */
      const vHi = hi('v');
      const vLen = clamp(20 + v * 5.2, 30, 98);
      const vY = topRail - 16;
      ctx.save();
      if (dark && vHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(rodX, vY, rodX + dir * vLen, vY, cKin, vHi ? 3.4 : 2.2, 7);
      ctx.restore();
      label('v', rodX + dir * (vLen + 12), vY - 12, cKin, vHi);
      hitsRef.current.push({ sym: 'v', x: rodX + dir * vLen, y: vY, r: 26 });

      /* 电动势 E 标签（教材正文 E，部分资料记作 ε） */
      const eHi = hi('E');
      const eY = topRail + 20;
      label('E', rodX + 14, eY, cEnergy, eHi, 'left');
      hitsRef.current.push({ sym: 'E', x: rodX, y: eY, r: 25 });

      /* 安培力 F 矢量（阻碍相对运动，与 v 反向） */
      const fHi = hi('F');
      const fLen = clamp(20 + F * 14, 26, 88);
      ctx.save();
      if (dark && fHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(rodX, midY, rodX - dir * fLen, midY, cForce, fHi ? 3.4 : 2.2, 7);
      ctx.restore();
      label('F', rodX - dir * (fLen + 12), midY + 14, cForce, fHi);
      hitsRef.current.push({ sym: 'F', x: rodX - dir * fLen, y: midY, r: 26 });

      /* 有效长度 L 尺寸线 */
      const lHi = hi('L');
      const lX = Math.max(18, railLeft - 12);
      ctx.save();
      if (dark && lHi) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      arrow(lX, topRail, lX, bottomRail, cNeutral, lHi ? 3 : 1.5, 6);
      arrow(lX, bottomRail, lX, topRail, cNeutral, lHi ? 3 : 1.5, 6);
      ctx.restore();
      label('L', lX - 10, midY, cNeutral, lHi, 'right');
      hitsRef.current.push({ sym: 'L', x: lX, y: midY, r: 26 });

      /* 电阻 R 标签 */
      label('R', resistorX + (compact ? 12 : 16), midY, cNeutral, rHi, 'left');
      hitsRef.current.push({ sym: 'R', x: resistorX, y: midY, r: 28 });

      /* 电功率 P 标记 */
      const pY = bottomRail + 18;
      const pX = resistorX - 4;
      label('P', pX, pY, cEnergy, pGlow, 'right');
      hitsRef.current.push({ sym: 'P', x: pX - 6, y: pY, r: 24 });

      /* 磁场 B 标签 */
      label('B', fieldX1 + 14, fieldY1 + 16, cField, bHi);
      hitsRef.current.push({ sym: 'B', x: fieldX1 + 14, y: fieldY1 + 16, r: 24 });

      /* 顶部数值 HUD：距四边 >=16px，measureText 约束/缩短，窄画布不重叠 */
      const vmHi = hi('vm');
      const f0Hi = hi('F0');
      const hudSize = compact ? 11.5 : 12.5;
      const hudLineH = Math.ceil(hudSize * 1.65);
      const hudTop = 18;
      const leftX = Math.max(16, padL);
      const rightEdge = width - Math.max(16, padR);
      const availW = Math.max(1, rightEdge - leftX);

      let left1 = `E = ${E.toFixed(2)} V   I = ${I.toFixed(2)} A`;
      let left2 = `F = ${F.toFixed(2)} N   P = ${P.toFixed(2)} W`;
      let right1 = 'v_m = F₀R/(B²L²)';
      let right2 = `v_m(F₀=1 N) = ${vmUnit.toFixed(2)} m/s`;

      const measure = (text: string, weight: number): number => {
        ctx.font = `${weight} ${hudSize}px ${CANVAS_FONT_MONO}`;
        return ctx.measureText(text).width;
      };

      const rightWeight = vmHi || f0Hi ? 700 : 500;
      let leftW = Math.max(measure(left1, 500), measure(left2, 500));
      let rightW = Math.max(measure(right1, 500), measure(right2, rightWeight));

      const hudGap = 14;
      if (leftW + rightW + hudGap > availW) {
        left1 = `E=${E.toFixed(2)}V I=${I.toFixed(2)}A`;
        left2 = `F=${F.toFixed(2)}N P=${P.toFixed(2)}W`;
        right1 = 'vm=F₀R/(B²L²)';
        right2 = `vm(F₀=1N)=${vmUnit.toFixed(2)}m/s`;
        leftW = Math.max(measure(left1, 500), measure(left2, 500));
        rightW = Math.max(measure(right1, 500), measure(right2, rightWeight));
      }

      if (leftW + rightW + hudGap > availW) {
        const usable = Math.max(4, availW - hudGap);
        const split = Math.max(
          2,
          Math.min(
            Math.max(2, usable - 2),
            Math.floor(usable * (leftW / Math.max(1, leftW + rightW)))
          )
        );
        const leftMaxW = split;
        const rightMaxW = Math.max(2, usable - split);
        ctx.font = `500 ${hudSize}px ${CANVAS_FONT_MONO}`;
        left1 = fitText(left1, leftMaxW);
        left2 = fitText(left2, leftMaxW);
        right1 = fitText(right1, rightMaxW);
        ctx.font = `${rightWeight} ${hudSize}px ${CANVAS_FONT_MONO}`;
        right2 = fitText(right2, rightMaxW);
      }

      ctx.save();
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillStyle = cNeutral;
      ctx.globalAlpha = 0.82;
      ctx.font = `500 ${hudSize}px ${CANVAS_FONT_MONO}`;
      ctx.fillText(left1, leftX, hudTop);
      ctx.fillText(left2, leftX, hudTop + hudLineH);
      ctx.restore();

      ctx.save();
      ctx.textBaseline = 'top';
      ctx.textAlign = 'right';
      ctx.fillStyle = cNeutral;
      ctx.globalAlpha = 0.9;
      ctx.font = `500 ${hudSize}px ${CANVAS_FONT_MONO}`;
      ctx.fillText(right1, rightEdge, hudTop);
      ctx.fillStyle = cKin;
      ctx.font = `${rightWeight} ${hudSize}px ${CANVAS_FONT_MONO}`;
      ctx.fillText(right2, rightEdge, hudTop + hudLineH);
      ctx.restore();

      const vmHitX = clamp(
        rightEdge - Math.min(70, Math.max(24, rightW * 0.55)),
        16,
        Math.max(16, width - 16)
      );
      const f0HitX = clamp(
        rightEdge - Math.min(30, Math.max(14, rightW * 0.25)),
        16,
        Math.max(16, width - 16)
      );
      hitsRef.current.push({
        sym: 'vm',
        x: vmHitX,
        y: hudTop + hudLineH + hudSize / 2,
        r: 26
      });
      hitsRef.current.push({ sym: 'F0', x: f0HitX, y: hudTop + hudSize / 2, r: 22 });

      /* 磁通变化率提示用加速度语义色小标记（变化率语义） */
      ctx.save();
      ctx.strokeStyle = cAcc;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.4;
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(rodX - 10, bottomRail + 8);
      ctx.lineTo(rodX + 10, bottomRail + 8);
      ctx.stroke();
      ctx.restore();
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
  }, [B, L, v, R, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="单杆切割磁感线实验：磁感应强度、有效长度、速度与电阻驱动感应电动势与电流"
      />
    </div>
  );
};

export default EmInductionRodLab;
