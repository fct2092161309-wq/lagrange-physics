import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';
import { CANVAS_FONT_MONO, CANVAS_FONT_SANS } from '../../../lib/theme';
import { formatSci } from '../../../lib/formatMath';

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
 * 匀强电场类平抛实验：U / d / L / v₀ 参数驱动（粒子 +e，m = 1.67×10⁻²⁷ kg 示值）。
 * - 平行板电场线、抛物线轨迹、偏转位移 y 与偏转角 φ、打板判定
 * - 支持 dark-window / light-board、DPR 自适应、active=false 休眠
 * - 悬停 E / U / v0 / y / q 触发 onHoverSymbol，highlightedSymbol 加粗高亮
 */
export const ElectricDeflectionLab: FC<LabRuntimeProps> = ({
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

  const U = clamp(asNumber(params.U, 200), 20, 1000);
  const d = clamp(asNumber(params.d, 0.02), 0.004, 0.08);
  const L = clamp(asNumber(params.L, 0.12), 0.02, 0.4);
  const v0 = clamp(asNumber(params.v0, 1e6), 5e4, 5e6);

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
    const MARGIN = 16;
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

    /* ---------- 类平抛物理量 ---------- */
    const q = 1.6e-19;
    const mPart = 1.67e-27;
    const E = U / d;
    const a = (q * E) / mPart;
    const tL = L / v0;
    const yExit = 0.5 * a * tL * tL;
    const tanExit = (a * tL) / v0;
    const hitPlate = yExit >= d / 2;
    const tHit = Math.sqrt(d / a);
    const xHit = v0 * tHit;
    const xEnd = hitPlate ? Math.min(L, xHit) : L;
    const tEnd = Math.min(tL, xEnd / v0);
    const yEnd = Math.min(d / 2, 0.5 * a * tEnd * tEnd);
    const tanEnd = (a * tEnd) / v0;
    const phiEndDeg = (Math.atan(tanEnd) * 180) / Math.PI;
    const tanExitDeg = (Math.atan(tanExit) * 180) / Math.PI;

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

    const doubleArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number
    ) => {
      arrow(x1, y1, x2, y2, color, lineWidth, 6);
      arrow(x2, y2, x1, y1, color, lineWidth, 6);
    };

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      opts?: { mono?: boolean; maxWidth?: number }
    ) => {
      const weight = emphasized ? 700 : 500;
      const minSize = compact ? 11.5 : 12;
      let size = compact ? 12 : 13;
      ctx.font = `${weight} ${size}px ${opts?.mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS}`;
      let out = text;
      const maxW = Math.min(opts?.maxWidth ?? Number.POSITIVE_INFINITY, Math.max(1, width - 2 * MARGIN));
      const w0 = ctx.measureText(out).width;
      if (w0 > maxW) {
        size = Math.max(minSize, size * (maxW / w0));
        ctx.font = `${weight} ${size}px ${opts?.mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS}`;
        if (ctx.measureText(out).width > maxW) {
          while (out.length > 1 && ctx.measureText(out + '…').width > maxW) {
            out = out.slice(0, -1);
          }
          out += '…';
        }
      }
      const tw = ctx.measureText(out).width;
      const halfH = size * 0.58;
      let tx = x;
      if (align === 'left') {
        tx = Math.min(Math.max(x, MARGIN), Math.max(MARGIN, width - MARGIN - tw));
      } else if (align === 'right') {
        tx = Math.max(Math.min(x, width - MARGIN), Math.min(width - MARGIN, MARGIN + tw));
      } else {
        tx = clamp(x, MARGIN + tw / 2, Math.max(MARGIN + tw / 2, width - MARGIN - tw / 2));
      }
      const ty = clamp(y, MARGIN + halfH, Math.max(MARGIN + halfH, height - MARGIN - halfH));
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.fillText(out, tx, ty);
        ctx.restore();
      } else {
        ctx.fillText(out, tx, ty);
      }
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 24 : 36;
      const padR = compact ? 16 : 26;
      const hudFs = compact ? 11.5 : 12.5;
      const hudLineGap = hudFs + 5;
      const hudX = Math.max(MARGIN, padL);
      const hudMaxW = Math.max(60, width - hudX - MARGIN);
      const minHudFs = compact ? 11.5 : 12;

      const rawHud: { text: string; color: string }[] = [
        {
          text: `U=${U.toFixed(0)}V  d=${(d * 1000).toFixed(1)}mm  L=${(L * 100).toFixed(1)}cm  v₀=${(
            v0 / 1e6
          ).toFixed(2)}×10⁶m/s`,
          color: cNeutral
        },
        {
          text: `E=U/d=${formatSci(E, 2)} V/m  y=${(yEnd * 1000).toFixed(2)} mm  φ=${phiEndDeg.toFixed(1)}°`,
          color: cField
        },
        {
          text: hitPlate
            ? `打板判定：y=${((d / 2) * 1000).toFixed(1)}mm ≥ d/2（撞击极板）`
            : `穿出电场：y<d/2  tanφ=${tanExit.toFixed(3)}（φ=${tanExitDeg.toFixed(1)}°）`,
          color: hitPlate ? cEnergy : cAcc
        }
      ];
      const wrapMono = (text: string, maxWidth: number, maxLines: number): string[] => {
        const lines: string[] = [];
        let curLine = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (curLine.length > 0 && ctx.measureText(curLine + ch).width > maxWidth) {
            lines.push(curLine);
            curLine = '';
            if (lines.length >= maxLines) {
              let last = lines[maxLines - 1];
              let j = i;
              while (j < text.length) {
                const next = last + text[j];
                if (ctx.measureText(next).width > maxWidth) break;
                last = next;
                j++;
              }
              if (j < text.length) {
                while (last.length > 0 && ctx.measureText(last + '…').width > maxWidth) {
                  last = last.slice(0, -1);
                }
                last += '…';
              }
              lines[maxLines - 1] = last;
              return lines;
            }
            if (ch !== ' ') curLine = ch;
          } else {
            curLine += ch;
          }
        }
        if (curLine.length > 0) lines.push(curLine);
        return lines;
      };
      const hudLines: { text: string; color: string; x: number; y: number; size: number }[] = [];
      let hudCursorY = MARGIN;
      for (const raw of rawHud) {
        let size = hudFs;
        const text = raw.text;
        ctx.font = `500 ${size}px ${CANVAS_FONT_MONO}`;
        let w = ctx.measureText(text).width;
        if (w > hudMaxW) {
          size = Math.max(minHudFs, size * (hudMaxW / w));
          ctx.font = `500 ${size}px ${CANVAS_FONT_MONO}`;
          w = ctx.measureText(text).width;
        }
        const parts = w > hudMaxW ? wrapMono(text, hudMaxW, 2) : [text];
        for (const part of parts) {
          hudLines.push({ text: part, color: raw.color, x: hudX, y: hudCursorY, size });
          hudCursorY += hudLineGap;
        }
      }
      const hudBottom = hudCursorY;

      const padT = Math.max(compact ? 62 : 76, hudBottom + 10);
      const padB = compact ? 26 : 34;
      const plotW = Math.max(120, width - padL - padR);
      const availH = Math.max(60, height - padT - padB);
      const plateGapPx = clamp(availH * 0.62, compact ? 56 : 70, compact ? 104 : 132);
      const centerY = padT + availH * 0.5;
      const topPlateY = centerY - plateGapPx / 2;
      const botPlateY = centerY + plateGapPx / 2;

      const plateLen = plotW * 0.58;
      const xPlateL = padL + plotW * 0.21;
      const xPlateR = xPlateL + plateLen;

      const mapX = (xp: number): number =>
        xPlateL + (xp / L) * plateLen;
      const mapY = (yp: number): number =>
        centerY + (yp / d) * plateGapPx;

      /* 背景网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = padT + (availH * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }

      /* 平行板 */
      const plateT = compact ? 5 : 7;
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.35)' : 'rgba(63,61,56,0.30)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.rect(xPlateL - 6, topPlateY - plateT / 2, plateLen + 12, plateT);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(xPlateL - 6, botPlateY - plateT / 2, plateLen + 12, plateT);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      label('+', xPlateL - 20, topPlateY, cForce, false);
      label('−', xPlateL - 20, botPlateY, cKin, false);

      /* 电场线与 E 标签 */
      const fieldTop = topPlateY + plateT / 2 + 2;
      const fieldBot = botPlateY - plateT / 2 - 2;
      const nLines = compact ? 6 : 8;
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 8;
      }
      ctx.strokeStyle = cField;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < nLines; i++) {
        const lx = xPlateL + (plateLen * (i + 0.5)) / nLines;
        ctx.beginPath();
        ctx.moveTo(lx, fieldTop);
        ctx.lineTo(lx, fieldBot);
        ctx.stroke();
        /* 向下箭头 */
        const ay = fieldTop + (fieldBot - fieldTop) * 0.62;
        ctx.beginPath();
        ctx.moveTo(lx, ay + 5);
        ctx.lineTo(lx - 4, ay - 3);
        ctx.lineTo(lx + 4, ay - 3);
        ctx.closePath();
        ctx.fillStyle = cField;
        ctx.fill();
      }
      ctx.restore();

      const eHi = hi('E');
      const eLabelX = xPlateL + plateLen * 0.86;
      const eLabelY = topPlateY + plateGapPx * 0.24;
      label('E', eLabelX + 10, eLabelY, cField, eHi);
      hitsRef.current.push({ sym: 'E', x: eLabelX + 10, y: eLabelY, r: 24 });

      /* 电压 U 双箭头 */
      const uHi = hi('U');
      const uX = xPlateL - 14;
      ctx.save();
      if (dark && uHi) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 9;
      }
      doubleArrow(uX, topPlateY, uX, botPlateY, cField, uHi ? 2.8 : 1.5);
      ctx.restore();
      label('U', uX - 12, centerY, cField, uHi, 'right');
      hitsRef.current.push({ sym: 'U', x: uX, y: centerY, r: 24 });

      /* 中线参考虚线 */
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xPlateL - 10, centerY);
      ctx.lineTo(xPlateR + 16, centerY);
      ctx.stroke();
      ctx.restore();

      /* 初速度 v₀ 箭头 */
      const v0Hi = hi('v0');
      const v0StartX = Math.max(padL, xPlateL - (compact ? 54 : 70));
      const v0EndX = v0StartX + (compact ? 34 : 44);
      ctx.save();
      if (dark && v0Hi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(v0StartX, centerY, v0EndX, centerY, cKin, v0Hi ? 3.2 : 2.0, 7);
      ctx.restore();
      label('v₀', v0StartX + (v0EndX - v0StartX) / 2, centerY - 14, cKin, v0Hi);
      hitsRef.current.push({ sym: 'v0', x: v0EndX, y: centerY, r: 24 });
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(v0EndX, centerY);
      ctx.lineTo(xPlateL, centerY);
      ctx.stroke();
      ctx.restore();

      /* 电荷 q 标签（入口处） */
      const qHi = hi('q');
      const qX = xPlateL + 14;
      const qY = centerY - 16;
      label('q (+e)', qX + 14, qY, cForce, qHi);
      hitsRef.current.push({ sym: 'q', x: qX + 14, y: qY, r: 24 });

      /* 加速度 a 矢量（示意） */
      const aX = mapX(xEnd * 0.35);
      const aY = centerY + 14;
      ctx.save();
      ctx.globalAlpha = 0.9;
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 8;
      }
      arrow(aX, aY, aX, aY + (compact ? 22 : 28), cAcc, 1.8, 6);
      ctx.restore();
      label('a', aX + 10, aY + (compact ? 12 : 15), cAcc, false, 'left');

      /* 完整抛物线虚线 */
      const yOf = (xp: number): number =>
        Math.min(d / 2, 0.5 * a * (xp / v0) * (xp / v0));
      ctx.save();
      ctx.setLineDash([5, 4]);
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 8;
      }
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const nSeg = 64;
      for (let i = 0; i <= nSeg; i++) {
        const xp = (xEnd * i) / nSeg;
        const px = mapX(xp);
        const py = mapY(yOf(xp));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 动画相位 */
      const cyc = elapsedRef.current % 2.6;
      const prog = clamp(cyc / 2.0, 0, 1);
      const xCur = xEnd * prog;
      const yCur = yOf(xCur);

      /* 已走过的轨迹 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = cKin;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const nCur = Math.max(2, Math.round(nSeg * prog));
      for (let i = 0; i <= nCur; i++) {
        const xp = (xCur * i) / nCur;
        const px = mapX(xp);
        const py = mapY(yOf(xp));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* dark-window 粒子残影尾迹 */
      if (dark) {
        const trailStep = 0.045;
        for (let k = 4; k >= 1; k--) {
          const pp = prog - trailStep * k;
          if (pp <= 0) continue;
          const tx = mapX(xEnd * pp);
          const ty = mapY(yOf(xEnd * pp));
          ctx.save();
          ctx.globalAlpha = 0.30 - k * 0.06;
          ctx.fillStyle = cKin;
          ctx.beginPath();
          ctx.arc(tx, ty, compact ? 4.5 : 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 运动粒子 */
      const ballX = mapX(xCur);
      const ballY = mapY(yCur);
      ctx.save();
      if (dark) {
        ctx.shadowColor = qHi ? cForce : cKin;
        ctx.shadowBlur = qHi ? 14 : 12;
      }
      ctx.fillStyle = cKin;
      ctx.beginPath();
      ctx.arc(ballX, ballY, compact ? 4.5 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 打板 / 穿出标记 */
      if (hitPlate) {
        const imX = mapX(xEnd);
        const imY = mapY(d / 2);
        ctx.save();
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = 10;
        }
        ctx.strokeStyle = cEnergy;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(imX, imY, compact ? 8 : 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(imX - 6, imY - 6);
        ctx.lineTo(imX + 6, imY + 6);
        ctx.moveTo(imX + 6, imY - 6);
        ctx.lineTo(imX - 6, imY + 6);
        ctx.stroke();
        ctx.restore();
        label('打板', imX, imY + (compact ? 18 : 22), cEnergy, true);
      } else {
        /* 出射速度方向与直线延长 */
        const eX = mapX(xEnd);
        const eY = mapY(yEnd);
        const dirAng = Math.atan(tanEnd);
        const ux = Math.cos(dirAng);
        const uy = Math.sin(dirAng);
        ctx.save();
        ctx.setLineDash([4, 4]);
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 8;
        }
        ctx.strokeStyle = cKin;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(eX, eY);
        ctx.lineTo(eX + ux * (compact ? 34 : 48), eY + uy * (compact ? 34 : 48));
        ctx.stroke();
        ctx.restore();
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 8;
        }
        arrow(
          eX,
          eY,
          eX + ux * (compact ? 30 : 42),
          eY + uy * (compact ? 30 : 42),
          cKin,
          1.9,
          6
        );
        ctx.restore();
        /* 偏转角 φ 弧 */
        const arcR = compact ? 26 : 34;
        ctx.save();
        ctx.strokeStyle = cField;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(eX, eY, arcR, 0, dirAng);
        ctx.stroke();
        ctx.restore();
        label(
          'φ',
          eX + (arcR + 12) * Math.cos(dirAng / 2),
          eY + (arcR + 12) * Math.sin(dirAng / 2),
          cField,
          false
        );
      }

      /* 偏转位移 y 双箭头 */
      const yHi = hi('y');
      const dimX = hitPlate
        ? Math.min(width - padR - 6, mapX(xEnd) + (compact ? 12 : 16))
        : Math.min(width - padR - 6, xPlateR + (compact ? 12 : 18));
      const yEndY = mapY(yEnd);
      ctx.save();
      if (dark && yHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 9;
      }
      doubleArrow(dimX, centerY, dimX, yEndY, cKin, yHi ? 2.8 : 1.5);
      ctx.restore();
      label('y', dimX + (compact ? 10 : 13), (centerY + yEndY) / 2, cKin, yHi, 'left');
      hitsRef.current.push({
        sym: 'y',
        x: dimX,
        y: (centerY + yEndY) / 2,
        r: 26
      });

      /* HUD */
      for (const line of hudLines) {
        ctx.save();
        ctx.font = `500 ${line.size}px ${CANVAS_FONT_MONO}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = line.color;
        ctx.fillText(line.text, line.x, line.y);
        ctx.restore();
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
      for (const target of hitsRef.current) {
        const dHit = Math.hypot(px - target.x, py - target.y);
        if (dHit <= target.r && dHit < bestD) {
          best = target.sym;
          bestD = dHit;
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
      const dtFrame = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dtFrame;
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

    draw();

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
  }, [
    U,
    d,
    L,
    v0,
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
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="匀强电场类平抛实验：平行板电场线、抛物线轨迹、偏转位移与打板判定"
      />
    </div>
  );
};

export default ElectricDeflectionLab;
