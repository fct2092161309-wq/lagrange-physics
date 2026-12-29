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
}

interface OpticGeom {
  mode: number;
  centerX: number;
  centerY: number;
  radius: number;
  entryX: number;
  entryY: number;
  handleX: number;
  handleY: number;
  glassSize: number;
}

const SPECTRUM_COLORS = [
  '#FF3B30',
  '#FF9500',
  '#FFD60A',
  '#34C759',
  '#00C7BE',
  '#0A84FF',
  '#8E5CF6'
];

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

function intersectSegment(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): { u: number; v: number } | null {
  const sx = bx - ax;
  const sy = by - ay;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-9) return null;
  const qx = ax - ox;
  const qy = ay - oy;
  const u = (qx * sy - qy * sx) / denom;
  const v = (qx * dy - qy * dx) / denom;
  if (u <= 1e-4 || v < -1e-4 || v > 1.0001) return null;
  return { u, v };
}

/**
 * 全反射与三棱镜色散实验
 * 参数：angleI（入射角 i / °）/ n（折射率）/ mode（0 全反射 / 1 三棱镜色散）
 * - mode=0：半圆柱玻璃（光密）→ 空气（光疏），临界角 sinC = 1/n；
 *   i<C 时折射光与部分反射光并存，i≥C 时折射光突变消失、发生全反射；
 * - mode=1：白光以入射角 i 射入等边三棱镜，不同颜色折射率 n(λ) 不同，出射展开为彩虹色散；
 * - 画布可直接拖动入射光手柄改变入射角 i。
 * 悬停 i / C / n 触发 onHoverSymbol。
 */
