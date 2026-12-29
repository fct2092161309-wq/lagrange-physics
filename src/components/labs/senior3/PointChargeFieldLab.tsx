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

interface Vec2 {
  x: number;
  y: number;
}

interface FieldLine {
  pts: Vec2[];
  dirSign: number;
}

interface EquiSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface DragState {
  active: boolean;
  pointerId: number;
  offsetX: number;
  offsetY: number;
}

interface FieldGeom {
  left: number;
  top: number;
  right: number;
  bottom: number;
  fx: number;
  fy: number;
  ppm: number;
  probeSx: number;
  probeSy: number;
  probeR: number;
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

/**
 * 等量同种 / 异种点电荷电场与电势实验：q（nC）/ d（m）/ sameSign（0 异种 / 1 同种）。
 * - 发光场线（数值积分）+ 等势虚线（Marching Squares）+ 连线 / 中垂线分布曲线
 * - 支持在画布直接拖动试探电荷，实时显示 E 大小、方向与 φ、r
 * - 悬停 q / E / phi / r 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const PointChargeFieldLab: FC<LabRuntimeProps> = ({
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
  const probeRef = useRef<Vec2>({ x: 0.55, y: 0.55 });
  const dragRef = useRef<DragState>({ active: false, pointerId: -1, offsetX: 0, offsetY: 0 });
  const geomRef = useRef<FieldGeom>({
    left: 0,
    top: 0,
    right: 640,
    bottom: 300,
    fx: 320,
    fy: 200,
    ppm: 100,
    probeSx: 320,
    probeSy: 200,
    probeR: 9
  });

  const q = clamp(asNumber(params.q, 5), 0.5, 20);
  const d = clamp(asNumber(params.d, 1.4), 0.4, 4);
  const sameSign = Math.round(clamp(asNumber(params.sameSign, 0), 0, 1));

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      probeRef.current = { x: 0.55, y: 0.55 };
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

    /* ── 静电学物理量（q 以 nC 计，k·q_nC = 9·q V·m） ── */
    const COULOMB = 9e9;
    const sign2 = sameSign === 1 ? 1 : -1;
    const kq = COULOMB * q * 1e-9; // V·m

    interface FieldSample {
      ex: number;
      ey: number;
      phi: number;
    }

    const fieldAt = (wx: number, wy: number): FieldSample => {
      const dx1 = wx + d / 2;
      const dy1 = wy;
      const r1sq = dx1 * dx1 + dy1 * dy1 + 1e-9;
      const r1 = Math.sqrt(r1sq);
      const c1 = kq / (r1sq * r1);
      const dx2 = wx - d / 2;
      const dy2 = wy;
      const r2sq = dx2 * dx2 + dy2 * dy2 + 1e-9;
      const r2 = Math.sqrt(r2sq);
      const c2 = (sign2 * kq) / (r2sq * r2);
      return {
        ex: c1 * dx1 + c2 * dx2,
        ey: c1 * dy1 + c2 * dy2,
        phi: kq / r1 + (sign2 * kq) / r2
      };
    };

    const integrateLine = (
      startX: number,
      startY: number,
      dirSign: number,
      maxSteps: number,
      wLeft: number,
      wRight: number,
      wBottom: number,
      wTop: number
    ): Vec2[] => {
      const pts: Vec2[] = [{ x: startX, y: startY }];
      let px = startX;
      let py = startY;
      const stepLen = Math.max(d * 0.016, 0.006);
      for (let st = 0; st < maxSteps; st++) {
        const fld = fieldAt(px, py);
        const mag = Math.hypot(fld.ex, fld.ey);
        if (!Number.isFinite(mag) || mag < 1e-12) break;
        px += dirSign * (fld.ex / mag) * stepLen;
        py += dirSign * (fld.ey / mag) * stepLen;
        if (px < wLeft - 0.04 || px > wRight + 0.04 || py < wBottom - 0.04 || py > wTop + 0.04) break;
        if (st > 2) {
          const d1c = Math.hypot(px + d / 2, py);
          const d2c = Math.hypot(px - d / 2, py);
          if (d1c < 0.045 || d2c < 0.045) {
            pts.push({ x: px, y: py });
            break;
          }
        }
        pts.push({ x: px, y: py });
      }
      return pts;
    };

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

    /* ── 场线与等势线缓存（同一尺寸 / 参数只算一次） ── */
    let cachedW = -1;
    let cachedH = -1;
    let cachedLines: FieldLine[] = [];
    let cachedEqui: EquiSegment[] = [];

