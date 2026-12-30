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
 * 插针法测玻璃折射率实验：angleI / nGlass / shape（0 平行砖 … 1 楔形砖）。
 * - P1-P4 大头针确定入射与出射光线，虚线法线、θ₁ / θ₂ 角弧
 * - 平行砖：出射光线平行入射光线，侧移 d = t·sin(θ₁−θ₂)/cosθ₂（t=30 mm）
 * - 楔形砖（A=30°）：偏向角 δ = θ₁ + θexit − A，n = sinθ₁/sinθ₂ 读数
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 theta1 / theta2 / n / shape / shift / delta 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpGlassRefractionLab: FC<LabRuntimeProps> = ({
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

  const angleI = clamp(asNumber(params.angleI, 45), 15, 75);
  const nGlass = clamp(asNumber(params.nGlass, 1.5), 1.3, 1.8);
  const shape = Math.round(clamp(asNumber(params.shape, 0), 0, 1));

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
    const cGlassFill = dark ? 'rgba(118,179,157,0.10)' : 'rgba(30,111,92,0.07)';
    const cDash = dark ? 'rgba(196,193,184,0.50)' : 'rgba(63,62,58,0.45)';

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 折射物理量 ---------- */
    const DEG = Math.PI / 180;
    const t1 = angleI * DEG;
    const sinT1 = Math.sin(t1);
    const t2 = Math.asin(clamp(sinT1 / nGlass, -1, 1));
    const sinT2 = Math.sin(t2);
    const nMeas = sinT1 / Math.max(sinT2, 1e-9);
    const APEX = 30 * DEG;
    const halfA = APEX / 2;
    const r2 = APEX - t2;
    const tExit = Math.asin(clamp(nGlass * Math.sin(r2), -1, 1));
    const delta = t1 + tExit - APEX;
    const T_MM = 30;
    const shiftMm = (T_MM * Math.sin(t1 - t2)) / Math.max(Math.cos(t2), 1e-9);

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

    const dashedLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number,
      dash: number[] = [5, 4]
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.setLineDash(dash);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const rayLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      emphasized: boolean
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = emphasized ? 3.2 : 2.2;
      ctx.lineCap = 'round';
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const angleArc = (
      cx0: number,
      cy0: number,
      radius: number,
      a0: number,
      a1: number,
      color: string,
      lineWidth: number,
      emphasized: boolean
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(cx0, cy0, radius, a0, a1);
      ctx.stroke();
      ctx.restore();
    };

    const drawPin = (px: number, py: number, label: string, dx: number, dy: number) => {
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel(label, px + dx, py + dy, cNeutral, false, 'center', compact ? 11 : 11.5, true);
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
      const badgeY = height - (compact ? 19 : 23);
      const sceneBottom = badgeY - (compact ? 16 : 20);
      const sceneH = Math.max(80, sceneBottom - padT);
      const cx = (xL + xR) / 2;
      const animating = active && isPlaying;

      /* ---------- 标题与顶部读数 ---------- */
      drawLabel('插针法测玻璃折射率', xL, titleY, cNeutral, false, 'left', titleSize);
      drawLabel(
        `θ₁=${angleI.toFixed(0)}° · n=${nGlass.toFixed(2)}`,
        xR,
        titleY,
        cField,
        false,
        'right',
        titleSize,
        true
      );

      /* ---------- 光路几何 ---------- */
      let S = { x: 0, y: 0 };
      let E = { x: 0, y: 0 };
      let X = { x: 0, y: 0 };
      let T = { x: 0, y: 0 };
      let dIn = { x: 0, y: 0 };
      let dOut = { x: 0, y: 0 };
      let brickPath: { x: number; y: number }[] = [];
      let brickTop = 0;
      let brickB = 0;
      let tp = 0;

      if (shape === 0) {
        /* 平行玻璃砖：上表面入射，下表面平行出射 */
        const wb = clamp((xR - xL) * 0.52, 190, 340);
        tp = Math.min(clamp(sceneH * 0.34, 54, 120), wb * 0.5);
        brickTop = padT + (sceneH - tp) / 2;
        brickB = brickTop + tp;
        const brickL = cx - wb / 2;
        const brickR = cx + wb / 2;
        brickPath = [
          { x: brickL, y: brickTop },
          { x: brickR, y: brickTop },
          { x: brickR, y: brickB },
          { x: brickL, y: brickB }
        ];
        E = { x: cx - wb * 0.2, y: brickTop };
        dIn = { x: sinT1, y: Math.cos(t1) };
        dOut = { x: dIn.x, y: dIn.y };
        X = { x: E.x + tp * Math.tan(t2), y: brickB };
        const lin = clamp(
          Math.min(
            (E.x - xL - 12) / Math.max(sinT1, 0.15),
            (E.y - padT - 10) / Math.max(Math.cos(t1), 0.1)
          ),
          46,
          240
        );
        S = { x: E.x - dIn.x * lin, y: E.y - dIn.y * lin };
        const lout = clamp(
          Math.min(
            (xR - 12 - X.x) / Math.max(sinT1, 0.15),
            (sceneBottom - 8 - X.y) / Math.max(Math.cos(t1), 0.1)
          ),
          46,
          240
        );
        T = { x: X.x + dOut.x * lout, y: X.y + dOut.y * lout };
      } else {
        /* 楔形三棱镜：顶角 A=30°，左面入射右面出射 */
        const hp = clamp(sceneH * 0.62, 88, 210);
        const apexY = padT + (sceneH - hp) / 2;
        const tanA = Math.tan(halfA);
        const V = { x: cx, y: apexY };
        const L = { x: cx - hp * tanA, y: apexY + hp };
        const R = { x: cx + hp * tanA, y: apexY + hp };
        brickPath = [V, R, L];
        const yE = hp * 0.62;
        E = { x: cx - yE * tanA, y: apexY + yE };
        const aIn = halfA - t1;
        dIn = { x: Math.cos(aIn), y: Math.sin(aIn) };
        const phi = halfA - t2;
        const sIn =
          (2 * tanA * yE) / Math.max(Math.cos(phi) - tanA * Math.sin(phi), 1e-6);
        X = { x: E.x + Math.cos(phi) * sIn, y: E.y + Math.sin(phi) * sIn };
        const aOut = -halfA + tExit;
        dOut = { x: Math.cos(aOut), y: Math.sin(aOut) };
        let lin = (E.x - xL - 12) / Math.max(dIn.x, 0.2);
        if (dIn.y < -0.02) lin = Math.min(lin, (sceneBottom - 8 - E.y) / -dIn.y);
        lin = clamp(lin, 46, 230);
        S = { x: E.x - dIn.x * lin, y: E.y - dIn.y * lin };
        let lout = (xR - 12 - X.x) / Math.max(dOut.x, 0.2);
        if (dOut.y > 0.02) lout = Math.min(lout, (sceneBottom - 8 - X.y) / dOut.y);
        else if (dOut.y < -0.02) lout = Math.min(lout, (X.y - padT - 10) / -dOut.y);
        lout = clamp(lout, 46, 230);
        T = { x: X.x + dOut.x * lout, y: X.y + dOut.y * lout };
      }

      /* ---------- 玻璃砖 ---------- */
      ctx.save();
      ctx.beginPath();
      brickPath.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = cGlassFill;
      ctx.fill();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();

      /* ---------- 虚线法线 ---------- */
      if (shape === 0) {
        const nTop = Math.max(padT + 4, E.y - 44);
        dashedLine(E.x, nTop, E.x, E.y + Math.min(40, tp * 0.6), cDash, 1.2);
        dashedLine(X.x, X.y - Math.min(40, tp * 0.6), X.x, Math.min(contentBottom, X.y + 44), cDash, 1.2);
      } else {
        const nlx = -Math.cos(halfA);
        const nly = -Math.sin(halfA);
        dashedLine(E.x - nlx * 32, E.y - nly * 32, E.x + nlx * 32, E.y + nly * 32, cDash, 1.2);
        const nrx = Math.cos(halfA);
        const nry = -Math.sin(halfA);
        dashedLine(X.x - nrx * 30, X.y - nry * 30, X.x + nrx * 30, X.y + nry * 30, cDash, 1.2);
      }

      /* ---------- 光线（入射 / 折射 / 出射） ---------- */
      const hiT1 = hi('theta1');
      const hiT2 = hi('theta2');
      rayLine(S.x, S.y, E.x, E.y, cField, hiT1);
      rayLine(E.x, E.y, X.x, X.y, cField, hiT2);
      rayLine(X.x, X.y, T.x, T.y, cField, false);

      const dRefDir =
        shape === 0
          ? { x: Math.sin(t2), y: Math.cos(t2) }
          : { x: Math.cos(halfA - t2), y: Math.sin(halfA - t2) };
      const dirArrow = (
        ax: number,
        ay: number,
        bx: number,
        by: number,
        dx: number,
        dy: number,
        frac: number,
        color: string,
        emphasized: boolean
      ) => {
        const mx = ax + (bx - ax) * frac;
        const my = ay + (by - ay) * frac;
        arrow(mx - dx * 7, my - dy * 7, mx + dx * 7, my + dy * 7, color, emphasized ? 3.2 : 2.2, 6);
      };
      dirArrow(S.x, S.y, E.x, E.y, dIn.x, dIn.y, 0.56, cField, hiT1);
      dirArrow(E.x, E.y, X.x, X.y, dRefDir.x, dRefDir.y, 0.55, cField, hiT2);
      dirArrow(X.x, X.y, T.x, T.y, dOut.x, dOut.y, 0.55, cField, false);

      /* ---------- 大头针 P1-P4 ---------- */
      const pinOffIn = { x: dIn.y * 13, y: -dIn.x * 13 };
      const pinOffOut = { x: dOut.y * 13, y: -dOut.x * 13 };
      const p1 = { x: S.x + (E.x - S.x) * 0.3, y: S.y + (E.y - S.y) * 0.3 };
      const p2 = { x: S.x + (E.x - S.x) * 0.64, y: S.y + (E.y - S.y) * 0.64 };
      const p3 = { x: X.x + (T.x - X.x) * 0.45, y: X.y + (T.y - X.y) * 0.45 };
      const p4 = { x: X.x + (T.x - X.x) * 0.8, y: X.y + (T.y - X.y) * 0.8 };
      drawPin(p1.x, p1.y, 'P₁', pinOffIn.x, pinOffIn.y);
      drawPin(p2.x, p2.y, 'P₂', pinOffIn.x, pinOffIn.y);
      drawPin(p3.x, p3.y, 'P₃', pinOffOut.x, pinOffOut.y);
      drawPin(p4.x, p4.y, 'P₄', pinOffOut.x, pinOffOut.y);

      /* ---------- θ₁ 角弧（入射光线与法线） ---------- */
      const t1a0 = shape === 0 ? -Math.PI / 2 - t1 : Math.PI + halfA - t1;
      const t1a1 = shape === 0 ? -Math.PI / 2 : Math.PI + halfA;
      const t1mid = (t1a0 + t1a1) / 2;
      angleArc(E.x, E.y, 26, t1a0, t1a1, cNeutral, hiT1 ? 2.6 : 1.6, hiT1);
      const t1Label = {
        x: E.x + Math.cos(t1mid) * 42,
        y: E.y + Math.sin(t1mid) * 42
      };
      drawLabel(`θ₁=${angleI.toFixed(0)}°`, t1Label.x, t1Label.y, cNeutral, hiT1, 'center', compact ? 11.5 : 12, true);
      hitsRef.current.push({ sym: 'theta1', x: (S.x + E.x) / 2, y: (S.y + E.y) / 2, r: 26 });
      hitsRef.current.push({ sym: 'theta1', x: t1Label.x, y: t1Label.y, r: 22 });

      /* ---------- θ₂ 角弧（砖内折射光线与法线） ---------- */
      const t2a0 = shape === 0 ? Math.PI / 2 - t2 : halfA - t2;
      const t2a1 = shape === 0 ? Math.PI / 2 : halfA;
      const t2mid = (t2a0 + t2a1) / 2;
      const t2r = shape === 0 ? 24 : 22;
      angleArc(E.x, E.y, t2r, t2a0, t2a1, cField, hiT2 ? 2.6 : 1.6, hiT2);
      const t2Label = {
        x: E.x + Math.cos(t2mid) * (t2r + 15),
        y: E.y + Math.sin(t2mid) * (t2r + 15)
      };
      drawLabel(`θ₂=${(t2 / DEG).toFixed(1)}°`, t2Label.x, t2Label.y, cField, hiT2, 'center', compact ? 11.5 : 12, true);
      hitsRef.current.push({ sym: 'theta2', x: (E.x + X.x) / 2, y: (E.y + X.y) / 2, r: 24 });
      hitsRef.current.push({ sym: 'theta2', x: t2Label.x, y: t2Label.y, r: 20 });

      /* ---------- 形状专属量 ---------- */
      if (shape === 0) {
        /* 入射方向虚线延长 + 侧移尺寸线 */
        const proj = (X.x - E.x) * dIn.x + (X.y - E.y) * dIn.y;
        const F = { x: E.x + dIn.x * proj, y: E.y + dIn.y * proj };
        dashedLine(E.x, E.y, F.x, F.y, cDash, 1.4, [6, 5]);
        const hiShift = hi('shift');
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = hiShift ? 2.6 : 1.6;
        ctx.lineCap = 'round';
        if (hiShift && dark) {
          ctx.shadowColor = cNeutral;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(X.x, X.y);
        ctx.lineTo(F.x, F.y);
        ctx.moveTo(X.x - dIn.x * 5, X.y - dIn.y * 5);
        ctx.lineTo(X.x + dIn.x * 5, X.y + dIn.y * 5);
        ctx.moveTo(F.x - dIn.x * 5, F.y - dIn.y * 5);
        ctx.lineTo(F.x + dIn.x * 5, F.y + dIn.y * 5);
        ctx.stroke();
        ctx.restore();
        const midDim = { x: (X.x + F.x) / 2, y: (X.y + F.y) / 2 };
        const shiftLabel = { x: midDim.x + dIn.x * 20, y: midDim.y + dIn.y * 20 };
        drawLabel(
          `侧移 d=${shiftMm.toFixed(1)} mm`,
          shiftLabel.x,
          shiftLabel.y,
          cNeutral,
          hiShift,
          'center',
          compact ? 11.5 : 12,
          true
        );
        hitsRef.current.push({ sym: 'shift', x: shiftLabel.x, y: shiftLabel.y, r: 28 });
        hitsRef.current.push({ sym: 'shift', x: midDim.x, y: midDim.y, r: 20 });
      } else {
        /* 入射方向延长线与出射光线夹偏向角 δ */
        const aIn = halfA - t1;
        const aOut = -halfA + tExit;
        const ext = { x: X.x + dIn.x * 62, y: X.y + dIn.y * 62 };
        dashedLine(X.x, X.y, ext.x, ext.y, cDash, 1.4, [6, 5]);
        const hiDelta = hi('delta');
        angleArc(X.x, X.y, 40, aIn, aOut, cNeutral, hiDelta ? 2.6 : 1.6, hiDelta);
        const dmid = (aIn + aOut) / 2;
        const deltaLabel = { x: X.x + Math.cos(dmid) * 62, y: X.y + Math.sin(dmid) * 62 };
        drawLabel(
          `偏向角 δ=${(delta / DEG).toFixed(1)}°`,
          deltaLabel.x,
          deltaLabel.y,
          cNeutral,
          hiDelta,
          'center',
          compact ? 11.5 : 12,
          true
        );
        hitsRef.current.push({ sym: 'delta', x: deltaLabel.x, y: deltaLabel.y, r: 28 });
        hitsRef.current.push({
          sym: 'delta',
          x: X.x + Math.cos(dmid) * 40,
          y: X.y + Math.sin(dmid) * 40,
          r: 20
        });
      }

      /* ---------- 底部读数徽章 ---------- */
      const badgeSize = compact ? 11.5 : 12;
      const nText = `n = sinθ₁/sinθ₂ = ${nMeas.toFixed(2)}`;
      drawLabel(nText, xL, badgeY, cField, hi('n'), 'left', badgeSize, true);
      ctx.save();
      ctx.font = `500 ${badgeSize}px ${CANVAS_FONT_MONO}`;
      const nW = ctx.measureText(nText).width;
      ctx.restore();
      hitsRef.current.push({ sym: 'n', x: xL + nW / 2, y: badgeY, r: Math.max(22, nW / 2) });

      const shapeText = `shape=${shape} · ${shape === 0 ? '平行砖' : '楔形砖'}`;
      drawLabel(shapeText, xR, badgeY, cNeutral, hi('shape'), 'right', badgeSize, true);
      ctx.save();
      ctx.font = `500 ${badgeSize}px ${CANVAS_FONT_MONO}`;
      const sW = ctx.measureText(shapeText).width;
      ctx.restore();
      hitsRef.current.push({ sym: 'shape', x: xR - sW / 2, y: badgeY, r: Math.max(22, sW / 2) });

      /* ---------- 光子脉冲（仅播放时） ---------- */
      if (animating) {
        const l1 = Math.hypot(E.x - S.x, E.y - S.y);
        const l2 = Math.hypot(X.x - E.x, X.y - E.y);
        const l3 = Math.hypot(T.x - X.x, T.y - X.y);
        const lt = Math.max(l1 + l2 + l3, 1e-6);
        const dist = ((elapsedRef.current % 2.4) / 2.4) * lt;
        const pointAt = (d: number) => {
          if (d <= l1) {
            const k = d / Math.max(l1, 1e-6);
            return { x: S.x + (E.x - S.x) * k, y: S.y + (E.y - S.y) * k };
          }
          if (d <= l1 + l2) {
            const k = (d - l1) / Math.max(l2, 1e-6);
            return { x: E.x + (X.x - E.x) * k, y: E.y + (X.y - E.y) * k };
          }
          const k = (d - l1 - l2) / Math.max(l3, 1e-6);
          return { x: X.x + (T.x - X.x) * k, y: X.y + (T.y - X.y) * k };
        };
        for (let k = 4; k >= 1; k--) {
          const dk = dist - k * 8;
          if (dk < 0) continue;
          const pt = pointAt(dk);
          ctx.save();
          ctx.globalAlpha = 0.3 * (1 - k / 5);
          ctx.fillStyle = cField;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const pp = pointAt(dist);
        ctx.save();
        ctx.fillStyle = cField;
        ctx.globalAlpha = 0.22;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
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
  }, [angleI, nGlass, shape, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="插针法测玻璃折射率实验：P1-P4 大头针、入射与折射光路、平行砖侧移或楔形砖偏向角"
      />
    </div>
  );
};

export default ExpGlassRefractionLab;