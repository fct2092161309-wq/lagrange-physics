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
 * 比热容、混水热平衡与热机效率实验
 * 参数：m1 / T1（热源质量与初温）、m2 / T2（冷源质量与初温）、cRatio（c1/c2）
 * 悬停符号：Q / c / m / dT / eta
 * - 左：冷热两物体 T–t 热平衡曲线，Q吸 = Q放
 * - 右：四冲程冲程示意与热机能量分配条（η = W有用 / Q放）
 */
export const HeatEngineCapacityLab: FC<LabRuntimeProps> = ({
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

  const m1 = clamp(asNumber(params.m1, 0.5), 0.1, 5);
  const T1 = clamp(asNumber(params.T1, 120), 20, 200);
  const m2 = clamp(asNumber(params.m2, 1), 0.1, 5);
  const T2 = clamp(asNumber(params.T2, 20), 0, 100);
  const cRatio = clamp(asNumber(params.cRatio, 1.5), 0.2, 5);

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
    const cField = semanticColor('field', surface);
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const minFont = compact ? 10.5 : 12;
    const margin = compact ? 10 : 14;

    const c2 = 4.2; // kJ/(kg·°C)，以水为基准
    const c1 = c2 * cRatio;
    const cap1 = c1 * m1;
    const cap2 = c2 * m2;
    const Teq = (cap1 * T1 + cap2 * T2) / Math.max(cap1 + cap2, 0.0001);
    const Qhot = cap1 * Math.abs(T1 - Teq);
    const Qcold = cap2 * Math.abs(Teq - T2);
    const Qbal = Math.max(Qhot, Qcold);
    const dT1 = Math.abs(T1 - Teq);
    const dT2 = Math.abs(Teq - T2);
    const Thot = Math.max(T1, T2);
    const Tcold = Math.min(T1, T2);
    const hotIsFirst = T1 >= T2;

    // 热机理想效率上限（以热力学温度计）：η = 1 − T冷 / T热
    const hotK = Thot + 273.15;
    const coldK = Tcold + 273.15;
    const etaVal = clamp(1 - coldK / Math.max(hotK, 1), 0, 0.85);

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const drawLabel = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      baseline: CanvasTextBaseline = 'middle',
      sizeOverride?: number,
      mono = false
    ) => {
      const size = Math.max(sizeOverride ?? minFont, minFont);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${size}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      const maxW = Math.max(20, width - margin * 2);
      let content = text;
      if (ctx.measureText(content).width > maxW) {
        let lo = 0;
        let hiIdx = content.length;
        while (lo < hiIdx) {
          const mid = Math.ceil((lo + hiIdx) / 2);
          if (ctx.measureText(`${content.slice(0, mid)}…`).width <= maxW) lo = mid;
          else hiIdx = mid - 1;
        }
        content = lo > 0 ? `${content.slice(0, lo)}…` : '';
      }
      const tw = ctx.measureText(content).width;
      let dx = x;
      if (align === 'left') dx = clamp(x, margin, Math.max(margin, width - margin - tw));
      else if (align === 'right') dx = clamp(x, margin + tw, Math.max(margin + tw, width - margin));
      else dx = clamp(x, margin + tw / 2, Math.max(margin + tw / 2, width - margin - tw / 2));
      const dy = clamp(y, margin + size / 2, Math.max(margin + size / 2, height - margin - size / 2));
      ctx.fillText(content, dx, dy);
      ctx.restore();
    };

    const drawLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      dashed = false,
      alphaVal = 0.9,
      glow = true
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alphaVal;
      if (dashed) ctx.setLineDash([5, 4]);
      if (dark && glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      head = 6,
      alphaVal = 0.95
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alphaVal;
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 7;
      }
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

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 18 : 24;
      const padB = compact ? 58 : 68;
      const plotBottom = height - padB;
      const plotTop = padT;
      const plotH = Math.max(80, plotBottom - plotTop);
      const splitX = width * 0.56;
      const leftX0 = margin + 38;
      const leftX1 = splitX - 18;
      const leftW = Math.max(60, leftX1 - leftX0);
      const xAxisY = plotBottom - 20;
      const yTop = plotTop + 6;
      const yBot = xAxisY;
      const Tmin = Math.max(-20, Math.min(T1, T2, Teq) - 8);
      const Tmax = Math.max(T1, T2, Teq) + 12;
      const Tspan = Math.max(Tmax - Tmin, 10);

      const yOfT = (temp: number): number =>
        yBot - ((temp - Tmin) / Tspan) * Math.max(20, yBot - yTop);
      const xOfTime = (timeNorm: number): number => leftX0 + leftW * clamp(timeNorm, 0, 1);

      /* 背景网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 4; k++) {
        const gy = yTop + ((yBot - yTop) * k) / 5;
        ctx.beginPath();
        ctx.moveTo(leftX0, gy);
        ctx.lineTo(leftX1, gy);
        ctx.stroke();
      }
      for (let k = 1; k <= 4; k++) {
        const gx = leftX0 + (leftW * k) / 5;
        ctx.beginPath();
        ctx.moveTo(gx, yTop);
        ctx.lineTo(gx, yBot);
        ctx.stroke();
      }
      ctx.restore();

      /* 左图坐标轴 */
      drawLine(leftX0, yTop, leftX0, yBot, cNeutral, 1.4, false, 0.7, false);
      drawLine(leftX0, yBot, leftX1 + 6, yBot, cNeutral, 1.4, false, 0.7, false);
      drawArrow(leftX1 + 6, yBot, leftX1 + 14, yBot, cNeutral, 1.4, 5, 0.7);
      drawArrow(leftX0, yTop, leftX0, yTop - 8, cNeutral, 1.4, 5, 0.7);
      drawLabel('T/°C', leftX0 - 6, yTop - 2, cNeutral, hi('T'), 'right', 'middle', minFont, true);
      drawLabel('t', leftX1 + 12, yBot + 12, cNeutral, hi('t'), 'left', 'middle', minFont, true);
      hitsRef.current.push({ sym: 't', x: leftX1 + 12, y: yBot + 12, r: 26 });

      /* 温度刻度 Tmax / Teq / Tmin */
      drawLine(leftX0 - 4, yOfT(Tmax - 2), leftX0, yOfT(Tmax - 2), cNeutral, 1.2, false, 0.55, false);
      drawLabel(`${(Tmax - 2).toFixed(0)}`, leftX0 - 7, yOfT(Tmax - 2), cNeutral, false, 'right', 'middle', minFont - 1, true);
      drawLine(leftX0 - 4, yBot, leftX0, yBot, cNeutral, 1.2, false, 0.55, false);
      drawLabel(`${Tmin.toFixed(0)}`, leftX0 - 7, yBot, cNeutral, false, 'right', 'middle', minFont - 1, true);

      /* 热平衡温度虚线 */
      const yEq = yOfT(Teq);
      const qHi = hi('Q');
      drawLine(leftX0, yEq, leftX1, yEq, cEnergy, qHi ? 2.4 : 1.4, true, qHi ? 0.95 : 0.7, true);
      const qText = `Q吸 = Q放 = ${Qbal.toFixed(1)} kJ`;
      drawLabel(qText, leftX0 + 8, yEq - 12, cEnergy, qHi, 'left', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'Q', x: leftX0 + 70, y: yEq - 12, r: 32 });
      drawLabel(`T平衡 = ${Teq.toFixed(1)} °C`, leftX1 - 4, yEq + 13, cEnergy, hi('T'), 'right', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'T', x: leftX1 - 42, y: yEq + 13, r: 30 });

      /* 两条指数趋近热平衡曲线 */
      const decayK = 3.2;
      const curvePts = 42;
      const hotStart = hotIsFirst ? T1 : T2;
      const coldStart = hotIsFirst ? T2 : T1;
      const hotColor = cForce;
      const coldColor = cKin;
      const drawCurve = (startT: number, color: string, isEmphasized: boolean) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = isEmphasized ? 3 : 2.1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = 0.92;
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = isEmphasized ? 12 : 7;
        }
        ctx.beginPath();
        for (let i = 0; i <= curvePts; i++) {
          const tn = i / curvePts;
          const temp = Teq + (startT - Teq) * Math.exp(-decayK * tn);
          const px = xOfTime(tn);
          const py = yOfT(temp);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      };
      drawCurve(hotStart, hotColor, hi('T') || hi('dT'));
      drawCurve(coldStart, coldColor, hi('T') || hi('dT'));

      /* 热源 / 冷源标注 */
      const hotLabelT = hotStart;
      const coldLabelT = coldStart;
      const hotStartY = yOfT(hotLabelT);
      const coldStartY = yOfT(coldLabelT);
      drawLabel(
        hotIsFirst ? `1# 热源 m1=${m1.toFixed(2)}kg T1=${T1.toFixed(0)}°C` : `2# 热源 m2=${m2.toFixed(2)}kg T2=${T2.toFixed(0)}°C`,
        leftX0 + 6,
        clamp(hotStartY + 12, yTop + 8, yEq - 22),
        hotColor,
        hi('m'),
        'left',
        'middle',
        minFont - 1,
        true
      );
      drawLabel(
        hotIsFirst ? `2# 冷源 m2=${m2.toFixed(0)}kg T2=${T2.toFixed(0)}°C` : `1# 冷源 m1=${m1.toFixed(0)}kg T1=${T1.toFixed(0)}°C`,
        leftX0 + 6,
        clamp(coldStartY - 12, yEq + 24, yBot - 8),
        coldColor,
        hi('m'),
        'left',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({
        sym: 'm',
        x: leftX0 + 84,
        y: clamp(hotStartY + 12, yTop + 8, yEq - 22),
        r: 34
      });
      hitsRef.current.push({
        sym: 'm',
        x: leftX0 + 84,
        y: clamp(coldStartY - 12, yEq + 24, yBot - 8),
        r: 34
      });

      /* ΔT 竖向双箭头标注（左轴内侧） */
      const dTHi = hi('dT');
      const bracketX1 = leftX0 + 14;
      const bracketX2 = leftX0 + 28;
      const yHotT = yOfT(T1);
      const yColdT = yOfT(T2);
      drawArrow(bracketX1, yHotT, bracketX1, yEq, cKin, dTHi ? 2.2 : 1.3, 5, 0.85);
      drawArrow(bracketX1, yEq, bracketX1, yHotT, cKin, dTHi ? 2.2 : 1.3, 5, 0.85);
      drawArrow(bracketX2, yEq, bracketX2, yColdT, cKin, dTHi ? 2.2 : 1.3, 5, 0.85);
      drawArrow(bracketX2, yColdT, bracketX2, yEq, cKin, dTHi ? 2.2 : 1.3, 5, 0.85);
      drawLabel(
        `ΔT1=${dT1.toFixed(1)}°C`,
        bracketX2 + 6,
        clamp((yHotT + yEq) / 2, yTop + 8, yEq - 8),
        cKin,
        dTHi,
        'left',
        'middle',
        minFont - 1,
        true
      );
      drawLabel(
        `ΔT2=${dT2.toFixed(1)}°C`,
        bracketX2 + 6,
        clamp((yColdT + yEq) / 2, yEq + 10, yBot - 8),
        cKin,
        dTHi,
        'left',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({
        sym: 'dT',
        x: bracketX2 + 34,
        y: clamp((yHotT + yEq) / 2, yTop + 8, yEq - 8),
        r: 30
      });
      hitsRef.current.push({
        sym: 'dT',
        x: bracketX2 + 34,
        y: clamp((yColdT + yEq) / 2, yEq + 10, yBot - 8),
        r: 30
      });

      /* 热曲线上的运动亮点 */
      if (active && isPlaying && !stopped) {
        const prog = (elapsedRef.current * 0.28) % 1;
        const dotHotT = Teq + (hotStart - Teq) * Math.exp(-decayK * prog);
        const dotColdT = Teq + (coldStart - Teq) * Math.exp(-decayK * prog);
        const dx = xOfTime(prog);
        ctx.save();
        ctx.fillStyle = hotColor;
        if (dark) {
          ctx.shadowColor = hotColor;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(dx, yOfT(dotHotT), 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = coldColor;
        if (dark) {
          ctx.shadowColor = coldColor;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(dx, yOfT(dotColdT), 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 右栏分隔线 */
      drawLine(splitX, plotTop, splitX, plotBottom, cNeutral, 1, true, 0.25, false);

      /* 右栏：四冲程 */
      const rightX0 = splitX + 14;
      const rightX1 = width - margin - 4;
      const rightW = Math.max(80, rightX1 - rightX0);
      drawLabel('四冲程热机 · 能量分配', rightX0, plotTop + 8, cNeutral, false, 'left', 'middle', minFont);

      const strokeNames = ['吸气', '压缩', '做功', '排气'];
      const strokeGap = 4;
      const strokeW = Math.max(24, (rightW - strokeGap * 3) / 4);
      const strokeY = plotTop + 24;
      const strokeH = clamp(plotH * 0.16, 22, 30);
      const activeStroke = active && isPlaying
        ? Math.floor(elapsedRef.current * 1.6) % 4
        : 2;
      for (let si = 0; si < 4; si++) {
        const sx = rightX0 + si * (strokeW + strokeGap);
        const isPower = si === 2;
        const isCurrent = si === activeStroke;
        ctx.save();
        ctx.fillStyle = isPower
          ? dark
            ? 'rgba(248,113,113,0.16)'
            : 'rgba(201,64,50,0.10)'
          : dark
            ? 'rgba(203,213,225,0.06)'
            : 'rgba(63,61,56,0.04)';
        ctx.strokeStyle = isPower ? cForce : cNeutral;
        ctx.lineWidth = isCurrent ? 2.4 : 1.2;
        ctx.globalAlpha = isCurrent ? 1 : 0.75;
        if (dark && isCurrent) {
          ctx.shadowColor = isPower ? cForce : cField;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.roundRect(sx, strokeY, strokeW, strokeH, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLabel(
          strokeNames[si],
          sx + strokeW / 2,
          strokeY + strokeH / 2,
          isPower ? cForce : cNeutral,
          isCurrent,
          'center',
          'middle',
          minFont - 1
        );
        if (si < 3) {
          drawArrow(
            sx + strokeW + 0.5,
            strokeY + strokeH / 2,
            sx + strokeW + strokeGap - 0.5,
            strokeY + strokeH / 2,
            cNeutral,
            1.2,
            4,
            0.6
          );
        }
      }

      /* 效率公式与数值 */
      const etaY = strokeY + strokeH + clamp(plotH * 0.12, 18, 30);
      drawLabel(
        'η = 1 − T冷 / T热（热力学温度）',
        rightX0,
        etaY,
        cNeutral,
        false,
        'left',
        'middle',
        minFont - 1,
        true
      );
      const etaHi = hi('eta');
      drawLabel(
        `η = ${(etaVal * 100).toFixed(1)}%`,
        rightX0,
        etaY + 22,
        cEnergy,
        etaHi,
        'left',
        'middle',
        minFont + 5,
        true
      );
      hitsRef.current.push({ sym: 'eta', x: rightX0 + 54, y: etaY + 22, r: 36 });

      /* 能量分配横条 */
      const barY = etaY + clamp(plotH * 0.26, 48, 84);
      const barH = clamp(plotH * 0.16, 20, 30);
      drawLabel('燃料放热 Q放（100%）', rightX0, barY - 12, cNeutral, false, 'left', 'middle', minFont - 1, true);
      const usefulW = Math.max(0, rightW * etaVal);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(248,113,113,0.20)' : 'rgba(201,64,50,0.14)';
      ctx.strokeStyle = cForce;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(rightX0, barY, rightW, barH, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (usefulW > 2) {
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(167,139,250,0.5)' : 'rgba(124,58,237,0.35)';
        ctx.strokeStyle = cEnergy;
        ctx.lineWidth = etaHi ? 2.6 : 1.5;
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = etaHi ? 12 : 6;
        }
        ctx.beginPath();
        ctx.roundRect(rightX0, barY, usefulW, barH, 5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (usefulW > 46) {
        drawLabel(
          `W有 ${(etaVal * 100).toFixed(0)}%`,
          rightX0 + usefulW / 2,
          barY + barH / 2,
          cEnergy,
          etaHi,
          'center',
          'middle',
          minFont - 1,
          true
        );
      }
      drawLabel(
        `废气/散热/摩擦 ${((1 - etaVal) * 100).toFixed(0)}%`,
        rightX0 + rightW,
        barY + barH + 14,
        cForce,
        false,
        'right',
        'middle',
        minFont - 1,
        true
      );
      drawLabel(
        `W有 = η · Q放 = ${(etaVal * Qbal).toFixed(1)} kJ`,
        rightX0,
        barY + barH + 14,
        cEnergy,
        etaHi,
        'left',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({ sym: 'eta', x: rightX0 + Math.max(usefulW, 10) / 2 + 10, y: barY + barH / 2, r: 32 });

      /* 能量损失去向细分 */
      if (plotBottom - (barY + barH) > 105) {
        const lossTotal = 1 - etaVal;
        const breakdownY = barY + barH + 38;
        drawLabel('损失去向（占 Q放）：', rightX0, breakdownY, cForce, false, 'left', 'middle', minFont - 1, true);
        const lossItems: Array<{ name: string; frac: number }> = [
          { name: '废气带走内能', frac: 0.55 },
          { name: '机器散热', frac: 0.27 },
          { name: '摩擦损失', frac: 0.18 }
        ];
        for (let li = 0; li < lossItems.length; li++) {
          drawLabel(
            `· ${lossItems[li].name} ${(lossTotal * lossItems[li].frac * 100).toFixed(0)}%`,
            rightX0,
            breakdownY + 18 + li * 17,
            cNeutral,
            false,
            'left',
            'middle',
            minFont - 2,
            true
          );
        }
      }

      /* 比热容标签（左图右上角） */
      drawLabel(
        `c1=${c1.toFixed(2)}  c2=${c2.toFixed(2)} kJ/(kg·°C)`,
        leftX1 - 4,
        plotTop + 10,
        cNeutral,
        hi('c'),
        'right',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({ sym: 'c', x: leftX1 - 62, y: plotTop + 10, r: 32 });

      /* 底部 HUD */
      drawLabel(
        `m1=${m1.toFixed(2)}kg  T1=${T1.toFixed(0)}°C  m2=${m2.toFixed(2)}kg  T2=${T2.toFixed(0)}°C  c1/c2=${cRatio.toFixed(1)}  Q吸=Q放=${Qbal.toFixed(1)}kJ  η=${(etaVal * 100).toFixed(1)}%`,
        margin,
        height - margin - minFont / 2,
        cField,
        false,
        'left',
        'middle',
        minFont - 0.5,
        true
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
      for (const hitItem of hitsRef.current) {
        const dist = Math.hypot(px - hitItem.x, py - hitItem.y);
        if (dist <= hitItem.r && dist < bestD) {
          best = hitItem.sym;
          bestD = dist;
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
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [m1, T1, m2, T2, cRatio, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="比热容、混水热平衡曲线与四冲程热机效率实验"
      />
    </div>
  );
};

export default HeatEngineCapacityLab;
