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

const FIXED_R = 10;
const LAMP_V = 2.5;
const LAMP_I = 0.3;
const LAMP_P = 0.72;
const GRAPH_I_MAX = 0.65;

function bulbCurrent(v: number): number {
  return LAMP_I * Math.pow(Math.max(v, 0) / LAMP_V, LAMP_P);
}

/**
 * 伏安法测电阻 / 小灯泡电阻
 * 参数：U（电源电压 V）、Rslide（滑动变阻器接入电阻 Ω）、
 * target（0 定值电阻 / 1 小灯泡）
 * 悬停符号：U / Rs / I / Ux / R / target
 * 左：电路与电流表、电压表；右：U–I 伏安特性曲线与工作点。
 */
export const ExpVoltAmpereLab: FC<LabRuntimeProps> = ({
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

  const U = clamp(asNumber(params.U, 3), 1.5, 6);
  const Rslide = clamp(asNumber(params.Rslide, 10), 2, 40);
  const target = Math.round(clamp(asNumber(params.target, 0), 0, 1));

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

    const isLamp = target === 1;
    let I = 0;
    let Ux = 0;
    if (!isLamp) {
      I = U / (Rslide + FIXED_R);
      Ux = I * FIXED_R;
    } else {
      let lo = 0;
      let hiV = U;
      for (let k = 0; k < 48; k++) {
        const mid = (lo + hiV) / 2;
        const residual = mid + Rslide * bulbCurrent(mid) - U;
        if (residual > 0) hiV = mid;
        else lo = mid;
      }
      Ux = (lo + hiV) / 2;
      I = bulbCurrent(Ux);
    }
    const Rx = Ux / Math.max(I, 1e-6);
    const IRange = I > 0.6 + 1e-9 ? 3 : 0.6;
    const URange = Ux > 3 + 1e-9 ? 15 : 3;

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
      const minFont = compact ? 10.5 : 12;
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
        ctx.shadowBlur = 6;
      }
      const maxW = Math.max(20, width - 16);
      let content = text;
      if (ctx.measureText(content).width > maxW) {
        let loIdx = 0;
        let hiIdx = content.length;
        while (loIdx < hiIdx) {
          const mid = Math.ceil((loIdx + hiIdx) / 2);
          if (ctx.measureText(`${content.slice(0, mid)}…`).width <= maxW) loIdx = mid;
          else hiIdx = mid - 1;
        }
        content = loIdx > 0 ? `${content.slice(0, loIdx)}…` : '';
      }
      ctx.fillText(content, x, y);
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
      alphaVal = 0.9
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alphaVal;
      if (dashed) ctx.setLineDash([4, 4]);
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 5;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawMeter = (
      x: number,
      y: number,
      r: number,
      letter: string,
      reading: string,
      value: number,
      range: number,
      color: string,
      hitSym: string
    ) => {
      ctx.save();
      ctx.fillStyle = dark ? '#111114' : '#FFFFFF';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      /* 表盘刻度弧 */
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y + r * 0.18, r * 0.62, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
      ctx.restore();

      const frac = clamp(value / Math.max(range, 1e-6), 0, 1);
      const ang = -Math.PI * 0.5 - Math.PI * 0.26 + frac * Math.PI * 0.52;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
      }
      ctx.beginPath();
      ctx.moveTo(x, y + r * 0.25);
      ctx.lineTo(x + Math.cos(ang) * r * 0.55, y + r * 0.25 + Math.sin(ang) * r * 0.55);
      ctx.stroke();
      ctx.restore();

      drawLabel(letter, x, y + r * 0.28, color, true, 'center', 'middle', compact ? 10 : 12, true);
      drawLabel(
        reading,
        x,
        y + r + 13,
        color,
        hi(hitSym),
        'center',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      hitsRef.current.push({ sym: hitSym, x, y, r: r + 12 });
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dark ? '#09090B' : '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      const minFont = compact ? 10.5 : 12;
      const margin = compact ? 10 : 14;
      const titleY = margin + minFont * 0.8;
      const hudH = compact ? 42 : 48;
      const panelTop = titleY + minFont * 1.7;
      const panelBottom = height - hudH - 4;
      const panelH = Math.max(100, panelBottom - panelTop);
      const animating = active && isPlaying;

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 5; k++) {
        const gx = margin + ((width - margin * 2) * k) / 6;
        ctx.beginPath();
        ctx.moveTo(gx, panelTop);
        ctx.lineTo(gx, panelBottom);
        ctx.stroke();
      }
      ctx.restore();

      drawLabel(
        isLamp ? '伏安法测小灯泡电阻' : '伏安法测定值电阻',
        margin,
        titleY,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );
      drawLabel(
        isLamp ? '灯丝电阻随温度变化' : '定值电阻：U–I 为直线',
        width - margin,
        titleY,
        hi('target') ? cForce : cAcc,
        hi('target'),
        'right',
        'middle',
        minFont
      );

      /* ---------------- 左：电路 ---------------- */
      const leftR = width * 0.51;
      const xL = margin + 14;
      const xR = leftR - margin - 6;
      const xSpan = Math.max(80, xR - xL);
      const yT = panelTop + panelH * 0.18;
      const yB = panelTop + panelH * 0.72;
      const rM = clamp(panelH * 0.058, 12, 17);
      const ammeterX = xL + xSpan * 0.24;
      const targetX = xL + xSpan * 0.69;
      const voltY = yT + panelH * 0.25;
      const batX = xL + xSpan * 0.23;
      const switchX = xL + xSpan * 0.49;
      const rheoX = xL + xSpan * 0.76;

      /* 导线回路 */
      drawLine(xL, yT, xR, yT, cNeutral, 1.7, false, 0.72);
      drawLine(xR, yT, xR, yB, cNeutral, 1.7, false, 0.72);
      drawLine(xL, yB, xR, yB, cNeutral, 1.7, false, 0.72);
      drawLine(xL, yT, xL, yB, cNeutral, 1.7, false, 0.72);

      /* 播放时的电流方向虚线 */
      if (animating) {
        ctx.save();
        ctx.strokeStyle = cField;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.78;
        ctx.setLineDash([5, 13]);
        ctx.lineDashOffset = -elapsedRef.current * 58;
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 5;
        }
        ctx.beginPath();
        ctx.moveTo(xL, yT);
        ctx.lineTo(xR, yT);
        ctx.lineTo(xR, yB);
        ctx.lineTo(xL, yB);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      /* 左：电流表 */
      drawMeter(
        ammeterX,
        yT,
        rM,
        'A',
        `I=${I.toFixed(2)}A`,
        I,
        IRange,
        cField,
        'I'
      );

      /* 目标元件：定值电阻或小灯泡 */
      if (isLamp) {
        ctx.save();
        ctx.fillStyle = dark ? '#111114' : '#FFFFFF';
        ctx.strokeStyle = hi('R') ? cForce : cEnergy;
        ctx.lineWidth = 1.9;
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = 7;
        }
        ctx.beginPath();
        ctx.arc(targetX, yT, rM, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        /* 灯丝 */
        ctx.beginPath();
        ctx.moveTo(targetX - rM * 0.55, yT);
        ctx.lineTo(targetX - rM * 0.22, yT - rM * 0.3);
        ctx.lineTo(targetX + rM * 0.22, yT + rM * 0.3);
        ctx.lineTo(targetX + rM * 0.55, yT);
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = dark ? '#111114' : '#FFFFFF';
        ctx.strokeStyle = hi('R') ? cForce : cKin;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.roundRect(targetX - 19, yT - 8, 38, 16, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      drawLabel(
        isLamp ? '小灯泡' : `Rx=${FIXED_R}Ω`,
        targetX,
        yT - rM - 11,
        hi('R') ? cForce : cEnergy,
        hi('R'),
        'center',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      hitsRef.current.push({ sym: 'R', x: targetX, y: yT, r: rM + 12 });
      hitsRef.current.push({ sym: 'target', x: targetX, y: yT - rM - 11, r: 26 });

      /* 电压表并联在目标元件两端 */
      const tapL = targetX - Math.min(36, xSpan * 0.16);
      const tapR = targetX + Math.min(36, xSpan * 0.16);
      drawLine(tapL, yT, tapL, voltY, cEnergy, 1.4, false, 0.72);
      drawLine(tapR, yT, tapR, voltY, cEnergy, 1.4, false, 0.72);
      drawMeter(
        targetX,
        voltY,
        rM,
        'V',
        `Ux=${Ux.toFixed(2)}V`,
        Ux,
        URange,
        cEnergy,
        'Ux'
      );
      /* 接线点 */
      [tapL, tapR].forEach((tx) => {
        ctx.save();
        ctx.fillStyle = cEnergy;
        ctx.beginPath();
        ctx.arc(tx, yT, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      /* 电池 */
      ctx.save();
      const bg = dark ? '#09090B' : '#FFFFFF';
      ctx.fillStyle = bg;
      ctx.fillRect(batX - 14, yB - 15, 28, 30);
      ctx.strokeStyle = hi('U') ? cForce : cEnergy;
      ctx.lineWidth = 2;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 5;
      }
      ctx.beginPath();
      ctx.moveTo(batX - 6, yB - 12);
      ctx.lineTo(batX - 6, yB + 12);
      ctx.moveTo(batX + 5, yB - 6);
      ctx.lineTo(batX + 5, yB + 6);
      ctx.stroke();
      ctx.restore();
      drawLine(xL, yB, batX - 6, yB, cNeutral, 1.7, false, 0.72);
      drawLine(batX + 5, yB, xR, yB, cNeutral, 1.7, false, 0.72);
      drawLabel(
        `U=${U.toFixed(1)}V`,
        batX,
        yB + 24,
        hi('U') ? cForce : cEnergy,
        hi('U'),
        'center',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      hitsRef.current.push({ sym: 'U', x: batX, y: yB, r: 26 });

      /* 开关（闭合） */
      ctx.save();
      ctx.fillStyle = bg;
      ctx.fillRect(switchX - 16, yB - 13, 32, 26);
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(switchX - 12, yB);
      ctx.lineTo(switchX - 4, yB);
      ctx.moveTo(switchX + 4, yB);
      ctx.lineTo(switchX + 12, yB);
      ctx.moveTo(switchX - 4, yB);
      ctx.lineTo(switchX + 8, yB - 10);
      ctx.stroke();
      ctx.restore();

      /* 滑动变阻器 */
      ctx.save();
      ctx.fillStyle = bg;
      ctx.fillRect(rheoX - 27, yB - 18, 54, 36);
      ctx.strokeStyle = hi('Rs') ? cForce : cKin;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(rheoX - 21, yB - 7, 42, 14, 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rheoX, yB - 7);
      ctx.lineTo(rheoX, yB - 16);
      ctx.lineTo(rheoX + 8, yB - 12);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        `R滑=${Rslide.toFixed(1)}Ω`,
        rheoX,
        yB - 27,
        hi('Rs') ? cForce : cKin,
        hi('Rs'),
        'center',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      hitsRef.current.push({ sym: 'Rs', x: rheoX, y: yB, r: 28 });

      /* ---------------- 右：U–I 图像 ---------------- */
      const gx0 = width * 0.585;
      const gx1 = width - margin - 24;
      const gyTop = panelTop + panelH * 0.16;
      const gyBot = panelBottom - panelH * 0.13;
      const gw = Math.max(60, gx1 - gx0);
      const gh = Math.max(60, gyBot - gyTop);
      const mapGX = (v: number) => gx0 + (clamp(v, 0, 6) / 6) * gw;
      const mapGY = (iVal: number) => gyBot - (clamp(iVal, 0, GRAPH_I_MAX) / GRAPH_I_MAX) * gh;
      drawLabel(
        'U–I 图像',
        gx0 + gw / 2,
        gyTop - 15,
        hi('I') || hi('Ux') ? cForce : cEnergy,
        hi('I') || hi('Ux'),
        'center',
        'middle',
        compact ? 10 : 11.5,
        true
      );

      /* 网格与坐标轴 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.13)' : 'rgba(63,61,56,0.12)';
      ctx.lineWidth = 1;
      for (let v = 0; v <= 6; v += 1.5) {
        const px = mapGX(v);
        ctx.beginPath();
        ctx.moveTo(px, gyTop);
        ctx.lineTo(px, gyBot);
        ctx.stroke();
      }
      for (let iTick = 0; iTick <= 0.6 + 1e-6; iTick += 0.15) {
        const py = mapGY(iTick);
        ctx.beginPath();
        ctx.moveTo(gx0, py);
        ctx.lineTo(gx1, py);
        ctx.stroke();
      }
      ctx.restore();

      drawLine(gx0, gyTop, gx0, gyBot, cNeutral, 1.5, false, 0.75);
      drawLine(gx0, gyBot, gx1, gyBot, cNeutral, 1.5, false, 0.75);

      for (let v = 0; v <= 6; v += 1.5) {
        drawLabel(
          v === 0 ? '0' : v.toFixed(1),
          mapGX(v),
          gyBot + 14,
          cNeutral,
          false,
          'center',
          'middle',
          Math.max(9, minFont - 1.5),
          true
        );
      }
      for (let iTick = 0; iTick <= 0.6 + 1e-6; iTick += 0.15) {
        drawLabel(
          iTick === 0 ? '0' : iTick.toFixed(2),
          gx0 - 7,
          mapGY(iTick),
          cNeutral,
          false,
          'right',
          'middle',
          Math.max(9, minFont - 1.5),
          true
        );
      }
      drawLabel('U/V', gx1, gyBot + 28, cNeutral, false, 'right', 'middle', Math.max(9.5, minFont - 1), true);
      drawLabel('I/A', gx0 - 27, gyTop - 12, cNeutral, false, 'left', 'middle', Math.max(9.5, minFont - 1), true);

      /* 伏安特性曲线 */
      ctx.save();
      ctx.strokeStyle = isLamp ? cEnergy : cKin;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = isLamp ? cEnergy : cKin;
        ctx.shadowBlur = 5;
      }
      ctx.beginPath();
      for (let s = 0; s <= 120; s++) {
        const v = (6 * s) / 120;
        const current = isLamp ? bulbCurrent(v) : v / FIXED_R;
        const px = mapGX(v);
        const py = mapGY(current);
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 工作点 */
      const opX = mapGX(Ux);
      const opY = mapGY(I);
      drawLine(opX, opY, opX, gyBot, cForce, 1.2, true, 0.65);
      drawLine(gx0, opY, opX, opY, cForce, 1.2, true, 0.65);
      ctx.save();
      ctx.fillStyle = cForce;
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 6;
      }
      ctx.beginPath();
      ctx.arc(opX, opY, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const opLabel = `(${Ux.toFixed(2)}V, ${I.toFixed(2)}A)`;
      const opLabelRight = opX < gx1 - gw * 0.45;
      drawLabel(
        opLabel,
        opLabelRight ? opX + 9 : opX - 9,
        Math.max(gyTop + 8, opY - 12),
        cForce,
        hi('I') || hi('Ux'),
        opLabelRight ? 'left' : 'right',
        'middle',
        compact ? 9 : 10,
        true
      );
      hitsRef.current.push({ sym: 'I', x: opX, y: opY, r: 20 });
      hitsRef.current.push({ sym: 'Ux', x: opX, y: opY, r: 26 });

      /* 底部读数 */
      const hudY1 = height - hudH + (compact ? 12 : 14);
      const hudY2 = hudY1 + minFont * 1.5;
      drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
      drawLabel(
        `U=${U.toFixed(1)}V   R滑=${Rslide.toFixed(1)}Ω   I=${I.toFixed(2)}A   Ux=${Ux.toFixed(2)}V`,
        margin,
        hudY1,
        hi('I') || hi('Ux') ? cForce : cEnergy,
        hi('I') || hi('Ux'),
        'left',
        'middle',
        minFont,
        true
      );
      drawLabel(
        `Rx = Ux / I = ${Rx.toFixed(2)} Ω   ${isLamp ? '小灯泡：非线性，灯丝电阻随温度升高而增大' : '定值电阻：线性元件，阻值不随 U、I 改变'}`,
        margin,
        hudY2,
        cNeutral,
        false,
        'left',
        'middle',
        Math.max(9.5, minFont - 1),
        false
      );
      hitsRef.current.push({ sym: 'I', x: margin + 175, y: hudY1, r: 26 });
      hitsRef.current.push({ sym: 'R', x: margin + 65, y: hudY2, r: 24 });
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
  }, [
    U,
    Rslide,
    target,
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
      style={{
        touchAction: 'none',
        backgroundColor: surface === 'dark-window' ? '#09090B' : '#FFFFFF'
      }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="伏安法测电阻实验：电路、电流表、电压表、滑动变阻器与 U-I 特性曲线"
      />
    </div>
  );
};

export default ExpVoltAmpereLab;
