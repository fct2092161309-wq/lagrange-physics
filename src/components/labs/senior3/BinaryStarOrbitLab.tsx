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

function fract(x: number): number {
  return x - Math.floor(x);
}

/**
 * 双星系统天体模型：m1 / m2（×10³⁰ kg）/ L（×10¹¹ m）。
 * 双星绕共同质心 O 做同周期圆周运动：
 * r1 = m2L/(m1+m2)、r2 = m1L/(m1+m2)、m1r1 = m2r2、
 * T = 2π√(L³/(G(m1+m2)))。
 * 悬停 m1 / m2 / r1 / r2 / T 触发 onHoverSymbol，highlightedSymbol 高亮。
 */
export const BinaryStarOrbitLab: FC<LabRuntimeProps> = ({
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

  const m1 = clamp(asNumber(params.m1, 4), 0.5, 20);
  const m2 = clamp(asNumber(params.m2, 2), 0.5, 20);
  const L = clamp(asNumber(params.L, 3), 0.8, 8);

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

    /* ── 物理量（质量单位 10³⁰ kg，长度单位 10¹¹ m） ── */
    const total = m1 + m2;
    const r1 = (m2 / total) * L;
    const r2 = (m1 / total) * L;
    const G = 6.674e-11;
    const Lm = L * 1e11;
    const Mkg = total * 1e30;
    const omegaSI = Math.sqrt((G * Mkg) / (Lm * Lm * Lm));
    const Tsec = (2 * Math.PI) / omegaSI;
    const Tdays = Tsec / 86400;
    const maxFrac = Math.max(m1, m2) / total;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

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

    const doubleArrow = (
      ax1: number,
      ay1: number,
      ax2: number,
      ay2: number,
      color: string,
      lw: number
    ) => {
      arrow(ax1, ay1, ax2, ay2, color, lw, 4.5);
      arrow(ax2, ay2, ax1, ay1, color, lw, 4.5);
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

      const stripH = compact ? 44 : 54;
      const sceneTop = padT + stripH;
      const sceneBottom = height - padB;
      const sceneH = Math.max(72, sceneBottom - sceneTop);
      const sceneLeft = padL - 4;
      const sceneRight = width - padR + 4;
      const sceneW = Math.max(90, sceneRight - sceneLeft);
      const cx = sceneLeft + sceneW * 0.5;
      const cy = sceneTop + sceneH * 0.46;

      const phi = elapsedRef.current * ((Math.PI * 2) / 4.6);
      const theta1 = phi + 0.92;
      const theta2 = theta1 + Math.PI;

      /* ── 顶部信息条 ── */
      drawLabel(
        '双星系统 · 引力提供向心力',
        padL + 2,
        padT + 10,
        cEnergy,
        true,
        'left',
        false,
        compact ? 11.5 : 13,
        contentW * 0.6
      );
      const tText = compact ? `T=${Tdays.toFixed(0)}d` : `T = ${Tdays.toFixed(1)} d`;
      drawLabel(
        tText,
        padL + contentW,
        padT + 10,
        hi('T') ? cAcc : rgba(cAcc, dark ? 0.95 : 0.9),
        hi('T'),
        'right',
        true,
        compact ? 11.5 : 12.5,
        contentW * 0.38
      );
      pushHit('T', padL + contentW - 22, padT + 10, 24);

      const colW = contentW / 4;
      const row2Y = padT + (compact ? 31 : 35);
      const cols = [padL + 2, padL + colW + 2, padL + colW * 2 + 2, padL + colW * 3 + 2];
      const m1Text = compact ? `m1=${m1.toFixed(1)}` : `m1 = ${m1.toFixed(1)}×10³⁰kg`;
      const m2Text = compact ? `m2=${m2.toFixed(1)}` : `m2 = ${m2.toFixed(1)}×10³⁰kg`;
      const r1Text = compact ? `r1=${r1.toFixed(2)}` : `r1 = ${r1.toFixed(2)}×10¹¹m`;
      const r2Text = compact ? `r2=${r2.toFixed(2)}` : `r2 = ${r2.toFixed(2)}×10¹¹m`;
      drawLabel(m1Text, cols[0], row2Y, hi('m1') ? cForce : rgba(cForce, dark ? 0.95 : 0.9), hi('m1'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(m2Text, cols[1], row2Y, hi('m2') ? cKin : rgba(cKin, dark ? 0.95 : 0.9), hi('m2'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(r1Text, cols[2], row2Y, hi('r1') ? cForce : rgba(cForce, dark ? 0.95 : 0.9), hi('r1'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(r2Text, cols[3], row2Y, hi('r2') ? cKin : rgba(cKin, dark ? 0.95 : 0.9), hi('r2'), 'left', true, compact ? 11.5 : 12, colW - 6);
      pushHit('m1', cols[0] + 18, row2Y, 22);
      pushHit('m2', cols[1] + 18, row2Y, 22);
      pushHit('r1', cols[2] + 18, row2Y, 22);
      pushHit('r2', cols[3] + 18, row2Y, 22);

      /* ── 深空场景 ── */
      ctx.save();
      rrPath(sceneLeft, sceneTop - 4, sceneW, sceneH + 6, 12);
      ctx.clip();

      const skyGrad = ctx.createLinearGradient(sceneLeft, sceneTop, sceneRight, sceneBottom);
      if (dark) {
        skyGrad.addColorStop(0, 'rgba(22,27,58,0.92)');
        skyGrad.addColorStop(0.5, 'rgba(9,13,26,0.94)');
        skyGrad.addColorStop(1, 'rgba(8,18,30,0.95)');
      } else {
        skyGrad.addColorStop(0, 'rgba(226,232,255,0.95)');
        skyGrad.addColorStop(0.55, 'rgba(238,244,252,0.96)');
        skyGrad.addColorStop(1, 'rgba(224,242,244,0.96)');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(sceneLeft, sceneTop - 4, sceneW, sceneH + 6);

      /* 星云光晕 */
      const neb1 = ctx.createRadialGradient(
        sceneLeft + sceneW * 0.24,
        sceneTop + sceneH * 0.28,
        2,
        sceneLeft + sceneW * 0.24,
        sceneTop + sceneH * 0.28,
        sceneW * 0.45
      );
      neb1.addColorStop(0, rgba(cEnergy, dark ? 0.22 : 0.14));
      neb1.addColorStop(1, rgba(cEnergy, 0));
      ctx.fillStyle = neb1;
      ctx.fillRect(sceneLeft, sceneTop - 4, sceneW, sceneH + 6);
      const neb2 = ctx.createRadialGradient(
        sceneLeft + sceneW * 0.78,
        sceneTop + sceneH * 0.74,
        2,
        sceneLeft + sceneW * 0.78,
        sceneTop + sceneH * 0.74,
        sceneW * 0.42
      );
      neb2.addColorStop(0, rgba(cField, dark ? 0.2 : 0.12));
      neb2.addColorStop(1, rgba(cField, 0));
      ctx.fillStyle = neb2;
      ctx.fillRect(sceneLeft, sceneTop - 4, sceneW, sceneH + 6);

      /* 星野（确定性伪随机 + 闪烁） */
      const twPhase = elapsedRef.current * 1.15;
      for (let si = 0; si < 104; si++) {
        const sxN = fract(Math.sin(si * 12.9898 + 1.37) * 43758.5453);
        const syN = fract(Math.sin(si * 78.233 + 4.71) * 24634.6345);
        const sx = sceneLeft + 6 + sxN * (sceneW - 12);
        const sy = sceneTop + 4 + syN * (sceneH - 8);
        const baseR = 0.45 + fract(Math.sin(si * 33.71) * 1731.7) * 1.15;
        const tw = 0.55 + 0.45 * Math.sin(twPhase + si * 1.73);
        const starAlpha = (dark ? 0.28 + 0.5 * fract(si * 0.618) : 0.22 + 0.32 * fract(si * 0.618)) * tw;
        ctx.save();
        ctx.fillStyle =
          si % 7 === 0
            ? rgba(cAcc, starAlpha)
            : si % 5 === 0
            ? rgba(cKin, starAlpha)
            : dark
            ? `rgba(226,232,240,${starAlpha})`
            : `rgba(51,65,85,${starAlpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, baseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 轨道尺度：最大轨道半径不超过场景内接半径 */
      const fitR = Math.max(26, Math.min(sceneW * 0.38, sceneH * 0.37) - (compact ? 14 : 24));
      const sepPx = fitR / Math.max(0.5, maxFrac);
      const scale = sepPx / L;
      const r1Px = r1 * scale;
      const r2Px = r2 * scale;
      const x1 = cx + Math.cos(theta1) * r1Px;
      const y1 = cy + Math.sin(theta1) * r1Px;
      const x2 = cx + Math.cos(theta2) * r2Px;
      const y2 = cy + Math.sin(theta2) * r2Px;
      const rad1 = clamp(4.5 + Math.sqrt(m1) * 4.4, 8, 21);
      const rad2 = clamp(4.5 + Math.sqrt(m2) * 4.4, 8, 21);

      /* 轨道圆环 */
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = hi('r1') ? 1.8 : 1.1;
      ctx.strokeStyle = hi('r1') ? rgba(cForce, 0.75) : rgba(cForce, dark ? 0.28 : 0.34);
      ctx.beginPath();
      ctx.arc(cx, cy, r1Px, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = hi('r2') ? 1.8 : 1.1;
      ctx.strokeStyle = hi('r2') ? rgba(cKin, 0.75) : rgba(cKin, dark ? 0.28 : 0.34);
      ctx.beginPath();
      ctx.arc(cx, cy, r2Px, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 渐隐轨道尾迹 */
      const trailSpan = 1.75;
      const trailSegs = 34;
      const drawTrail = (orbitR: number, angleNow: number, colorHex: string) => {
        if (orbitR < 4) return;
        ctx.save();
        ctx.lineCap = 'round';
        if (dark) {
          ctx.shadowColor = colorHex;
          ctx.shadowBlur = 9;
        }
        for (let ti = 0; ti < trailSegs; ti++) {
          const f0 = ti / trailSegs;
          const f1 = (ti + 1) / trailSegs;
          const a0 = angleNow - trailSpan * (1 - f0);
          const a1 = angleNow - trailSpan * (1 - f1);
          const fade = Math.pow(f1, 2.1);
          ctx.strokeStyle = rgba(colorHex, (dark ? 0.72 : 0.55) * fade);
          ctx.lineWidth = 0.7 + fade * 2.6;
          ctx.beginPath();
          ctx.arc(cx, cy, orbitR, a0, a1);
          ctx.stroke();
        }
        ctx.restore();
      };
      drawTrail(r1Px, theta1, cForce);
      drawTrail(r2Px, theta2, cKin);

      /* 引力连线（等大反向） */
      ctx.save();
      const linkGrad = ctx.createLinearGradient(x1, y1, x2, y2);
      linkGrad.addColorStop(0, rgba(cForce, dark ? 0.65 : 0.55));
      linkGrad.addColorStop(0.5, rgba(cAcc, dark ? 0.45 : 0.36));
      linkGrad.addColorStop(1, rgba(cKin, dark ? 0.65 : 0.55));
      ctx.strokeStyle = linkGrad;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 5]);
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 7;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();

      /* 质心 O：十字准星 + 脉冲环 */
      const pulse = 0.5 + 0.5 * Math.sin(elapsedRef.current * 2.8);
      ctx.save();
      ctx.strokeStyle = rgba(cEnergy, dark ? 0.75 : 0.68);
      ctx.lineWidth = 1.3;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 6 + pulse * 2.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 11, cy);
      ctx.lineTo(cx + 11, cy);
      ctx.moveTo(cx, cy - 11);
      ctx.lineTo(cx, cy + 11);
      ctx.stroke();
      ctx.fillStyle = cEnergy;
      ctx.beginPath();
      ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel(
        'O',
        cx,
        cy + 18,
        cEnergy,
        true,
        'center',
        true,
        compact ? 11.5 : 12
      );

      /* 引力矢量（作用于两星，指向彼此） */
      const dirX = Math.cos(theta1);
      const dirY = Math.sin(theta1);
      const fArrowLen = clamp(Math.min(sepPx * 0.18, 34), 14, 34);
      arrow(
        x1 - dirX * (rad1 + 3),
        y1 - dirY * (rad1 + 3),
        x1 - dirX * (rad1 + 3 + fArrowLen),
        y1 - dirY * (rad1 + 3 + fArrowLen),
        cAcc,
        hi('m1') ? 2.5 : 1.8,
        5
      );
      arrow(
        x2 + dirX * (rad2 + 3),
        y2 + dirY * (rad2 + 3),
        x2 + dirX * (rad2 + 3 + fArrowLen),
        y2 + dirY * (rad2 + 3 + fArrowLen),
        cAcc,
        hi('m2') ? 2.5 : 1.8,
        5
      );

      /* 半径尺寸线 r1 / r2 */
      const perpX = -dirY;
      const perpY = dirX;
      const dimOff = compact ? 12 : 16;

      /* r1 */
      const r1aX = cx + perpX * dimOff;
      const r1aY = cy + perpY * dimOff;
      const r1bX = x1 + perpX * dimOff;
      const r1bY = y1 + perpY * dimOff;
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.28 : 0.24);
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(r1aX, r1aY);
      ctx.moveTo(x1, y1);
      ctx.lineTo(r1bX, r1bY);
      ctx.stroke();
      ctx.restore();
      if (r1Px > 16) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = hi('r1') ? 10 : 4;
        }
        doubleArrow(r1aX, r1aY, r1bX, r1bY, hi('r1') ? cForce : rgba(cForce, 0.9), hi('r1') ? 2 : 1.3);
        ctx.restore();
      }
      const r1LabelX = clamp((r1aX + r1bX) / 2 + perpX * 10, sceneLeft + 30, sceneRight - 30);
      const r1LabelY = clamp((r1aY + r1bY) / 2 + perpY * 10, sceneTop + 16, sceneBottom - 34);
      drawLabel(
        'r1',
        r1LabelX,
        r1LabelY,
        cForce,
        hi('r1'),
        'center',
        true,
        compact ? 11.5 : 12,
        sceneW * 0.22
      );
      pushHit('r1', r1LabelX, r1LabelY, 20);
      pushHit('r1', (cx + x1) / 2, (cy + y1) / 2, Math.max(15, r1Px * 0.25));

      /* r2 */
      const r2aX = cx - perpX * dimOff;
      const r2aY = cy - perpY * dimOff;
      const r2bX = x2 - perpX * dimOff;
      const r2bY = y2 - perpY * dimOff;
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.28 : 0.24);
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(r2aX, r2aY);
      ctx.moveTo(x2, y2);
      ctx.lineTo(r2bX, r2bY);
      ctx.stroke();
      ctx.restore();
      if (r2Px > 16) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = hi('r2') ? 10 : 4;
        }
        doubleArrow(r2aX, r2aY, r2bX, r2bY, hi('r2') ? cKin : rgba(cKin, 0.9), hi('r2') ? 2 : 1.3);
        ctx.restore();
      }
      const r2LabelX = clamp((r2aX + r2bX) / 2 - perpX * 10, sceneLeft + 30, sceneRight - 30);
      const r2LabelY = clamp((r2aY + r2bY) / 2 - perpY * 10, sceneTop + 16, sceneBottom - 34);
      drawLabel(
        'r2',
        r2LabelX,
        r2LabelY,
        cKin,
        hi('r2'),
        'center',
        true,
        compact ? 11.5 : 12,
        sceneW * 0.22
      );
      pushHit('r2', r2LabelX, r2LabelY, 20);
      pushHit('r2', (cx + x2) / 2, (cy + y2) / 2, Math.max(15, r2Px * 0.25));

      /* ── 发光双星 ── */
      const drawStar = (
        sx: number,
        sy: number,
        sr: number,
        colorHex: string,
        symKey: string,
        labelText: string
      ) => {
        const starHi = hi(symKey);
        const breathe = 1 + 0.06 * Math.sin(elapsedRef.current * 3.1 + sx * 0.02);
        const glowR = sr * (starHi ? 4.4 : 3.4) * breathe;
        const glow = ctx.createRadialGradient(sx, sy, sr * 0.2, sx, sy, glowR);
        glow.addColorStop(0, rgba(colorHex, dark ? 0.75 : 0.55));
        glow.addColorStop(0.35, rgba(colorHex, dark ? 0.28 : 0.18));
        glow.addColorStop(1, rgba(colorHex, 0));
        ctx.save();
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        /* 衍射星芒 */
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(theta1 * 0.35 + 0.3);
        const spikeLen = sr * (starHi ? 3.9 : 3.1) * breathe;
        for (let spk = 0; spk < 4; spk++) {
          const sang = (spk * Math.PI) / 2;
          const sg = ctx.createLinearGradient(
            Math.cos(sang) * sr * 0.5,
            Math.sin(sang) * sr * 0.5,
            Math.cos(sang) * spikeLen,
            Math.sin(sang) * spikeLen
          );
          sg.addColorStop(0, rgba(colorHex, dark ? 0.75 : 0.55));
          sg.addColorStop(1, rgba(colorHex, 0));
          ctx.strokeStyle = sg;
          ctx.lineWidth = Math.max(1, sr * 0.12);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(sang) * sr * 0.4, Math.sin(sang) * sr * 0.4);
          ctx.lineTo(Math.cos(sang) * spikeLen, Math.sin(sang) * spikeLen);
          ctx.stroke();
        }
        ctx.restore();

        /* 星体核心 */
        const core = ctx.createRadialGradient(sx - sr * 0.28, sy - sr * 0.28, sr * 0.08, sx, sy, sr);
        core.addColorStop(0, dark ? 'rgba(255,255,255,0.98)' : 'rgba(255,255,255,1)');
        core.addColorStop(0.42, rgba(colorHex, dark ? 0.95 : 0.88));
        core.addColorStop(1, rgba(colorHex, dark ? 0.55 : 0.62));
        ctx.save();
        if (dark) {
          ctx.shadowColor = colorHex;
          ctx.shadowBlur = starHi ? 22 : 14;
        }
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba(colorHex, starHi ? 1 : 0.75);
        ctx.lineWidth = starHi ? 2 : 1.2;
        ctx.stroke();
        ctx.restore();

        /* 质量标签 */
        const outLen = sr + (compact ? 16 : 20);
        const labX = clamp(sx + Math.cos(symKey === 'm1' ? theta1 : theta2) * outLen, sceneLeft + 26, sceneRight - 26);
        const labY = clamp(sy + Math.sin(symKey === 'm1' ? theta1 : theta2) * outLen, sceneTop + 16, sceneBottom - 40);
        drawLabel(labelText, labX, labY, colorHex, starHi, 'center', true, compact ? 11.5 : 12, sceneW * 0.28);
        pushHit(symKey, sx, sy, sr + 18);
        pushHit(symKey, labX, labY, 20);
      };

      drawStar(x1, y1, rad1, cForce, 'm1', 'm1');
      drawStar(x2, y2, rad2, cKin, 'm2', 'm2');

      ctx.restore();

      /* 场景边框 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.14)' : 'rgba(63,61,56,0.12)';
      ctx.lineWidth = 1;
      rrPath(sceneLeft, sceneTop - 4, sceneW, sceneH + 6, 12);
      ctx.stroke();
      ctx.restore();

      /* 底部守恒关系胶囊 */
      const pillW = Math.min(contentW * 0.92, compact ? 290 : 420);
      const pillH = compact ? 24 : 28;
      const pillX = width * 0.5 - pillW / 2;
      const pillY = sceneBottom - pillH - (compact ? 5 : 8);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.62)' : 'rgba(255,255,255,0.84)';
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.18)' : 'rgba(63,61,56,0.14)';
      ctx.lineWidth = 1;
      rrPath(pillX, pillY, pillW, pillH, pillH / 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      const moment = m1 * r1;
      const ratio = r2 > 1e-9 ? r1 / r2 : 0;
      drawLabel(
        compact
          ? `m1r1=m2r2=${moment.toFixed(2)} · r1/r2=${ratio.toFixed(2)}`
          : `m₁r₁ = m₂r₂ = ${moment.toFixed(2)}（×10⁴¹ kg·m） · r₁ : r₂ = m₂ : m₁ = ${ratio.toFixed(2)}`,
        width * 0.5,
        pillY + pillH / 2,
        cEnergy,
        true,
        'center',
        true,
        compact ? 11.5 : 11.5,
        pillW - 16
      );
      pushHit('r1', pillX + pillW * 0.32, pillY + pillH / 2, 18);
      pushHit('r2', pillX + pillW * 0.68, pillY + pillH / 2, 18);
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
  }, [m1, m2, L, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="双星系统实验：两颗恒星绕共同质心做圆周运动，轨道半径反比于质量"
      />
    </div>
  );
};

export default BinaryStarOrbitLab;
