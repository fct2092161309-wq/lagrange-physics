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
 * 真空罩中的闹铃 + 钢尺振动与示波器
 * 参数：airPct（空气含量 %）、rulerLen（钢尺伸出长度 cm）、
 * pluck（拨动力 1..5）、mode（0 真空罩 / 1 钢尺示波器）
 * 悬停符号：air / mode / L / pluck / f / A
 * 物理关系：声音传播需要介质，真空不能传声；钢尺越短频率越高（f∝1/L²），
 * 拨动力越大振幅越大（响度越大）。
 */
export const ExpSoundVacuumLab: FC<LabRuntimeProps> = ({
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

  const airPct = clamp(asNumber(params.airPct, 100), 0, 100);
  const rulerLen = clamp(asNumber(params.rulerLen, 10), 6, 20);
  const pluck = clamp(asNumber(params.pluck, 3), 1, 5);
  const mode = Math.round(clamp(asNumber(params.mode, 0), 0, 1));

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

    const fHz = 16000 / (rulerLen * rulerLen);
    const ampPx = 8 + pluck * 5;
    const hearText =
      airPct <= 0.5
        ? '真空：听不到铃声'
        : airPct < 15
          ? '几乎听不见'
          : airPct < 40
            ? '铃声很弱'
            : airPct < 70
              ? '铃声较弱'
              : '铃声较响';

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
        let lo = 0;
        let hiIdx = content.length;
        while (lo < hiIdx) {
          const mid = Math.ceil((lo + hiIdx) / 2);
          if (ctx.measureText(`${content.slice(0, mid)}…`).width <= maxW) lo = mid;
          else hiIdx = mid - 1;
        }
        content = lo > 0 ? `${content.slice(0, lo)}…` : '';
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

    const drawArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      head = 6
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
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
      const phase = elapsedRef.current;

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

      if (mode === 0) {
        /* ================= 模式 0：真空罩中的闹铃 ================= */
        drawLabel(
          '真空罩中的闹铃',
          margin,
          titleY,
          cNeutral,
          false,
          'left',
          'middle',
          minFont
        );
        drawLabel(
          `空气含量 ${airPct.toFixed(0)}%`,
          width - margin,
          titleY,
          hi('air') ? cForce : cField,
          hi('air'),
          'right',
          'middle',
          minFont
        );
        hitsRef.current.push({ sym: 'mode', x: margin + 46, y: titleY, r: 32 });
        hitsRef.current.push({ sym: 'air', x: width - margin - 46, y: titleY, r: 36 });

        const cx = width * 0.40;
        const jarTop = panelTop + panelH * 0.08;
        const jarBottom = panelTop + panelH * 0.76;
        const jarR = Math.min(width * 0.185, panelH * 0.31);
        const jarL = cx - jarR;
        const jarW = jarR * 2;
        const jarH = jarBottom - jarTop;
        const bellCX = cx;
        const bellCY = jarTop + jarH * 0.50;

        /* 声音波纹：空气越少，波纹越弱 */
        const waveAlpha = clamp(airPct / 100, 0, 1) * (0.55 + 0.07 * pluck);
        if (waveAlpha > 0.02) {
          ctx.save();
          ctx.strokeStyle = cField;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            const rr =
              (animating ? ((phase * 46 + k * 24) % 72) : 17 + k * 20) + 14;
            ctx.globalAlpha = waveAlpha * (1 - rr / 105) * 0.9;
            if (dark) {
              ctx.shadowColor = cField;
              ctx.shadowBlur = 5;
            }
            ctx.beginPath();
            ctx.arc(bellCX, bellCY, rr, -0.58, 0.58);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(bellCX, bellCY, rr, Math.PI - 0.58, Math.PI + 0.58);
            ctx.stroke();
          }
          ctx.restore();
        }

        /* 玻璃钟罩 */
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(127,168,206,0.07)' : 'rgba(35,90,140,0.05)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(jarL, jarBottom);
        ctx.lineTo(jarL, jarTop + jarR * 0.55);
        ctx.quadraticCurveTo(jarL, jarTop, cx, jarTop);
        ctx.quadraticCurveTo(jarL + jarW, jarTop, jarL + jarW, jarTop + jarR * 0.55);
        ctx.lineTo(jarL + jarW, jarBottom);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        /* 玻璃高光 */
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(jarL + jarW * 0.16, jarTop + jarR * 0.6);
        ctx.lineTo(jarL + jarW * 0.16, jarBottom - jarH * 0.18);
        ctx.stroke();
        ctx.restore();

        /* 底座 */
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.16)' : 'rgba(63,62,58,0.1)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(jarL - 10, jarBottom, jarW + 20, 12, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* 空气分子 */
        const moleculeCount = Math.round((airPct / 100) * 30);
        ctx.save();
        ctx.fillStyle = cField;
        for (let k = 0; k < moleculeCount; k++) {
          const sx = ((k * 37) % 100) / 100;
          const sy = ((k * 61) % 100) / 100;
          const drift = animating ? Math.sin(phase * 1.4 + k) * 3 : 0;
          const px = cx + (sx - 0.5) * (jarW - 26) + drift;
          const py = jarTop + jarR * 0.5 + sy * (jarBottom - jarTop - jarR * 0.62);
          ctx.globalAlpha = 0.28 + 0.32 * (airPct / 100);
          ctx.beginPath();
          ctx.arc(px, py, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        /* 悬挂的铃 */
        drawLine(cx, jarTop + 3, cx, bellCY - 24, cNeutral, 1.6, false, 0.65);
        const shiver = animating ? Math.sin(phase * 24) * (1.2 + pluck * 0.25) : 0;
        ctx.save();
        ctx.translate(shiver, 0);
        ctx.fillStyle = dark ? 'rgba(200,168,107,0.32)' : 'rgba(154,107,31,0.22)';
        ctx.strokeStyle = hi('pluck') ? cForce : cAcc;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bellCX - 14, bellCY - 14);
        ctx.quadraticCurveTo(bellCX - 24, bellCY + 18, bellCX - 30, bellCY + 26);
        ctx.lineTo(bellCX + 30, bellCY + 26);
        ctx.quadraticCurveTo(bellCX + 24, bellCY + 18, bellCX + 14, bellCY - 14);
        ctx.quadraticCurveTo(bellCX, bellCY - 27, bellCX - 14, bellCY - 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        /* 铃锤 */
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bellCX, bellCY - 5);
        ctx.lineTo(bellCX + (animating ? Math.sin(phase * 22) * 9 : 7), bellCY + 26);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bellCX + (animating ? Math.sin(phase * 22) * 9 : 7), bellCY + 28, 4, 0, Math.PI * 2);
        ctx.fillStyle = cAcc;
        ctx.fill();
        ctx.restore();
        hitsRef.current.push({ sym: 'pluck', x: bellCX, y: bellCY + 18, r: 30 });

        /* 抽气泵与软管 */
        const pumpX = width * 0.77;
        const pumpW = Math.min(width * 0.15, 110);
        const pumpH = Math.min(panelH * 0.26, 80);
        const pumpY = panelTop + panelH * 0.52;
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.moveTo(jarL + jarW, jarBottom - 3);
        ctx.bezierCurveTo(
          width * 0.67,
          jarBottom - 3,
          width * 0.68,
          pumpY + pumpH / 2,
          pumpX,
          pumpY + pumpH / 2
        );
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.12)' : 'rgba(63,62,58,0.07)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(pumpX, pumpY, pumpW, pumpH, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        /* 压力表 */
        const gaugeX = pumpX + pumpW * 0.32;
        const gaugeY = pumpY + pumpH * 0.36;
        const gaugeR = Math.min(15, pumpH * 0.25);
        ctx.save();
        ctx.fillStyle = dark ? '#111114' : '#FFFFFF';
        ctx.strokeStyle = cField;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(gaugeX, gaugeY, gaugeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const gAng = -Math.PI * 0.85 + (airPct / 100) * Math.PI * 1.4;
        ctx.beginPath();
        ctx.moveTo(gaugeX, gaugeY);
        ctx.lineTo(gaugeX + Math.cos(gAng) * gaugeR * 0.72, gaugeY + Math.sin(gAng) * gaugeR * 0.72);
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
        /* 抽气手柄 */
        const handleX = pumpX + pumpW * 0.74;
        const handleY = pumpY + pumpH * 0.54;
        drawLine(handleX, handleY, handleX + 12, handleY - 16, cNeutral, 2.2, false, 0.7);
        drawLabel(
          '抽气泵',
          pumpX + pumpW / 2,
          pumpY + pumpH + 15,
          cNeutral,
          false,
          'center',
          'middle',
          compact ? 9.5 : 10.5
        );

        /* 结论提示 */
        drawLabel(
          airPct <= 0.5 ? '真空：不能传声' : '空气越少，传声越弱',
          jarL + jarW / 2,
          panelBottom - 10,
          hi('air') ? cForce : airPct <= 0.5 ? cForce : cField,
          hi('air'),
          'center',
          'middle',
          compact ? 10 : 11.5,
          true
        );

        /* 底部 HUD */
        const hudY1 = height - hudH + (compact ? 12 : 14);
        const hudY2 = hudY1 + minFont * 1.5;
        drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
        drawLabel(
          `air=${airPct.toFixed(0)}%   听到：${hearText}`,
          margin,
          hudY1,
          hi('air') ? cForce : cEnergy,
          hi('air'),
          'left',
          'middle',
          minFont,
          true
        );
        drawLabel(
          '铃声仍在振动：声音传播需要介质，真空不能传声',
          margin,
          hudY2,
          cNeutral,
          false,
          'left',
          'middle',
          Math.max(9.5, minFont - 1),
          false
        );
        hitsRef.current.push({ sym: 'air', x: margin + 28, y: hudY1, r: 26 });
      } else {
        /* ================= 模式 1：钢尺振动与示波器 ================= */
        drawLabel(
          '钢尺振动与示波器',
          margin,
          titleY,
          cNeutral,
          false,
          'left',
          'middle',
          minFont
        );
        drawLabel(
          `L=${rulerLen.toFixed(1)}cm → f≈${fHz.toFixed(0)}Hz`,
          width - margin,
          titleY,
          hi('len') || hi('f') ? cForce : cKin,
          hi('len') || hi('f'),
          'right',
          'middle',
          minFont,
          true
        );
        hitsRef.current.push({ sym: 'mode', x: margin + 40, y: titleY, r: 32 });
        hitsRef.current.push({ sym: 'f', x: width - margin - 60, y: titleY, r: 40 });

        const tableY = panelTop + panelH * 0.40;
        const tableEdgeX = width * 0.29;
        const lenPx = rulerLen * clamp(width * 0.0105, 4.0, 7.0);
        const rulerY = tableY - 10;
        const rulerStart = tableEdgeX - 44;
        const rulerTipX = tableEdgeX + lenPx;

        /* 桌面与桌体 */
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.08)' : 'rgba(63,62,58,0.05)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(margin, tableY, tableEdgeX - margin, panelBottom - tableY - 8, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLine(margin, tableY, tableEdgeX, tableY, cNeutral, 2.4, false, 0.8);
        drawLabel('桌面', margin + 12, tableY + 18, cNeutral, false, 'left', 'middle', compact ? 9 : 10);

        /* 钢尺：固定段 + 振动段 */
        const omegaVis = 2 * Math.PI * clamp(fHz / 80, 0.7, 6);
        const tipOff = animating
          ? ampPx * Math.sin(phase * omegaVis)
          : phase > 0
            ? ampPx * Math.sin(phase * omegaVis)
            : ampPx * 0.28;
        ctx.save();
        ctx.strokeStyle = hi('len') ? cForce : cKin;
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 5;
        }
        ctx.beginPath();
        ctx.moveTo(rulerStart, rulerY);
        ctx.lineTo(tableEdgeX, rulerY);
        ctx.lineTo(tableEdgeX + lenPx * 0.5, rulerY + tipOff * 0.28);
        ctx.quadraticCurveTo(
          tableEdgeX + lenPx * 0.78,
          rulerY + tipOff * 0.72,
          rulerTipX,
          rulerY + tipOff
        );
        ctx.stroke();
        ctx.restore();

        /* 固定夹块 */
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(212,123,106,0.22)' : 'rgba(184,59,42,0.16)';
        ctx.strokeStyle = cAcc;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(tableEdgeX - 42, rulerY - 9, 24, 18, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLabel(
          '固定端',
          tableEdgeX - 30,
          rulerY + 22,
          cAcc,
          false,
          'center',
          'middle',
          compact ? 9 : 10
        );

        /* 拨动箭头 */
        const pluckX = tableEdgeX + lenPx * 0.88;
        const pluckY = rulerY - 28;
        drawArrow(pluckX, pluckY - 20, pluckX, pluckY + 4, hi('pluck') ? cForce : cEnergy, 1.8, 6);
        drawLabel(
          `拨动力 ${pluck}`,
          pluckX + 8,
          pluckY - 14,
          hi('pluck') ? cForce : cEnergy,
          hi('pluck'),
          'left',
          'middle',
          compact ? 9.5 : 10.5,
          true
        );
        hitsRef.current.push({ sym: 'len', x: tableEdgeX + lenPx * 0.42, y: rulerY, r: 30 });
        hitsRef.current.push({ sym: 'pluck', x: pluckX, y: pluckY, r: 28 });

        /* 示波器 */
        const scopeX = width * 0.56;
        const scopeY = panelTop + panelH * 0.11;
        const scopeW = width - margin - 6 - scopeX;
        const scopeH = panelH * 0.62;
        ctx.save();
        ctx.fillStyle = dark ? '#0E1413' : '#16201E';
        ctx.strokeStyle = hi('A') ? cForce : cNeutral;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(scopeX, scopeY, scopeW, scopeH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* 屏幕网格 */
        ctx.save();
        ctx.strokeStyle = 'rgba(160,200,190,0.16)';
        ctx.lineWidth = 1;
        for (let k = 1; k < 4; k++) {
          const gx = scopeX + (scopeW * k) / 4;
          ctx.beginPath();
          ctx.moveTo(gx, scopeY + 6);
          ctx.lineTo(gx, scopeY + scopeH - 6);
          ctx.stroke();
        }
        for (let k = 1; k < 4; k++) {
          const gy = scopeY + (scopeH * k) / 4;
          ctx.beginPath();
          ctx.moveTo(scopeX + 6, gy);
          ctx.lineTo(scopeX + scopeW - 6, gy);
          ctx.stroke();
        }
        ctx.restore();

        const centerY = scopeY + scopeH * 0.55;
        drawLine(scopeX + 8, centerY, scopeX + scopeW - 8, centerY, cNeutral, 1, true, 0.25);

        /* 波形 */
        const cycles = clamp(fHz / 50, 1, 8);
        const ampScreen = Math.min(ampPx, scopeH * 0.32);
        const wx0 = scopeX + 10;
        const wx1 = scopeX + scopeW - 10;
        const wavePhase = animating
          ? phase * omegaVis
          : phase > 0
            ? phase * omegaVis
            : 0;
        ctx.save();
        ctx.strokeStyle = hi('f') || hi('A') ? cForce : cField;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.shadowColor = cField;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        for (let s = 0; s <= 160; s++) {
          const u = s / 160;
          const px = wx0 + (wx1 - wx0) * u;
          const py =
            centerY -
            ampScreen * Math.sin(2 * Math.PI * cycles * u - wavePhase);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        /* 屏幕读数 */
        drawLabel(
          `f≈${fHz.toFixed(0)}Hz   A∝${pluck}`,
          scopeX + 10,
          scopeY + 15,
          hi('f') || hi('A') ? cForce : cField,
          hi('f') || hi('A'),
          'left',
          'middle',
          compact ? 9 : 10,
          true
        );
        drawLabel(
          '示波器',
          scopeX + scopeW / 2,
          scopeY + scopeH + 14,
          cNeutral,
          false,
          'center',
          'middle',
          compact ? 9.5 : 10.5
        );
        hitsRef.current.push({ sym: 'f', x: scopeX + scopeW / 2, y: centerY, r: 34 });
        hitsRef.current.push({ sym: 'A', x: wx1 - 20, y: centerY - ampScreen, r: 26 });

        /* 底部 HUD */
        const hudY1 = height - hudH + (compact ? 12 : 14);
        const hudY2 = hudY1 + minFont * 1.5;
        drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
        drawLabel(
          `L=${rulerLen.toFixed(1)}cm   f≈${fHz.toFixed(0)}Hz   pluck=${pluck.toFixed(0)}   A∝pluck`,
          margin,
          hudY1,
          hi('f') || hi('A') || hi('pluck') ? cForce : cEnergy,
          hi('f') || hi('A') || hi('pluck'),
          'left',
          'middle',
          minFont,
          true
        );
        drawLabel(
          '钢尺越短，振动越快，音调越高；拨动力越大，振幅越大，响度越大',
          margin,
          hudY2,
          cNeutral,
          false,
          'left',
          'middle',
          Math.max(9.5, minFont - 1),
          false
        );
        hitsRef.current.push({ sym: 'len', x: margin + 20, y: hudY1, r: 24 });
        hitsRef.current.push({ sym: 'pluck', x: margin + 165, y: hudY1, r: 26 });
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
    airPct,
    rulerLen,
    pluck,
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
      style={{
        touchAction: 'none',
        backgroundColor: surface === 'dark-window' ? '#09090B' : '#FFFFFF'
      }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="真空罩闹铃与钢尺示波器实验：空气含量、钢尺长度、拨动力、频率与振幅"
      />
    </div>
  );
};

export default ExpSoundVacuumLab;
