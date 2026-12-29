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
  kind: 'none' | 'v' | 'L';
  lastX: number;
  lastY: number;
  value: number;
}

interface HandleGeom {
  vx: number;
  vy: number;
  lx: number;
  ly: number;
  r: number;
  vPerPx: number;
  lPerPx: number;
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

/**
 * 双杆切割磁感线实验
 * 参数：B（T）/ L（m）/ v0（m/s）/ R（Ω）；画布固定两根等质量杆 m = 1 kg、光滑导轨。
 * - 杆 A 以初速度 v0 向右运动，杆 B 静止；匀强磁场 B 垂直纸面向里；
 *   感应电流使两杆受等大反向安培力，水平动量守恒，最终共速 v共 = v0/2。
 * - 下方实时 v-t 曲线：vA = (v0/2)(1+e^{-t/τ})，vB = (v0/2)(1-e^{-t/τ})，τ = mR/(2B²L²)；
 *   曲线间面积对应相对位移 Δx_rel，通过电荷量 q = ΔΦ/R = m v0/(2BL)，总焦耳热 Q = m v0²/4。
 * - 画布可直接拖动：杆 A 速度箭头改 v0、右侧导轨间距标尺改 L。
 * 悬停 B / L / v / q / Q 触发 onHoverSymbol。
 */
export const DoubleRodInductionLab: FC<LabRuntimeProps> = ({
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
  const geomRef = useRef<HandleGeom>({ vx: 0, vy: 0, lx: 0, ly: 0, r: 14, vPerPx: 0.12, lPerPx: 0.01 });

  const B = clamp(asNumber(params.B, 0.8), 0.2, 1.5);
  const L = clamp(asNumber(params.L, 1.2), 0.4, 1.6);
  const v0 = clamp(asNumber(params.v0, 4), 1, 8);
  const R = clamp(asNumber(params.R, 1), 0.5, 3);

  /* 固定每根杆质量 m = 1 kg */
  const ROD_M = 1;
  const tau = (ROD_M * R) / (2 * B * B * L * L);
  const vCommon = v0 / 2;
  const dxRelTotal = v0 * tau;
  const qTotal = (ROD_M * v0) / (2 * B * L);
  const QTotal = 0.25 * ROD_M * v0 * v0;
  const deltaPhiTotal = qTotal * R;
  const emf0 = B * L * v0;
  const current0 = emf0 / R;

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
      const graphH = Math.max(84, contentH * 0.34);
      const sceneH = Math.max(84, contentH - stripH - graphH - 8);
      const sceneX = padL - 2;
      const sceneY = padT + stripH;
      const sceneW = contentW + 4;
      const graphTop = sceneY + sceneH + 8;

      const colW = contentW / 3;
      const col1X = padL + 2;
      const col2X = padL + colW + 2;
      const col3X = padL + colW * 2 + 2;

      /* ── 动画时间：xNorm = t / τ ∈ [0, 4] ── */
      const cyc = elapsedRef.current % 5.2;
      const xProg = isPlaying ? clamp((cyc / 4.4) * 4, 0, 4) : 0;
      const decay = Math.exp(-xProg);
      const vAnow = vCommon * (1 + decay);
      const vBnow = vCommon * (1 - decay);
      const relNow = clamp(decay, 0, 1);
      const qNow = qTotal * (1 - decay);

      /* ── 场景背景 ── */
      const sceneGrad = ctx.createLinearGradient(0, sceneY, 0, sceneY + sceneH);
      sceneGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.055)' : 'rgba(37,99,235,0.035)');
      sceneGrad.addColorStop(1, dark ? 'rgba(167,139,250,0.03)' : 'rgba(124,58,237,0.025)');
      ctx.save();
      ctx.fillStyle = sceneGrad;
      rrPath(sceneX, sceneY, sceneW, sceneH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      /* ── 顶部信息条 ── */
      drawLabel(
        '双杆切割磁感线 · 等质量 m = 1 kg · 光滑导轨动量守恒',
        padL + 2,
        padT + 9,
        cField,
        true,
        'left',
        false,
        compact ? 11.5 : 12.5,
        contentW * 0.58
      );
      drawLabel(
        `q = ΔΦ/R = ${qTotal.toFixed(2)} C`,
        padL + contentW,
        padT + 9,
        hi('q') ? cEnergy : rgba(cEnergy, 0.96),
        hi('q'),
        'right',
        true,
        compact ? 11.5 : 12.5,
        contentW * 0.42
      );
      pushHit('q', padL + contentW - 45, padT + 9, 34);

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
        compact ? `L=${L.toFixed(2)}` : `L = ${L.toFixed(2)} m`,
        col2X,
        row2Y,
        hi('L') ? cKin : rgba(cKin, 0.95),
        hi('L'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      drawLabel(
        compact ? `v0=${v0.toFixed(1)}` : `v0 = ${v0.toFixed(1)} m/s`,
        col3X,
        row2Y,
        hi('v') ? cKin : rgba(cKin, 0.95),
        hi('v'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      pushHit('B', col1X + 26, row2Y, 24);
      pushHit('L', col2X + 26, row2Y, 24);
      pushHit('v', col3X + 28, row2Y, 24);

      /* ── 双杆与导轨几何 ── */
      const centerX = sceneX + sceneW * 0.5;
      const centerY = sceneY + sceneH * 0.55;
      const railLeft = sceneX + sceneW * 0.085;
      const railRight = sceneX + sceneW * 0.925;
      const railW = Math.max(80, railRight - railLeft);
      const railGapRatio = 0.34 + ((L - 0.4) / 1.2) * 0.26;
      const railGap = clamp(sceneH * railGapRatio, 34, sceneH * 0.66);
      const railTopY = centerY - railGap / 2;
      const railBotY = centerY + railGap / 2;

      /* 导轨 */
      const drawRail = (ry: number) => {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cNeutral;
          ctx.shadowBlur = 4;
        }
        const rgrad = ctx.createLinearGradient(0, ry - 3, 0, ry + 3);
        rgrad.addColorStop(0, rgba(cNeutral, dark ? 0.55 : 0.42));
        rgrad.addColorStop(0.5, rgba(cNeutral, dark ? 0.28 : 0.22));
        rgrad.addColorStop(1, rgba(cNeutral, dark ? 0.14 : 0.12));
        ctx.fillStyle = rgrad;
        rrPath(railLeft, ry - 2.6, railW, 5.2, 2.6);
        ctx.fill();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.5 : 0.4);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      };
      drawRail(railTopY);
      drawRail(railBotY);

      /* 磁场 × 符号 */
      const bCols = Math.max(4, Math.floor(railW / 54));
      const bRows = Math.max(2, Math.floor(railGap / 36));
      for (let rowIdx = 0; rowIdx < bRows; rowIdx++) {
        for (let colIdx = 0; colIdx < bCols; colIdx++) {
          const bx = railLeft + (railW * (colIdx + 0.5)) / bCols;
          const by = railTopY + (railGap * (rowIdx + 0.5)) / bRows;
          const bAlpha = hi('B') ? 0.9 : dark ? 0.34 : 0.28;
          const bs = hi('B') ? 3.8 : 2.9;
          ctx.save();
          ctx.strokeStyle = rgba(cField, bAlpha);
          ctx.lineWidth = hi('B') ? 1.7 : 1.2;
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

      /* 双杆位置的质心系显示：间距由 sep0 收敛到 sepFinal */
      const sep0 = Math.max(1.35 * dxRelTotal, 0.9);
      const sepNow = sep0 - dxRelTotal * (1 - decay);
      const sepPx0 = railW * 0.72;
      const ppm = sepPx0 / sep0;
      const sepPx = clamp(sepNow * ppm, railW * 0.12, railW * 0.86);
      const rodAx = centerX - sepPx / 2;
      const rodBx = centerX + sepPx / 2;

      /* 感应电流回路（杆 A 向上 → 上轨向右 → 杆 B 向下 → 下轨向左） */
      const loopHi = hi('q');
      const loopAlpha = 0.28 + relNow * 0.66;
      const loopPath = (offsetPx: number) => {
        ctx.beginPath();
        ctx.moveTo(rodAx, railBotY - offsetPx);
        ctx.lineTo(rodAx, railTopY + offsetPx);
        ctx.lineTo(rodBx, railTopY + offsetPx);
        ctx.lineTo(rodBx, railBotY - offsetPx);
        ctx.closePath();
      };
      ctx.save();
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 4 + relNow * (loopHi ? 18 : 12);
      }
      ctx.strokeStyle = rgba(cEnergy, loopAlpha);
      ctx.lineWidth = 1.4 + relNow * (loopHi ? 2.4 : 1.6);
      ctx.lineJoin = 'round';
      loopPath(4);
      ctx.stroke();
      ctx.restore();

      /* 电流方向流动光点 */
      const perim = 2 * sepPx + 2 * railGap;
      const beadCount = 10;
      const flowBase = isPlaying ? elapsedRef.current * 110 * (0.35 + relNow * 0.65) : 22;
      for (let beadIdx = 0; beadIdx < beadCount; beadIdx++) {
        const dist = (((beadIdx / beadCount + flowBase / Math.max(perim, 1)) % 1) + 1) % 1;
        const d = dist * perim;
        let bpx = rodAx;
        let bpy = railBotY;
        let secondBead = false;
        const seg1 = railGap;
        const seg2 = sepPx;
        const seg3 = railGap;
        if (d <= seg1) {
          bpx = rodAx;
          bpy = railBotY - d;
        } else if (d <= seg1 + seg2) {
          bpx = rodAx + (d - seg1);
          bpy = railTopY;
        } else if (d <= seg1 + seg2 + seg3) {
          bpx = rodBx;
          bpy = railTopY + (d - seg1 - seg2);
        } else {
          const leftDist = d - seg1 - seg2 - seg3;
          if (leftDist <= sepPx) {
            bpx = rodBx - leftDist;
            bpy = railBotY;
          } else {
            secondBead = true;
            bpx = rodAx;
            bpy = railBotY;
          }
        }
        if (!secondBead) {
          ctx.save();
          ctx.fillStyle = dark ? 'rgba(233,213,255,0.95)' : 'rgba(124,58,237,0.88)';
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = dark ? 10 : 3;
          ctx.beginPath();
          ctx.arc(bpx, bpy, 2.1 + relNow * 0.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 电流方向箭头 */
      const arrowAlpha = 0.3 + relNow * 0.65;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 6;
      }
      arrow(rodAx, centerY + 4, rodAx, centerY - 14, rgba(cEnergy, arrowAlpha), 1.8, 5);
      arrow(rodBx, centerY - 4, rodBx, centerY + 14, rgba(cEnergy, arrowAlpha), 1.8, 5);
      arrow((rodAx + rodBx) / 2 - 12, railTopY, (rodAx + rodBx) / 2 + 12, railTopY, rgba(cEnergy, arrowAlpha), 1.6, 5);
      arrow(centerX - 12, railBotY, centerX + 12, railBotY, rgba(cEnergy, arrowAlpha), 1.6, 5);
      ctx.restore();

      /* 电阻 R 符号（跨接在上轨中部） */
      const resX = centerX;
      const resY = railTopY;
      const resHalf = Math.min(16, sepPx * 0.22);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.86)' : 'rgba(255,255,255,0.94)';
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.7 : 0.55);
      ctx.lineWidth = 1.4;
      rrPath(resX - resHalf, resY - 8, resHalf * 2, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLabel('R', resX, resY, rgba(cNeutral, dark ? 0.9 : 0.82), false, 'center', true, compact ? 11 : 11.5);
      drawLabel(
        `${R.toFixed(1)} Ω`,
        resX,
        resY - 13,
        rgba(cNeutral, dark ? 0.72 : 0.62),
        false,
        'center',
        true,
        compact ? 10.5 : 11
      );

      /* 金属杆绘制 */
      const rodW = clamp(sceneH * 0.055, 7, 12);
      const drawRod = (rx: number, label: string, color: string, isRodA: boolean) => {
        const rodHi = isRodA ? hi('v') : hi('v');
        ctx.save();
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = rodHi ? 16 : 8;
        }
        const mg = ctx.createLinearGradient(rx - rodW / 2, 0, rx + rodW / 2, 0);
        mg.addColorStop(0, rgba(color, dark ? 0.35 : 0.24));
        mg.addColorStop(0.5, rgba(color, dark ? 0.95 : 0.85));
        mg.addColorStop(1, rgba(color, dark ? 0.35 : 0.24));
        ctx.fillStyle = mg;
        ctx.strokeStyle = color;
        ctx.lineWidth = rodHi ? 2 : 1.4;
        rrPath(rx - rodW / 2, railTopY - 4, rodW, railGap + 8, rodW / 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        /* 端点高光 */
        for (let endIdx = 0; endIdx < 2; endIdx++) {
          const ey = endIdx === 0 ? railTopY : railBotY;
          ctx.save();
          ctx.fillStyle = dark ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.95)';
          ctx.shadowColor = color;
          ctx.shadowBlur = dark ? 10 : 3;
          ctx.beginPath();
          ctx.arc(rx, ey, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawLabel(label, rx, railTopY - 11, color, rodHi, 'center', true, compact ? 11.5 : 12);
      };
      drawRod(rodAx, 'A', cKin, true);
      drawRod(rodBx, 'B', cField, false);

      /* 速度箭头与 v 拖动手柄（杆 A 箭头末端） */
      const maxArrowLen = clamp(sceneW * 0.085, 32, 56);
      const arrowLenA = 8 + (vAnow / Math.max(v0, 1e-6)) * maxArrowLen;
      const arrowLenB = 8 + (vBnow / Math.max(v0, 1e-6)) * maxArrowLen;
      const arrowAY = railTopY - (compact ? 26 : 30);
      const arrowBY = arrowAY;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = hi('v') ? 12 : 6;
      }
      arrow(rodAx, arrowAY, rodAx + arrowLenA, arrowAY, cKin, hi('v') ? 2.8 : 2.1, 6);
      ctx.restore();
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('v') ? 12 : 5;
      }
      arrow(rodBx, arrowBY, rodBx + arrowLenB, arrowBY, cField, hi('v') ? 2.5 : 1.9, 5);
      ctx.restore();
      drawLabel('vA', rodAx + arrowLenA + 4, arrowAY - 1, cKin, hi('v'), 'left', true, compact ? 11 : 11.5);
      drawLabel('vB', rodBx + arrowLenB + 4, arrowBY - 1, cField, hi('v'), 'left', true, compact ? 11 : 11.5);
      pushHit('v', (rodAx + rodAx + arrowLenA) / 2, arrowAY, Math.max(22, arrowLenA * 0.7));
      pushHit('v', (rodBx + rodBx + arrowLenB) / 2, arrowBY, Math.max(18, arrowLenB * 0.6));

      /* v 拖动手柄（杆 A 速度箭头尖端） */
      const vHandleX = rodAx + arrowLenA;
      const vHandleY = arrowAY;
      const vHandleHi = hi('v') || dragRef.current.kind === 'v';
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = vHandleHi ? 14 : 5;
      }
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.88)' : 'rgba(255,255,255,0.94)';
      ctx.strokeStyle = vHandleHi ? cKin : rgba(cKin, 0.78);
      ctx.lineWidth = vHandleHi ? 2.3 : 1.5;
      ctx.beginPath();
      ctx.arc(vHandleX, vHandleY, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = vHandleHi ? cKin : rgba(cKin, 0.86);
      ctx.beginPath();
      ctx.moveTo(vHandleX - 1.5, vHandleY - 3);
      ctx.lineTo(vHandleX + 2.5, vHandleY);
      ctx.lineTo(vHandleX - 1.5, vHandleY + 3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      pushHit('v', vHandleX, vHandleY, 20);

      /* 导轨间距 L 尺寸标注与拖动手柄（右侧） */
      const dimX = railRight - 10;
      const lHandleY = centerY;
      const lHi = hi('L') || dragRef.current.kind === 'L';
      ctx.save();
      ctx.strokeStyle = lHi ? cKin : rgba(cKin, 0.7);
      ctx.lineWidth = lHi ? 2 : 1.4;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = lHi ? 10 : 4;
      }
      ctx.beginPath();
      ctx.moveTo(dimX, railTopY + 4);
      ctx.lineTo(dimX, railBotY - 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(dimX - 6, railTopY + 4);
      ctx.lineTo(dimX + 6, railTopY + 4);
      ctx.moveTo(dimX - 6, railBotY - 4);
      ctx.lineTo(dimX + 6, railBotY - 4);
      ctx.stroke();
      ctx.restore();
      arrow(dimX, lHandleY, dimX, railTopY + 12, rgba(cKin, lHi ? 0.95 : 0.72), lHi ? 2 : 1.4, 5);
      arrow(dimX, lHandleY, dimX, railBotY - 12, rgba(cKin, lHi ? 0.95 : 0.72), lHi ? 2 : 1.4, 5);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = lHi ? 14 : 5;
      }
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.88)' : 'rgba(255,255,255,0.94)';
      ctx.strokeStyle = lHi ? cKin : rgba(cKin, 0.78);
      ctx.lineWidth = lHi ? 2.3 : 1.5;
      ctx.beginPath();
      ctx.arc(dimX, lHandleY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = lHi ? cKin : rgba(cKin, 0.86);
      ctx.beginPath();
      ctx.moveTo(dimX - 3, lHandleY - 1.5);
      ctx.lineTo(dimX, lHandleY - 4.5);
      ctx.lineTo(dimX + 3, lHandleY - 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(dimX - 3, lHandleY + 1.5);
      ctx.lineTo(dimX, lHandleY + 4.5);
      ctx.lineTo(dimX + 3, lHandleY + 1.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      const lLabelRight = sceneX + sceneW - 9;
      drawLabel(
        `L=${L.toFixed(2)}`,
        lLabelRight,
        railTopY - 12,
        lHi ? cKin : rgba(cKin, 0.92),
        lHi,
        'right',
        true,
        compact ? 11 : 11.5,
        sceneW * 0.24
      );
      pushHit('L', dimX, lHandleY, 26);
      pushHit('L', dimX, railTopY - 12, 22);
      pushHit('L', lLabelRight - 22, railTopY - 12, 24);
      geomRef.current = {
        vx: vHandleX,
        vy: vHandleY,
        lx: dimX,
        ly: lHandleY,
        r: 14,
        vPerPx: 0.12,
        lPerPx: 1.2 / Math.max(40, sceneH * 0.26)
      };

      /* 场景符号标签 B / q / Q */
      drawLabel(
        'B × 垂直向里',
        sceneX + 12,
        sceneY + 17,
        hi('B') ? cField : rgba(cField, 0.95),
        hi('B'),
        'left',
        true,
        compact ? 11.5 : 12,
        sceneW * 0.34
      );
      pushHit('B', sceneX + 46, sceneY + 17, 30);
      pushHit('B', centerX, centerY, Math.max(28, railGap * 0.42));

      drawLabel(
        `ΔΦ = ${deltaPhiTotal.toFixed(2)} Wb`,
        sceneX + 12,
        sceneY + sceneH - 15,
        hi('q') ? cEnergy : rgba(cEnergy, 0.92),
        hi('q'),
        'left',
        true,
        compact ? 11 : 11.5,
        sceneW * 0.32
      );
      pushHit('q', sceneX + 46, sceneY + sceneH - 15, 30);

      drawLabel(
        `Q = ${QTotal.toFixed(2)} J`,
        sceneX + sceneW - 12,
        sceneY + sceneH - 15,
        hi('Q') ? cForce : rgba(cForce, 0.94),
        hi('Q'),
        'right',
        true,
        compact ? 11 : 11.5,
        sceneW * 0.26
      );
      pushHit('Q', sceneX + sceneW - 38, sceneY + sceneH - 15, 30);

      /* 动态读数：当前共速信息 */
      drawLabel(
        `τ = ${tau.toFixed(2)} s · v共 = ${vCommon.toFixed(2)} m/s`,
        centerX,
        sceneY + 17,
        rgba(cNeutral, dark ? 0.78 : 0.68),
        false,
        'center',
        true,
        compact ? 11 : 11.5,
        sceneW * 0.42
      );

      /* ── 下方 v-t 图像 ── */
      const boxX = padL - 2;
      const boxW = contentW + 4;
      const boxY = graphTop;
      const boxH = Math.max(70, height - padB - graphTop);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(148,163,184,0.055)' : 'rgba(63,61,54,0.035)';
      rrPath(boxX, boxY, boxW, boxH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.12)' : 'rgba(63,61,56,0.10)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const gx = padL + (compact ? 30 : 38);
      const gy = boxY + (compact ? 12 : 14);
      const gx2 = width - padR - 14;
      const gw = Math.max(50, gx2 - gx);
      const gy2 = height - padB - (compact ? 15 : 17);
      const gh = Math.max(30, gy2 - gy);
      const vAxisMax = v0 * 1.14;
      const mapX = (xn: number): number => gx + (clamp(xn, 0, 4) / 4) * gw;
      const mapV = (vv: number): number => gy2 - (clamp(vv, 0, vAxisMax) / vAxisMax) * gh;

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.14 : 0.12);
      ctx.lineWidth = 1;
      for (let gridIdx = 1; gridIdx <= 4; gridIdx++) {
        const gridX = mapX(gridIdx);
        ctx.beginPath();
        ctx.moveTo(gridX, gy);
        ctx.lineTo(gridX, gy2);
        ctx.stroke();
      }
      for (let gridV = 1; gridV <= 3; gridV++) {
        const gridY = gy2 - (gh * gridV) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, gridY);
        ctx.lineTo(gx2, gridY);
        ctx.stroke();
      }
      ctx.restore();

      /* 坐标轴 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.5);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy2);
      ctx.lineTo(gx2, gy2);
      ctx.stroke();
      ctx.restore();
      drawLabel('v / (m·s⁻¹)', gx + 2, gy - 6, rgba(cNeutral, dark ? 0.8 : 0.72), false, 'left', true, compact ? 11 : 11.5);
      drawLabel('t / τ', gx2, gy2 + 11, rgba(cNeutral, dark ? 0.8 : 0.72), false, 'right', true, compact ? 11 : 11.5);

      /* 坐标刻度 */
      for (let tickIdx = 0; tickIdx <= 4; tickIdx++) {
        drawLabel(
          `${tickIdx}`,
          mapX(tickIdx),
          gy2 + 11,
          rgba(cNeutral, dark ? 0.68 : 0.6),
          false,
          'center',
          true,
          compact ? 10.5 : 11
        );
      }
      drawLabel(`${v0.toFixed(1)}`, gx - 4, mapV(v0), rgba(cNeutral, dark ? 0.68 : 0.6), false, 'right', true, compact ? 10.5 : 11);
      drawLabel(`${vCommon.toFixed(1)}`, gx - 4, mapV(vCommon), rgba(cNeutral, dark ? 0.68 : 0.6), false, 'right', true, compact ? 10.5 : 11);
      drawLabel('0', gx - 4, gy2 - 2, rgba(cNeutral, dark ? 0.68 : 0.6), false, 'right', true, compact ? 10.5 : 11);

      ctx.save();
      ctx.beginPath();
      ctx.rect(gx, gy - 1, gw + 2, gh + 2);
      ctx.clip();

      /* 共速渐近线 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.45 : 0.38);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(gx, mapV(vCommon));
      ctx.lineTo(gx2, mapV(vCommon));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      /* 曲线间面积（全程淡 + 当前浓），对应相对位移与 q */
      const sampleCurve = (xVal: number): { a: number; b: number } => {
        const dVal = Math.exp(-xVal);
        return { a: vCommon * (1 + dVal), b: vCommon * (1 - dVal) };
      };
      const fillArea = (xEnd: number, alphaVal: number) => {
        if (xEnd <= 0.002) return;
        const segs = 48;
        ctx.beginPath();
        ctx.moveTo(mapX(0), mapV(v0));
        for (let segIdx = 1; segIdx <= segs; segIdx++) {
          const xv = (xEnd * segIdx) / segs;
          ctx.lineTo(mapX(xv), mapV(sampleCurve(xv).a));
        }
        for (let segIdx = segs; segIdx >= 0; segIdx--) {
          const xv = (xEnd * segIdx) / segs;
          ctx.lineTo(mapX(xv), mapV(sampleCurve(xv).b));
        }
        ctx.closePath();
        ctx.fillStyle = rgba(cEnergy, alphaVal);
        ctx.fill();
      };
      fillArea(4, dark ? 0.1 : 0.07);
      fillArea(xProg, dark ? 0.3 : 0.2);

      if (xProg > 0.2) {
        const midX = xProg * 0.48;
        const midA = sampleCurve(midX).a;
        const midB = sampleCurve(midX).b;
        drawLabel(
          `q(t)=${qNow.toFixed(2)} C`,
          mapX(midX),
          mapV((midA + midB) / 2),
          cEnergy,
          hi('q'),
          'center',
          true,
          compact ? 11 : 11.5,
          gw * 0.5
        );
        pushHit('q', mapX(midX), mapV((midA + midB) / 2), 24);
      }

      /* vA 曲线 */
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.lineWidth = hi('v') ? 3 : 2.2;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = hi('v') ? 12 : 6;
      }
      ctx.beginPath();
      const curveN = 100;
      for (let cIdx = 0; cIdx <= curveN; cIdx++) {
        const xv = (4 * cIdx) / curveN;
        const vv = sampleCurve(xv).a;
        if (cIdx === 0) ctx.moveTo(mapX(xv), mapV(vv));
        else ctx.lineTo(mapX(xv), mapV(vv));
      }
      ctx.stroke();
      ctx.restore();

      /* vB 曲线 */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = hi('v') ? 2.8 : 2;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('v') ? 12 : 6;
      }
      ctx.beginPath();
      for (let cIdx = 0; cIdx <= curveN; cIdx++) {
        const xv = (4 * cIdx) / curveN;
        const vv = sampleCurve(xv).b;
        if (cIdx === 0) ctx.moveTo(mapX(xv), mapV(vv));
        else ctx.lineTo(mapX(xv), mapV(vv));
      }
      ctx.stroke();
      ctx.restore();

      /* 当前时刻游标 */
      if (xProg > 0.01) {
        const nowX = mapX(xProg);
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.45);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(nowX, gy);
        ctx.lineTo(nowX, gy2);
        ctx.stroke();
        ctx.fillStyle = cKin;
        ctx.beginPath();
        ctx.arc(nowX, mapV(vAnow), 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cField;
        ctx.beginPath();
        ctx.arc(nowX, mapV(vBnow), 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      /* 曲线与共速标注 */
      drawLabel('vA', mapX(0.38), mapV(sampleCurve(0.38).a) - 9, cKin, hi('v'), 'center', true, compact ? 11 : 11.5);
      drawLabel('vB', mapX(1.25), mapV(sampleCurve(1.25).b) + 10, cField, hi('v'), 'center', true, compact ? 11 : 11.5);
      drawLabel(
        `共速 ${vCommon.toFixed(2)} m/s`,
        mapX(3.15),
        mapV(vCommon) - 9,
        rgba(cNeutral, dark ? 0.85 : 0.75),
        false,
        'center',
        true,
        compact ? 10.5 : 11,
        gw * 0.34
      );
      drawLabel(
        `t = ${(xProg * tau).toFixed(2)} s · q(t)=${qNow.toFixed(2)} C`,
        gx + gw * 0.5,
        gy - 6,
        rgba(cNeutral, dark ? 0.75 : 0.65),
        false,
        'center',
        true,
        compact ? 10.5 : 11,
        gw * 0.78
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

    const nearHandleKind = (px: number, py: number): 'none' | 'v' | 'L' => {
      const geom = geomRef.current;
      if (Math.hypot(px - geom.vx, py - geom.vy) <= geom.r + 8) return 'v';
      if (Math.hypot(px - geom.lx, py - geom.ly) <= geom.r + 8) return 'L';
      return 'none';
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      const kindHit = nearHandleKind(px, py);
      if (kindHit === 'none') return;
      const currentVal = kindHit === 'v' ? v0 : L;
      dragRef.current = {
        active: true,
        pointerId: ev.pointerId,
        kind: kindHit,
        lastX: px,
        lastY: py,
        value: currentVal
      };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      canvas.style.cursor = kindHit === 'v' ? 'ew-resize' : 'ns-resize';
      ev.preventDefault();
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        const geom = geomRef.current;
        if (dragRef.current.kind === 'v') {
          const delta = (px - dragRef.current.lastX) * geom.vPerPx;
          dragRef.current.lastX = px;
          dragRef.current.lastY = py;
          const nextVal = clamp(Math.round((dragRef.current.value + delta) / 0.2) * 0.2, 1, 8);
          if (Math.abs(nextVal - dragRef.current.value) > 1e-9) {
            dragRef.current.value = nextVal;
            onParamChange?.('v0', nextVal);
          }
        } else if (dragRef.current.kind === 'L') {
          const delta = (py - dragRef.current.lastY) * geom.lPerPx;
          dragRef.current.lastX = px;
          dragRef.current.lastY = py;
          const nextVal = clamp(Math.round((dragRef.current.value + delta) / 0.05) * 0.05, 0.4, 1.6);
          if (Math.abs(nextVal - dragRef.current.value) > 1e-9) {
            dragRef.current.value = nextVal;
            onParamChange?.('L', nextVal);
          }
        }
        return;
      }

      let best: string | null = null;
      let bestDist = Infinity;
      const overKind = nearHandleKind(px, py);
      const overHandle = overKind !== 'none';
      if (overHandle) {
        best = overKind;
        bestDist = 0;
        canvas.style.cursor = overKind === 'v' ? 'ew-resize' : 'ns-resize';
      }
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
        }
      }
      if (!overHandle) canvas.style.cursor = best ? 'pointer' : 'default';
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
  }, [B, L, v0, R, tau, vCommon, dxRelTotal, qTotal, QTotal, deltaPhiTotal, emf0, current0, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol, onParamChange]);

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
        aria-label="双杆切割磁感线实验：拖动速度箭头与导轨间距标尺，观察感应电流环与双杆 v-t 共速曲线"
      />
    </div>
  );
};

export default DoubleRodInductionLab;
