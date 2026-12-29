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

interface DragState {
  active: boolean;
  pointerId: number;
  kind: 'none' | 'E' | 'R';
  lastX: number;
  lastY: number;
  value: number;
}

interface HandleGeom {
  kind: 'none' | 'E' | 'R';
  x: number;
  y: number;
  r: number;
  ePerPx: number;
  rPerPx: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const v = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(v) ? v : fallback;
}

function rgba(hex: string, alpha: number): string {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const SUP_DIGITS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
function supNum(num: number): string {
  return String(num)
    .split('')
    .map((ch) => (ch === '-' ? '⁻' : SUP_DIGITS[Number(ch)] ?? ch))
    .join('');
}

function fmtSci(v: number, digits = 2): string {
  if (!Number.isFinite(v)) return '—';
  const abs = Math.abs(v);
  if (abs === 0) return '0';
  if (abs >= 10000 || abs < 0.01) {
    const exp = Math.floor(Math.log10(abs));
    const mant = v / Math.pow(10, exp);
    return `${mant.toFixed(digits)}×10${supNum(exp)}`;
  }
  return v.toFixed(digits);
}

/**
 * 速度选择器与回旋加速器实验
 * 参数：E（V/m）/ B（T）/ R（m）/ mode（0 速度选择器 / 1 回旋加速器）
 * - mode=0：平行板间 E 向下、B 垂直纸面向里，发光粒子束满足 qE=qvB 时直线通过，v=E/B；
 *   v<E/B 向下偏、v>E/B 向上偏；画布上可直接竖向拖动电场手柄改变 E。
 * - mode=1：D 形盒内螺旋加速，半径 r=mv/(qB)、最大动能 Ekmax=q²B²R²/(2m)；
 *   画布上可直接横向拖动 R 半径手柄改变 D 形盒半径。
 * 悬停 E / B / v / R / Ek 触发 onHoverSymbol。
 */
export const VelocitySelectorCyclotronLab: FC<LabRuntimeProps> = ({
  params,
  surface,
  isPlaying,
  resetSignal,
  active,
  highlightedSymbol,
  onHoverSymbol,
  onParamChange,
  compact = false
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef(0);
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);
  const dragRef = useRef<DragState>({ active: false, pointerId: -1, kind: 'none', lastX: 0, lastY: 0, value: 0 });
  const geomRef = useRef<HandleGeom>({ kind: 'none', x: 0, y: 0, r: 16, ePerPx: 60, rPerPx: 0.003 });

  const E = clamp(asNumber(params.E, 2000), 500, 5000);
  const B = clamp(asNumber(params.B, 0.2), 0.05, 0.6);
  const R = clamp(asNumber(params.R, 0.6), 0.2, 1.2);
  const mode = Math.round(clamp(asNumber(params.mode, 0), 0, 1));

  /* 物理常量：质子 q=1.6e-19 C, m=1.67e-27 kg */
  const PROTON_Q = 1.6e-19;
  const PROTON_M = 1.67e-27;
  const vSelect = E / B;
  const ekMaxJ = (PROTON_Q * PROTON_Q * B * B * R * R) / (2 * PROTON_M);
  const ekMaxMeV = ekMaxJ / 1.602e-13;
  const vMax = (PROTON_Q * B * R) / PROTON_M;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      dragRef.current.active = false;
      dragRef.current.kind = 'none';
      hoverRef.current = null;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);
    const cField = semanticColor('field', surface);

    const hi = (sym: string): boolean => highlightedSymbol === sym || hoverRef.current === sym;

    const arrow = (
      ax1: number,
      ay1: number,
      ax2: number,
      ay2: number,
      color: string,
      lw: number,
      head = 6
    ) => {
      const ang = Math.atan2(ay2 - ay1, ax2 - ax1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax2, ay2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax2, ay2);
      ctx.lineTo(ax2 - head * Math.cos(ang - 0.42), ay2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(ax2 - head * Math.cos(ang + 0.42), ay2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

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

    let width = 640;
    let height = 400;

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
        let lo = 0;
        let hiIdx = out.length;
        while (lo < hiIdx) {
          const mid = Math.ceil((lo + hiIdx) / 2);
          if (ctx.measureText(`${out.slice(0, mid)}…`).width <= limitW) lo = mid;
          else hiIdx = mid - 1;
        }
        out = lo > 0 ? `${out.slice(0, lo)}…` : '';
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

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 12 : 16;
      const padB = compact ? 10 : 14;
      const contentW = Math.max(120, width - padL - padR);
      const contentH = Math.max(120, height - padT - padB);

      const stripH = compact ? 40 : 46;
      const row2Y = padT + (compact ? 27 : 30);
      const sceneTop = padT + stripH;
      const sceneH = Math.max(100, contentH - stripH);
      const sceneX = padL - 2;
      const sceneY = sceneTop;
      const sceneW = contentW + 4;

      const colW = contentW / 3;
      const col1X = padL + 2;
      const col2X = padL + colW + 2;
      const col3X = padL + colW * 2 + 2;

      /* ── 场景背景微光 ── */
      const sceneGrad = ctx.createLinearGradient(0, sceneY, 0, sceneY + sceneH);
      sceneGrad.addColorStop(0, dark ? 'rgba(45,212,191,0.06)' : 'rgba(13,148,136,0.045)');
      sceneGrad.addColorStop(1, dark ? 'rgba(96,165,250,0.03)' : 'rgba(37,99,235,0.02)');
      ctx.save();
      ctx.fillStyle = sceneGrad;
      rrPath(sceneX, sceneY, sceneW, sceneH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const centerY = sceneY + sceneH * 0.54;

      /* ── 顶部第一行：模式与关键读数 ── */
      const modeText = mode === 0 ? '速度选择器 · qE = qvB → v = E/B' : '回旋加速器 · r = mv/(qB) · Ekmax = q²B²R²/(2m)';
      drawLabel(
        modeText,
        padL + 2,
        padT + 9,
        mode === 0 ? cField : cEnergy,
        true,
        'left',
        false,
        compact ? 11.5 : 12.5,
        contentW * 0.66
      );
      drawLabel(
        mode === 0 ? `v = ${fmtSci(vSelect, 2)} m/s` : `Ekmax = ${ekMaxMeV.toFixed(3)} MeV`,
        padL + contentW,
        padT + 9,
        mode === 0 ? cKin : cEnergy,
        mode === 0 ? hi('v') : hi('Ek'),
        'right',
        true,
        compact ? 11.5 : 12.5,
        contentW * 0.34
      );
      if (mode === 0) pushHit('v', padL + contentW - 30, padT + 9, 28);
      else pushHit('Ek', padL + contentW - 34, padT + 9, 30);

      if (mode === 0) {
        /* ══════════════ 模式 0：速度选择器 ══════════════ */
        const plateLeft = sceneX + sceneW * 0.17;
        const plateRight = sceneX + sceneW * 0.84;
        const plateW = plateRight - plateLeft;
        const gapHalf = clamp(sceneH * 0.20, 36, 74);
        const plateTopY = centerY - gapHalf;
        const plateBotY = centerY + gapHalf;
        const plateThick = clamp(sceneH * 0.045, 10, 16);
        const sourceX = sceneX + sceneW * 0.065;
        const exitX = sceneX + sceneW * 0.935;

        /* 平行极板 */
        const drawPlate = (py: number, topPlate: boolean) => {
          const plateHi = hi('E');
          ctx.save();
          if (dark) {
            ctx.shadowColor = cAcc;
            ctx.shadowBlur = plateHi ? 16 : 6;
          }
          const pg = ctx.createLinearGradient(0, py - plateThick / 2, 0, py + plateThick / 2);
          pg.addColorStop(0, rgba(cAcc, dark ? 0.52 : 0.34));
          pg.addColorStop(1, rgba(cAcc, dark ? 0.24 : 0.16));
          ctx.fillStyle = pg;
          ctx.strokeStyle = rgba(cAcc, plateHi ? 0.95 : 0.62);
          ctx.lineWidth = plateHi ? 2 : 1.2;
          rrPath(plateLeft, py - plateThick / 2, plateW, plateThick, plateThick / 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          /* 极板符号 */
          const symText = topPlate ? '+' : '−';
          const count = Math.max(3, Math.round(plateW / 70));
          for (let sIdx = 0; sIdx < count; sIdx++) {
            const sx = plateLeft + (plateW * (sIdx + 0.5)) / count;
            drawLabel(symText, sx, py, rgba(cAcc, dark ? 0.95 : 0.8), plateHi, 'center', true, compact ? 11 : 12);
          }
        };
        drawPlate(plateTopY, true);
        drawPlate(plateBotY, false);

        /* 电场箭头（+ 板 → − 板，向下） */
        const eCount = Math.max(4, Math.floor(plateW / 56));
        for (let eIdx = 0; eIdx < eCount; eIdx++) {
          const ex = plateLeft + (plateW * (eIdx + 0.5)) / eCount;
          const eAlpha = hi('E') ? 0.95 : dark ? 0.48 : 0.42;
          ctx.save();
          if (dark) {
            ctx.shadowColor = cAcc;
            ctx.shadowBlur = hi('E') ? 10 : 4;
          }
          arrow(ex, plateTopY + plateThick * 0.7, ex, plateBotY - plateThick * 0.7, rgba(cAcc, eAlpha), hi('E') ? 2.2 : 1.4, 5);
          ctx.restore();
        }

        /* 磁场符号 ×（垂直纸面向里） */
        const bCols = Math.max(3, Math.floor(plateW / 62));
        const bRows = 4;
        for (let rowIdx = 0; rowIdx < bRows; rowIdx++) {
          for (let colIdx = 0; colIdx < bCols; colIdx++) {
            const bx = plateLeft + (plateW * (colIdx + 0.5)) / bCols;
            const by = plateTopY + ((plateBotY - plateTopY) * (rowIdx + 0.5)) / bRows;
            const bAlpha = hi('B') ? 0.92 : dark ? 0.42 : 0.38;
            const bs = hi('B') ? 4.2 : 3.2;
            ctx.save();
            ctx.strokeStyle = rgba(cField, bAlpha);
            ctx.lineWidth = hi('B') ? 1.9 : 1.3;
            ctx.lineCap = 'round';
            if (dark) {
              ctx.shadowColor = cField;
              ctx.shadowBlur = hi('B') ? 8 : 0;
            }
            ctx.beginPath();
            ctx.moveTo(bx - bs, by - bs);
            ctx.lineTo(bx + bs, by + bs);
            ctx.moveTo(bx + bs, by - bs);
            ctx.lineTo(bx - bs, by + bs);
            ctx.stroke();
            ctx.restore();
          }
        }

        /* 筛选失败的两束暗粒子（慢束下偏 / 快束上偏） */
        const drawDeflected = (dirY: number, color: string, label: string) => {
          ctx.save();
          ctx.strokeStyle = rgba(color, dark ? 0.45 : 0.34);
          ctx.lineWidth = 1.5;
          ctx.setLineDash([6, 5]);
          if (dark) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 5;
          }
          ctx.beginPath();
          ctx.moveTo(sourceX, centerY);
          ctx.bezierCurveTo(
            plateLeft,
            centerY,
            plateLeft + plateW * 0.42,
            centerY + dirY * gapHalf * 0.9,
            exitX,
            centerY + dirY * gapHalf * 0.72
          );
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
          drawLabel(
            label,
            exitX - 10,
            centerY + dirY * gapHalf * 0.86,
            rgba(color, dark ? 0.75 : 0.68),
            false,
            'right',
            true,
            compact ? 11 : 11.5,
            plateW * 0.34
          );
        };
        drawDeflected(1, cForce, 'v < E/B');
        drawDeflected(-1, cEnergy, 'v > E/B');

        /* 选中的直线粒子束 */
        const beamHi = hi('v');
        const beamGrad = ctx.createLinearGradient(sourceX, 0, exitX, 0);
        beamGrad.addColorStop(0, rgba(cKin, 0));
        beamGrad.addColorStop(0.12, rgba(cKin, dark ? 0.85 : 0.7));
        beamGrad.addColorStop(0.88, rgba(cKin, dark ? 0.85 : 0.7));
        beamGrad.addColorStop(1, rgba(cKin, 0));
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = beamHi ? 18 : 10;
        }
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = beamHi ? 3.2 : 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sourceX, centerY);
        ctx.lineTo(exitX, centerY);
        ctx.stroke();
        ctx.restore();

        /* 发光粒子（静止态也分布展示，播放态向前流动） */
        const particleCount = 9;
        const flow = isPlaying ? elapsedRef.current * 0.32 : 0.18;
        for (let pIdx = 0; pIdx < particleCount; pIdx++) {
          const frac = ((pIdx / particleCount + flow) % 1 + 1) % 1;
          const px = sourceX + (exitX - sourceX) * frac;
          const pulse = 0.72 + 0.28 * Math.sin(pIdx * 1.7 + (isPlaying ? elapsedRef.current * 5 : 1.2));
          const rad = (beamHi ? 3.4 : 2.6) * pulse;
          ctx.save();
          ctx.fillStyle = dark ? 'rgba(191,219,254,0.95)' : 'rgba(37,99,235,0.9)';
          ctx.shadowColor = cKin;
          ctx.shadowBlur = dark ? 12 : 4;
          ctx.beginPath();
          ctx.arc(px, centerY, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        /* 受力平衡示意（选中粒子：电场力向下、洛伦兹力向上） */
        const insetX = plateLeft + plateW * 0.57;
        const insetHalf = clamp(sceneH * 0.1, 18, 26);
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.72)' : 'rgba(255,255,255,0.86)';
        ctx.strokeStyle = rgba(cKin, dark ? 0.55 : 0.42);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(insetX, centerY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.save();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 6;
        }
        arrow(insetX, centerY + 7, insetX, centerY + 7 + insetHalf, cAcc, 1.8, 5);
        ctx.restore();
        ctx.save();
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 6;
        }
        arrow(insetX, centerY - 7, insetX, centerY - 7 - insetHalf, cField, 1.8, 5);
        ctx.restore();
        drawLabel('qE', insetX + 10, centerY + insetHalf * 0.72, rgba(cAcc, 0.95), hi('E'), 'left', true, compact ? 11 : 11.5);
        drawLabel('qvB', insetX + 10, centerY - insetHalf * 0.72, rgba(cField, 0.95), hi('B'), 'left', true, compact ? 11 : 11.5);

        /* 入口源与出口准直缝 */
        ctx.save();
        const srcGrad = ctx.createRadialGradient(sourceX, centerY, 1, sourceX, centerY, 16);
        srcGrad.addColorStop(0, rgba(cKin, dark ? 0.9 : 0.75));
        srcGrad.addColorStop(1, rgba(cKin, 0));
        ctx.fillStyle = srcGrad;
        ctx.beginPath();
        ctx.arc(sourceX, centerY, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.6 : 0.5);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sourceX, centerY - 14);
        ctx.lineTo(sourceX, centerY + 14);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(exitX, centerY - 11);
        ctx.lineTo(exitX, centerY + 11);
        ctx.strokeStyle = rgba(cKin, 0.8);
        ctx.stroke();
        ctx.restore();
        drawLabel('源', sourceX, centerY + 24, rgba(cNeutral, dark ? 0.8 : 0.72), false, 'center', false, compact ? 11 : 11.5);

        /* 符号标签 E / B / v */
        drawLabel('E ↓', plateLeft + 6, plateTopY - 13, hi('E') ? cAcc : rgba(cAcc, 0.95), hi('E'), 'left', true, compact ? 11.5 : 12);
        drawLabel('B × 向里', plateLeft + 6, plateBotY + 15, hi('B') ? cField : rgba(cField, 0.95), hi('B'), 'left', true, compact ? 11.5 : 12);
        drawLabel('v = E/B', (sourceX + exitX) / 2, centerY - 12, hi('v') ? cKin : rgba(cKin, 0.95), hi('v'), 'center', true, compact ? 11.5 : 12);
        pushHit('v', (sourceX + exitX) / 2, centerY - 12, 26);
        pushHit('v', (sourceX + exitX) * 0.5, centerY, 34);
        pushHit('E', plateLeft + 24, plateTopY - 12, 24);
        pushHit('E', plateLeft + plateW * 0.5, plateTopY, plateThick + 10);
        pushHit('E', insetX, centerY + insetHalf * 0.7, 20);
        pushHit('B', plateLeft + 38, plateBotY + 15, 26);
        pushHit('B', plateLeft + plateW * 0.5, centerY, gapHalf);
        pushHit('B', insetX, centerY - insetHalf * 0.7, 20);

        /* 可拖动 E 手柄：贴在顶板上方，竖向拖动改变 E */
        const handleX = plateRight - 30;
        const handleY = plateTopY - plateThick * 0.5 - 13;
        geomRef.current = {
          kind: 'E',
          x: handleX,
          y: handleY,
          r: 15,
          ePerPx: 60,
          rPerPx: 0.003
        };
        const handleHi = hi('E') || dragRef.current.kind === 'E';
        ctx.save();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = handleHi ? 14 : 6;
        }
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.88)' : 'rgba(255,255,255,0.94)';
        ctx.strokeStyle = handleHi ? cAcc : rgba(cAcc, 0.72);
        ctx.lineWidth = handleHi ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.arc(handleX, handleY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = handleHi ? cAcc : rgba(cAcc, 0.86);
        ctx.beginPath();
        ctx.moveTo(handleX - 3.5, handleY - 1.5);
        ctx.lineTo(handleX, handleY - 5);
        ctx.lineTo(handleX + 3.5, handleY - 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(handleX - 3.5, handleY + 1.5);
        ctx.lineTo(handleX, handleY + 5);
        ctx.lineTo(handleX + 3.5, handleY + 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawLabel('拖动改 E', handleX - 16, handleY, rgba(cNeutral, dark ? 0.78 : 0.66), false, 'right', false, compact ? 11 : 11.5, plateW * 0.32);
        pushHit('E', handleX, handleY, 24);

        /* 顶部第二行读数：E / B / v */
        drawLabel(
          compact ? `E=${E.toFixed(0)}` : `E = ${E.toFixed(0)} V/m`,
          col1X,
          row2Y,
          hi('E') ? cAcc : rgba(cAcc, 0.95),
          hi('E'),
          'left',
          true,
          compact ? 11.5 : 12.5,
          colW - 6
        );
        drawLabel(
          compact ? `B=${B.toFixed(2)}` : `B = ${B.toFixed(2)} T`,
          col2X,
          row2Y,
          hi('B') ? cField : rgba(cField, 0.95),
          hi('B'),
          'left',
          true,
          compact ? 11.5 : 12.5,
          colW - 6
        );
        drawLabel(
          compact ? `v=${fmtSci(vSelect, 1)}` : `v = ${fmtSci(vSelect, 2)} m/s`,
          col3X,
          row2Y,
          hi('v') ? cKin : rgba(cKin, 0.95),
          hi('v'),
          'left',
          true,
          compact ? 11.5 : 12.5,
          colW - 6
        );
        pushHit('E', col1X + 26, row2Y, 24);
        pushHit('B', col2X + 26, row2Y, 24);
        pushHit('v', col3X + 30, row2Y, 26);
      } else {
        /* ══════════════ 模式 1：回旋加速器 ══════════════ */
        const cx = sceneX + sceneW * 0.5;
        const cy = sceneY + sceneH * 0.52;
        const maxRpx = Math.min(sceneH * 0.40, sceneW * 0.255);
        const minRpx = maxRpx * 0.36;
        const ratioR = (R - 0.2) / 1.0;
        const deeR = minRpx + (maxRpx - minRpx) * ratioR;
        const gapHalf = clamp(deeR * 0.04, 4.5, 8);

        /* D 形盒轮廓 */
        const drawDee = (sign: number) => {
          const edgeX = cx + sign * gapHalf;
          const deeHi = hi('B');
          ctx.save();
          if (dark) {
            ctx.shadowColor = cField;
            ctx.shadowBlur = deeHi ? 16 : 7;
          }
          const fillG = ctx.createLinearGradient(cx - deeR, cy - deeR, cx + deeR, cy + deeR);
          fillG.addColorStop(0, rgba(cField, dark ? 0.16 : 0.10));
          fillG.addColorStop(1, rgba(cField, dark ? 0.05 : 0.03));
          ctx.fillStyle = fillG;
          ctx.strokeStyle = rgba(cField, deeHi ? 0.95 : 0.68);
          ctx.lineWidth = deeHi ? 2.4 : 1.7;
          ctx.beginPath();
          if (sign > 0) {
            ctx.moveTo(edgeX, cy - deeR);
            ctx.arc(edgeX, cy, deeR, -Math.PI / 2, Math.PI / 2, false);
            ctx.closePath();
          } else {
            ctx.moveTo(edgeX, cy + deeR);
            ctx.arc(edgeX, cy, deeR, Math.PI / 2, (Math.PI * 3) / 2, false);
            ctx.closePath();
          }
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          /* 高光弧 */
          ctx.save();
          ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          if (sign > 0) ctx.arc(edgeX, cy, deeR - 4, -Math.PI * 0.36, Math.PI * 0.05, false);
          else ctx.arc(edgeX, cy, deeR - 4, Math.PI * 0.78, Math.PI * 1.16, false);
          ctx.stroke();
          ctx.restore();
        };
        drawDee(-1);
        drawDee(1);

        /* 中央加速缝隙与交变电场 E */
        const gapHi = hi('E');
        ctx.save();
        const gapGrad = ctx.createLinearGradient(cx - gapHalf * 2, 0, cx + gapHalf * 2, 0);
        gapGrad.addColorStop(0, rgba(cAcc, 0));
        gapGrad.addColorStop(0.5, rgba(cAcc, gapHi ? 0.55 : 0.3));
        gapGrad.addColorStop(1, rgba(cAcc, 0));
        ctx.fillStyle = gapGrad;
        ctx.fillRect(cx - gapHalf * 2.2, cy - deeR, gapHalf * 4.4, deeR * 2);
        ctx.restore();
        for (let gIdx = -2; gIdx <= 2; gIdx++) {
          const gy = cy + gIdx * (deeR * 0.42);
          if (Math.abs(gy - cy) > deeR * 0.9) continue;
          ctx.save();
          if (dark) {
            ctx.shadowColor = cAcc;
            ctx.shadowBlur = gapHi ? 8 : 3;
          }
          arrow(cx - gapHalf * 1.6, gy, cx + gapHalf * 1.6, gy, rgba(cAcc, gapHi ? 0.95 : 0.6), gapHi ? 1.8 : 1.3, 4);
          ctx.restore();
        }

        /* 磁场 × 符号（D 形盒内） */
        const bStep = Math.max(24, deeR * 0.27);
        const bReachX = Math.ceil(deeR / bStep);
        const bReachY = Math.ceil(deeR / bStep);
        for (let byIdx = -bReachY; byIdx <= bReachY; byIdx++) {
          for (let bxIdx = -bReachX; bxIdx <= bReachX; bxIdx++) {
            const bx = cx + bxIdx * bStep + (Math.abs(byIdx) % 2 === 0 ? 0 : bStep * 0.5);
            const by = cy + byIdx * bStep * 0.9;
            const nearGap = Math.abs(bx - cx) < gapHalf + 9;
            if (nearGap) continue;
            const inRight = bx > cx && Math.hypot(bx - (cx + gapHalf), by - cy) < deeR * 0.82;
            const inLeft = bx < cx && Math.hypot(bx - (cx - gapHalf), by - cy) < deeR * 0.82;
            if (!inRight && !inLeft) continue;
            const bAlpha = hi('B') ? 0.9 : dark ? 0.38 : 0.32;
            const bs = hi('B') ? 3.8 : 2.8;
            ctx.save();
            ctx.strokeStyle = rgba(cField, bAlpha);
            ctx.lineWidth = hi('B') ? 1.7 : 1.2;
            ctx.lineCap = 'round';
            if (dark) {
              ctx.shadowColor = cField;
              ctx.shadowBlur = hi('B') ? 7 : 0;
            }
            ctx.beginPath();
            ctx.moveTo(bx - bs, by - bs);
            ctx.lineTo(bx + bs, by + bs);
            ctx.moveTo(bx + bs, by - bs);
            ctx.lineTo(bx - bs, by + bs);
            ctx.stroke();
            ctx.restore();
          }
        }

        /* 螺旋轨迹：r ∝ √t，五圈向外加速 */
        const turns = 5.1;
        const spiralAt = (tVal: number): { px: number; py: number } => {
          const tt = clamp(tVal, 0, 1);
          const rr = deeR * 0.93 * Math.sqrt(tt);
          const ang = -0.25 - tt * Math.PI * 2 * turns;
          return { px: cx + Math.cos(ang) * rr, py: cy + Math.sin(ang) * rr };
        };

        const cyc = elapsedRef.current % 5.4;
        const prog = isPlaying ? clamp(cyc / 4.4, 0, 1) : 0.84;

        /* 预先绘制完整淡螺旋作为轨道底图 */
        ctx.save();
        ctx.strokeStyle = rgba(cKin, dark ? 0.20 : 0.16);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        const totalSteps = 200;
        for (let spIdx = 0; spIdx <= totalSteps; spIdx++) {
          const sp = spiralAt(spIdx / totalSteps);
          if (spIdx === 0) ctx.moveTo(sp.px, sp.py);
          else ctx.lineTo(sp.px, sp.py);
        }
        ctx.stroke();
        ctx.restore();

        /* 渐隐尾迹 */
        const trailLen = 0.52;
        const trailStart = Math.max(0, prog - trailLen);
        const trailSegs = Math.max(8, Math.round((prog - trailStart) * 220));
        ctx.save();
        ctx.lineCap = 'round';
        for (let segIdx = 0; segIdx < trailSegs; segIdx++) {
          const t0 = trailStart + ((prog - trailStart) * segIdx) / trailSegs;
          const t1 = trailStart + ((prog - trailStart) * (segIdx + 1)) / trailSegs;
          const p0 = spiralAt(t0);
          const p1 = spiralAt(t1);
          const rel = (t0 - trailStart) / Math.max(1e-6, prog - trailStart);
          const alpha = Math.pow(rel, 1.75) * (dark ? 0.95 : 0.82);
          ctx.strokeStyle = rgba(cKin, alpha);
          ctx.lineWidth = 1.2 + rel * 2.2;
          if (dark) {
            ctx.shadowColor = cKin;
            ctx.shadowBlur = 6 + rel * 8;
          }
          ctx.beginPath();
          ctx.moveTo(p0.px, p0.py);
          ctx.lineTo(p1.px, p1.py);
          ctx.stroke();
        }
        ctx.restore();

        /* 当前粒子与光晕 */
        const head = spiralAt(prog);
        const pulse = 0.8 + 0.2 * Math.sin((isPlaying ? elapsedRef.current : 0.6) * 7);
        ctx.save();
        const halo = ctx.createRadialGradient(head.px, head.py, 0.5, head.px, head.py, 17 * pulse);
        halo.addColorStop(0, dark ? 'rgba(219,234,254,0.98)' : 'rgba(37,99,235,0.95)');
        halo.addColorStop(0.35, rgba(cKin, dark ? 0.8 : 0.55));
        halo.addColorStop(1, rgba(cKin, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(head.px, head.py, 17 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dark ? '#FFFFFF' : '#1D4ED8';
        ctx.shadowColor = cKin;
        ctx.shadowBlur = dark ? 14 : 4;
        ctx.beginPath();
        ctx.arc(head.px, head.py, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        /* 半径 R 标注与拖动手柄（水平向右） */
        const rEdgeX = cx + gapHalf + deeR;
        const dimY = cy + Math.min(deeR * 0.36, 40);
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.45 : 0.38);
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(rEdgeX, cy);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ctx.save();
        arrow(cx, dimY, rEdgeX, dimY, hi('R') ? cEnergy : rgba(cEnergy, 0.86), hi('R') ? 2.2 : 1.6, 6);
        ctx.restore();
        drawLabel(
          `R = ${R.toFixed(2)} m`,
          (cx + rEdgeX) / 2,
          dimY - 10,
          hi('R') ? cEnergy : rgba(cEnergy, 0.95),
          hi('R'),
          'center',
          true,
          compact ? 11.5 : 12,
          deeR * 1.6
        );
        pushHit('R', (cx + rEdgeX) / 2, dimY - 10, 26);
        pushHit('R', (cx + rEdgeX) / 2, dimY, 24);

        /* R 拖动手柄 */
        const rHandleX = rEdgeX;
        const rHandleY = cy;
        geomRef.current = {
          kind: 'R',
          x: rHandleX,
          y: rHandleY,
          r: 16,
          ePerPx: 60,
          rPerPx: 0.0024
        };
        const rHi = hi('R') || dragRef.current.kind === 'R';
        ctx.save();
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = rHi ? 14 : 6;
        }
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.88)' : 'rgba(255,255,255,0.94)';
        ctx.strokeStyle = rHi ? cEnergy : rgba(cEnergy, 0.78);
        ctx.lineWidth = rHi ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.arc(rHandleX, rHandleY, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = rHi ? cEnergy : rgba(cEnergy, 0.9);
        ctx.beginPath();
        ctx.moveTo(rHandleX - 1.5, rHandleY - 3.5);
        ctx.lineTo(rHandleX + 2.5, rHandleY);
        ctx.lineTo(rHandleX - 1.5, rHandleY + 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawLabel(
          '拖动改 R',
          rHandleX - 4,
          rHandleY + 18,
          rgba(cNeutral, dark ? 0.78 : 0.66),
          false,
          'center',
          false,
          compact ? 11 : 11.5,
          deeR * 1.2
        );
        pushHit('R', rHandleX, rHandleY, 24);

        /* 符号标签 */
        drawLabel('B × 向里', sceneX + 14, sceneY + 18, hi('B') ? cField : rgba(cField, 0.95), hi('B'), 'left', true, compact ? 11.5 : 12);
        pushHit('B', sceneX + 50, sceneY + 18, 30);
        drawLabel('E 交变电场', cx, sceneY + 18, hi('E') ? cAcc : rgba(cAcc, 0.95), hi('E'), 'center', true, compact ? 11.5 : 12);
        pushHit('E', cx, sceneY + 18, 28);
        pushHit('E', cx, cy, Math.max(18, gapHalf * 2.4));
        drawLabel(
          `vmax = ${fmtSci(vMax, 2)} m/s`,
          sceneX + sceneW - 14,
          sceneY + 18,
          hi('v') ? cKin : rgba(cKin, 0.95),
          hi('v'),
          'right',
          true,
          compact ? 11 : 11.5,
          sceneW * 0.42
        );
        pushHit('v', sceneX + sceneW - 52, sceneY + 18, 34);
        drawLabel(
          `Ekmax = ${ekMaxMeV.toFixed(3)} MeV`,
          sceneX + sceneW - 14,
          sceneY + sceneH - 14,
          hi('Ek') ? cEnergy : rgba(cEnergy, 0.95),
          hi('Ek'),
          'right',
          true,
          compact ? 11 : 11.5,
          sceneW * 0.42
        );
        pushHit('Ek', sceneX + sceneW - 56, sceneY + sceneH - 14, 34);

        /* 顶部第二行读数：B / R / Ek */
        drawLabel(
          compact ? `B=${B.toFixed(2)}` : `B = ${B.toFixed(2)} T`,
          col1X,
          row2Y,
          hi('B') ? cField : rgba(cField, 0.95),
          hi('B'),
          'left',
          true,
          compact ? 11.5 : 12.5,
          colW - 6
        );
        drawLabel(
          compact ? `R=${R.toFixed(2)}` : `R = ${R.toFixed(2)} m`,
          col2X,
          row2Y,
          hi('R') ? cEnergy : rgba(cEnergy, 0.95),
          hi('R'),
          'left',
          true,
          compact ? 11.5 : 12.5,
          colW - 6
        );
        drawLabel(
          compact ? `Ek=${ekMaxMeV.toFixed(2)}` : `Ekmax = ${ekMaxMeV.toFixed(3)} MeV`,
          col3X,
          row2Y,
          hi('Ek') ? cEnergy : rgba(cEnergy, 0.95),
          hi('Ek'),
          'left',
          true,
          compact ? 11.5 : 12.5,
          colW - 6
        );
        pushHit('B', col1X + 26, row2Y, 24);
        pushHit('R', col2X + 26, row2Y, 24);
        pushHit('Ek', col3X + 32, row2Y, 26);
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

    const nearHandle = (px: number, py: number): boolean => {
      const geom = geomRef.current;
      if (geom.kind === 'none') return false;
      return Math.hypot(px - geom.x, py - geom.y) <= geom.r + 8;
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (!nearHandle(px, py)) return;
      const geom = geomRef.current;
      if (geom.kind === 'none') return;
      const currentVal = geom.kind === 'E' ? E : R;
      dragRef.current = {
        active: true,
        pointerId: ev.pointerId,
        kind: geom.kind,
        lastX: px,
        lastY: py,
        value: currentVal
      };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore pointer capture failures */
      }
      canvas.style.cursor = geom.kind === 'E' ? 'ns-resize' : 'ew-resize';
      ev.preventDefault();
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        const geom = geomRef.current;
        if (dragRef.current.kind === 'E') {
          const delta = (dragRef.current.lastY - py) * geom.ePerPx;
          dragRef.current.lastX = px;
          dragRef.current.lastY = py;
          const nextVal = clamp(Math.round((dragRef.current.value + delta) / 100) * 100, 500, 5000);
          if (Math.abs(nextVal - dragRef.current.value) > 1e-9) {
            dragRef.current.value = nextVal;
            onParamChange?.('E', nextVal);
          }
        } else if (dragRef.current.kind === 'R') {
          const delta = (px - dragRef.current.lastX) * geom.rPerPx;
          dragRef.current.lastX = px;
          dragRef.current.lastY = py;
          const nextVal = clamp(Math.round((dragRef.current.value + delta) / 0.05) * 0.05, 0.2, 1.2);
          if (Math.abs(nextVal - dragRef.current.value) > 1e-9) {
            dragRef.current.value = nextVal;
            onParamChange?.('R', nextVal);
          }
        }
        return;
      }

      let best: string | null = null;
      let bestDist = Infinity;
      const overHandle = nearHandle(px, py);
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
        }
      }
      if (overHandle) {
        const geom = geomRef.current;
        best = geom.kind === 'E' ? 'E' : 'R';
        bestDist = 0;
        canvas.style.cursor = geom.kind === 'E' ? 'ns-resize' : geom.kind === 'R' ? 'ew-resize' : 'default';
      } else {
        canvas.style.cursor = best ? 'pointer' : 'default';
      }
      if (best !== hoverRef.current) {
        hoverRef.current = best;
        onHoverSymbol?.(best);
        if (!active || !isPlaying) draw();
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== ev.pointerId) return;
      dragRef.current.active = false;
      dragRef.current.kind = 'none';
      try {
        canvas.releasePointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      canvas.style.cursor = 'default';
      if (!active || !isPlaying) draw();
    };

    const onLeave = () => {
      if (dragRef.current.active) return;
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

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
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
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [E, B, R, mode, vSelect, ekMaxMeV, vMax, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol, onParamChange]);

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
        aria-label="速度选择器与回旋加速器实验：切换模式，拖动画布上的 E 或 R 手柄，观察粒子束筛选与螺旋加速"
      />
    </div>
  );
};

export default VelocitySelectorCyclotronLab;