    const ensureGeometry = (
      fLeft: number,
      fTop: number,
      fRight: number,
      fBottom: number,
      fCenterX: number,
      fCenterY: number,
      fPpm: number
    ) => {
      if (cachedW === width && cachedH === height) return;
      cachedW = width;
      cachedH = height;

      const wLeft = (fLeft - fCenterX) / fPpm;
      const wRight = (fRight - fCenterX) / fPpm;
      const wTop = (fCenterY - fTop) / fPpm;
      const wBottom = (fCenterY - fBottom) / fPpm;

      /* 1) 场线：从电荷表面均匀播种，沿 E 方向数值积分 */
      const lines: FieldLine[] = [];
      const seedR = Math.max(d * 0.075, 0.045);
      const seedCount = compact ? 12 : 16;
      for (let ci = 0; ci < 2; ci++) {
        const chargeCenterX = ci === 0 ? -d / 2 : d / 2;
        const chargeSign = ci === 0 ? 1 : sign2;
        for (let ai = 0; ai < seedCount; ai++) {
          const ang = (ai / seedCount) * Math.PI * 2 + (ci === 0 ? 0 : Math.PI / seedCount);
          if (ci === 1 && chargeSign < 0) {
            let angDist = Math.abs(ang - Math.PI);
            if (angDist > Math.PI) angDist = Math.PI * 2 - angDist;
            if (angDist < 1.2) continue;
          }
          const sxW = chargeCenterX + Math.cos(ang) * seedR;
          const syW = Math.sin(ang) * seedR;
          const dirSign = chargeSign > 0 ? 1 : -1;
          const pts = integrateLine(sxW, syW, dirSign, 250, wLeft, wRight, wBottom, wTop);
          if (pts.length > 3) lines.push({ pts, dirSign });
        }
      }
      cachedLines = lines;

      /* 2) 等势虚线：Marching Squares */
      const nX = compact ? 32 : 46;
      const nY = compact ? 22 : 30;
      const xs: number[] = [];
      const ys: number[] = [];
      for (let ix = 0; ix <= nX; ix++) xs.push(wLeft + ((wRight - wLeft) * ix) / nX);
      for (let iy = 0; iy <= nY; iy++) ys.push(wBottom + ((wTop - wBottom) * iy) / nY);
      const gridVals: Float64Array[] = [];
      for (let iy = 0; iy <= nY; iy++) {
        const row = new Float64Array(nX + 1);
        for (let ix = 0; ix <= nX; ix++) {
          row[ix] = fieldAt(xs[ix], ys[iy]).phi;
        }
        gridVals.push(row);
      }
      const vScale = kq / Math.max(d / 2, 1e-6);
      const levelMults =
        sameSign === 1
          ? [0.55, 1.05, 1.6, 2.6, 3.7, 5.5]
          : [-3.2, -2.0, -1.2, -0.65, -0.3, 0, 0.3, 0.65, 1.2, 2.0, 3.2];
      const segs: EquiSegment[] = [];
      for (const mult of levelMults) {
        const level = mult * vScale;
        for (let iy = 0; iy < nY; iy++) {
          for (let ix = 0; ix < nX; ix++) {
            const x0 = xs[ix];
            const x1 = xs[ix + 1];
            const y0 = ys[iy];
            const y1 = ys[iy + 1];
            const v0 = gridVals[iy][ix];
            const v1 = gridVals[iy][ix + 1];
            const v2 = gridVals[iy + 1][ix + 1];
            const v3 = gridVals[iy + 1][ix];
            const crossings: Vec2[] = [];
            if ((v0 < level) !== (v1 < level) && Math.abs(v1 - v0) > 1e-12) {
              const tVal = (level - v0) / (v1 - v0);
              crossings.push({ x: x0 + (x1 - x0) * tVal, y: y0 });
            }
            if ((v1 < level) !== (v2 < level) && Math.abs(v2 - v1) > 1e-12) {
              const tVal = (level - v1) / (v2 - v1);
              crossings.push({ x: x1, y: y0 + (y1 - y0) * tVal });
            }
            if ((v2 < level) !== (v3 < level) && Math.abs(v3 - v2) > 1e-12) {
              const tVal = (level - v2) / (v3 - v2);
              crossings.push({ x: x1 + (x0 - x1) * tVal, y: y1 });
            }
            if ((v3 < level) !== (v0 < level) && Math.abs(v0 - v3) > 1e-12) {
              const tVal = (level - v3) / (v0 - v3);
              crossings.push({ x: x0, y: y1 + (y0 - y1) * tVal });
            }
            if (crossings.length === 2) {
              segs.push({
                x1: crossings[0].x,
                y1: crossings[0].y,
                x2: crossings[1].x,
                y2: crossings[1].y
              });
            } else if (crossings.length === 4) {
              segs.push({
                x1: crossings[0].x,
                y1: crossings[0].y,
                x2: crossings[1].x,
                y2: crossings[1].y
              });
              segs.push({
                x1: crossings[2].x,
                y1: crossings[2].y,
                x2: crossings[3].x,
                y2: crossings[3].y
              });
            }
          }
        }
      }
      cachedEqui = segs;
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 10 : 14;
      const padB = compact ? 10 : 12;
      const contentW = Math.max(120, width - padL - padR);
      const contentH = Math.max(120, height - padT - padB);

      const stripH = compact ? 44 : 54;
      const chartsH = Math.max(68, contentH * 0.29);
      const fieldTop = padT + stripH;
      const chartsTop = height - padB - chartsH;
      const fieldBottom = chartsTop - 8;
      const fieldH = Math.max(70, fieldBottom - fieldTop);
      const fieldLeft = padL - 4;
      const fieldRight = width - padR + 4;
      const fieldW = Math.max(90, fieldRight - fieldLeft);

      const fx = fieldLeft + fieldW * 0.5;
      const fy = fieldTop + fieldH * 0.5;
      const ppm = Math.max(20, (fieldW * 0.27) / d);

      ensureGeometry(fieldLeft, fieldTop, fieldRight, fieldBottom, fx, fy, ppm);

      /* 试探电荷位置钳制在可视场区内 */
      const maxWx = (fieldRight - 16 - fx) / ppm;
      const minWx = (fieldLeft + 16 - fx) / ppm;
      const maxWy = (fy - (fieldTop + 16)) / ppm;
      const minWy = (fy - (fieldBottom - 16)) / ppm;
      const probeWx = clamp(probeRef.current.x, minWx, maxWx);
      const probeWy = clamp(probeRef.current.y, minWy, maxWy);
      if (probeWx !== probeRef.current.x || probeWy !== probeRef.current.y) {
        probeRef.current = { x: probeWx, y: probeWy };
      }

      const sample = fieldAt(probeWx, probeWy);
      const eMag = Math.hypot(sample.ex, sample.ey);
      const rProbe = Math.hypot(probeWx, probeWy);
      const chargeR = compact ? 11 : 15;
      const probeR = compact ? 7 : 9;
      const probeSx = fx + probeWx * ppm;
      const probeSy = fy - probeWy * ppm;

      geomRef.current = {
        left: fieldLeft,
        top: fieldTop,
        right: fieldRight,
        bottom: fieldBottom,
        fx,
        fy,
        ppm,
        probeSx,
        probeSy,
        probeR
      };

      /* ── 顶部信息条 ── */
      drawLabel(
        sameSign === 1 ? '等量同种正电荷 · 场强与电势' : '等量异种电荷 · 场强与电势',
        padL + 2,
        padT + 10,
        cField,
        true,
        'left',
        false,
        compact ? 11.5 : 13,
        contentW * 0.62
      );
      drawLabel(
        `q = ${q.toFixed(1)} nC`,
        padL + contentW,
        padT + 10,
        hi('q') ? cForce : rgba(cForce, dark ? 0.95 : 0.9),
        hi('q'),
        'right',
        true,
        compact ? 11.5 : 12.5,
        contentW * 0.4
      );
      pushHit('q', padL + contentW - 26, padT + 10, 24);

      const colW = contentW / 4;
      const row2Y = padT + (compact ? 31 : 35);
      const cols = [padL + 2, padL + colW + 2, padL + colW * 2 + 2, padL + colW * 3 + 2];
      const dText = compact ? `d=${d.toFixed(1)}` : `d = ${d.toFixed(1)} m`;
      const eText = compact ? `E=${eMag.toFixed(eMag >= 100 ? 0 : 1)}` : `E = ${eMag.toFixed(eMag >= 100 ? 0 : 1)} N/C`;
      const phiText = compact ? `φ=${sample.phi.toFixed(1)}` : `φ = ${sample.phi.toFixed(1)} V`;
      const rText = compact ? `r=${rProbe.toFixed(2)}` : `r = ${rProbe.toFixed(2)} m`;
      drawLabel(dText, cols[0], row2Y, rgba(cNeutral, dark ? 0.92 : 0.84), false, 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(eText, cols[1], row2Y, hi('E') ? cAcc : rgba(cAcc, dark ? 0.95 : 0.9), hi('E'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(phiText, cols[2], row2Y, hi('phi') ? cEnergy : rgba(cEnergy, dark ? 0.95 : 0.9), hi('phi'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(rText, cols[3], row2Y, hi('r') ? cKin : rgba(cKin, dark ? 0.95 : 0.9), hi('r'), 'left', true, compact ? 11.5 : 12, colW - 6);
      pushHit('E', cols[1] + 18, row2Y, 22);
      pushHit('phi', cols[2] + 18, row2Y, 22);
      pushHit('r', cols[3] + 18, row2Y, 22);

      /* ── 主场区（裁剪到圆角面板） ── */
      ctx.save();
      rrPath(fieldLeft, fieldTop - 4, fieldW, fieldH + 6, 12);
      ctx.clip();

      const bgGrad = ctx.createLinearGradient(fieldLeft, fieldTop, fieldRight, fieldBottom);
      if (dark) {
        bgGrad.addColorStop(0, 'rgba(11,22,34,0.92)');
        bgGrad.addColorStop(0.55, 'rgba(7,14,24,0.94)');
        bgGrad.addColorStop(1, 'rgba(10,20,32,0.94)');
      } else {
        bgGrad.addColorStop(0, 'rgba(245,250,250,0.96)');
        bgGrad.addColorStop(0.55, 'rgba(238,246,247,0.97)');
        bgGrad.addColorStop(1, 'rgba(242,247,252,0.97)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(fieldLeft, fieldTop - 4, fieldW, fieldH + 6);

      /* 场区微光晕 */
      const aura = ctx.createRadialGradient(fx, fy, 4, fx, fy, Math.max(fieldW, fieldH) * 0.62);
      aura.addColorStop(0, rgba(cField, dark ? 0.12 : 0.08));
      aura.addColorStop(1, rgba(cField, 0));
      ctx.fillStyle = aura;
      ctx.fillRect(fieldLeft, fieldTop - 4, fieldW, fieldH + 6);

      /* 背景世界网格 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.07 : 0.07);
      ctx.lineWidth = 1;
      const gridStepW = d >= 1.8 ? 0.5 : 0.25;
      const gxStart = Math.ceil((fieldLeft - fx) / ppm / gridStepW) * gridStepW;
      for (let wgx = gxStart; fx + wgx * ppm <= fieldRight; wgx += gridStepW) {
        const sxp = fx + wgx * ppm;
        ctx.beginPath();
        ctx.moveTo(sxp, fieldTop - 4);
        ctx.lineTo(sxp, fieldBottom + 2);
        ctx.stroke();
      }
      for (let gyRows = -14; gyRows <= 14; gyRows++) {
        const wgy = gyRows * gridStepW;
        const syp = fy - wgy * ppm;
        if (syp < fieldTop - 4 || syp > fieldBottom + 2) continue;
        ctx.beginPath();
        ctx.moveTo(fieldLeft, syp);
        ctx.lineTo(fieldRight, syp);
        ctx.stroke();
      }
      ctx.restore();

      /* 等势虚线 */
      const phiHi = hi('phi');
      ctx.save();
      ctx.strokeStyle = phiHi ? rgba(cEnergy, dark ? 0.9 : 0.85) : rgba(cEnergy, dark ? 0.42 : 0.38);
      ctx.lineWidth = phiHi ? 1.8 : 1.1;
      ctx.setLineDash([4, 5]);
      if (dark && phiHi) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      for (const seg of cachedEqui) {
        ctx.moveTo(fx + seg.x1 * ppm, fy - seg.y1 * ppm);
        ctx.lineTo(fx + seg.x2 * ppm, fy - seg.y2 * ppm);
      }
      ctx.stroke();
      ctx.restore();

      /* 发光场线 + 方向箭头 + 流光粒子 */
      const eHi = hi('E');
      const flowPhase = elapsedRef.current * 0.55;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = eHi ? 12 : 6;
      }
      ctx.strokeStyle = eHi ? rgba(cField, 0.95) : rgba(cField, dark ? 0.62 : 0.6);
      ctx.lineWidth = eHi ? 1.8 : 1.2;
      for (const fl of cachedLines) {
        ctx.beginPath();
        for (let pi = 0; pi < fl.pts.length; pi++) {
          const spx = fx + fl.pts[pi].x * ppm;
          const spy = fy - fl.pts[pi].y * ppm;
          if (pi === 0) ctx.moveTo(spx, spy);
          else ctx.lineTo(spx, spy);
        }
        ctx.stroke();
      }
      ctx.restore();

      /* 场线箭头 */
      ctx.save();
      ctx.fillStyle = eHi ? cField : rgba(cField, dark ? 0.88 : 0.8);
      for (const fl of cachedLines) {
        const pLen = fl.pts.length;
        if (pLen < 8) continue;
        const arrowIdx = Math.max(3, Math.min(pLen - 3, Math.floor(pLen * 0.52)));
        const prevPt = fl.pts[arrowIdx - 2];
        const curPt = fl.pts[arrowIdx];
        const dirX = (curPt.x - prevPt.x) * fl.dirSign;
        const dirY = (curPt.y - prevPt.y) * fl.dirSign;
        const mag = Math.hypot(dirX, dirY);
        if (mag < 1e-9) continue;
        const ux = dirX / mag;
        const uy = dirY / mag;
        const spx = fx + curPt.x * ppm;
        const spy = fy - curPt.y * ppm;
        const headLen = eHi ? 7 : 5.5;
        const tipX = spx + ux * headLen * 0.6;
        const tipY = spy - uy * headLen * 0.6;
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - ux * headLen - uy * headLen * 0.45, tipY + uy * headLen - ux * headLen * 0.45);
        ctx.lineTo(tipX - ux * headLen + uy * headLen * 0.45, tipY + uy * headLen + ux * headLen * 0.45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      /* 沿场线流动的电场粒子 */
      if (dark || isPlaying) {
        ctx.save();
        ctx.fillStyle = rgba(cField, dark ? 0.85 : 0.6);
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 7;
        }
        for (let li = 0; li < cachedLines.length; li++) {
          const fl = cachedLines[li];
          const pLen = fl.pts.length;
          if (pLen < 12) continue;
          const flow = ((flowPhase + li * 0.173) % 1 + 1) % 1;
          const idxF = flow * (pLen - 1);
          const i0 = Math.floor(idxF);
          const i1 = Math.min(pLen - 1, i0 + 1);
          const frac = idxF - i0;
          const fxp = fx + (fl.pts[i0].x + (fl.pts[i1].x - fl.pts[i0].x) * frac) * ppm;
          const fyp = fy - (fl.pts[i0].y + (fl.pts[i1].y - fl.pts[i0].y) * frac) * ppm;
          ctx.beginPath();
          ctx.arc(fxp, fyp, compact ? 1.4 : 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      /* 试探电荷到 O 的半径 r 虚线 */
      const rHi = hi('r');
      ctx.save();
      ctx.strokeStyle = rHi ? cKin : rgba(cKin, dark ? 0.6 : 0.5);
      ctx.lineWidth = rHi ? 2 : 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(probeSx, probeSy);
      ctx.stroke();
      ctx.restore();
      /* O 点十字 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.6 : 0.5);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy);
      ctx.lineTo(fx + 5, fy);
      ctx.moveTo(fx, fy - 5);
      ctx.lineTo(fx, fy + 5);
      ctx.stroke();
      ctx.restore();
      const rMidX = (fx + probeSx) / 2;
      const rMidY = (fy + probeSy) / 2;
      const rNorm = Math.hypot(probeSx - fx, probeSy - fy);
      const rLabelX = rMidX + (rNorm > 1 ? -(probeSy - fy) / rNorm * 11 : 0);
      const rLabelY = rMidY + (rNorm > 1 ? (probeSx - fx) / rNorm * 11 : 0);
      drawLabel('r', rLabelX, rLabelY, cKin, rHi, 'center', true, compact ? 11.5 : 12, fieldW * 0.2);
      pushHit('r', rLabelX, rLabelY, 18);
      pushHit('r', rMidX, rMidY, 16);

      /* ── 两个点电荷 ── */
      const drawCharge = (cSx: number, cSy: number, positive: boolean, text: string) => {
        const color = positive ? cForce : cKin;
        const qHi = hi('q');
        const haloR = chargeR * (qHi ? 3.8 : 3.1);
        const halo = ctx.createRadialGradient(cSx, cSy, chargeR * 0.3, cSx, cSy, haloR);
        halo.addColorStop(0, rgba(color, dark ? 0.55 : 0.38));
        halo.addColorStop(1, rgba(color, 0));
        ctx.save();
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cSx, cSy, haloR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const core = ctx.createRadialGradient(cSx - chargeR * 0.3, cSy - chargeR * 0.3, chargeR * 0.1, cSx, cSy, chargeR);
        core.addColorStop(0, 'rgba(255,255,255,0.98)');
        core.addColorStop(0.42, rgba(color, dark ? 0.96 : 0.88));
        core.addColorStop(1, rgba(color, dark ? 0.7 : 0.78));
        ctx.save();
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = qHi ? 22 : 13;
        }
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(cSx, cSy, chargeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = qHi ? 2.6 : 1.8;
        ctx.stroke();
        ctx.restore();

        /* 正负号 */
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.98)';
        ctx.lineWidth = Math.max(2, chargeR * 0.18);
        ctx.lineCap = 'round';
        const sLen = chargeR * 0.48;
        ctx.beginPath();
        ctx.moveTo(cSx - sLen, cSy);
        ctx.lineTo(cSx + sLen, cSy);
        if (positive) {
          ctx.moveTo(cSx, cSy - sLen);
          ctx.lineTo(cSx, cSy + sLen);
        }
        ctx.stroke();
        ctx.restore();

        drawLabel(
          text,
          cSx,
          cSy + chargeR + 13,
          color,
          qHi,
          'center',
          true,
          compact ? 11.5 : 12,
          fieldW * 0.25
        );
        pushHit('q', cSx, cSy, chargeR + 16);
        pushHit('q', cSx, cSy + chargeR + 13, 18);
      };

      drawCharge(fx - (d / 2) * ppm, fy, true, '+q');
      drawCharge(fx + (d / 2) * ppm, fy, sign2 > 0, sign2 > 0 ? '+q' : '−q');

      /* ── 试探电荷与实时 E 矢量 ── */
      const EScale = kq / Math.max((d / 2) * (d / 2), 1e-6);
      const eArrowLen = eMag > 1e-9 ? clamp(12 + 26 * (eMag / (eMag + EScale)), 12, 46) * (compact ? 0.86 : 1) : 0;
      if (eArrowLen > 0.5) {
        const uxE = sample.ex / eMag;
        const uyE = sample.ey / eMag;
        const tipSx = probeSx + uxE * eArrowLen;
        const tipSy = probeSy - uyE * eArrowLen;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = eHi ? 12 : 7;
        }
        arrow(probeSx, probeSy, tipSx, tipSy, cAcc, eHi ? 2.8 : 2.1, 6.5);
        ctx.restore();
        pushHit('E', (probeSx + tipSx) / 2, (probeSy + tipSy) / 2, 20);
        pushHit('E', tipSx, tipSy, 18);
      }

      ctx.save();
      const probeHalo = ctx.createRadialGradient(probeSx, probeSy, probeR * 0.5, probeSx, probeSy, probeR * 3);
      probeHalo.addColorStop(0, rgba(cEnergy, dark ? 0.45 : 0.32));
      probeHalo.addColorStop(1, rgba(cEnergy, 0));
      ctx.fillStyle = probeHalo;
      ctx.beginPath();
      ctx.arc(probeSx, probeSy, probeR * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const probePulse = 0.5 + 0.5 * Math.sin(elapsedRef.current * 3.2);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.9)' : 'rgba(255,255,255,0.95)';
      ctx.strokeStyle = hi('phi') ? cEnergy : rgba(cEnergy, 0.95);
      ctx.lineWidth = dragRef.current.active ? 2.6 : 2;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = dragRef.current.active ? 16 : 9;
      }
      ctx.beginPath();
      ctx.arc(probeSx, probeSy, probeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.strokeStyle = rgba(cEnergy, dark ? 0.6 : 0.55);
      ctx.lineWidth = 1.3;
      ctx.arc(probeSx, probeSy, probeR + 4 + probePulse * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        '+',
        probeSx,
        probeSy,
        hi('phi') ? cEnergy : rgba(cEnergy, 0.95),
        true,
        'center',
        true,
        compact ? 11.5 : 12
      );
      pushHit('phi', probeSx, probeSy, probeR + 12);
      pushHit('r', probeSx, probeSy, probeR + 12);

      ctx.restore();

      /* 场区边框 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.15)' : 'rgba(63,61,56,0.12)';
      ctx.lineWidth = 1;
      rrPath(fieldLeft, fieldTop - 4, fieldW, fieldH + 6, 12);
      ctx.stroke();
      ctx.restore();

      /* ── 下方双分布曲线：连线 / 中垂线 ── */
      const chartGap = compact ? 8 : 12;
      const chartW = Math.max(80, (contentW - chartGap) / 2);
      const chartH = Math.max(60, height - padB - chartsTop);
      const leftBoxX = padL;
      const rightBoxX = padL + chartW + chartGap;
      const domains = d * 1.32;
      const sampleCount = compact ? 64 : 104;

      interface SamplePoint {
        coord: number;
        eVal: number;
        phiVal: number;
      }

      /* 连线分布：沿 y=0 的 E_x(x) 与 φ(x) */
      const lineSegs: SamplePoint[][] = [];
      let currentSeg: SamplePoint[] = [];
      for (let si = 0; si <= sampleCount; si++) {
        const xv = -domains + (2 * domains * si) / sampleCount;
        if (Math.abs(xv + d / 2) < d * 0.065 || Math.abs(xv - d / 2) < d * 0.065) {
          if (currentSeg.length > 0) {
            lineSegs.push(currentSeg);
            currentSeg = [];
          }
          continue;
        }
        const fld = fieldAt(xv, 0);
        currentSeg.push({ coord: xv, eVal: fld.ex, phiVal: fld.phi });
      }
      if (currentSeg.length > 0) lineSegs.push(currentSeg);

      let maxLineE = 1e-9;
      let maxLinePhi = 1e-9;
      for (const segArr of lineSegs) {
        for (const ptSmp of segArr) {
          maxLineE = Math.max(maxLineE, Math.abs(ptSmp.eVal));
          maxLinePhi = Math.max(maxLinePhi, Math.abs(ptSmp.phiVal));
        }
      }

      /* 中垂线分布：沿 x=0 的 E(y) 与 φ(y) */
      const midSamples: SamplePoint[] = [];
      for (let si2 = 0; si2 <= sampleCount; si2++) {
        const yv = -domains + (2 * domains * si2) / sampleCount;
        const fld2 = fieldAt(0, yv);
        midSamples.push({
          coord: yv,
          eVal: Math.hypot(fld2.ex, fld2.ey),
          phiVal: fld2.phi
        });
      }
      let maxMidE = 1e-9;
      let maxMidPhi = 1e-9;
      for (const ptMid of midSamples) {
        maxMidE = Math.max(maxMidE, Math.abs(ptMid.eVal));
        maxMidPhi = Math.max(maxMidPhi, Math.abs(ptMid.phiVal));
      }

      const drawDistBox = (
        boxX: number,
        title: string,
        latestProbeActive: boolean,
        probeCoord: number,
        segments: SamplePoint[][],
        maxEVal: number,
        maxPhiVal: number
      ) => {
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(148,163,184,0.055)' : 'rgba(63,61,56,0.035)';
        rrPath(boxX, chartsTop, chartW, chartH, 9);
        ctx.fill();
        ctx.strokeStyle = dark ? 'rgba(203,213,225,0.13)' : 'rgba(63,61,56,0.11)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
        drawLabel(title, boxX + 8, chartsTop + (compact ? 9 : 11), rgba(cNeutral, dark ? 0.85 : 0.78), false, 'left', false, compact ? 11.5 : 12, chartW * 0.5);
        /* 图例 E / φ 同时作为悬停热区 */
        const legPhiX = boxX + chartW - 12;
        const legEX = boxX + chartW - 28;
        const legY = chartsTop + (compact ? 9 : 11);
        drawLabel('φ', legPhiX, legY, cEnergy, hi('phi'), 'right', true, 11.5);
        drawLabel('E', legEX, legY, cAcc, hi('E'), 'right', true, 11.5);
        pushHit('phi', legPhiX - 4, legY, 16);
        pushHit('E', legEX - 4, legY, 16);

        const gx = boxX + (compact ? 22 : 28);
        const gy = chartsTop + (compact ? 18 : 22);
        const gx2 = boxX + chartW - 8;
        const gy2 = chartsTop + chartH - (compact ? 12 : 15);
        const gw = Math.max(30, gx2 - gx);
        const gh = Math.max(20, gy2 - gy);
        const midY = (gy + gy2) / 2;
        const halfH = gh / 2;
        const mapCoord = (coordVal: number): number => gx + ((clamp(coordVal, -domains, domains) + domains) / (2 * domains)) * gw;
        const mapNorm = (normVal: number): number => midY - clamp(normVal, -1, 1) * halfH;

        /* 零轴与网格 */
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.28 : 0.24);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, midY);
        ctx.lineTo(gx2, midY);
        ctx.stroke();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.1 : 0.09);
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(gx + gw / 2, gy);
        ctx.lineTo(gx + gw / 2, gy2);
        ctx.stroke();
        ctx.restore();

        /* 试探电荷投影竖线 */
        if (latestProbeActive) {
          const projX = mapCoord(probeCoord);
          ctx.save();
          ctx.strokeStyle = rgba(cKin, dark ? 0.65 : 0.55);
          ctx.lineWidth = 1.2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(projX, gy);
          ctx.lineTo(projX, gy2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(gx, gy - 1, gw, gh + 2);
        ctx.clip();

        /* φ 曲线（虚线） */
        ctx.save();
        ctx.strokeStyle = cEnergy;
        ctx.lineWidth = hi('phi') ? 2.4 : 1.6;
        ctx.setLineDash([5, 4]);
        ctx.lineJoin = 'round';
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = hi('phi') ? 9 : 3;
        }
        for (const segArr of segments) {
          if (segArr.length < 2) continue;
          ctx.beginPath();
          for (let pi = 0; pi < segArr.length; pi++) {
            const pxp = mapCoord(segArr[pi].coord);
            const pyp = mapNorm(segArr[pi].phiVal / maxPhiVal);
            if (pi === 0) ctx.moveTo(pxp, pyp);
            else ctx.lineTo(pxp, pyp);
          }
          ctx.stroke();
        }
        ctx.restore();

        /* E 曲线（实线渐变） */
        ctx.save();
        const eGrad = ctx.createLinearGradient(gx, 0, gx2, 0);
        eGrad.addColorStop(0, rgba(cAcc, dark ? 0.7 : 0.82));
        eGrad.addColorStop(0.5, cAcc);
        eGrad.addColorStop(1, rgba(cForce, dark ? 0.85 : 0.85));
        ctx.strokeStyle = eGrad;
        ctx.lineWidth = hi('E') ? 2.6 : 1.9;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = hi('E') ? 10 : 4;
        }
        for (const segArr of segments) {
          if (segArr.length < 2) continue;
          ctx.beginPath();
          for (let pi = 0; pi < segArr.length; pi++) {
            const pxp = mapCoord(segArr[pi].coord);
            const pyp = mapNorm(segArr[pi].eVal / maxEVal);
            if (pi === 0) ctx.moveTo(pxp, pyp);
            else ctx.lineTo(pxp, pyp);
          }
          ctx.stroke();
        }
        ctx.restore();

        ctx.restore();

        drawLabel('0', gx - 4, midY, rgba(cNeutral, dark ? 0.7 : 0.6), false, 'right', true, 11.5);
        drawLabel('r', gx2, gy2 + 9, rgba(cNeutral, dark ? 0.72 : 0.64), false, 'right', true, 11.5);
      };

      drawDistBox(
        leftBoxX,
        '连线分布 E–φ',
        Math.abs(probeWx) <= domains,
        probeWx,
        lineSegs,
        maxLineE,
        maxLinePhi
      );
      drawDistBox(
        rightBoxX,
        '中垂线分布 E–φ',
        Math.abs(probeWy) <= domains,
        probeWy,
        [midSamples],
        maxMidE,
        maxMidPhi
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

    const inFieldRect = (px: number, py: number): boolean => {
      const geom = geomRef.current;
      return px >= geom.left && px <= geom.right && py >= geom.top && py <= geom.bottom;
    };

    const setProbeFromScreen = (sx: number, sy: number) => {
      const geom = geomRef.current;
      const rawWx = (sx - geom.fx) / Math.max(1e-6, geom.ppm);
      const rawWy = (geom.fy - sy) / Math.max(1e-6, geom.ppm);
      const minWx = (geom.left + 12 - geom.fx) / Math.max(1e-6, geom.ppm);
      const maxWx = (geom.right - 12 - geom.fx) / Math.max(1e-6, geom.ppm);
      const maxWy = (geom.fy - (geom.top + 12)) / Math.max(1e-6, geom.ppm);
      const minWy = (geom.fy - (geom.bottom - 12)) / Math.max(1e-6, geom.ppm);
      probeRef.current = {
        x: clamp(rawWx, minWx, maxWx),
        y: clamp(rawWy, minWy, maxWy)
      };
      draw();
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (!inFieldRect(px, py)) return;
      const geom = geomRef.current;
      const nearProbe = Math.hypot(px - geom.probeSx, py - geom.probeSy) <= geom.probeR + 14;
      dragRef.current = {
        active: true,
        pointerId: ev.pointerId,
        offsetX: nearProbe ? geom.probeSx - px : 0,
        offsetY: nearProbe ? geom.probeSy - py : 0
      };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      canvas.style.cursor = 'grabbing';
      ev.preventDefault();
      setProbeFromScreen(px + dragRef.current.offsetX, py + dragRef.current.offsetY);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        setProbeFromScreen(px + dragRef.current.offsetX, py + dragRef.current.offsetY);
        return;
      }

      let best: string | null = null;
      let bestDist = Infinity;
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
        }
      }
      const geom = geomRef.current;
      const nearProbe = Math.hypot(px - geom.probeSx, py - geom.probeSy) <= geom.probeR + 14;
      canvas.style.cursor = best
        ? 'pointer'
        : nearProbe
        ? 'grab'
        : inFieldRect(px, py)
        ? 'crosshair'
        : 'default';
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
  }, [q, d, sameSign, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="等量同种与异种点电荷的电场和电势实验：拖动试探电荷实时读取场强与电势"
      />
    </div>
  );
};

export default PointChargeFieldLab;
