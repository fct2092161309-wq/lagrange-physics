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

function rgba(hex: string, alpha: number): string {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** 匀加速启动阶段的固定加速度（m/s²），画布与原子一致 */
const CONST_ACCEL = 2;

/**
 * 机车两种启动方式实验：P（额定功率）/ f（阻力）/ m（质量）/ mode（0 恒功率 / 1 恒加速度）。
 * - 上方：流线车体、接触网与滚动轨道
 * - 下方：左 v-t 图像、右 F-v 图像，渐变曲线标注转折点 v1 与 vm=P/f
 * - 悬停 P / F / f / v / vm 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const VehicleStartupLab: FC<LabRuntimeProps> = ({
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

  const P = clamp(asNumber(params.P, 60000), 10000, 200000);
  const f = clamp(asNumber(params.f, 2000), 300, 8000);
  const m = clamp(asNumber(params.m, 2000), 600, 8000);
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
      hoverRef.current = null;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);
    const cField = semanticColor('field', surface);

    /* ── 物理量 ── */
    const vm = P / f;
    const Facc = f + m * CONST_ACCEL;
    const v1 = P / Facc;
    const t1 = v1 / CONST_ACCEL;
    const x1 = f / Facc;
    const xEnd = 0.955;
    const gOf = (xArg: number): number => -xArg - Math.log(Math.max(1e-9, 1 - xArg));
    const tConstPowerEnd = (m / f) * gOf(xEnd);
    const tEnd = mode === 1 ? t1 + (m / f) * (gOf(xEnd) - gOf(x1)) : tConstPowerEnd;
    const Ts = Math.max(tEnd, 0.55);
    const tChartMax = Ts * 1.05;
    const vTopVT = vm * 1.12;
    const FTop = mode === 1 ? Math.max(Facc, f) * 1.22 : f * 4.2;
    const vTopFV = vm * 1.1;

    const solveX = (targetG: number, xLow: number, xHigh: number): number => {
      let loV = xLow;
      let hiV = xHigh;
      for (let iter = 0; iter < 42; iter++) {
        const midV = (loV + hiV) / 2;
        if (gOf(midV) < targetG) loV = midV;
        else hiV = midV;
      }
      return (loV + hiV) / 2;
    };

    interface MotionState {
      v: number;
      F: number;
      a: number;
      power: number;
    }

    const stateAt = (tt: number): MotionState => {
      if (mode === 0) {
        if (tt <= 1e-5) {
          return { v: 0, F: Infinity, a: Infinity, power: P };
        }
        const gTarget = (tt * f) / m;
        const xMode0 = solveX(gTarget, 0, 0.9995);
        const vMode0 = xMode0 * vm;
        const fMode0 = P / Math.max(vMode0, 1e-6);
        return { v: vMode0, F: fMode0, a: (fMode0 - f) / m, power: P };
      }
      if (tt <= t1) {
        const vAccel = CONST_ACCEL * tt;
        return { v: vAccel, F: Facc, a: CONST_ACCEL, power: Facc * vAccel };
      }
      const targetG = gOf(x1) + ((tt - t1) * f) / m;
      const xSolved = solveX(targetG, x1, 0.9995);
      const vSolved = xSolved * vm;
      const fSolved = P / Math.max(vSolved, 1e-6);
      return { v: vSolved, F: fSolved, a: (fSolved - f) / m, power: P };
    };

    const distanceAt = (tt: number): number => {
      if (tt <= 0) return 0;
      const steps = 14;
      const dt = tt / steps;
      let sum = 0;
      for (let di = 0; di < steps; di++) {
        sum += stateAt((di + 0.5) * dt).v * dt;
      }
      return sum;
    };

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const rrPath = (rx: number, ry: number, rw: number, rh: number, rad: number) => {
      const r = Math.max(0, Math.min(rad, rw / 2, rh / 2));
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
      ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
      ctx.arcTo(rx, ry + rh, rx, ry, r);
      ctx.arcTo(rx, ry, rx + rw, ry, r);
      ctx.closePath();
    };

    const drawLabel = (
      text: string,
      lx: number,
      ly: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      mono = false,
      sizeOverride?: number,
      maxWidth?: number
    ) => {
      const minSize = compact ? 11.5 : 12;
      const fontSize = Math.max(sizeOverride ?? minSize, minSize);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${fontSize}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      const margin = 14;
      const limitW = Math.max(12, Math.min(width - margin * 2, maxWidth ?? width - margin * 2));
      let out = text;
      if (ctx.measureText(out).width > limitW) {
        let loTxt = 0;
        let hiTxt = out.length;
        while (loTxt < hiTxt) {
          const midTxt = Math.ceil((loTxt + hiTxt) / 2);
          if (ctx.measureText(`${out.slice(0, midTxt)}…`).width <= limitW) loTxt = midTxt;
          else hiTxt = midTxt - 1;
        }
        out = loTxt > 0 ? `${out.slice(0, loTxt)}…` : '';
      }
      const textW = ctx.measureText(out).width;
      let drawX = lx;
      if (align === 'left') drawX = clamp(lx, margin, Math.max(margin, width - margin - textW));
      else if (align === 'right') drawX = clamp(lx, margin + textW, Math.max(margin + textW, width - margin));
      else {
        const half = textW / 2;
        drawX = clamp(lx, margin + half, Math.max(margin + half, width - margin - half));
      }
      const drawY = clamp(ly, margin + fontSize / 2, Math.max(margin + fontSize / 2, height - margin - fontSize / 2));
      ctx.fillText(out, drawX, drawY);
      ctx.restore();
    };

    const pushHit = (sym: string, hx: number, hy: number, hr: number) => {
      hitsRef.current.push({ sym, x: hx, y: hy, r: hr });
    };

    let width = 640;
    let height = 400;

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 10 : 14;
      const padB = compact ? 10 : 12;
      const contentW = Math.max(120, width - padL - padR);
      const contentH = Math.max(120, height - padT - padB);

      const stripH = compact ? 42 : 52;
      const sceneTop = padT + stripH;
      const chartsH = Math.max(74, contentH * 0.41);
      const chartsTop = height - padB - chartsH;
      const sceneBottom = chartsTop - 6;
      const sceneH = Math.max(40, sceneBottom - sceneTop);

      /* ── 动画时间 ── */
      const cyc = elapsedRef.current % 5;
      const progress = clamp(cyc / 4.4, 0, 1);
      const tPhys = progress * Ts;
      const st = stateAt(tPhys);
      const vCur = st.v;
      const FCur = st.F;
      const inAccelPhase = mode === 1 && tPhys <= t1 + 1e-6;

      /* ── 顶部信息条 ── */
      const titleLine =
        mode === 0
          ? compact
            ? '恒功率启动'
            : '恒功率启动 · 恒功率段 F=P/v'
          : inAccelPhase
          ? compact
            ? '恒加速 · 匀加速段'
            : '恒加速度启动 · 匀加速段 a=2 m/s²'
          : compact
          ? '恒加速 · 恒功率段'
          : '恒加速度启动 · 恒功率段 F=P/v';
      drawLabel(
        titleLine,
        padL + 2,
        padT + 10,
        cKin,
        true,
        'left',
        false,
        compact ? 11.5 : 13,
        contentW * 0.6
      );
      drawLabel(
        `P = ${(P / 1000).toFixed(compact ? 0 : 1)} kW`,
        padL + contentW,
        padT + 10,
        hi('P') ? cEnergy : rgba(cEnergy, dark ? 0.95 : 0.9),
        hi('P'),
        'right',
        true,
        compact ? 11.5 : 12.5,
        contentW * 0.42
      );
      pushHit('P', padL + contentW - 28, padT + 10, 26);

      const fmtForce = (val: number): string => {
        if (!Number.isFinite(val)) return '∞';
        return val >= 10000 ? `${(val / 1000).toFixed(1)}k` : `${val.toFixed(0)}`;
      };
      const colW = contentW / 4;
      const row2Y = padT + (compact ? 29 : 33);
      const cols = [padL + 2, padL + colW + 2, padL + colW * 2 + 2, padL + colW * 3 + 2];
      const fText = compact ? `f=${(f / 1000).toFixed(1)}k` : `f = ${(f / 1000).toFixed(2)} kN`;
      const vmText = compact ? `vm=${vm.toFixed(1)}` : `vm = ${vm.toFixed(1)} m/s`;
      const vText = compact ? `v=${vCur.toFixed(1)}` : `v = ${vCur.toFixed(1)} m/s`;
      const FText = Number.isFinite(FCur)
        ? compact
          ? `F=${fmtForce(FCur)}`
          : `F = ${FCur.toFixed(0)} N`
        : compact
        ? 'F=∞'
        : 'F → ∞ (v→0)';
      drawLabel(fText, cols[0], row2Y, hi('f') ? cForce : rgba(cForce, dark ? 0.92 : 0.86), hi('f'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(vmText, cols[1], row2Y, hi('vm') ? cField : rgba(cField, dark ? 0.92 : 0.86), hi('vm'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(vText, cols[2], row2Y, hi('v') ? cKin : rgba(cKin, dark ? 0.92 : 0.86), hi('v'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(FText, cols[3], row2Y, hi('F') ? cAcc : rgba(cAcc, dark ? 0.92 : 0.86), hi('F'), 'left', true, compact ? 11.5 : 12, colW - 6);
      pushHit('f', cols[0] + 22, row2Y, 22);
      pushHit('vm', cols[1] + 22, row2Y, 22);
      pushHit('v', cols[2] + 22, row2Y, 22);
      pushHit('F', cols[3] + 22, row2Y, 22);

      /* ── 上方轨道场景 ── */
      const sceneGrad = ctx.createLinearGradient(0, sceneTop, 0, sceneBottom);
      sceneGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.06)' : 'rgba(37,99,235,0.04)');
      sceneGrad.addColorStop(1, dark ? 'rgba(13,148,136,0.05)' : 'rgba(13,148,136,0.03)');
      ctx.save();
      ctx.fillStyle = sceneGrad;
      rrPath(padL - 4, sceneTop - 4, contentW + 8, sceneH + 6, 10);
      ctx.fill();
      ctx.restore();

      const trackY = sceneBottom - clamp(sceneH * 0.14, 8, 18);
      const trainH = clamp(sceneH * 0.56, 24, 88);
      const trainLen = Math.min(clamp(trainH * 3.05, 64, 200), contentW * 0.46);
      const wheelR = Math.max(4, trainH * 0.14);
      const bodyBottom = trackY - wheelR * 0.9;
      const bodyTop = bodyBottom - trainH;
      const trainCx = padL + contentW * 0.46;
      const tLeft = trainCx - trainLen * 0.5;
      const tRight = trainCx + trainLen * 0.5;
      const catenaryY = clamp(
        bodyTop - clamp(trainH * 0.42, 14, 26),
        sceneTop + 6,
        Math.max(sceneTop + 8, bodyTop - 8)
      );
      const distance = distanceAt(tPhys);
      const scrollPx = (distance * 6.2) % 100000;

      /* 接触网导线 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.35 : 0.28);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL + 4, catenaryY);
      ctx.lineTo(width - padR - 4, catenaryY);
      ctx.stroke();
      /* 滚动电杆 */
      const poleGap = 86;
      const poleOffset = scrollPx % poleGap;
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.26 : 0.2);
      ctx.lineWidth = 1.2;
      for (let poleX = padL + 4 - poleOffset; poleX < width - padR; poleX += poleGap) {
        if (poleX < padL + 2) continue;
        ctx.beginPath();
        ctx.moveTo(poleX, catenaryY);
        ctx.lineTo(poleX, trackY - 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(poleX - 7, catenaryY + 2);
        ctx.lineTo(poleX, catenaryY + 6);
        ctx.lineTo(poleX + 7, catenaryY + 2);
        ctx.stroke();
      }
      ctx.restore();

      /* 轨道道砟与枕木 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(148,163,184,0.13)' : 'rgba(63,61,56,0.09)';
      rrPath(padL + 2, trackY - 2, contentW - 4, clamp(sceneH * 0.14, 9, 16), 4);
      ctx.fill();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.28 : 0.22);
      ctx.lineWidth = 1;
      const tieGap = 15;
      const tieOffset = scrollPx % tieGap;
      for (let tieX = padL + 4 - tieOffset; tieX < width - padR - 2; tieX += tieGap) {
        if (tieX < padL + 2) continue;
        ctx.beginPath();
        ctx.moveTo(tieX, trackY - 1);
        ctx.lineTo(tieX - 2.5, trackY + clamp(sceneH * 0.11, 7, 12));
        ctx.stroke();
      }
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.62 : 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padL + 2, trackY);
      ctx.lineTo(width - padR - 2, trackY);
      ctx.stroke();
      ctx.restore();

      /* 速度尾流 */
      const speedNorm = clamp(vCur / Math.max(vm, 0.1), 0, 1.1);
      if (vCur > 0.05) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let sidx = 0; sidx < 4; sidx++) {
          const streakY = bodyTop + trainH * (0.22 + sidx * 0.18);
          const streakLen = clamp((14 + speedNorm * 62) * (1 - sidx * 0.12), 10, 86);
          const sg = ctx.createLinearGradient(tLeft - streakLen, 0, tLeft, 0);
          sg.addColorStop(0, rgba(cKin, 0));
          sg.addColorStop(1, rgba(cKin, dark ? 0.55 : 0.38));
          ctx.strokeStyle = sg;
          ctx.lineWidth = sidx === 1 ? 2.4 : 1.4;
          ctx.beginPath();
          ctx.moveTo(tLeft - streakLen, streakY);
          ctx.lineTo(tLeft, streakY);
          ctx.stroke();
        }
        ctx.restore();
      }

      /* 前照灯光锥 */
      const headY = bodyTop + trainH * 0.5;
      const beamLen = clamp(trainLen * 0.55, 34, 120);
      const beamGrad = ctx.createLinearGradient(tRight, 0, tRight + beamLen, 0);
      beamGrad.addColorStop(0, rgba(cAcc, dark ? 0.4 : 0.26));
      beamGrad.addColorStop(1, rgba(cAcc, 0));
      ctx.save();
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(tRight - 3, headY);
      ctx.lineTo(tRight + beamLen, headY - trainH * 0.26);
      ctx.lineTo(tRight + beamLen, headY + trainH * 0.26);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      /* 受电弓 */
      ctx.save();
      ctx.strokeStyle = hi('v') ? cKin : rgba(cNeutral, dark ? 0.72 : 0.65);
      ctx.lineWidth = 1.4;
      ctx.lineJoin = 'round';
      const pantoBaseY = bodyTop + 1;
      const pantoTopY = catenaryY + 1;
      const pantoMidY = (pantoBaseY + pantoTopY) / 2;
      const pantoCx = tLeft + trainLen * 0.34;
      ctx.beginPath();
      ctx.moveTo(pantoCx - trainLen * 0.1, pantoBaseY);
      ctx.lineTo(pantoCx - trainLen * 0.02, pantoMidY);
      ctx.lineTo(pantoCx - trainLen * 0.09, pantoTopY);
      ctx.lineTo(pantoCx + trainLen * 0.09, pantoTopY);
      ctx.lineTo(pantoCx + trainLen * 0.02, pantoMidY);
      ctx.lineTo(pantoCx + trainLen * 0.1, pantoBaseY);
      ctx.stroke();
      ctx.restore();

      /* 流线车体 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('v') ? 20 : 12;
      }
      const bodyGrad = ctx.createLinearGradient(tLeft, bodyTop, tRight, bodyBottom);
      bodyGrad.addColorStop(0, rgba(cField, dark ? 0.58 : 0.42));
      bodyGrad.addColorStop(0.55, rgba(cKin, dark ? 0.42 : 0.28));
      bodyGrad.addColorStop(1, rgba(cField, dark ? 0.2 : 0.16));
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = hi('v') ? cKin : cField;
      ctx.lineWidth = hi('v') ? 2.8 : 2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(tLeft, bodyBottom);
      ctx.lineTo(tLeft, bodyTop + trainH * 0.36);
      ctx.quadraticCurveTo(tLeft + trainLen * 0.05, bodyTop, tLeft + trainLen * 0.2, bodyTop);
      ctx.lineTo(tLeft + trainLen * 0.68, bodyTop);
      ctx.bezierCurveTo(
        tLeft + trainLen * 0.88,
        bodyTop,
        tLeft + trainLen * 0.97,
        bodyTop + trainH * 0.34,
        tRight,
        bodyBottom
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 车身腰线 */
      ctx.save();
      ctx.strokeStyle = rgba(cKin, dark ? 0.85 : 0.72);
      ctx.lineWidth = Math.max(2, trainH * 0.06);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tLeft + trainLen * 0.03, bodyTop + trainH * 0.67);
      ctx.lineTo(tLeft + trainLen * 0.94, bodyTop + trainH * 0.67);
      ctx.stroke();
      ctx.restore();

      /* 车窗 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(6,10,18,0.72)' : 'rgba(255,255,255,0.85)';
      ctx.strokeStyle = rgba(cField, 0.75);
      ctx.lineWidth = 1;
      const winW = trainLen * 0.145;
      const winH = trainH * 0.29;
      const winY = bodyTop + trainH * 0.21;
      for (let widx = 0; widx < 4; widx++) {
        const wx = tLeft + trainLen * (0.16 + widx * 0.185);
        rrPath(wx, winY, winW, winH, Math.min(4, winH * 0.32));
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      /* 车头高光与车灯 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.38)' : 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tLeft + trainLen * 0.12, bodyTop + trainH * 0.1);
      ctx.lineTo(tLeft + trainLen * 0.62, bodyTop + trainH * 0.1);
      ctx.stroke();
      ctx.fillStyle = cAcc;
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.arc(tRight - trainLen * 0.045, headY, Math.max(2.2, trainH * 0.07), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 车轮 */
      const wheelAngle = distanceAt(tPhys) / Math.max(0.4, wheelR * 0.1) + elapsedRef.current * 1.5;
      ctx.save();
      for (let widx = 0; widx < 3; widx++) {
        const wheelX = tLeft + trainLen * (0.18 + widx * 0.29);
        const wheelY = trackY - wheelR * 0.85;
        ctx.fillStyle = dark ? 'rgba(4,8,15,0.92)' : 'rgba(40,40,38,0.9)';
        ctx.strokeStyle = rgba(cField, 0.85);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(wheelX, wheelY, wheelR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = rgba(cField, 0.9);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let sp = 0; sp < 4; sp++) {
          const sang = wheelAngle + (sp * Math.PI) / 4;
          ctx.moveTo(wheelX - Math.cos(sang) * wheelR * 0.6, wheelY - Math.sin(sang) * wheelR * 0.6);
          ctx.lineTo(wheelX + Math.cos(sang) * wheelR * 0.6, wheelY + Math.sin(sang) * wheelR * 0.6);
        }
        ctx.stroke();
      }
      ctx.restore();

      pushHit('v', trainCx, (bodyTop + bodyBottom) / 2, Math.max(26, trainLen * 0.45));

      /* ── 双坐标系图表 ── */
      const chartGap = compact ? 8 : 12;
      const chartW = Math.max(80, (contentW - chartGap) / 2);
      const chartH = chartsH;
      const leftBoxX = padL;
      const rightBoxX = padL + chartW + chartGap;

      const drawChartBox = (bx: number, by: number, bw: number, bh: number, title: string) => {
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(148,163,184,0.055)' : 'rgba(63,61,56,0.035)';
        rrPath(bx, by, bw, bh, 9);
        ctx.fill();
        ctx.strokeStyle = dark ? 'rgba(203,213,225,0.13)' : 'rgba(63,61,56,0.11)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        drawLabel(title, bx + 8, by + (compact ? 9 : 11), rgba(cNeutral, dark ? 0.85 : 0.78), false, 'left', false, compact ? 11.5 : 12);
      };

      /* ── 左图：v-t ── */
      drawChartBox(leftBoxX, chartsTop, chartW, chartH, 'v–t 图像');
      const vtX = leftBoxX + (compact ? 26 : 32);
      const vtY = chartsTop + (compact ? 18 : 22);
      const vtX2 = leftBoxX + chartW - 10;
      const vtY2 = chartsTop + chartH - (compact ? 15 : 18);
      const vtW = Math.max(36, vtX2 - vtX);
      const vtH = Math.max(26, vtY2 - vtY);
      const mapVT = (tt: number): number => vtX + (clamp(tt, 0, tChartMax) / tChartMax) * vtW;
      const mapVVT = (vVal: number): number => vtY2 - (clamp(vVal, 0, vTopVT) / vTopVT) * vtH;

      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.13 : 0.11);
      ctx.lineWidth = 1;
      for (let gi = 1; gi <= 3; gi++) {
        const gxPos = vtX + (vtW * gi) / 4;
        ctx.beginPath();
        ctx.moveTo(gxPos, vtY);
        ctx.lineTo(gxPos, vtY2);
        ctx.stroke();
      }
      for (let gj = 1; gj <= 2; gj++) {
        const gyPos = vtY2 - (vtH * gj) / 3;
        ctx.beginPath();
        ctx.moveTo(vtX, gyPos);
        ctx.lineTo(vtX2, gyPos);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.5);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(vtX, vtY);
      ctx.lineTo(vtX, vtY2);
      ctx.lineTo(vtX2, vtY2);
      ctx.stroke();
      ctx.restore();
      drawLabel('t/s', vtX2, vtY2 + 10, rgba(cNeutral, dark ? 0.78 : 0.7), false, 'right', true, 11.5);

      /* vm 渐近线 */
      ctx.save();
      ctx.strokeStyle = hi('vm') ? cField : rgba(cField, 0.85);
      ctx.lineWidth = hi('vm') ? 2.4 : 1.4;
      ctx.setLineDash([5, 4]);
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('vm') ? 10 : 4;
      }
      ctx.beginPath();
      ctx.moveTo(vtX, mapVVT(vm));
      ctx.lineTo(vtX2, mapVVT(vm));
      ctx.stroke();
      ctx.restore();
      drawLabel('vm', vtX2 - 2, mapVVT(vm) - 8, cField, hi('vm'), 'right', true, 11.5);
      pushHit('vm', vtX2 - 14, mapVVT(vm) - 8, 20);

      /* v-t 曲线（渐变描边 + 面积） */
      const vtCurvePts: { px: number; py: number }[] = [];
      if (mode === 0) {
        const nPts = 70;
        for (let ci = 0; ci <= nPts; ci++) {
          const xRatio = (xEnd * ci) / nPts;
          const tC = (m / f) * gOf(xRatio);
          vtCurvePts.push({ px: mapVT(tC), py: mapVVT(xRatio * vm) });
        }
      } else {
        const linePts = 12;
        for (let li = 0; li <= linePts; li++) {
          const tC = (t1 * li) / linePts;
          vtCurvePts.push({ px: mapVT(tC), py: mapVVT(CONST_ACCEL * tC) });
        }
        const nPts2 = 60;
        for (let ci2 = 1; ci2 <= nPts2; ci2++) {
          const xv2 = x1 + ((xEnd - x1) * ci2) / nPts2;
          const tC2 = t1 + (m / f) * (gOf(xv2) - gOf(x1));
          vtCurvePts.push({ px: mapVT(tC2), py: mapVVT(xv2 * vm) });
        }
      }

      if (vtCurvePts.length > 1) {
        /* 面积阴影 */
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(vtCurvePts[0].px, vtY2);
        for (const pt of vtCurvePts) ctx.lineTo(pt.px, pt.py);
        ctx.lineTo(vtCurvePts[vtCurvePts.length - 1].px, vtY2);
        ctx.closePath();
        const areaGrad = ctx.createLinearGradient(0, vtY, 0, vtY2);
        areaGrad.addColorStop(0, rgba(cKin, dark ? 0.26 : 0.18));
        areaGrad.addColorStop(1, rgba(cKin, 0));
        ctx.fillStyle = areaGrad;
        ctx.fill();
        ctx.restore();

        /* 渐变曲线 */
        ctx.save();
        const vtGrad = ctx.createLinearGradient(vtX, vtY2, vtX2, vtY);
        vtGrad.addColorStop(0, rgba(cKin, dark ? 0.7 : 0.8));
        vtGrad.addColorStop(0.55, cKin);
        vtGrad.addColorStop(1, cField);
        ctx.strokeStyle = vtGrad;
        ctx.lineWidth = hi('v') ? 3.2 : 2.3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = hi('v') ? 14 : 7;
        }
        ctx.beginPath();
        ctx.moveTo(vtCurvePts[0].px, vtCurvePts[0].py);
        for (let pi = 1; pi < vtCurvePts.length; pi++) {
          ctx.lineTo(vtCurvePts[pi].px, vtCurvePts[pi].py);
        }
        ctx.stroke();
        ctx.restore();
      }

      /* 转折点 v1（仅匀加速启动） */
      if (mode === 1) {
        const kinkX = mapVT(t1);
        const kinkY = mapVVT(v1);
        ctx.save();
        ctx.strokeStyle = rgba(cAcc, 0.6);
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(kinkX, kinkY);
        ctx.lineTo(kinkX, vtY2);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = cAcc;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(kinkX, kinkY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawLabel(`v₁=${v1.toFixed(1)}`, clamp(kinkX, vtX + 24, vtX2 - 24), kinkY - 10, cAcc, hi('v'), 'center', true, 11.5, vtW * 0.5);
        pushHit('v', kinkX, kinkY, 20);
      }

      /* 当前时刻游标 */
      if (tPhys > 0.002) {
        const curX = mapVT(Math.min(tPhys, tChartMax));
        const curY = mapVVT(vCur);
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.5 : 0.42);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(curX, vtY);
        ctx.lineTo(curX, vtY2);
        ctx.stroke();
        ctx.fillStyle = cKin;
        ctx.beginPath();
        ctx.arc(curX, curY, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        pushHit('v', curX, curY, 20);
      }
      drawLabel('v/(m/s)', vtX + 4, vtY + 9, cKin, hi('v'), 'left', true, 11.5, vtW * 0.5);

      /* ── 右图：F-v ── */
      drawChartBox(rightBoxX, chartsTop, chartW, chartH, 'F–v 图像');
      const fvX = rightBoxX + (compact ? 26 : 32);
      const fvY = chartsTop + (compact ? 18 : 22);
      const fvX2 = rightBoxX + chartW - 10;
      const fvY2 = chartsTop + chartH - (compact ? 15 : 18);
      const fvW = Math.max(36, fvX2 - fvX);
      const fvH = Math.max(26, fvY2 - fvY);
      const mapFV = (vVal: number): number => fvX + (clamp(vVal, 0, vTopFV) / vTopFV) * fvW;
      const mapFF = (ff: number): number => fvY2 - (clamp(ff, 0, FTop) / FTop) * fvH;

      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.13 : 0.11);
      ctx.lineWidth = 1;
      for (let gi2 = 1; gi2 <= 3; gi2++) {
        const gxPos2 = fvX + (fvW * gi2) / 4;
        ctx.beginPath();
        ctx.moveTo(gxPos2, fvY);
        ctx.lineTo(gxPos2, fvY2);
        ctx.stroke();
      }
      for (let gj2 = 1; gj2 <= 2; gj2++) {
        const gyPos2 = fvY2 - (fvH * gj2) / 3;
        ctx.beginPath();
        ctx.moveTo(fvX, gyPos2);
        ctx.lineTo(fvX2, gyPos2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.5);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(fvX, fvY);
      ctx.lineTo(fvX, fvY2);
      ctx.lineTo(fvX2, fvY2);
      ctx.stroke();
      ctx.restore();
      drawLabel('v/(m/s)', fvX2, fvY2 + 10, rgba(cNeutral, dark ? 0.78 : 0.7), false, 'right', true, 11.5);

      /* f 阻力水平线 */
      ctx.save();
      ctx.strokeStyle = hi('f') ? cForce : rgba(cForce, 0.85);
      ctx.lineWidth = hi('f') ? 2.4 : 1.5;
      ctx.setLineDash([5, 4]);
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = hi('f') ? 10 : 4;
      }
      ctx.beginPath();
      ctx.moveTo(fvX, mapFF(f));
      ctx.lineTo(fvX2, mapFF(f));
      ctx.stroke();
      ctx.restore();
      drawLabel('f', fvX2 - 2, mapFF(f) - 8, cForce, hi('f'), 'right', true, 11.5);
      pushHit('f', fvX2 - 14, mapFF(f) - 8, 20);

      /* vm 竖虚线 */
      ctx.save();
      ctx.strokeStyle = hi('vm') ? cField : rgba(cField, 0.85);
      ctx.lineWidth = hi('vm') ? 2.4 : 1.4;
      ctx.setLineDash([4, 4]);
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('vm') ? 10 : 4;
      }
      ctx.beginPath();
      ctx.moveTo(mapFV(vm), fvY);
      ctx.lineTo(mapFV(vm), fvY2);
      ctx.stroke();
      ctx.restore();
      drawLabel('vm', clamp(mapFV(vm), fvX + 14, fvX2 - 14), fvY + 9, cField, hi('vm'), 'center', true, 11.5);
      pushHit('vm', mapFV(vm), fvY + 9, 20);

      /* F(v) 曲线 */
      const fvCurvePts: { px: number; py: number }[] = [];
      if (mode === 0) {
        const vStartFV = Math.max(vm / 4.2, 0.0001);
        const nFv = 60;
        for (let fi = 0; fi <= nFv; fi++) {
          const vv2 = vStartFV + ((vTopFV - vStartFV) * fi) / nFv;
          fvCurvePts.push({ px: mapFV(vv2), py: mapFF(Math.min(P / vv2, FTop)) });
        }
      } else {
        const nLine = 8;
        for (let li2 = 0; li2 <= nLine; li2++) {
          const vv3 = (v1 * li2) / nLine;
          fvCurvePts.push({ px: mapFV(vv3), py: mapFF(Facc) });
        }
        const nHyp = 50;
        for (let hi2 = 1; hi2 <= nHyp; hi2++) {
          const vv4 = v1 + ((vTopFV - v1) * hi2) / nHyp;
          fvCurvePts.push({ px: mapFV(vv4), py: mapFF(P / vv4) });
        }
      }

      if (fvCurvePts.length > 1) {
        /* F 与 f 之间净力面积 */
        ctx.save();
        ctx.beginPath();
        let started = false;
        for (const pt of fvCurvePts) {
          if (pt.py < mapFF(f) - fvH) continue;
          if (!started) {
            ctx.moveTo(pt.px, pt.py);
            started = true;
          } else {
            ctx.lineTo(pt.px, pt.py);
          }
        }
        if (started) {
          const lastPt = fvCurvePts[fvCurvePts.length - 1];
          ctx.lineTo(lastPt.px, mapFF(f));
          ctx.lineTo(fvCurvePts[0].px, mapFF(f));
          ctx.closePath();
          ctx.fillStyle = rgba(cAcc, dark ? 0.2 : 0.12);
          ctx.fill();
        }
        ctx.restore();

        ctx.save();
        const fvGrad = ctx.createLinearGradient(fvX, fvY2, fvX2, fvY);
        fvGrad.addColorStop(0, rgba(cAcc, dark ? 0.72 : 0.82));
        fvGrad.addColorStop(0.55, cAcc);
        fvGrad.addColorStop(1, cForce);
        ctx.strokeStyle = fvGrad;
        ctx.lineWidth = hi('F') ? 3.2 : 2.3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = hi('F') ? 14 : 7;
        }
        ctx.beginPath();
        ctx.moveTo(fvCurvePts[0].px, fvCurvePts[0].py);
        for (let pi2 = 1; pi2 < fvCurvePts.length; pi2++) {
          ctx.lineTo(fvCurvePts[pi2].px, fvCurvePts[pi2].py);
        }
        ctx.stroke();
        ctx.restore();
      }

      /* F=P/v 标注 */
      const pvLabelX = mapFV(vm * 0.55);
      const pvLabelY = mapFF(Math.min(P / Math.max(vm * 0.55, 0.01), FTop * 0.92));
      drawLabel(
        'F=P/v',
        pvLabelX,
        pvLabelY - 8,
        cEnergy,
        hi('P'),
        'center',
        true,
        11.5,
        fvW * 0.6
      );
      pushHit('P', pvLabelX, pvLabelY - 8, 22);

      /* 转折点 (v1, F) */
      if (mode === 1) {
        const kX = mapFV(v1);
        const kY = mapFF(Facc);
        ctx.save();
        ctx.fillStyle = cAcc;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(kX, kY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawLabel(`v₁=${v1.toFixed(1)}`, clamp(kX, fvX + 24, fvX2 - 24), kY - 10, cAcc, hi('F'), 'center', true, 11.5, fvW * 0.55);
        pushHit('F', kX, kY, 20);
      }

      /* 平衡点 (vm, f) */
      ctx.save();
      ctx.fillStyle = cEnergy;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.arc(mapFV(vm), mapFF(f), 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      pushHit('vm', mapFV(vm), mapFF(f), 18);

      /* 当前状态游标 */
      if (vCur > 0.01 && Number.isFinite(FCur) && FCur <= FTop * 1.02) {
        const curFx = mapFV(Math.min(vCur, vTopFV));
        const curFy = mapFF(FCur);
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.5 : 0.42);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(curFx, fvY);
        ctx.lineTo(curFx, fvY2);
        ctx.stroke();
        ctx.fillStyle = cAcc;
        ctx.beginPath();
        ctx.arc(curFx, curFy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        pushHit('F', curFx, curFy, 20);
        pushHit('v', curFx, curFy, 20);
      }
      drawLabel('F/N', fvX + 4, fvY + 9, cAcc, hi('F'), 'left', true, 11.5, fvW * 0.5);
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

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      let best: string | null = null;
      let bestDist = Infinity;
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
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

    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const tick = (now: number) => {
      if (stopped) return;
      if (lastTs == null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dt;
      draw();
      raf = requestAnimationFrame(tick);
    };

    canvas.addEventListener('pointermove', onPointerMove);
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
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [P, f, m, mode, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="机车两种启动方式实验：恒功率启动与恒加速度启动的 v-t 与 F-v 图像"
      />
    </div>
  );
};

export default VehicleStartupLab;
