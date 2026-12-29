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

interface BeltPt {
  t: number;
  v: number;
  xw: number;
  rel: number;
  slip: number;
  a: number;
  fSigned: number;
  fMag: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 传送带模型实验：v带 / v₀ / μ / θ 参数驱动（m = 1 kg 示值）。
 * - 滚轮皮带动态运动、滑块加速共速、划痕与生热 Q = fΔx 读数
 * - 支持 dark-window / light-board、DPR 自适应、active=false 休眠
 * - 悬停 vBelt / v0 / f / Q / mu 触发 onHoverSymbol，highlightedSymbol 加粗高亮
 */
export const ConveyorBeltLab: FC<LabRuntimeProps> = ({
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

  const vBelt = clamp(asNumber(params.vBelt, 4), 0.2, 20);
  const v0 = clamp(asNumber(params.v0, 0), 0, 20);
  const mu = clamp(asNumber(params.mu, 0.4), 0.02, 1.5);
  const thetaDeg = clamp(asNumber(params.theta, 0), 0, 40);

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

    /* ---------- 预计算运动过程（m = 1 kg） ---------- */
    const g = 10;
    const theta = (thetaDeg * Math.PI) / 180;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const aFric = mu * g * cosT;
    const gAlong = g * sinT;
    const canCarry = Math.tan(theta) <= mu + 1e-9;

    const dt = 0.004;
    const tSim = 6;
    const maxSteps = Math.round(tSim / dt);
    const pts: BeltPt[] = [
      { t: 0, v: v0, xw: 0, rel: 0, slip: 0, a: 0, fSigned: 0, fMag: 0 }
    ];
    let v = v0;
    let xw = 0;
    let rel = 0;
    let slip = 0;
    let t = 0;
    let stableStart = -1;

    for (let i = 0; i < maxSteps; i++) {
      const vr = v - vBelt;
      let slipping = false;
      let fSigned = 0;
      let fMag = 0;
      let a = 0;
      if (Math.abs(vr) > 1e-4) {
        slipping = true;
        const dir = -Math.sign(vr);
        a = dir * aFric - gAlong;
        fMag = aFric;
        fSigned = dir * fMag;
      } else if (canCarry) {
        a = 0;
        fMag = gAlong;
        fSigned = gAlong;
        if (stableStart < 0) stableStart = t;
      } else {
        slipping = true;
        a = aFric - gAlong;
        fMag = aFric;
        fSigned = fMag;
      }

      let nv = v + a * dt;
      if (slipping && (v - vBelt) * (nv - vBelt) < 0) nv = vBelt;
      if (canCarry && Math.abs(nv - vBelt) < 1e-4) nv = vBelt;

      const avgV = (v + nv) / 2;
      const avgVr = avgV - vBelt;
      xw += avgV * dt;
      rel += avgVr * dt;
      slip += Math.abs(avgVr) * dt;
      t += dt;
      v = nv;
      pts.push({ t, v, xw, rel, slip, a, fSigned, fMag });

      if (stableStart >= 0 && t > stableStart + 0.85) break;
      if (stableStart < 0 && !canCarry && t > 4.0) break;
    }

    const tEnd = Math.max(0.5, pts[pts.length - 1].t);
    const sampleAt = (tt: number): BeltPt => {
      const idx = clamp(Math.floor(tt / dt), 0, pts.length - 1);
      return pts[idx];
    };
    let minXw = 0;
    let maxXw = 0;
    let maxSlip = 0;
    for (const p of pts) {
      if (p.xw < minXw) minXw = p.xw;
      if (p.xw > maxXw) maxXw = p.xw;
      if (p.slip > maxSlip) maxSlip = p.slip;
    }
    const span = Math.max(maxXw - minXw, 0.25);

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

    type LabelOpts = { mono?: boolean; maxWidth?: number };
    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      opts?: LabelOpts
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

      const padL = compact ? 22 : 34;
      const padR = compact ? 16 : 26;
      const animDur = Math.max(0.4, tEnd);
      const cyc = elapsedRef.current % (animDur + 0.8);
      const tCur = Math.min(cyc, animDur);
      const cur = sampleAt(tCur);

      const v0HudHi = hi('v0');
      const vbHudHi = hi('vBelt');
      const muHudHi = hi('mu');
      let status = '';
      if (Math.abs(cur.v - vBelt) < 1e-3) {
        if (canCarry) {
          status = thetaDeg > 0.1 ? '共速·随带上行' : '共速·无相对滑动';
        } else {
          status = 'μ<tanθ·重力下滑';
        }
      } else if (cur.v < vBelt) {
        status = cur.a > 0 ? '加速追带' : '重力下滑';
      } else {
        status = '减速至共速';
      }
      const Qcur = aFric * cur.slip;

      /* ---------- HUD 预排版：16px 边距 + measureText 约束/换行/缩短 ---------- */
      type HudLaidItem = {
        text: string;
        color: string;
        sym?: string;
        r?: number;
        x: number;
        y: number;
        w: number;
        size: number;
      };
      type HudLaidLine = { items: HudLaidItem[]; x: number; y: number; w: number; h: number };
      const hudX = Math.max(MARGIN, padL);
      const hudMaxW = Math.max(60, width - hudX - MARGIN);
      const hudFs = compact ? 11.5 : 12.5;
      const hudLineGap = hudFs + 5;
      const hudRows: { text: string; color: string; sym?: string; r?: number }[][] = [
        [
          { text: `v₀=${v0.toFixed(1)} m/s`, color: v0HudHi ? cKin : cNeutral },
          { text: `v带=${vBelt.toFixed(1)} m/s`, color: vbHudHi ? cKin : cNeutral },
          {
            text: `μ=${mu.toFixed(2)}  θ=${thetaDeg.toFixed(0)}°`,
            color: muHudHi ? cField : cNeutral,
            sym: 'mu',
            r: 24
          }
        ],
        [
          {
            text: `f=μmgcosθ=${aFric.toFixed(2)}N  a=${cur.a.toFixed(2)}m/s²`,
            color: cForce
          }
        ],
        [
          {
            text: `Δx=${cur.slip.toFixed(2)}m  Q=fΔx=${Qcur.toFixed(2)}J`,
            color: cEnergy,
            sym: 'Q',
            r: 28
          }
        ],
        [
          {
            text: `${status}  ${Math.abs(cur.v - vBelt) < 1e-3 ? '✓' : ''}`,
            color: cAcc
          }
        ]
      ];
      const hudLines: HudLaidLine[] = [];
      let hudCursorY = MARGIN;
      for (const row of hudRows) {
        let cx = hudX;
        let currentItems: HudLaidItem[] = [];
        let lineMinX = hudX;
        let lineMaxX = hudX;
        let lineTopY = hudCursorY;
        const flushLine = () => {
          if (currentItems.length === 0) return;
          hudLines.push({
            items: currentItems,
            x: lineMinX,
            y: lineTopY,
            w: Math.max(0, lineMaxX - lineMinX),
            h: hudFs + 6
          });
          currentItems = [];
          lineMinX = hudX;
          lineMaxX = hudX;
        };
        for (const item of row) {
          let size = hudFs;
          let text = item.text;
          ctx.font = `500 ${size}px ${CANVAS_FONT_MONO}`;
          let w = ctx.measureText(text).width;
          if (w > hudMaxW) {
            size = Math.max(compact ? 11.5 : 12, size * (hudMaxW / w));
            ctx.font = `500 ${size}px ${CANVAS_FONT_MONO}`;
            w = ctx.measureText(text).width;
          }
          if (w > hudMaxW) {
            while (text.length > 1 && ctx.measureText(text + '…').width > hudMaxW) {
              text = text.slice(0, -1);
            }
            text += '…';
            w = ctx.measureText(text).width;
          }
          if (currentItems.length > 0 && cx + w > hudX + hudMaxW) {
            flushLine();
            hudCursorY += hudLineGap;
            lineTopY = hudCursorY;
            cx = hudX;
          }
          currentItems.push({ ...item, text, x: cx, y: hudCursorY, w, size });
          lineMinX = Math.min(lineMinX, cx);
          lineMaxX = Math.max(lineMaxX, cx + w);
          cx += w + (compact ? 12 : 16);
        }
        flushLine();
        hudCursorY += hudLineGap;
      }
      const hudBottom = hudCursorY;

      /* ---------- 场景几何（为 HUD 预留顶部空间） ---------- */
      const plotW = Math.max(120, width - padL - padR);
      const beltH = compact ? 32 : 42;
      const rRoll = beltH / 2;
      const blockW = compact ? 22 : 28;
      const blockH = compact ? 14 : 18;
      const minTop = hudBottom + (compact ? 12 : 14);
      const oy = Math.max(height * 0.74, minTop + rRoll + blockH + 30);
      const verticalRoom = Math.max(36, oy - minTop - (rRoll + blockH) * cosT);
      const maxLenByAngle =
        theta > 1e-4 ? verticalRoom / Math.max(sinT, 0.05) : plotW * 0.72;
      const beltLen = Math.max(
        24,
        Math.min(plotW * 0.72, (height * 0.50) / Math.max(sinT, 0.22), maxLenByAngle)
      );
      const ox = padL + (plotW - beltLen) * 0.42;

      const toWorld = (lx: number, ly: number): { x: number; y: number } => ({
        x: ox + lx * cosT + ly * sinT,
        y: oy - lx * sinT + ly * cosT
      });

      type PendingLabel = {
        text: string;
        x: number;
        y: number;
        color: string;
        emphasized: boolean;
        align: CanvasTextAlign;
        opts?: LabelOpts;
      };
      const pendingLabels: PendingLabel[] = [];
      const queueLabel = (
        text: string,
        x: number,
        y: number,
        color: string,
        emphasized: boolean,
        align: CanvasTextAlign = 'center',
        opts?: LabelOpts
      ) => {
        pendingLabels.push({ text, x, y, color, emphasized, align, opts });
      };

      const pxPerM = (beltLen * 0.66) / span;
      const x0Local = beltLen * 0.14 - minXw * pxPerM;
      const blockLocalX = x0Local + cur.xw * pxPerM;
      const blockLocalY = -rRoll - blockH / 2;

      /* 地面/背景淡网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = height * 0.12 + (height * 0.76 * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }

      /* ---------- 旋转坐标系中的传送带 ---------- */
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(-theta);

      /* 皮带环 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(0, -rRoll);
      ctx.lineTo(beltLen, -rRoll);
      ctx.arc(beltLen, 0, rRoll, -Math.PI / 2, Math.PI / 2);
      ctx.lineTo(0, rRoll);
      ctx.arc(0, 0, rRoll, Math.PI / 2, (3 * Math.PI) / 2);
      ctx.closePath();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.07)';
      ctx.fill();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      /* 滚轮 */
      const rollAngle = elapsedRef.current * vBelt * 0.55;
      for (const rx of [0, beltLen]) {
        ctx.save();
        ctx.translate(rx, 0);
        ctx.beginPath();
        ctx.arc(0, 0, rRoll - 4, 0, Math.PI * 2);
        ctx.fillStyle = dark ? 'rgba(9,13,22,0.65)' : 'rgba(255,255,255,0.85)';
        ctx.fill();
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.rotate(rollAngle);
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const aa = (k * Math.PI) / 3;
          ctx.moveTo(-(rRoll - 6) * Math.cos(aa), -(rRoll - 6) * Math.sin(aa));
          ctx.lineTo((rRoll - 6) * Math.cos(aa), (rRoll - 6) * Math.sin(aa));
        }
        ctx.strokeStyle = cNeutral;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      /* 皮带表面运动条纹 */
      const gap = compact ? 18 : 24;
      const stripeSpeed = elapsedRef.current * vBelt * pxPerM;
      const offset = ((stripeSpeed % gap) + gap) % gap;
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.2;
      for (let sx = offset - gap; sx < beltLen + gap; sx += gap) {
        if (sx < 3 || sx > beltLen - 3) continue;
        ctx.beginPath();
        ctx.moveTo(sx, -rRoll);
        ctx.lineTo(sx, -rRoll + 6);
        ctx.stroke();
      }
      ctx.restore();

      /* 划痕：接触材料点与滑块之间的相对位移带 */
      const materialX = x0Local + vBelt * tCur * pxPerM;
      const scratchL = Math.min(materialX, blockLocalX);
      const scratchR = Math.max(materialX, blockLocalX);
      if (scratchR - scratchL > 1) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.rect(2, -rRoll - 3, beltLen - 4, 9);
        ctx.clip();
        ctx.strokeStyle = cEnergy;
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(scratchL, -rRoll + 1.2);
        ctx.lineTo(scratchR, -rRoll + 1.2);
        ctx.stroke();
        ctx.restore();
      }

      /* 初速度 v₀ 虚影箭头（固定在初始接触点） */
      const ghostOriginX = x0Local;
      const ghostY = -rRoll - blockH / 2;
      const v0Hi = hi('v0');
      ctx.save();
      if (dark && v0Hi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 9;
      }
      ctx.globalAlpha = 0.85;
      ctx.setLineDash([4, 3]);
      if (v0 > 0.01) {
        const len = clamp(v0 * 8, 14, 46);
        ctx.strokeStyle = cKin;
        ctx.fillStyle = cKin;
        ctx.lineWidth = v0Hi ? 2.8 : 1.7;
        ctx.beginPath();
        ctx.moveTo(ghostOriginX, ghostY);
        ctx.lineTo(ghostOriginX + len, ghostY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(ghostOriginX + len, ghostY);
        ctx.lineTo(ghostOriginX + len - 7, ghostY - 4);
        ctx.lineTo(ghostOriginX + len - 7, ghostY + 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      if (v0 > 0.01) {
        const w = toWorld(ghostOriginX + clamp(v0 * 8, 14, 46) + 10, ghostY - 6);
        queueLabel('v₀', w.x, w.y, cKin, v0Hi, 'left');
        const wt = toWorld(ghostOriginX + clamp(v0 * 8, 14, 46), ghostY);
        hitsRef.current.push({ sym: 'v0', x: wt.x, y: wt.y, r: 22 });
      } else {
        const w = toWorld(ghostOriginX + 16, ghostY - 8);
        queueLabel('v₀=0', w.x, w.y, cKin, v0Hi, 'left', { mono: true });
        hitsRef.current.push({ sym: 'v0', x: w.x, y: w.y, r: 22 });
      }

      /* dark-window 运动残影尾迹 */
      if (dark) {
        const trailStep = Math.max(0.02, animDur * 0.02);
        for (let k = 4; k >= 1; k--) {
          const tt = tCur - trailStep * k;
          if (tt <= 0) continue;
          const gp = sampleAt(tt);
          const gx = x0Local + gp.xw * pxPerM;
          ctx.save();
          ctx.globalAlpha = 0.30 - k * 0.06;
          ctx.fillStyle = cKin;
          ctx.beginPath();
          ctx.rect(gx - blockW / 2, blockLocalY - blockH / 2, blockW, blockH);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 滑块本体 */
      ctx.save();
      ctx.translate(blockLocalX, blockLocalY);
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = dark ? 'rgba(96,165,250,0.24)' : 'rgba(37,99,235,0.13)';
      ctx.strokeStyle = cKin;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(-blockW / 2, -blockH / 2, blockW, blockH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 摩擦力矢量 */
      const fHi = hi('f');
      const fMag = cur.fMag;
      const fSigned = cur.fSigned;
      if (fMag > 1e-3 && Math.abs(fSigned) > 1e-4) {
        const fLen = clamp(16 + fMag * 4.5, 18, 58);
        const dir = Math.sign(fSigned);
        const fxStart = blockLocalX;
        const fyStart = blockLocalY - blockH / 2 - 8;
        ctx.save();
        if (dark && fHi) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        arrow(
          fxStart,
          fyStart,
          fxStart + dir * fLen,
          fyStart,
          cForce,
          fHi ? 3.2 : 2.0,
          7
        );
        ctx.restore();
        const tw = toWorld(fxStart + dir * fLen + dir * 8, fyStart - 4);
        queueLabel('f', tw.x, tw.y, cForce, fHi, dir > 0 ? 'left' : 'right');
        const tipW = toWorld(fxStart + dir * fLen, fyStart);
        hitsRef.current.push({ sym: 'f', x: tipW.x, y: tipW.y, r: 24 });
      } else {
        const w = toWorld(blockLocalX, blockLocalY - blockH / 2 - 14);
        queueLabel('f=0', w.x, w.y, cForce, fHi, 'center', { mono: true });
        hitsRef.current.push({ sym: 'f', x: w.x, y: w.y, r: 22 });
      }

      /* 加速度矢量（琥珀色） */
      if (Math.abs(cur.a) > 1e-2) {
        const aLen = clamp(Math.abs(cur.a) * 7, 14, 44);
        const dir = Math.sign(cur.a);
        const ay = blockLocalY + blockH / 2 + 10;
        ctx.save();
        ctx.globalAlpha = 0.9;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 8;
        }
        arrow(
          blockLocalX,
          ay,
          blockLocalX + dir * aLen,
          ay,
          cAcc,
          1.8,
          6
        );
        ctx.restore();
        const w = toWorld(blockLocalX + dir * aLen + dir * 6, ay);
        queueLabel('a', w.x, w.y, cAcc, false, dir > 0 ? 'left' : 'right');
      }

      /* 传送带速度矢量 vBelt（皮带下方） */
      const vbHi = hi('vBelt');
      const vbY = rRoll + (compact ? 16 : 20);
      const vbStartX = beltLen * 0.52;
      const vbLen = compact ? 32 : 42;
      ctx.save();
      if (dark && vbHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(vbStartX, vbY, vbStartX + vbLen, vbY, cKin, vbHi ? 3.2 : 2.0, 7);
      ctx.restore();
      const vbTip = toWorld(vbStartX + vbLen, vbY);
      const vbLabel = toWorld(vbStartX + vbLen + 12, vbY + 4);
      queueLabel('v带', vbLabel.x, vbLabel.y, cKin, vbHi, 'left');
      hitsRef.current.push({ sym: 'vBelt', x: vbTip.x, y: vbTip.y, r: 24 });

      /* μ 标签（皮带表面） */
      const muHi = hi('mu');
      const muPos = toWorld(beltLen * 0.86, -rRoll - 12);
      queueLabel('μ', muPos.x, muPos.y, cField, muHi);
      hitsRef.current.push({ sym: 'mu', x: muPos.x, y: muPos.y, r: 24 });

      ctx.restore();

      /* 旋转坐标内的标签延迟到屏幕坐标绘制，保证正向可读与边距约束 */
      for (const item of pendingLabels) {
        label(item.text, item.x, item.y, item.color, item.emphasized, item.align, item.opts);
      }

      /* ---------- HUD ---------- */
      const qHi = hi('Q');
      for (const line of hudLines) {
        if (qHi && line.items.some((it) => it.sym === 'Q')) {
          ctx.save();
          ctx.strokeStyle = cEnergy;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.8;
          const boxX = Math.max(MARGIN, line.x - 4);
          const boxY = Math.max(MARGIN, line.y - 2);
          const boxW = Math.max(0, Math.min(width - MARGIN - boxX, line.w + 8));
          const boxH = Math.max(0, Math.min(height - MARGIN - boxY, line.h));
          ctx.strokeRect(boxX, boxY, boxW, boxH);
          ctx.restore();
        }
        for (const it of line.items) {
          ctx.save();
          ctx.font = `500 ${it.size}px ${CANVAS_FONT_MONO}`;
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.fillStyle = it.color;
          ctx.fillText(it.text, it.x, it.y);
          ctx.restore();
          if (it.sym) {
            hitsRef.current.push({
              sym: it.sym,
              x: it.x + it.w / 2,
              y: it.y + it.size / 2,
              r: it.r ?? 24
            });
          }
        }
      }

      /* 底部 Δx 与 Q 数值角标 */
      const totalQ = aFric * maxSlip;
      const bottomLabelX = width - Math.max(MARGIN, padR);
      const bottomLabelY = height - MARGIN - (compact ? 7 : 8);
      const bottomMaxW = Math.max(60, width - 2 * MARGIN);
      if (compact) {
        label(
          `Q总=${totalQ.toFixed(2)}J  Δx总=${maxSlip.toFixed(2)}m`,
          bottomLabelX,
          bottomLabelY,
          cEnergy,
          false,
          'right',
          { mono: true, maxWidth: bottomMaxW }
        );
      } else {
        label(
          `Δx = ${maxSlip.toFixed(2)} m   Q = fΔx = ${totalQ.toFixed(2)} J`,
          bottomLabelX,
          bottomLabelY,
          cEnergy,
          false,
          'right',
          { mono: true, maxWidth: bottomMaxW }
        );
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
    vBelt,
    v0,
    mu,
    thetaDeg,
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
        aria-label="传送带模型实验：滚轮皮带运动、滑块共速过程、划痕与摩擦生热"
      />
    </div>
  );
};

export default ConveyorBeltLab;
