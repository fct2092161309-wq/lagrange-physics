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

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 动态电路与故障实验：U / R1 / R2 / fault 参数驱动，串联电路、滑片、灯泡亮度、
 * 电流表/电压表指针与断路/短路故障示数。
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 U / I / R1 / R2 触发 onHoverSymbol；highlightedSymbol 高亮
 */
export const DynamicCircuitLab: FC<LabRuntimeProps> = ({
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
  const lastTimeRef = useRef<number | null>(null);
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);

  const U = clamp(asNumber(params.U, 6), 0.5, 24);
  const R1 = clamp(asNumber(params.R1, 10), 0.5, 50);
  const R2 = clamp(asNumber(params.R2, 20), 0.5, 60);
  const fault = Math.round(clamp(asNumber(params.fault, 0), 0, 2));

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      lastTimeRef.current = null;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cField = semanticColor('field', surface);
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);

    const margin = 16;
    const minFont = compact ? 11.5 : 12;

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    let I = 0;
    let U1 = 0;
    let U2 = 0;
    let totalRText = `${(R1 + R2).toFixed(1)} Ω`;
    if (fault === 1) {
      I = 0;
      U1 = U;
      U2 = 0;
      totalRText = '∞';
    } else if (fault === 2) {
      I = U / R2;
      U1 = 0;
      U2 = U;
      totalRText = `${R2.toFixed(1)} Ω`;
    } else {
      I = U / (R1 + R2);
      U1 = I * R1;
      U2 = I * R2;
    }
    const Irange = I > 0.6 + 1e-9 ? 3 : 0.6;
    const Vrange = U1 > 3 + 1e-9 ? 15 : 3;
    const Iover = I > 3 + 1e-9;
    const Vover = U1 > 15 + 1e-9;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      baseline: CanvasTextBaseline = 'middle',
      sizeOverride?: number,
      weightOverride?: number,
      mono = false
    ) => {
      const size = Math.max(sizeOverride ?? minFont, minFont);
      ctx.save();
      ctx.font = `${weightOverride ?? (emphasized ? 700 : 500)} ${size}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      const maxW = Math.max(12, width - margin * 2);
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

    const wire = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.72)' : 'rgba(63,61,56,0.72)';
      ctx.lineWidth = compact ? 1.8 : 2;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawMeter = (
      cx: number,
      cy: number,
      r: number,
      frac: number,
      letter: string,
      color: string,
      emphasized: boolean
    ) => {
      ctx.save();
      ctx.strokeStyle = emphasized ? color : cNeutral;
      ctx.lineWidth = emphasized ? 2.2 : 1.7;
      if (dark) {
        ctx.shadowColor = emphasized ? color : cNeutral;
        ctx.shadowBlur = emphasized ? 12 : 8;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 刻度弧 */
      const pivotX = cx;
      const pivotY = cy + r * 0.5;
      const needleLen = r * 1.16;
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.35)' : 'rgba(63,61,56,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, r * 0.72, -Math.PI / 2 - 0.9, -Math.PI / 2 + 0.9);
      ctx.stroke();
      ctx.restore();

      const f = clamp(frac, 0, 1.08);
      const theta = (-1 + 2 * Math.min(f, 1)) * 0.92;
      const phi = -Math.PI / 2 + theta;
      const nx = pivotX + Math.cos(phi) * needleLen;
      const ny = pivotY + Math.sin(phi) * needleLen;
      ctx.save();
      ctx.strokeStyle = frac > 1 ? cForce : color;
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = frac > 1 ? cForce : color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.fillStyle = frac > 1 ? cForce : color;
      ctx.beginPath();
      ctx.arc(pivotX, pivotY, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      label(letter, cx, cy + r + (compact ? 11 : 14), color, emphasized, 'center', 'middle', minFont, 700, true);
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const topH = compact ? 66 : 74;
      const bottomH = compact ? 88 : 98;
      const x0 = width * 0.12;
      const x1 = width * 0.84;
      const y0 = topH;
      const y1 = height - bottomH;
      const loopW = Math.max(80, x1 - x0);
      const loopH = Math.max(80, y1 - y0);

      const bx = x0 + loopW * 0.17;
      const swx = x0 + loopW * 0.36;
      const ax = x0 + loopW * 0.65;
      const rA = compact ? 15 : 19;

      const lx = x0 + loopW * 0.42;
      const nodeGap = Math.min(compact ? 42 : 62, loopW * 0.22);
      const n1 = lx - nodeGap;
      const n2 = lx + nodeGap;
      const rL = compact ? 12 : 15;
      const rV = compact ? 14 : 18;
      const voltOff = clamp(loopH * 0.36, compact ? 46 : 58, compact ? 58 : 90);
      const vy = y1 - voltOff;

      const rz0 = y0 + loopH * 0.28;
      const rz1 = y0 + loopH * 0.82;
      const sliderFrac = clamp((R2 - 0.5) / 59.5, 0, 1);
      const contactY = rz1 - sliderFrac * (rz1 - rz0);

      const brightness = fault === 0 ? clamp(Math.sqrt(I / 0.5), 0, 1) : 0;

      /* 导线 */
      wire(x0, y0, bx - 5, y0);
      wire(bx + 5, y0, swx - 9, y0);
      wire(swx + 9, y0, ax - rA, y0);
      wire(ax + rA, y0, x1, y0);
      wire(x1, y0, x1, rz0);
      wire(x1, rz1, x1, y1);
      wire(x0, y0, x0, y1);
      wire(x0, y1, lx - rL, y1);
      wire(lx + rL, y1, x1, y1);
      // 电压表并联支路
      wire(n1, y1, n1, vy);
      wire(n1, vy, lx - rV, vy);
      wire(lx + rV, vy, n2, vy);
      wire(n2, vy, n2, y1);

      /* 电流方向流动点（先画在元件下层） */
      if (I > 1e-6) {
        const per = 2 * (loopW + loopH);
        const speed = clamp(34 + I * 42, 34, 210);
        const count = compact ? 10 : 14;
        const offset = (elapsedRef.current * speed) % per;
        const pointOnLoop = (d: number): [number, number] => {
          let t = ((d % per) + per) % per;
          if (t <= loopW) return [x0 + t, y0];
          t -= loopW;
          if (t <= loopH) return [x1, y0 + t];
          t -= loopH;
          if (t <= loopW) return [x1 - t, y1];
          t -= loopW;
          return [x0, y1 - t];
        };
        const hiddenAt = (px: number, py: number): boolean =>
          Math.hypot(px - ax, py - y0) < rA + 3 ||
          Math.hypot(px - lx, py - y1) < rL + 3 ||
          Math.hypot(px - lx, py - vy) < rV + 3 ||
          (Math.abs(px - lx) < rL + 4 && Math.abs(py - y1) < 4);

        /* dark 下电流点渐隐尾迹 */
        if (dark) {
          const trailGap = clamp(per * 0.012, 6, 18);
          for (let k = 0; k < count; k++) {
            const d = (offset + (k * per) / count) % per;
            for (let j = 1; j <= 3; j++) {
              const [tx, ty] = pointOnLoop(d - j * trailGap);
              if (hiddenAt(tx, ty)) continue;
              ctx.save();
              ctx.globalAlpha = 0.28 - j * 0.07;
              ctx.fillStyle = cKin;
              ctx.shadowColor = cKin;
              ctx.shadowBlur = 8;
              ctx.beginPath();
              ctx.arc(tx, ty, (compact ? 1.4 : 1.7) - j * 0.15, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }

        ctx.save();
        ctx.fillStyle = cKin;
        ctx.globalAlpha = 0.9;
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 10;
        }
        for (let k = 0; k < count; k++) {
          const d = (offset + (k * per) / count) % per;
          const [px, py] = pointOnLoop(d);
          if (hiddenAt(px, py)) continue;
          ctx.beginPath();
          ctx.arc(px, py, compact ? 1.8 : 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      /* 电源 U */
      const uHi = hi('U');
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = uHi ? 3.4 : 2.4;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = uHi ? 12 : 9;
      }
      ctx.beginPath();
      ctx.moveTo(bx - 5, y0 - 11);
      ctx.lineTo(bx - 5, y0 + 11);
      ctx.moveTo(bx + 5, y0 - 6);
      ctx.lineTo(bx + 5, y0 + 6);
      ctx.stroke();
      ctx.restore();
      label('+', bx - 16, y0 - 3, cField, uHi, 'center', 'middle', minFont, undefined, true);
      label('−', bx + 15, y0 - 8, cField, uHi, 'center', 'middle', minFont, undefined, true);
      label(
        `U=${U.toFixed(1)}V`,
        bx,
        y0 - (compact ? 24 : 26),
        cField,
        uHi,
        'center',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'U', x: bx, y: y0 - 8, r: compact ? 24 : 28 });

      /* 开关 S */
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(swx - 9, y0, 2.6, 0, Math.PI * 2);
      ctx.arc(swx + 9, y0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(swx - 8, y0 - 1);
      ctx.lineTo(swx + 7, y0 - 9);
      ctx.stroke();
      ctx.restore();
      label('S', swx, y0 - 18, cNeutral, false, 'center', 'middle', minFont, undefined, true);

      /* 电流表 A */
      const iHi = hi('I');
      drawMeter(ax, y0, rA, I / Irange, 'A', cKin, iHi);
      const iColor = Iover ? cForce : cKin;
      label(
        `I=${I.toFixed(2)}A`,
        ax,
        y0 + rA + (compact ? 27 : 32),
        iColor,
        iHi,
        'center',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'I', x: ax, y: y0 + rA + (compact ? 14 : 18), r: compact ? 24 : 28 });

      /* 电流表/电压表超量程提示 */
      if (Iover) {
        label('超量程', ax, y0 - rA - 10, cForce, false, 'center', 'middle', minFont);
      }

      /* 滑动变阻器 R2 */
      const r2Hi = hi('R2');
      ctx.save();
      ctx.strokeStyle = r2Hi ? cAcc : cNeutral;
      ctx.lineWidth = r2Hi ? 2.6 : 1.8;
      if (dark) {
        ctx.shadowColor = r2Hi ? cAcc : cNeutral;
        ctx.shadowBlur = r2Hi ? 12 : 8;
      }
      ctx.strokeRect(x1 - 9, rz0, 18, rz1 - rz0);
      ctx.beginPath();
      ctx.moveTo(x1 - 5, rz0 + 6);
      ctx.lineTo(x1 + 5, rz0 + 14);
      ctx.lineTo(x1 - 5, rz0 + 22);
      ctx.lineTo(x1 + 5, rz0 + 30);
      ctx.stroke();
      ctx.restore();
      // 滑片
      const sliderStartX = Math.min(x1 + (compact ? 30 : 44), width - 16);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = r2Hi ? 12 : 9;
      }
      arrow(sliderStartX, contactY, x1 + 11, contactY, cAcc, r2Hi ? 3 : 2, 6);
      ctx.fillStyle = cAcc;
      ctx.beginPath();
      ctx.arc(x1 + 11, contactY, r2Hi ? 3.4 : 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      label(
        compact ? `R2=${R2.toFixed(0)}Ω` : `R2=${R2.toFixed(1)}Ω`,
        x1 - 16,
        (rz0 + rz1) / 2,
        cAcc,
        r2Hi,
        'right',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'R2', x: x1 - 20, y: (rz0 + rz1) / 2, r: compact ? 26 : 30 });
      hitsRef.current.push({ sym: 'R2', x: x1 + 20, y: contactY, r: 22 });

      /* 灯泡 R1（亮度随电流） */
      const r1Hi = hi('R1');
      if (brightness > 0.02) {
        const glowR = rL + 10 + 24 * brightness;
        const grd = ctx.createRadialGradient(lx, y1, 2, lx, y1, glowR);
        grd.addColorStop(0, hexToRgba(cAcc, 0.5 * brightness));
        grd.addColorStop(0.5, hexToRgba(cAcc, 0.2 * brightness));
        grd.addColorStop(1, hexToRgba(cAcc, 0));
        ctx.save();
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(lx, y1, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, y1, rL, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(cAcc, 0.1 + 0.45 * brightness);
      ctx.fill();
      ctx.strokeStyle = r1Hi ? cEnergy : fault === 0 ? cAcc : cNeutral;
      ctx.lineWidth = r1Hi ? 2.8 : 2;
      if (dark && (r1Hi || brightness > 0.02)) {
        ctx.shadowColor = r1Hi ? cEnergy : cAcc;
        ctx.shadowBlur = r1Hi ? 12 : 9;
      }
      ctx.stroke();
      ctx.restore();
      // 灯丝叉号
      const cr = rL * 0.62;
      ctx.save();
      ctx.strokeStyle = fault === 0 ? cAcc : cNeutral;
      ctx.globalAlpha = fault === 0 ? 0.55 + 0.45 * brightness : 0.45;
      ctx.lineWidth = 1.5;
      if (dark) {
        ctx.shadowColor = fault === 0 ? cAcc : cNeutral;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(lx - cr, y1 - cr);
      ctx.lineTo(lx + cr, y1 + cr);
      ctx.moveTo(lx + cr, y1 - cr);
      ctx.lineTo(lx - cr, y1 + cr);
      ctx.stroke();
      ctx.restore();
      label(
        compact ? `R1=${R1.toFixed(0)}Ω` : `R1=${R1.toFixed(1)}Ω`,
        lx,
        y1 + rL + (compact ? 16 : 19),
        r1Hi ? cEnergy : cNeutral,
        r1Hi,
        'center',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'R1', x: lx, y: y1, r: compact ? 24 : 28 });

      /* 故障标记 */
      if (fault === 1) {
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 4]);
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(lx - rL - 8, y1);
        ctx.lineTo(lx + rL + 8, y1);
        ctx.stroke();
        ctx.restore();
        // 断路缺口
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 2.6;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(lx - 5, y1 - 5);
        ctx.lineTo(lx + 5, y1 + 5);
        ctx.stroke();
        ctx.restore();
        label(
          '断路',
          lx + rL + (compact ? 6 : 8),
          y1 - rL - 2,
          cForce,
          false,
          'left',
          'middle',
          minFont,
          700
        );
      } else if (fault === 2) {
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(n1, y1);
        ctx.lineTo(n1, y1 - 14);
        ctx.lineTo(n2, y1 - 14);
        ctx.lineTo(n2, y1);
        ctx.stroke();
        ctx.restore();
        label(
          '短路',
          lx + rL + (compact ? 6 : 8),
          y1 - rL - 2,
          cForce,
          false,
          'left',
          'middle',
          minFont,
          700
        );
      }

      /* 电压表 V */
      drawMeter(lx, vy, rV, U1 / Vrange, 'V', cField, r1Hi);
      const vColor = Vover ? cForce : cField;
      label(
        `U1=${U1.toFixed(2)}V`,
        lx,
        vy - rV - (compact ? 14 : 16),
        vColor,
        r1Hi,
        'center',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'R1', x: lx, y: vy, r: compact ? 22 : 26 });
      if (Vover) {
        label('超量程', lx + rV + 22, vy, cForce, false, 'center', 'middle', minFont);
      }

      /* 顶部故障横幅 */
      const bannerY = margin + minFont / 2;
      const bannerText =
        fault === 0
          ? compact
            ? '正常：L 与 R2 串联'
            : '电路正常：R1 与 R2 串联，V 测 R1 两端电压'
          : fault === 1
            ? compact
              ? 'L 断路：A=0，V=U'
              : '故障：R1（灯泡）断路 → A=0，V 示数为电源 U'
            : compact
              ? 'L 短路：V=0'
              : '故障：R1（灯泡）短路 → V=0，A 示数为 U/R2';
      label(
        bannerText,
        width / 2,
        bannerY,
        fault === 0 ? cNeutral : cForce,
        fault !== 0,
        'center',
        'middle',
        minFont,
        fault === 0 ? 500 : 700
      );

      /* 底部读数 */
      const hudFs = minFont;
      const hud2Y = height - margin - hudFs / 2;
      const hud1Y = hud2Y - (compact ? 18 : 21);
      const hudCompactText = compact || width < 520;
      label(
        hudCompactText
          ? `I=${I.toFixed(2)}A U1=${U1.toFixed(1)}V U2=${U2.toFixed(1)}V`
          : `I = ${I.toFixed(2)} A   U1 = ${U1.toFixed(2)} V   U2 = ${U2.toFixed(2)} V   R总 = ${totalRText}`,
        margin,
        hud1Y,
        cNeutral,
        false,
        'left',
        'middle',
        hudFs,
        undefined,
        true
      );
      label(
        hudCompactText
          ? `fault=${fault} R=${totalRText}`
          : fault === 0
            ? '串联规律：I 相等，U1 + U2 = U，R总 = R1 + R2'
            : fault === 1
              ? '断路判断：电流表无示数，电压表有示数且接近电源电压'
              : '短路判断：电压表无示数，电流表示数由 R2 决定',
        margin,
        hud2Y,
        fault === 0 ? cKin : cForce,
        false,
        'left',
        'middle',
        hudFs,
        undefined,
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
      lastTimeRef.current = now;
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
  }, [U, R1, R2, fault, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="动态电路与故障实验：滑动变阻器滑片、灯泡亮度、电流表与电压表示数"
      />
    </div>
  );
};

export default DynamicCircuitLab;
