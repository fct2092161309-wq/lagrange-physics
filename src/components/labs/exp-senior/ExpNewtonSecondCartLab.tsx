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
 * 探究加速度与力、质量的关系（exp-newton-second-cart）：M / m / balance。
 * - 水平轨道小车 + 右端定滑轮 + 悬挂砝码动画，速度矢量随时间增长
 * - balance：0 未平衡（含静摩擦死区）/ 1 恰好平衡 / 2 过度平衡
 * - 下方 a-F 图像：虚线理论 a=F/M，实线测量曲线（m 不满足 ≪M 时向下弯曲）
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 M / m / F / a / balance 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpNewtonSecondCartLab: FC<LabRuntimeProps> = ({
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

  const mCart = clamp(asNumber(params.mCart, 0.5), 0.2, 1);
  const mWeight = clamp(asNumber(params.mWeight, 0.1), 0.02, 0.25);
  const balance = clamp(Math.round(asNumber(params.balance, 1)), 0, 2);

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

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 物理量（g=10 m/s²，μ=0.10 画布固定） ---------- */
    const G = 10;
    const MU = 0.10;
    const F = mWeight * G;
    const fMax = MU * mCart * G;

    const accelAt = (Fv: number): number => {
      const mv = Fv / G;
      if (balance === 0) return Math.max(0, (Fv - MU * mCart * G) / (mCart + mv));
      if (balance === 2) return (Fv + MU * mCart * G) / (mCart + mv);
      return Fv / (mCart + mv);
    };
    const a = accelAt(F);
    const isStatic = a <= 1e-9;
    const balanceText = balance === 0 ? '未平衡' : balance === 1 ? '恰好平衡' : '过度平衡';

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

    const roundedRectPath = (x: number, y: number, w: number, h: number, r: number) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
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
      const padT = titleY + titleSize / 2 + (compact ? 24 : 12);
      const padB = compact ? 28 : 34;
      const contentBottom = height - padB;

      const xL = padL;
      const xR = width - padR;
      const usableH = Math.max(80, contentBottom - padT);
      const sceneH = usableH * 0.55;
      const sceneBottom = padT + sceneH;
      const graphTop = sceneBottom + (compact ? 10 : 16);

      /* ---------- 场景几何 ---------- */
      const trackY = padT + Math.max(sceneH * 0.48, compact ? 42 : 0);
      const pulleyR = compact ? 6 : 9;
      const pulleyX = xR - (compact ? 18 : 22);
      const pulleyCy = trackY - pulleyR - 4;
      const stringY = pulleyCy - pulleyR;
      const wheelR = compact ? 4 : 5;
      const cartH = compact ? 24 : 30;
      const cartW = compact ? 46 : 58;
      const cartStartX = xL + 6;
      const bodyBottom = trackY - wheelR * 2 + 2;
      const bodyTop = bodyBottom - cartH;
      const weightW = compact ? 18 : 22;
      const weightH = compact ? 16 : 24;
      const baseDrop = compact ? 6 : 12;
      const weightX = pulleyX + pulleyR;
      const belowSpace = sceneBottom - trackY;
      const overhead = pulleyR + 4 + baseDrop + weightH + 6;
      const maxHoriz = pulleyX - pulleyR - 10 - cartStartX - cartW;
      const travel = Math.min(clamp(belowSpace - overhead, 14, 160), Math.max(14, maxHoriz));

      /* ---------- 运动学（行程等效 0.5 m，周期 = 行程时间 + 0.7 s 停顿） ---------- */
      const L = 0.5;
      const T = isStatic ? 1 : clamp(Math.sqrt((2 * L) / a), 0.35, 3.5);
      const cycle = T + 0.7;
      const tt = elapsedRef.current % cycle;
      const tMove = Math.min(tt, T);
      const sPx = isStatic ? 0 : travel * (tMove / T) * (tMove / T);
      const vNow = isStatic ? 0 : (2 * L * tMove) / (T * T);
      const cartX = cartStartX + sPx;
      const cartCX = cartX + cartW / 2;
      const dropLen = baseDrop + sPx;
      const weightTopY = pulleyCy + dropLen;
      const weightCY = weightTopY + weightH / 2;

      /* ---------- 标题与关键读数 ---------- */
      drawLabel('探究加速度与力、质量的关系', xL, titleY, cNeutral, false, 'left', titleSize);
      const aHi = hi('a');
      drawLabel(
        `a = ${a.toFixed(2)} m/s²`,
        xR,
        titleY,
        cAcc,
        aHi,
        'right',
        titleSize,
        true
      );
      hitsRef.current.push({ sym: 'a', x: xR - 58, y: titleY, r: 30 });
      const fHi = hi('F');
      const readout2Y = titleY + (compact ? 14 : 16);
      drawLabel(
        `F = mg = ${F.toFixed(2)} N`,
        xR,
        readout2Y,
        cForce,
        fHi,
        'right',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'F', x: xR - 64, y: readout2Y, r: 28 });

      /* ---------- 平衡摩擦徽章 ---------- */
      const balHi = hi('balance');
      const badgeText = `balance=${balance} · ${balanceText}${
        balance === 0 && isStatic ? ' · 静摩擦' : ''
      }`;
      const badgeSize = compact ? 11.5 : 12;
      const badgeH = compact ? 19 : 22;
      const badgeY = compact ? readout2Y : padT + 12;
      ctx.save();
      ctx.font = `${balHi ? 700 : 500} ${badgeSize}px ${CANVAS_FONT_SANS}`;
      const badgeW = ctx.measureText(badgeText).width + 22;
      ctx.restore();
      ctx.save();
      roundedRectPath(xL, badgeY - badgeH / 2, badgeW, badgeH, badgeH / 2);
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.11)' : 'rgba(63,62,58,0.08)';
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = balHi ? 2.4 : 1.4;
      if (balHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.stroke();
      ctx.restore();
      drawLabel(badgeText, xL + badgeW / 2, badgeY, cNeutral, balHi, 'center', badgeSize);
      hitsRef.current.push({ sym: 'balance', x: xL + badgeW / 2, y: badgeY, r: badgeW / 2 + 6 });

      /* ---------- 轨道（含斜纹 hatch） ---------- */
      const trackEnd = pulleyX + pulleyR + 4;
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.42)' : 'rgba(63,61,56,0.38)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xL, trackY);
      ctx.lineTo(trackEnd, trackY);
      ctx.stroke();
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let hx = xL + 6; hx <= trackEnd - 2; hx += 15) {
        ctx.moveTo(hx, trackY);
        ctx.lineTo(hx - 5, trackY + 6);
      }
      ctx.stroke();
      ctx.restore();

      /* ---------- 滑轮与支架 ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pulleyX, pulleyCy);
      ctx.lineTo(pulleyX, trackY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pulleyX, pulleyCy, pulleyR, 0, Math.PI * 2);
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.11)' : 'rgba(63,62,58,0.08)';
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pulleyX, pulleyCy, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = cNeutral;
      ctx.fill();
      ctx.restore();

      /* ---------- 细绳（小车 → 滑轮 → 砝码） ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = fHi ? 2.4 : 1.5;
      if (fHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(cartX + cartW, stringY);
      ctx.lineTo(pulleyX, stringY);
      ctx.arc(pulleyX, pulleyCy, pulleyR, -Math.PI / 2, 0);
      ctx.lineTo(weightX, weightTopY);
      ctx.stroke();
      ctx.restore();
      const fLabelX = (cartX + cartW + pulleyX) / 2;
      drawLabel(
        `F=mg=${F.toFixed(2)}N`,
        fLabelX,
        stringY - 10,
        cForce,
        fHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'F', x: fLabelX, y: stringY - 10, r: 26 });

      /* ---------- 小车 ---------- */
      const mHi = hi('M');
      ctx.save();
      roundedRectPath(cartX, bodyTop, cartW, cartH, 6);
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.12)' : 'rgba(63,62,58,0.08)';
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = mHi ? 2.8 : 1.8;
      if (mHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      for (const wx of [cartX + cartW * 0.22, cartX + cartW * 0.78]) {
        ctx.beginPath();
        ctx.arc(wx, trackY - wheelR, wheelR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      drawLabel(
        `M=${mCart.toFixed(2)}`,
        cartCX,
        bodyTop + cartH / 2,
        cNeutral,
        mHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({
        sym: 'M',
        x: cartCX,
        y: bodyTop + cartH / 2,
        r: Math.max(cartW, cartH) / 2 + 8
      });

      /* ---------- 悬挂砝码 ---------- */
      const wHi = hi('m');
      ctx.save();
      roundedRectPath(weightX - weightW / 2, weightTopY, weightW, weightH, 4);
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.12)' : 'rgba(63,62,58,0.08)';
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = wHi ? 2.8 : 1.8;
      if (wHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.restore();
      drawLabel(
        `m=${mWeight.toFixed(2)}`,
        weightX - weightW / 2 - 6,
        weightCY,
        cNeutral,
        wHi,
        'right',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'm', x: weightX, y: weightCY, r: Math.max(weightW, weightH) / 2 + 8 });

      /* ---------- 速度矢量（随时间增长） ---------- */
      const arrowY = Math.max(padT + 6, bodyTop - 13);
      const rawLen = vNow < 1e-3 ? 0 : clamp(vNow * 20 + 8, 10, 64);
      const maxLen = Math.max(0, pulleyX - pulleyR - 8 - cartCX);
      const vLen = Math.min(rawLen, maxLen);
      if (vLen > 2) {
        arrow(cartCX, arrowY, cartCX + vLen, arrowY, cKin, 2.1, 6);
        const tipX = cartCX + vLen;
        if (compact && arrowY - 10 < padT + 6) {
          drawLabel(`v=${vNow.toFixed(2)}`, tipX + 8, arrowY, cKin, false, 'left', compact ? 11.5 : 12, true);
        } else {
          drawLabel(
            `v=${vNow.toFixed(2)}`,
            clamp(tipX, xL + 12, xR - 12),
            arrowY - 10,
            cKin,
            false,
            'center',
            compact ? 11.5 : 12,
            true
          );
        }
      } else {
        drawLabel('v=0', cartCX, arrowY, cKin, false, 'center', compact ? 11.5 : 12, true);
      }

      /* ---------- 摩擦力箭头 / 静止提示 ---------- */
      if (balance === 0 && !isStatic) {
        const fLen = Math.min(clamp(fMax * 20, 14, 46), Math.max(0, cartX - 6 - xL));
        if (fLen > 6) {
          const fy = bodyTop + cartH / 2;
          arrow(cartX - 6, fy, cartX - 6 - fLen, fy, cForce, 2.1, 6);
          drawLabel(
            `f=μMg=${fMax.toFixed(2)}N`,
            cartX - 6 - fLen / 2,
            fy - 11,
            cForce,
            false,
            'center',
            compact ? 11.5 : 12,
            true
          );
        }
      }
      if (isStatic) {
        drawLabel(
          'F ≤ f_max，小车静止',
          cartStartX + cartW / 2,
          trackY + 20,
          cForce,
          false,
          'center',
          compact ? 11.5 : 12
        );
      }

      /* ---------- 常量小字 ---------- */
      drawLabel(
        'g=10 m/s² · μ=0.10',
        xL,
        sceneBottom - 4,
        cNeutral,
        false,
        'left',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- a-F 图像 ---------- */
      drawLabel('a-F 图像', xL, graphTop + (compact ? 4 : 6), cNeutral, false, 'left', titleSize);
      if (!compact) {
        drawLabel(
          `M=${mCart.toFixed(2)} kg`,
          xR,
          graphTop + 6,
          cNeutral,
          false,
          'right',
          compact ? 11.5 : 12,
          true
        );
      }
      const plotL = xL + (compact ? 36 : 46);
      const plotR = xR - (compact ? 10 : 12);
      const plotT = graphTop + (compact ? 22 : 32);
      const plotB = Math.max(plotT + 24, contentBottom - (compact ? 30 : 40));
      const plotW = Math.max(40, plotR - plotL);
      const plotH = Math.max(24, plotB - plotT);

      /* 纵轴自动量程（取整到友好刻度） */
      const rawTop = Math.max(2.5 / mCart, accelAt(2.5), a) * 1.06;
      const mag = Math.pow(10, Math.floor(Math.log10(rawTop)));
      const norm = rawTop / mag;
      const niceSteps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
      let niceNorm = 10;
      for (const s of niceSteps) {
        if (norm <= s) {
          niceNorm = s;
          break;
        }
      }
      const aTop = niceNorm * mag;
      const divisions = niceNorm === 1.5 || niceNorm === 3 || niceNorm === 6 ? 3 : niceNorm === 2.5 ? 5 : 4;
      const aStep = aTop / divisions;
      const fx = (f: number) => plotL + (f / 2.5) * plotW;
      const fy = (av: number) => plotB - (av / aTop) * plotH;
      const fmtTick = (v: number) => v.toFixed(2).replace(/\.?0+$/, '');

      /* 网格与坐标轴 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.42)' : 'rgba(63,61,56,0.38)';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      for (let i = 1; i <= 5; i++) {
        const gx = fx(i * 0.5);
        ctx.moveTo(gx, plotT);
        ctx.lineTo(gx, plotB);
      }
      for (let i = 1; i <= divisions; i++) {
        const gy = fy(i * aStep);
        ctx.moveTo(plotL, gy);
        ctx.lineTo(plotR, gy);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(plotL, plotT);
      ctx.lineTo(plotL, plotB);
      ctx.lineTo(plotR, plotB);
      ctx.stroke();
      ctx.restore();
      for (let i = 0; i <= 5; i++) {
        const fv = i * 0.5;
        drawLabel(fv.toFixed(1), fx(fv), plotB + 11, cNeutral, false, 'center', compact ? 11.5 : 12, true);
      }
      for (let i = 0; i <= divisions; i++) {
        const av = i * aStep;
        drawLabel(fmtTick(av), plotL - 6, fy(av), cNeutral, false, 'right', compact ? 11.5 : 12, true);
      }
      drawLabel('a/(m·s⁻²)', plotL - 6, plotT - 11, cNeutral, false, 'left', compact ? 11.5 : 12);
      drawLabel('F/N', xR, Math.min(plotB + 24, height - 22), cNeutral, false, 'right', compact ? 11.5 : 12, true);
      drawLabel(
        'm 不满足 ≪M 时图线向下弯曲',
        xL,
        Math.min(plotB + 24, height - 22),
        cNeutral,
        false,
        'left',
        compact ? 11.5 : 12
      );

      /* 理论虚线 a=F/M */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(fx(0), fy(0));
      ctx.lineTo(fx(2.5), fy(2.5 / mCart));
      ctx.stroke();
      ctx.restore();
      const idealLabelY = fy(1.6 / mCart);
      drawLabel(
        '理论 a=F/M',
        fx(1.6),
        idealLabelY - 12 < plotT + 8 ? idealLabelY + 14 : idealLabelY - 12,
        cNeutral,
        false,
        'center',
        compact ? 11.5 : 12
      );

      /* 测量实线（当前 M 与 balance，m=F/g） */
      ctx.save();
      ctx.strokeStyle = cAcc;
      ctx.lineWidth = aHi ? 2.8 : 2;
      ctx.lineJoin = 'round';
      if (aHi && dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const fv = (i / 100) * 2.5;
        const px = fx(fv);
        const py = fy(accelAt(fv));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 当前工作点 (F, a) */
      const opX = fx(F);
      const opY = fy(a);
      ctx.save();
      ctx.fillStyle = cAcc;
      ctx.strokeStyle = cAcc;
      if (aHi && dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.arc(opX, opY, aHi ? 5.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const opAlign: CanvasTextAlign = F > 1.9 ? 'right' : 'left';
      drawLabel(
        `(${F.toFixed(2)}, ${a.toFixed(2)})`,
        opX + (opAlign === 'left' ? 10 : -10),
        Math.max(plotT + 8, opY - 12),
        cAcc,
        aHi,
        opAlign,
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'a', x: opX, y: opY, r: 16 });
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
  }, [mCart, mWeight, balance, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="探究加速度与力、质量关系实验：小车动画、平衡摩擦状态与 a-F 图像"
      />
    </div>
  );
};

export default ExpNewtonSecondCartLab;