export const TotalReflectionPrismLab: FC<LabRuntimeProps> = ({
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
  const dragRef = useRef<DragState>({ active: false, pointerId: -1 });
  const geomRef = useRef<OpticGeom>({
    mode: 0,
    centerX: 0,
    centerY: 0,
    radius: 100,
    entryX: 0,
    entryY: 0,
    handleX: 0,
    handleY: 0,
    glassSize: 160
  });

  const angleI = clamp(asNumber(params.angleI, 48), 5, 85);
  const n = clamp(asNumber(params.n, 1.5), 1.1, 2.2);
  const mode = Math.round(clamp(asNumber(params.mode, 0), 0, 1));

  const criticalRad = Math.asin(clamp(1 / n, 0, 1));
  const criticalDeg = (criticalRad * 180) / Math.PI;
  const iRad = (angleI * Math.PI) / 180;
  const isTir = mode === 0 && angleI >= criticalDeg - 1e-6;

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

    const rayLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      alpha: number,
      glow: boolean,
      dashed = false
    ) => {
      ctx.save();
      ctx.strokeStyle = rgba(color, alpha);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([5, 4]);
      if (dark && glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    /**
     * 在一条射线上绘制发光光子（静态展示与播放流动统一）。
     */
    const drawPhotons = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      count: number,
      speed: number,
      phaseOffset: number,
      alpha: number,
      glowRadius: number
    ) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len < 2) return;
      const flow = isPlaying ? elapsedRef.current * speed : 0.18 + phaseOffset * 0.07;
      for (let pIdx = 0; pIdx < count; pIdx++) {
        const frac = (((pIdx / count + phaseOffset + flow) % 1) + 1) % 1;
        const px = x1 + (x2 - x1) * frac;
        const py = y1 + (y2 - y1) * frac;
        const pulse = 0.72 + 0.28 * Math.sin(pIdx * 1.9 + phaseOffset * 6.2 + (isPlaying ? elapsedRef.current * 6 : 1));
        ctx.save();
        const halo = ctx.createRadialGradient(px, py, 0.3, px, py, glowRadius * (0.7 + pulse * 0.5));
        halo.addColorStop(0, rgba(color, alpha));
        halo.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, glowRadius * (0.7 + pulse * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dark ? 'rgba(255,255,255,0.95)' : rgba(color, 0.95);
        ctx.beginPath();
        ctx.arc(px, py, 1.9 + pulse * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawAngleArc = (
      cxA: number,
      cyA: number,
      radiusA: number,
      angA: number,
      angB: number,
      color: string,
      text: string,
      emphasized: boolean,
      counterclockwise = false
    ): { x: number; y: number } => {
      ctx.save();
      ctx.strokeStyle = rgba(color, emphasized ? 0.95 : 0.78);
      ctx.lineWidth = emphasized ? 2.2 : 1.5;
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = emphasized ? 9 : 0;
      }
      ctx.beginPath();
      const start = counterclockwise ? angB : angA;
      const end = counterclockwise ? angA : angB;
      ctx.arc(cxA, cyA, radiusA, start, end, counterclockwise);
      ctx.stroke();
      ctx.restore();
      const mid = (angA + angB) / 2;
      const lx = cxA + Math.cos(mid) * (radiusA + 15);
      const ly = cyA + Math.sin(mid) * (radiusA + 15);
      drawLabel(text, lx, ly, color, emphasized, 'center', true, compact ? 11 : 11.5);
      return { x: lx, y: ly };
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 12 : 16;
      const padB = compact ? 10 : 14;
      const contentW = Math.max(140, width - padL - padR);
      const contentH = Math.max(120, height - padT - padB);

      const stripH = compact ? 40 : 46;
      const row2Y = padT + (compact ? 27 : 30);
      const sceneX = padL - 2;
      const sceneY = padT + stripH;
      const sceneW = contentW + 4;
      const sceneH = Math.max(100, contentH - stripH);

      const colW = contentW / 3;
      const col1X = padL + 2;
      const col2X = padL + colW + 2;
      const col3X = padL + colW * 2 + 2;

      /* 场景背景 */
      const sceneGrad = ctx.createLinearGradient(0, sceneY, 0, sceneY + sceneH);
      if (mode === 0) {
        sceneGrad.addColorStop(0, dark ? 'rgba(45,212,191,0.055)' : 'rgba(13,148,136,0.04)');
        sceneGrad.addColorStop(1, dark ? 'rgba(96,165,250,0.03)' : 'rgba(37,99,235,0.025)');
      } else {
        sceneGrad.addColorStop(0, dark ? 'rgba(167,139,250,0.05)' : 'rgba(124,58,237,0.035)');
        sceneGrad.addColorStop(1, dark ? 'rgba(251,191,36,0.035)' : 'rgba(217,119,6,0.03)');
      }
      ctx.save();
      ctx.fillStyle = sceneGrad;
      rrPath(sceneX, sceneY, sceneW, sceneH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      /* 顶部第一行 */
      const statusText =
        mode === 0
          ? isTir
            ? `全反射！i = ${angleI.toFixed(0)}° ≥ C = ${criticalDeg.toFixed(1)}°`
            : `折射 + 部分反射 · i = ${angleI.toFixed(0)}° < C = ${criticalDeg.toFixed(1)}°`
          : `三棱镜色散 · 紫光偏折最大（n紫 > n红）`;
      drawLabel(
        mode === 0 ? '全反射 · 光密玻璃 → 光疏空气' : '三棱镜色散 · 白光 → 七色光谱',
        padL + 2,
        padT + 9,
        mode === 0 ? (isTir ? cForce : cField) : cEnergy,
        mode === 0 && isTir,
        'left',
        false,
        compact ? 11.5 : 12.5,
        contentW * 0.6
      );
      drawLabel(
        statusText,
        padL + contentW,
        padT + 9,
        mode === 0 ? (isTir ? cForce : cField) : cEnergy,
        mode === 0 && isTir,
        'right',
        true,
        compact ? 11 : 12,
        contentW * 0.4
      );

      /* 顶部第二行读数：i / C / n */
      drawLabel(
        compact ? `i=${angleI.toFixed(0)}°` : `i = ${angleI.toFixed(0)}°`,
        col1X,
        row2Y,
        hi('i') ? cKin : rgba(cKin, 0.95),
        hi('i'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      drawLabel(
        compact ? `C=${criticalDeg.toFixed(1)}°` : `sinC = 1/n → C = ${criticalDeg.toFixed(1)}°`,
        col2X,
        row2Y,
        hi('C') ? cForce : rgba(cForce, 0.95),
        hi('C'),
        'left',
        true,
        compact ? 11.5 : 11.5,
        colW - 6
      );
      drawLabel(
        compact ? `n=${n.toFixed(2)}` : `n = ${n.toFixed(2)}`,
        col3X,
        row2Y,
        hi('n') ? cEnergy : rgba(cEnergy, 0.95),
        hi('n'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      pushHit('i', col1X + 24, row2Y, 24);
      pushHit('C', col2X + 36, row2Y, 32);
      pushHit('n', col3X + 24, row2Y, 24);

      if (mode === 0) {
        /* ══════════════ 模式 0：全反射 ══════════════ */
        const cx = sceneX + sceneW * 0.5;
        const yIface = sceneY + sceneH * 0.44;
        const radius = Math.min(sceneH * 0.4, sceneW * 0.24);
        const iAng = (angleI * Math.PI) / 180;
        const cAng = criticalRad;

        /* 空气区与玻璃区标签 */
        drawLabel('空气 n = 1.00', sceneX + 14, sceneY + 17, rgba(cNeutral, dark ? 0.8 : 0.7), false, 'left', false, compact ? 11 : 11.5);
        drawLabel(
          `玻璃 n = ${n.toFixed(2)}`,
          cx,
          yIface + radius * 0.56,
          hi('n') ? cEnergy : rgba(cEnergy, 0.92),
          hi('n'),
          'center',
          true,
          compact ? 11 : 11.5,
          radius * 1.1
        );
        pushHit('n', cx, yIface + radius * 0.56, 28);
        pushHit('n', col3X + 24, row2Y, 22);

        /* 玻璃半圆 */
        ctx.save();
        const glassGrad = ctx.createRadialGradient(cx, yIface, radius * 0.1, cx, yIface, radius);
        glassGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.16)' : 'rgba(37,99,235,0.10)');
        glassGrad.addColorStop(1, dark ? 'rgba(45,212,191,0.10)' : 'rgba(13,148,136,0.06)');
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.arc(cx, yIface, radius, 0, Math.PI, false);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = rgba(cField, dark ? 0.78 : 0.64);
        ctx.lineWidth = 2;
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 8;
        }
        ctx.stroke();
        ctx.restore();
        /* 玻璃高光 */
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.72)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, yIface, radius - 6, Math.PI * 0.2, Math.PI * 0.42, false);
        ctx.stroke();
        ctx.restore();

        /* 界面线 */
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.68 : 0.56);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - radius - 18, yIface);
        ctx.lineTo(cx + radius + 18, yIface);
        ctx.stroke();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.28 : 0.22);
        ctx.lineWidth = 1;
        for (let tickIdx = -5; tickIdx <= 5; tickIdx++) {
          const tx = cx + tickIdx * (radius / 5.5);
          if (Math.abs(tx - cx) > radius + 12) continue;
          ctx.beginPath();
          ctx.moveTo(tx, yIface - 4);
          ctx.lineTo(tx, yIface + 4);
          ctx.stroke();
        }
        ctx.restore();

        /* 法线 */
        rayLine(cx, yIface - radius * 0.72, cx, yIface + radius * 0.62, cNeutral, 1.3, dark ? 0.55 : 0.45, false, true);
        drawLabel('法线', cx + 6, yIface - radius * 0.68, rgba(cNeutral, dark ? 0.75 : 0.65), false, 'left', false, compact ? 10.5 : 11);

        /* 临界角 C 射线与圆弧 */
        const cLineLen = radius * 0.92;
        const cLineX = cx - Math.sin(cAng) * cLineLen;
        const cLineY = yIface + Math.cos(cAng) * cLineLen;
        rayLine(cx, yIface, cLineX, cLineY, cForce, 1.5, hi('C') ? 0.95 : 0.56, hi('C'), true);
        const cArc = drawAngleArc(
          cx,
          yIface,
          radius * 0.36,
          Math.PI / 2,
          Math.PI / 2 + cAng,
          cForce,
          `C=${criticalDeg.toFixed(1)}°`,
          hi('C')
        );
        pushHit('C', cArc.x, cArc.y, 24);
        pushHit('C', (cx + cLineX) / 2, (yIface + cLineY) / 2, 22);

        /* 入射光（玻璃内，从边界射向圆心） */
        const srcX = cx - Math.sin(iAng) * radius * 0.96;
        const srcY = yIface + Math.cos(iAng) * radius * 0.96;
        const iColor = hi('i') ? cKin : '#60A5FA';
        rayLine(srcX, srcY, cx, yIface, iColor, 2.6, 0.92, true);
        const inDirX = (cx - srcX) / Math.hypot(cx - srcX, yIface - srcY);
        const inDirY = (yIface - srcY) / Math.hypot(cx - srcX, yIface - srcY);
        arrow(cx - inDirX * 20, yIface - inDirY * 20, cx - inDirX * 4, yIface - inDirY * 4, iColor, 2, 5);
        drawPhotons(srcX, srcY, cx, yIface, iColor, 5, 0.9, 0.1, 0.9, 10);

        /* 入射角 i 圆弧 */
        const iArc = drawAngleArc(
          cx,
          yIface,
          radius * 0.25,
          Math.PI / 2,
          Math.PI / 2 + iAng,
          cKin,
          `i=${angleI.toFixed(0)}°`,
          hi('i')
        );
        pushHit('i', iArc.x, iArc.y, 24);

        /* 折射 / 全反射计算 */
        const sinC = 1 / n;
        const ratioSin = clamp(Math.sin(iAng) / sinC, 0, 1);
        if (!isTir) {
          const sinR = n * Math.sin(iAng);
          const rAng = Math.asin(clamp(sinR, -1, 1));
          const refrAlpha = 0.28 + 0.72 * (1 - ratioSin * ratioSin);
          const refrLen = radius * 0.78;
          const refrX = cx + Math.sin(rAng) * refrLen;
          const refrY = yIface - Math.cos(rAng) * refrLen;
          rayLine(cx, yIface, refrX, refrY, cField, 2.8, refrAlpha, true);
          arrow(
            cx + Math.sin(rAng) * (refrLen - 20),
            yIface - Math.cos(rAng) * (refrLen - 20),
            refrX,
            refrY,
            cField,
            2,
            5
          );
          drawPhotons(cx, yIface, refrX, refrY, '#5EEAD4', 4, 1.1, 0.35, 0.6 + refrAlpha * 0.35, 9);
          drawLabel(
            `折射角 r = ${((rAng * 180) / Math.PI).toFixed(1)}°`,
            refrX + 6,
            refrY - 6,
            cField,
            false,
            'left',
            true,
            compact ? 10.5 : 11,
            sceneW * 0.32
          );
          /* 部分反射 */
          const reflLen = radius * 0.58;
          const reflAlpha = 0.22 + 0.55 * ratioSin * ratioSin;
          const reflX = cx + Math.sin(iAng) * reflLen;
          const reflY = yIface + Math.cos(iAng) * reflLen;
          rayLine(cx, yIface, reflX, reflY, cAcc, 2, reflAlpha, true);
          drawPhotons(cx, yIface, reflX, reflY, '#FBBF24', 3, 0.85, 0.55, 0.35 + reflAlpha * 0.5, 8);
          drawLabel('部分反射', reflX + 4, reflY + 8, rgba(cAcc, 0.9), false, 'left', false, compact ? 10.5 : 11, sceneW * 0.24);
        } else {
          /* 全反射：折射光突变消失，反射光骤亮 */
          const reflLen = radius * 0.72;
          const reflX = cx + Math.sin(iAng) * reflLen;
          const reflY = yIface + Math.cos(iAng) * reflLen;
          ctx.save();
          const reflGlow = ctx.createLinearGradient(cx, yIface, reflX, reflY);
          reflGlow.addColorStop(0, rgba(cForce, dark ? 0.5 : 0.34));
          reflGlow.addColorStop(1, rgba(cForce, 0));
          ctx.strokeStyle = reflGlow;
          ctx.lineWidth = hi('i') ? 11 : 8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, yIface);
          ctx.lineTo(reflX, reflY);
          ctx.stroke();
          ctx.restore();
          rayLine(cx, yIface, reflX, reflY, cForce, 3.2, 0.98, true);
          arrow(
            cx + Math.sin(iAng) * (reflLen - 20),
            yIface + Math.cos(iAng) * (reflLen - 20),
            reflX,
            reflY,
            cForce,
            2.3,
            6
          );
          drawPhotons(cx, yIface, reflX, reflY, '#FCA5A5', 5, 1.25, 0.2, 0.96, 11);
          /* 突变提示 */
          const pulse = 0.68 + 0.32 * Math.sin((isPlaying ? elapsedRef.current : 0.8) * 8);
          drawLabel(
            '全反射：折射光消失',
            cx,
            yIface - radius * 0.34,
            cForce,
            true,
            'center',
            false,
            compact ? 11 : 11.5,
            radius * 1.6
          );
          ctx.save();
          ctx.strokeStyle = rgba(cForce, 0.65 * pulse);
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(cx, yIface, radius * (0.42 + pulse * 0.05), Math.PI * 1.1, Math.PI * 1.42, false);
          ctx.stroke();
          ctx.restore();
        }

        /* 入射光拖动源点手柄 */
        const handleHi = hi('i') || dragRef.current.active;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = handleHi ? 14 : 6;
        }
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.9)' : 'rgba(255,255,255,0.95)';
        ctx.strokeStyle = handleHi ? cKin : rgba(cKin, 0.82);
        ctx.lineWidth = handleHi ? 2.4 : 1.7;
        ctx.beginPath();
        ctx.arc(srcX, srcY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = handleHi ? cKin : rgba(cKin, 0.9);
        ctx.beginPath();
        ctx.moveTo(srcX - 3, srcY - 3.5);
        ctx.lineTo(srcX + 3, srcY);
        ctx.lineTo(srcX - 3, srcY + 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawLabel(
          compact ? '拖光源改 i' : '拖动入射光改 i',
          srcX,
          srcY + 20,
          rgba(cNeutral, dark ? 0.78 : 0.66),
          false,
          'center',
          false,
          compact ? 10.5 : 11,
          radius * 0.9
        );
        pushHit('i', srcX, srcY, 24);

        /* 界面与介质角标 */
        drawLabel('光密 → 光疏', cx + radius + 12, yIface - 12, rgba(cNeutral, dark ? 0.7 : 0.6), false, 'right', false, compact ? 10.5 : 11, radius * 0.8);
        geomRef.current = {
          mode,
          centerX: cx,
          centerY: yIface,
          radius,
          entryX: cx,
          entryY: yIface,
          handleX: srcX,
          handleY: srcY,
          glassSize: radius
        };
      } else {
        /* ══════════════ 模式 1：三棱镜色散 ══════════════ */
        const side = clamp(sceneH * 0.58, 86, 190);
        const triH = (side * Math.sqrt(3)) / 2;
        const cx = sceneX + sceneW * 0.4;
        const baseY = sceneY + sceneH * 0.8;
        const topY = baseY - triH;
        const triLx = cx - side / 2;
        const triRx = cx + side / 2;
        const entryFrac = 0.52;
        const entryX = triLx + (cx - triLx) * entryFrac;
        const entryY = baseY - triH * entryFrac;
        const iAng = (angleI * Math.PI) / 180;
        const normalInAngle = (30 * Math.PI) / 180;
        const inAngle = normalInAngle - iAng;
        const inDirX = Math.cos(inAngle);
        const inDirY = Math.sin(inAngle);
        const beamLen = side * 0.82;
        const beamStartX = entryX - inDirX * beamLen;
        const beamStartY = entryY - inDirY * beamLen;
        const whiteBeamColor = dark ? '#F8FAFC' : '#334155';
        const whitePhotonColor = dark ? '#FFFFFF' : '#1E293B';

        /* 三棱镜本体 */
        ctx.save();
        const prismGrad = ctx.createLinearGradient(triLx, topY, triRx, baseY);
        prismGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.2)' : 'rgba(37,99,235,0.12)');
        prismGrad.addColorStop(0.5, dark ? 'rgba(167,139,250,0.14)' : 'rgba(124,58,237,0.08)');
        prismGrad.addColorStop(1, dark ? 'rgba(45,212,191,0.14)' : 'rgba(13,148,136,0.08)');
        ctx.fillStyle = prismGrad;
        ctx.strokeStyle = rgba(cField, dark ? 0.82 : 0.68);
        ctx.lineWidth = 2.1;
        ctx.lineJoin = 'round';
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(triLx, baseY);
        ctx.lineTo(triRx, baseY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        /* 棱面高光 */
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - side * 0.06, topY + triH * 0.18);
        ctx.lineTo(triLx + side * 0.12, baseY - triH * 0.18);
        ctx.stroke();
        ctx.restore();

        /* 玻璃 n 标签 */
        drawLabel(
          `n = ${n.toFixed(2)}`,
          cx + side * 0.04,
          baseY - triH * 0.34,
          hi('n') ? cEnergy : rgba(cEnergy, 0.95),
          hi('n'),
          'center',
          true,
          compact ? 11 : 11.5,
          side * 0.4
        );
        pushHit('n', cx + side * 0.04, baseY - triH * 0.34, 26);
        drawLabel(
          `C = ${criticalDeg.toFixed(1)}°`,
          cx + side * 0.04,
          baseY - triH * 0.22,
          hi('C') ? cForce : rgba(cForce, 0.88),
          hi('C'),
          'center',
          true,
          compact ? 10.5 : 11,
          side * 0.4
        );
        pushHit('C', cx + side * 0.04, baseY - triH * 0.22, 22);

        /* 入射白光 */
        rayLine(beamStartX, beamStartY, entryX, entryY, whiteBeamColor, 3.6, 0.92, true);
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.14)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(beamStartX, beamStartY);
        ctx.lineTo(entryX, entryY);
        ctx.stroke();
        ctx.restore();
        drawPhotons(beamStartX, beamStartY, entryX, entryY, whitePhotonColor, 5, 1.1, 0.12, 0.9, 10);
        arrow(
          entryX - inDirX * 24,
          entryY - inDirY * 24,
          entryX - inDirX * 5,
          entryY - inDirY * 5,
          whiteBeamColor,
          2.1,
          6
        );
        drawLabel('白光', beamStartX + 6, beamStartY - 12, whiteBeamColor, false, 'left', true, compact ? 10.5 : 11, side * 0.4);

        /* 入射角 i 标注（相对左面法线） */
        const nInX = Math.cos(normalInAngle);
        const nInY = Math.sin(normalInAngle);
        rayLine(
          entryX - nInX * side * 0.34,
          entryY - nInY * side * 0.34,
          entryX + nInX * side * 0.3,
          entryY + nInY * side * 0.3,
          cNeutral,
          1.2,
          dark ? 0.5 : 0.4,
          false,
          true
        );
        const iArc = drawAngleArc(
          entryX,
          entryY,
          side * 0.2,
          normalInAngle - iAng,
          normalInAngle,
          cKin,
          `i=${angleI.toFixed(0)}°`,
          hi('i'),
          false
        );
        pushHit('i', iArc.x, iArc.y, 24);

        /* 七色色散追迹 */
        const rightFaceAx = cx;
        const rightFaceAy = topY;
        const rightFaceBx = triRx;
        const rightFaceBy = baseY;
        let hasAnyExit = false;
        const exitInfo: { color: string; ex: number; ey: number; alpha: number }[] = [];

        for (let colorIdx = 0; colorIdx < SPECTRUM_COLORS.length; colorIdx++) {
          const colorHex = SPECTRUM_COLORS[colorIdx];
          const nColor = n + (colorIdx - 3) * 0.013;
          const sinR = Math.sin(iAng) / nColor;
          const rAng = Math.asin(clamp(sinR, -1, 1));
          const insideAngle = normalInAngle - rAng;
          const inX = Math.cos(insideAngle);
          const inY = Math.sin(insideAngle);

          /* 先找右面交点，否则找底面 */
          const hitRight = intersectSegment(entryX, entryY, inX, inY, rightFaceAx, rightFaceAy, rightFaceBx, rightFaceBy);
          const hitBase = intersectSegment(entryX, entryY, inX, inY, triLx, baseY, triRx, baseY);
          let exitX = entryX + inX * side;
          let exitY = entryY + inY * side;
          let exitFace: 'right' | 'base' = 'right';
          if (hitRight) {
            exitX = entryX + inX * hitRight.u;
            exitY = entryY + inY * hitRight.u;
            exitFace = 'right';
          } else if (hitBase) {
            exitX = entryX + inX * hitBase.u;
            exitY = entryY + inY * hitBase.u;
            exitFace = 'base';
          }
          const insideLen = Math.hypot(exitX - entryX, exitY - entryY);
          const insideAlpha = 0.56;
          rayLine(entryX, entryY, exitX, exitY, colorHex, 2.1, insideAlpha, true);

          /* 出射面外法线 */
          let outNx: number;
          let outNy: number;
          if (exitFace === 'right') {
            outNx = Math.cos(-Math.PI / 6);
            outNy = Math.sin(-Math.PI / 6);
          } else {
            outNx = 0;
            outNy = 1;
          }
          const cosI = inX * outNx + inY * outNy;
          const cosIClamp = clamp(cosI, -1, 1);
          const sinI2 = Math.max(0, 1 - cosIClamp * cosIClamp);
          const sinT = nColor * Math.sqrt(sinI2);
          if (sinT < 1) {
            const cosT = Math.sqrt(Math.max(0, 1 - sinT * sinT));
            let outX = nColor * inX + (cosT - nColor * cosIClamp) * outNx;
            let outY = nColor * inY + (cosT - nColor * cosIClamp) * outNy;
            const outLenNorm = Math.hypot(outX, outY) || 1;
            outX /= outLenNorm;
            outY /= outLenNorm;
            const outLen = Math.min(sceneW * 0.46, side * 1.35);
            const finalX = exitX + outX * outLen;
            const finalY = exitY + outY * outLen;
            rayLine(exitX, exitY, finalX, finalY, colorHex, 2.4, 0.9, true);
            drawPhotons(exitX, exitY, finalX, finalY, colorHex, 3, 1.0 + colorIdx * 0.06, colorIdx * 0.09, 0.85, 8);
            exitInfo.push({ color: colorHex, ex: finalX, ey: finalY, alpha: 0.95 });
            hasAnyExit = true;
          } else {
            /* 右界面全反射：在棱镜内反射一小段 */
            const reflX = inX - 2 * cosI * outNx;
            const reflY = inY - 2 * cosI * outNy;
            const bounceLen = Math.min(insideLen * 0.7, side * 0.4);
            rayLine(exitX, exitY, exitX + reflX * bounceLen, exitY + reflY * bounceLen, colorHex, 1.8, 0.6, true);
            exitInfo.push({ color: colorHex, ex: exitX, ey: exitY, alpha: 0.35 });
          }
        }

        /* 入射点高光 */
        ctx.save();
        const entryGlow = ctx.createRadialGradient(entryX, entryY, 1, entryX, entryY, 15);
        entryGlow.addColorStop(0, dark ? 'rgba(255,255,255,0.95)' : 'rgba(15,23,42,0.32)');
        entryGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = entryGlow;
        ctx.beginPath();
        ctx.arc(entryX, entryY, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        /* 出射彩虹标注 */
        if (hasAnyExit) {
          const firstExit = exitInfo[0];
          const lastExit = exitInfo[exitInfo.length - 1];
          drawLabel('红', firstExit.ex, firstExit.ey + 12, SPECTRUM_COLORS[0], false, 'center', true, compact ? 11 : 11.5);
          drawLabel('紫', lastExit.ex, lastExit.ey + 12, SPECTRUM_COLORS[6], false, 'center', true, compact ? 11 : 11.5);
          drawLabel(
            '色散：紫光偏折最大',
            sceneX + sceneW - 14,
            sceneY + sceneH - 16,
            cEnergy,
            false,
            'right',
            false,
            compact ? 10.5 : 11,
            sceneW * 0.46
          );
        } else {
          drawLabel(
            '右界面发生全反射：减小入射角可出射色散',
            sceneX + sceneW - 14,
            sceneY + sceneH - 16,
            cForce,
            false,
            'right',
            false,
            compact ? 10.5 : 11,
            sceneW * 0.52
          );
        }

        /* 白光入射拖动手柄 */
        const handleX = beamStartX;
        const handleY = beamStartY;
        const handleHi = hi('i') || dragRef.current.active;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = handleHi ? 14 : 6;
        }
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.9)' : 'rgba(255,255,255,0.95)';
        ctx.strokeStyle = handleHi ? cKin : rgba(cKin, 0.82);
        ctx.lineWidth = handleHi ? 2.4 : 1.7;
        ctx.beginPath();
        ctx.arc(handleX, handleY, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = handleHi ? cKin : rgba(cKin, 0.9);
        ctx.beginPath();
        ctx.moveTo(handleX - 3, handleY - 3.5);
        ctx.lineTo(handleX + 3, handleY);
        ctx.lineTo(handleX - 3, handleY + 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawLabel(
          compact ? '拖白光改 i' : '拖动白光改 i',
          handleX,
          handleY - 18,
          rgba(cNeutral, dark ? 0.78 : 0.66),
          false,
          'center',
          false,
          compact ? 10.5 : 11,
          side * 0.6
        );
        pushHit('i', handleX, handleY, 24);

        geomRef.current = {
          mode,
          centerX: entryX,
          centerY: entryY,
          radius: side,
          entryX,
          entryY,
          handleX,
          handleY,
          glassSize: side
        };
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
      return Math.hypot(px - geom.handleX, py - geom.handleY) <= 26;
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (!nearHandle(px, py)) return;
      dragRef.current = { active: true, pointerId: ev.pointerId };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      canvas.style.cursor = 'grab';
      ev.preventDefault();
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        const geom = geomRef.current;
        let nextAngle: number;
        if (geom.mode === 0) {
          const dx = px - geom.centerX;
          const dy = Math.max(4, py - geom.centerY);
          const raw = (Math.atan2(-dx, dy) * 180) / Math.PI;
          nextAngle = clamp(Math.round(raw), 5, 85);
        } else {
          const dx = geom.centerX - px;
          const dy = geom.centerY - py;
          const beamAng = Math.atan2(dy, dx);
          const raw = ((Math.PI / 6 - beamAng) * 180) / Math.PI;
          let normalized = raw % 360;
          if (normalized < 0) normalized += 360;
          if (normalized > 180) normalized -= 360;
          nextAngle = clamp(Math.round(normalized), 5, 85);
        }
        if (Math.abs(nextAngle - angleI) > 1e-9) {
          onParamChange?.('angleI', nextAngle);
        }
        return;
      }

      let best: string | null = null;
      let bestDist = Infinity;
      const overHandle = nearHandle(px, py);
      if (overHandle) {
        best = 'i';
        bestDist = 0;
        canvas.style.cursor = 'grab';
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
  }, [angleI, n, mode, criticalDeg, criticalRad, iRad, isTir, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol, onParamChange]);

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
        aria-label="全反射与三棱镜色散实验：拖动画布上的入射光手柄改变入射角，观察临界角突变与七色色散"
      />
    </div>
  );
};

export default TotalReflectionPrismLab;
