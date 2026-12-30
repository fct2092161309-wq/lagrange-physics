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

const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';

function supExp(n: number): string {
  const digits = Math.abs(n)
    .toString()
    .split('')
    .map((c) => SUP_DIGITS[Number(c)])
    .join('');
  return (n < 0 ? '⁻' : '') + digits;
}

/** 科学计数法显示，如 3.14×10⁻⁶ */
function formatSci(v: number): string {
  if (!Number.isFinite(v) || v <= 0) return '0';
  let exp = Math.floor(Math.log10(v));
  const mant = v / Math.pow(10, exp);
  let mantStr = mant.toFixed(2);
  if (Number(mantStr) >= 10) {
    exp += 1;
    mantStr = (mant / 10).toFixed(2);
  }
  return `${mantStr}×10${supExp(exp)}`;
}

/**
 * 测定金属的电阻率实验：dMm / lengthM / Rx / circuitMode（0 电流表外接 / 1 电流表内接）。
 * - 螺旋测微器读数（主尺 + 微分筒 50 分度，估读到 0.001 mm），播放时微分筒轻微转动
 * - 伏安法电路：电源 + 开关 + 滑动变阻器 + 电流表 + 电阻丝（米尺板与两个夹子），
 *   电压表按外接 / 内接切换拓扑，播放时电流点沿回路流动
 * - 系统误差面板：R真/R测 与 ρ真/ρ测 对比条、相对误差与结论、ρ = Rx·πd²/(4L)
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 d / L / Rx / rho / circuitMode / Rm 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpMetalResistivityLab: FC<LabRuntimeProps> = ({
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

  const dMm = clamp(asNumber(params.dMm, 0.4), 0.2, 1.2);
  const lengthM = clamp(asNumber(params.lengthM, 0.8), 0.4, 1.2);
  const Rx = clamp(asNumber(params.Rx, 20), 5, 60);
  const circuitMode = clamp(Math.round(asNumber(params.circuitMode, 0)), 0, 1);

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
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 物理量（表头常量固定） ---------- */
    const RV = 3000; // 电压表内阻 Ω
    const RA = 1; // 电流表内阻 Ω
    const I_WORK = 0.3; // 工作电流 A
    const S = (Math.PI * Math.pow(dMm * 1e-3, 2)) / 4;
    const rhoTrue = (Rx * S) / lengthM;
    const Rm = circuitMode === 0 ? (Rx * RV) / (Rx + RV) : Rx + RA;
    const rhoMeas = (Rm * S) / lengthM;
    const relErr = (Rm - Rx) / Rx;
    const uTrue = I_WORK * Rx;
    const iRead = circuitMode === 0 ? I_WORK + uTrue / RV : I_WORK;
    const uRead = circuitMode === 0 ? uTrue : uTrue + I_WORK * RA;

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
      const usableH = Math.max(120, contentBottom - padT);

      /* 三段布局：顶部螺旋测微器 ~28% / 中部电路 ~42% / 底部误差面板 ~30% */
      const micTop = padT;
      const micH = usableH * 0.28;
      const circuitTop = padT + usableH * 0.3;
      const circuitH = usableH * 0.4;
      const errTop = padT + usableH * 0.72;
      const errH = Math.max(40, contentBottom - errTop);

      /* ---------- 标题与模式徽章 ---------- */
      drawLabel('测定金属的电阻率', xL, titleY, cNeutral, false, 'left', titleSize);
      const modeHi = hi('circuitMode');
      drawLabel(
        `circuitMode=${circuitMode} · ${circuitMode === 0 ? '外接' : '内接'}`,
        xR,
        titleY,
        cField,
        modeHi,
        'right',
        titleSize,
        true
      );
      hitsRef.current.push({ sym: 'circuitMode', x: xR - 70, y: titleY, r: 36 });

      /* ---------- 螺旋测微器 ---------- */
      const dHi = hi('d');
      const axisY = micTop + micH * 0.52;
      drawLabel('螺旋测微器', xL, micTop + 6, cNeutral, dHi, 'left', compact ? 10.5 : 11);
      drawLabel(
        `d = ${dMm.toFixed(3)} mm`,
        xR,
        micTop + 6,
        cNeutral,
        dHi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      const anvilX = xL + trackW * 0.03;
      const sleeveX0 = xL + trackW * 0.24;
      const pxPerMm = (trackW * 0.3) / Math.max(1.2, dMm + 0.6);
      const thimbleLeft = sleeveX0 + clamp(dMm * pxPerMm + 8, 12, trackW * 0.36);
      const thimbleW = trackW * 0.15;
      const thimbleH = clamp(micH * 0.5, 18, 40);
      const sleeveH = clamp(micH * 0.3, 10, 22);
      const spindleFace = sleeveX0 - trackW * 0.05;
      const wireTh = clamp(dMm * 5, 1.5, 7);
      const mainReading = Math.floor(dMm / 0.5) * 0.5;
      const thimbleDiv = (dMm - mainReading) * 100; // 0..50 分度（含估读位）

      ctx.save();
      /* 测砧 */
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.25)' : 'rgba(63,62,58,0.18)';
      ctx.fillRect(anvilX - 7, axisY - micH * 0.18, 7, micH * 0.36);
      /* 被测金属丝 */
      ctx.strokeStyle = cField;
      ctx.lineWidth = wireTh;
      ctx.lineCap = 'round';
      if (dHi && dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(anvilX, axisY);
      ctx.lineTo(spindleFace, axisY);
      ctx.stroke();
      ctx.shadowBlur = 0;
      /* 测微螺杆 */
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.35)' : 'rgba(63,62,58,0.28)';
      ctx.fillRect(spindleFace, axisY - 3, sleeveX0 - spindleFace + 2, 6);
      /* 固定套筒（主尺） */
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = dHi ? 2.2 : 1.4;
      if (dHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.strokeRect(sleeveX0, axisY - sleeveH / 2, thimbleLeft - sleeveX0, sleeveH);
      ctx.shadowBlur = 0;
      /* 主尺基准线 */
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sleeveX0, axisY);
      ctx.lineTo(thimbleLeft, axisY);
      ctx.stroke();
      /* mm 刻线（上）与半毫米刻线（下），被微分筒遮挡部分不画 */
      ctx.font = `500 9px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxMM = Math.ceil(dMm + 0.6);
      for (let i = 0; i <= maxMM; i++) {
        const tx = sleeveX0 + 4 + i * pxPerMm;
        if (tx > thimbleLeft - 3) break;
        ctx.beginPath();
        ctx.moveTo(tx, axisY);
        ctx.lineTo(tx, axisY - 6);
        ctx.stroke();
        ctx.fillText(String(i), tx, axisY - 11);
        const hx = tx + pxPerMm / 2;
        if (hx <= thimbleLeft - 3) {
          ctx.beginPath();
          ctx.moveTo(hx, axisY);
          ctx.lineTo(hx, axisY + 5);
          ctx.stroke();
        }
      }
      ctx.restore();

      /* 微分筒：50 分度，播放时轻微转动 */
      const rot = Math.sin(elapsedRef.current * 1.4) * 0.3;
      const spacing = thimbleH / 11;
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.10)' : 'rgba(63,62,58,0.06)';
      ctx.fillRect(thimbleLeft, axisY - thimbleH / 2, thimbleW, thimbleH);
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = dHi ? 2.2 : 1.4;
      if (dHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.strokeRect(thimbleLeft, axisY - thimbleH / 2, thimbleW, thimbleH);
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.font = `500 9px ${CANVAS_FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const base = Math.round(thimbleDiv);
      for (let j = -6; j <= 6; j++) {
        const v = base + j;
        const y = axisY + (v - thimbleDiv + rot) * spacing;
        if (y < axisY - thimbleH / 2 + 2 || y > axisY + thimbleH / 2 - 2) continue;
        const wrapped = ((v % 50) + 50) % 50;
        const major = wrapped % 5 === 0;
        ctx.beginPath();
        ctx.moveTo(thimbleLeft, y);
        ctx.lineTo(thimbleLeft + (major ? 9 : 5), y);
        ctx.stroke();
        if (major) ctx.fillText(String(wrapped), thimbleLeft + 12, y);
      }
      /* 基准线指向当前分度 */
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(thimbleLeft - 6, axisY);
      ctx.lineTo(thimbleLeft + 3, axisY);
      ctx.stroke();
      /* 棘轮旋钮 */
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.22)' : 'rgba(63,62,58,0.16)';
      const ratchetX = thimbleLeft + thimbleW;
      const ratchetW = trackW * 0.035;
      ctx.fillRect(ratchetX, axisY - thimbleH * 0.22, ratchetW, thimbleH * 0.44);
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 1; k <= 3; k++) {
        const kx = ratchetX + (ratchetW * k) / 4;
        ctx.moveTo(kx, axisY - thimbleH * 0.22);
        ctx.lineTo(kx, axisY + thimbleH * 0.22);
      }
      ctx.stroke();
      ctx.restore();

      drawLabel(
        `主尺 ${mainReading.toFixed(1)} mm + 微分筒 ${thimbleDiv.toFixed(1)} × 0.01 mm（估读 0.001 mm）`,
        xL,
        micTop + micH - 4,
        cNeutral,
        false,
        'left',
        compact ? 10 : 10.5
      );
      hitsRef.current.push({
        sym: 'd',
        x: (sleeveX0 + thimbleLeft + thimbleW) / 2,
        y: axisY,
        r: Math.max(26, micH * 0.6)
      });
      hitsRef.current.push({ sym: 'd', x: xR - 52, y: micTop + 6, r: 26 });

      /* ---------- 伏安法电路 ---------- */
      const cxL = xL + trackW * 0.02;
      const cxR = xR - trackW * 0.02;
      const topY = circuitTop + circuitH * 0.42;
      const botY = circuitTop + circuitH * 0.9;
      const vY = circuitTop + circuitH * 0.16;
      const rMeter = clamp(circuitH * 0.11, 9, 17);

      const rhX0 = cxL + trackW * 0.05;
      const rhX1 = cxL + trackW * 0.24;
      const rhMid = (rhX0 + rhX1) / 2;
      const p1 = cxL + trackW * 0.33;
      const p2 = cxL + trackW * 0.6;
      const p3 = cxL + trackW * 0.82;
      const aX = (p2 + p3) / 2;
      const bx = cxL + trackW * 0.2;
      const sx = cxL + trackW * 0.55;

      drawLabel(
        'Rv = 3000 Ω · RA = 1 Ω',
        xL,
        circuitTop + circuitH * 0.06,
        cNeutral,
        false,
        'left',
        compact ? 10 : 10.5,
        true
      );

      /* 回路导线（留出元件缺口） */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cxL, botY);
      ctx.lineTo(cxL, topY);
      ctx.lineTo(rhX0, topY);
      ctx.moveTo(rhX1, topY);
      ctx.lineTo(p1, topY);
      ctx.moveTo(p2, topY);
      ctx.lineTo(aX - rMeter, topY);
      ctx.moveTo(aX + rMeter, topY);
      ctx.lineTo(cxR, topY);
      ctx.lineTo(cxR, botY);
      ctx.lineTo(bx + 10, botY);
      ctx.moveTo(bx - 10, botY);
      ctx.lineTo(cxL, botY);
      ctx.stroke();
      ctx.restore();

      /* 滑动变阻器 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(118,179,157,0.12)' : 'rgba(30,111,92,0.08)';
      ctx.fillRect(rhX0, topY - 5, rhX1 - rhX0, 10);
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(rhX0, topY - 5, rhX1 - rhX0, 10);
      ctx.restore();
      arrow(rhMid, topY - 20, rhMid, topY - 7, cField, 1.8, 6);
      drawLabel('滑动变阻器', rhMid, topY + 16, cNeutral, false, 'center', compact ? 10 : 10.5);

      /* 电源（长正短负） */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 4, botY - 12);
      ctx.lineTo(bx - 4, botY + 12);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(bx + 4, botY - 6);
      ctx.lineTo(bx + 4, botY + 6);
      ctx.stroke();
      ctx.restore();
      drawLabel('电源 E', bx, botY - 18, cNeutral, false, 'center', compact ? 10 : 10.5);

      /* 开关（闭合） */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.fillStyle = cField;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 12, botY);
      ctx.lineTo(sx - 12, botY - 4);
      ctx.lineTo(sx + 12, botY - 4);
      ctx.lineTo(sx + 12, botY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx - 12, botY, 2.4, 0, Math.PI * 2);
      ctx.arc(sx + 12, botY, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel('S（闭合）', sx, botY - 16, cNeutral, false, 'center', compact ? 10 : 10.5);

      /* 电阻丝：米尺板 + 两个夹子 */
      const rxHi = hi('Rx');
      const lHi = hi('L');
      const boardY = topY + 4;
      const boardH = clamp(circuitH * 0.09, 7, 12);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.08)' : 'rgba(63,62,58,0.05)';
      ctx.fillRect(p1 - 6, boardY, p2 - p1 + 12, boardH);
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 0; k <= 10; k++) {
        const kx = p1 + ((p2 - p1) * k) / 10;
        ctx.moveTo(kx, boardY + boardH - (k % 5 === 0 ? 6 : 3));
        ctx.lineTo(kx, boardY + boardH);
      }
      ctx.stroke();
      ctx.restore();
      /* 电阻丝本体 */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = rxHi ? 3.4 : 2.4;
      ctx.lineCap = 'round';
      if (rxHi && dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(p1, topY);
      ctx.lineTo(p2, topY);
      ctx.stroke();
      ctx.restore();
      /* 夹子 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.5)' : 'rgba(63,62,58,0.45)';
      ctx.fillRect(p1 - 3, topY - 7, 6, 14);
      ctx.fillRect(p2 - 3, topY - 7, 6, 14);
      ctx.restore();
      drawLabel('Rx', (p1 + p2) / 2, topY - 11, cNeutral, rxHi, 'center', compact ? 11.5 : 12, true);
      drawLabel(
        `L = ${lengthM.toFixed(2)} m`,
        (p1 + p2) / 2,
        boardY + boardH + 11,
        cNeutral,
        lHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'Rx', x: (p1 + p2) / 2, y: topY, r: 24 });
      hitsRef.current.push({ sym: 'L', x: (p1 + p2) / 2, y: boardY + boardH + 11, r: 24 });

      /* 电流表 A（串联在电阻丝之后） */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.10)' : 'rgba(63,62,58,0.06)';
      ctx.beginPath();
      ctx.arc(aX, topY, rMeter, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
      drawLabel('A', aX, topY, cNeutral, false, 'center', compact ? 11.5 : 12, true);
      drawLabel(
        `I = ${iRead.toFixed(3)} A`,
        aX,
        topY + rMeter + 13,
        cNeutral,
        false,
        'center',
        compact ? 10.5 : 11,
        true
      );

      /* 电压表 V：外接跨 Rx，内接跨 Rx + A */
      const vL = p1;
      const vR = circuitMode === 0 ? p2 : p3;
      const vCx = (vL + vR) / 2;
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(vL, topY);
      ctx.lineTo(vL, vY);
      ctx.lineTo(vCx - rMeter, vY);
      ctx.moveTo(vR, topY);
      ctx.lineTo(vR, vY);
      ctx.lineTo(vCx + rMeter, vY);
      ctx.stroke();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.10)' : 'rgba(63,62,58,0.06)';
      ctx.beginPath();
      ctx.arc(vCx, vY, rMeter, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      /* 节点 */
      ctx.fillStyle = cField;
      for (const nx of [p1, p2, p3]) {
        ctx.beginPath();
        ctx.arc(nx, topY, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawLabel('V', vCx, vY, cNeutral, false, 'center', compact ? 11.5 : 12, true);
      drawLabel(
        `U = ${uRead.toFixed(2)} V`,
        vCx + rMeter + 6,
        vY - 10,
        cNeutral,
        false,
        'left',
        compact ? 10.5 : 11,
        true
      );

      /* 电流点：播放时沿回路循环 */
      const hEdge = botY - topY;
      const wEdge = cxR - cxL;
      const perim = 2 * (hEdge + wEdge);
      const nDots = 12;
      ctx.save();
      ctx.fillStyle = cField;
      ctx.globalAlpha = 0.85;
      for (let k = 0; k < nDots; k++) {
        const s = (elapsedRef.current * 46 + (k * perim) / nDots) % perim;
        let px: number;
        let py: number;
        if (s < hEdge) {
          px = cxL;
          py = botY - s;
        } else if (s < hEdge + wEdge) {
          px = cxL + (s - hEdge);
          py = topY;
        } else if (s < hEdge + wEdge + hEdge) {
          px = cxR;
          py = topY + (s - hEdge - wEdge);
        } else {
          px = cxR - (s - hEdge - wEdge - hEdge);
          py = botY;
        }
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* ---------- 系统误差面板 ---------- */
      const rmHi = hi('Rm');
      const rhoHi = hi('rho');
      const colGap = compact ? 12 : 18;
      const colW = Math.max(80, (trackW - colGap) / 2);
      const g1x = xL;
      const g2x = xL + colW + colGap;
      const barH = clamp(errH * 0.075, 4, 9);
      const y0 = errTop + errH * 0.1;
      const y1 = errTop + errH * 0.3;
      const y2 = errTop + errH * 0.5;
      const errLineY = errTop + errH * 0.72;
      const formulaY = errTop + errH * 0.92;

      drawLabel('电阻 R 对比', g1x, y0, cNeutral, rmHi, 'left', compact ? 10.5 : 11);
      drawLabel('电阻率 ρ 对比', g2x, y0, cNeutral, rhoHi, 'left', compact ? 10.5 : 11);

      const drawCompareRow = (
        gx: number,
        y: number,
        label: string,
        frac: number,
        value: string,
        color: string,
        emphasized: boolean
      ) => {
        const labelW2 = compact ? 30 : 34;
        const valueW2 = compact ? 78 : 92;
        const barX = gx + labelW2;
        const barW = Math.max(24, colW - labelW2 - valueW2);
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.10)' : 'rgba(63,62,58,0.07)';
        ctx.fillRect(barX, y - barH / 2, barW, barH);
        ctx.globalAlpha = emphasized ? 1 : 0.82;
        ctx.fillStyle = color;
        if (emphasized && dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = 10;
        }
        ctx.fillRect(barX, y - barH / 2, barW * clamp(frac, 0, 1), barH);
        ctx.restore();
        drawLabel(label, gx, y, cNeutral, emphasized, 'left', compact ? 10.5 : 11);
        drawLabel(value, gx + colW, y, color, emphasized, 'right', compact ? 10.5 : 11, true);
      };

      const rMax = Math.max(Rx, Rm) * 1.06;
      drawCompareRow(g1x, y1, 'R真', Rx / rMax, `${Rx.toFixed(1)} Ω`, cNeutral, false);
      drawCompareRow(g1x, y2, 'R测', Rm / rMax, `${Rm.toFixed(2)} Ω`, cForce, rmHi);
      const rhoMax = Math.max(rhoTrue, rhoMeas) * 1.06;
      drawCompareRow(g2x, y1, 'ρ真', rhoTrue / rhoMax, formatSci(rhoTrue), cNeutral, rhoHi);
      drawCompareRow(g2x, y2, 'ρ测', rhoMeas / rhoMax, formatSci(rhoMeas), cForce, rhoHi);

      const errPct = relErr * 100;
      const conclusion =
        circuitMode === 0
          ? '外接：电压表分流 → R测偏小 → ρ测偏小'
          : '内接：电流表分压 → R测偏大 → ρ测偏大';
      drawLabel(
        `相对误差 = ${errPct > 0 ? '+' : ''}${errPct.toFixed(2)}% · ${conclusion}`,
        xL,
        errLineY,
        cForce,
        rmHi || rhoHi,
        'left',
        compact ? 10.5 : 11,
        true
      );
      drawLabel(
        `ρ = Rx·πd²/(4L) = ${formatSci(rhoTrue)} Ω·m`,
        xL,
        formulaY,
        cNeutral,
        rhoHi,
        'left',
        compact ? 10.5 : 11,
        true
      );

      /* ---------- 悬停热区 ---------- */
      hitsRef.current.push({
        sym: 'Rm',
        x: g1x + colW * 0.5,
        y: y2,
        r: Math.max(22, colW * 0.3)
      });
      hitsRef.current.push({
        sym: 'rho',
        x: g2x + colW * 0.5,
        y: (y1 + y2) / 2,
        r: Math.max(26, colW * 0.32)
      });
      hitsRef.current.push({ sym: 'rho', x: xL + 90, y: formulaY, r: 26 });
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
  }, [dMm, lengthM, Rx, circuitMode, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="测定金属电阻率实验：螺旋测微器读数、伏安法电路（外接/内接）与系统误差分析"
      />
    </div>
  );
};

export default ExpMetalResistivityLab;