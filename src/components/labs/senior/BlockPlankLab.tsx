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

interface SimPt {
  t: number;
  v1: number;
  v2: number;
  x1: number;
  x2: number;
  a1: number;
  a2: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 板块模型实验：v₀ / m₁ / m₂ / μ₁ / μ₂ 参数驱动。
 * - 上：滑块与木板示意 + 摩擦力 / 加速度矢量
 * - 下：实时双体 v-t 图，阴影面积即相对划痕 Δx
 * - 支持 dark-window / light-board、DPR 自适应、active=false 休眠
 * - 悬停 v0 / f / a1 / a2 / dx 触发 onHoverSymbol，highlightedSymbol 加粗高亮
 */
export const BlockPlankLab: FC<LabRuntimeProps> = ({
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

  const v0 = clamp(asNumber(params.v0, 8), 0.5, 30);
  const m1 = clamp(asNumber(params.m1, 1), 0.1, 20);
  const m2 = clamp(asNumber(params.m2, 2), 0.1, 40);
  const mu1 = clamp(asNumber(params.mu1, 0.4), 0.01, 1.5);
  const mu2 = clamp(asNumber(params.mu2, 0.1), 0, 1);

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
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 预计算数值模拟 ---------- */
    const g = 10;
    const f1max = mu1 * m1 * g;
    const fGround = mu2 * (m1 + m2) * g;
    const a2Est = f1max > fGround ? (f1max - fGround) / m2 : 0;
    const tCoEst = v0 / Math.max(mu1 * g + a2Est, 1e-6);
    const tAfterEst =
      a2Est > 1e-9 && mu2 > 1e-9 ? (a2Est * tCoEst) / (mu2 * g) : 0.9;
    const tSim = clamp(tCoEst * 1.45 + tAfterEst + 1.2, 1.2, 14);
    const dt = 0.004;
    const maxSteps = Math.max(120, Math.min(4200, Math.round(tSim / dt)));

    const pts: SimPt[] = [{ t: 0, v1: v0, v2: 0, x1: 0, x2: 0, a1: 0, a2: 0 }];
    let v1 = v0;
    let v2 = 0;
    let x1 = 0;
    let x2 = 0;
    let t = 0;
    let stopT = 0;
    let zeroRun = 0;
    let scratchMax = 0;
    let x2Max = 0;
    let coT = 0;

    for (let i = 0; i < maxSteps; i++) {
      const eps = 1e-5;
      const vr = v1 - v2;
      let fBlock = 0;
      let fPlankFromBlock = 0;
      if (Math.abs(vr) > eps) {
        fBlock = -Math.sign(vr) * f1max;
        fPlankFromBlock = -fBlock;
      } else if (Math.abs(v1) > eps) {
        if (mu2 <= mu1 + 1e-9) {
          fBlock = -Math.sign(v1) * m1 * mu2 * g;
          fPlankFromBlock = -fBlock;
        } else {
          fBlock = -Math.sign(v1) * f1max;
          fPlankFromBlock = -fBlock;
        }
      }
      let fGroundOnPlank = 0;
      if (Math.abs(v2) > eps) {
        fGroundOnPlank = -Math.sign(v2) * fGround;
      } else if (Math.abs(v1) > eps) {
        if (Math.abs(fPlankFromBlock) > fGround + 1e-9) {
          fGroundOnPlank = -Math.sign(fPlankFromBlock) * fGround;
        } else {
          fGroundOnPlank = -fPlankFromBlock;
        }
      }

      const a1 = fBlock / m1;
      const a2 = (fPlankFromBlock + fGroundOnPlank) / m2;
      let nv1 = v1 + a1 * dt;
      let nv2 = v2 + a2 * dt;
      if (v1 >= 0 && nv1 < 0) nv1 = 0;
      if (v2 >= 0 && nv2 < 0) nv2 = 0;
      if (vr * (nv1 - nv2) < 0) {
        const vc = (m1 * nv1 + m2 * nv2) / (m1 + m2);
        if (vc >= 0) {
          nv1 = vc;
          nv2 = vc;
        } else {
          nv1 = 0;
          nv2 = 0;
        }
      }
      if (Math.abs(nv1) < 1e-4) nv1 = 0;
      if (Math.abs(nv2) < 1e-4) nv2 = 0;
      const nx1 = x1 + ((v1 + nv1) / 2) * dt;
      const nx2 = x2 + ((v2 + nv2) / 2) * dt;
      t += dt;
      v1 = nv1;
      v2 = nv2;
      x1 = nx1;
      x2 = nx2;
      const dx = x1 - x2;
      if (dx > scratchMax) scratchMax = dx;
      if (x2 > x2Max) x2Max = x2;
      if (coT === 0 && t > 0.01 && Math.abs(v1 - v2) < 1e-3) coT = t;
      pts.push({ t, v1, v2, x1, x2, a1, a2 });
      if (v1 <= 1e-5 && v2 <= 1e-5) {
        if (stopT === 0) stopT = t;
        zeroRun += dt;
        if (zeroRun > 0.34) break;
      } else {
        zeroRun = 0;
      }
    }
    const tStop = stopT > 0 ? stopT : pts[pts.length - 1].t;
    if (pts.length > 1) {
      pts[0].a1 = pts[1].a1;
      pts[0].a2 = pts[1].a2;
    }
    const scratch = Math.max(0, scratchMax);
    const tCo = coT > 0 && coT < tStop ? coT : tStop;
    const sampleAt = (tt: number): SimPt => {
      const idx = clamp(Math.floor(tt / dt), 0, pts.length - 1);
      return pts[idx];
    };

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const arrow = (
      x1a: number,
      y1a: number,
      x2a: number,
      y2a: number,
      color: string,
      lineWidth: number,
      head = 7
    ) => {
      const ang = Math.atan2(y2a - y1a, x2a - x1a);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1a, y1a);
      ctx.lineTo(x2a, y2a);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x2a, y2a);
      ctx.lineTo(x2a - head * Math.cos(ang - 0.42), y2a - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2a - head * Math.cos(ang + 0.42), y2a - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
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

      const hudFs = compact ? 11.5 : 12.5;
      const hudLineGap = hudFs + 5;

      const animDur = Math.max(0.35, tStop);
      const cyc = elapsedRef.current % (animDur + 0.7);
      const tCur = Math.min(cyc, animDur);
      const cur = sampleAt(tCur);

      const padL = compact ? 26 : 38;
      const padR = compact ? 18 : 28;

      /* ---------- HUD 布局预计算（16px 边距，窄画布自适应缩短） ---------- */
      const hudX = Math.max(MARGIN, padL);
      const hudMaxW = Math.max(60, width - hudX - MARGIN);
      const hudRows: { text: string; color: string }[][] = [
        [
          {
            text: `v₀=${v0.toFixed(1)} m/s  a₁=${cur.a1.toFixed(2)}  a₂=${cur.a2.toFixed(2)}`,
            color: cNeutral
          }
        ],
        [
          {
            text: `划痕 Δx=${scratch.toFixed(2)} m  f=μ₁m₁g=${f1max.toFixed(1)} N`,
            color: cEnergy
          }
        ]
      ];
      const hudLines: { text: string; color: string; x: number; y: number; size: number }[] = [];
      let hudCursorY = MARGIN;
      for (const row of hudRows) {
        let cx = hudX;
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
          if (cx > hudX && cx + w > hudX + hudMaxW) {
            hudCursorY += hudLineGap;
            cx = hudX;
          }
          hudLines.push({ text, color: item.color, x: cx, y: hudCursorY, size });
          cx += w + 12;
        }
        hudCursorY += hudLineGap;
      }
      const hudBottom = hudCursorY;

      /* ---------- 布局 ---------- */
      const groundY = Math.max(compact ? 82 : 100, height * 0.35, hudBottom + (compact ? 54 : 62));
      const plotTop = groundY + (compact ? 32 : 42);
      const plotBottom = height - (compact ? 34 : 42);
      const plotH = Math.max(44, plotBottom - plotTop);
      const plotL = padL + (compact ? 28 : 38);
      const plotR = width - padR - 8;

      /* ---------- 上部：滑块 + 木板 ---------- */
      const plotW = Math.max(80, width - padL - padR);
      const plankWpx = plotW * 0.60;
      const plankH = compact ? 13 : 17;
      const blockW = clamp(plankWpx * 0.17, 26, compact ? 44 : 56);
      const blockH = plankH * 1.25;
      const plankTop = groundY - plankH;
      const blockTop = plankTop - blockH;

      const shiftMaxPx = plotW * 0.13;
      const shiftScale = x2Max > 1e-4 ? shiftMaxPx / x2Max : 0;
      const plankX = padL + plotW * 0.08 + cur.x2 * shiftScale;
      const travelMaxPx = Math.max(20, plankWpx * 0.58);
      const blockCenterAt = (tt: number): number => {
        const pt = sampleAt(tt);
        const dxp = Math.max(0, pt.x1 - pt.x2);
        const relP = scratch > 1e-4 ? (dxp / scratch) * travelMaxPx : 0;
        return padL + plotW * 0.08 + pt.x2 * shiftScale + plankWpx * 0.09 + relP + blockW / 2;
      };
      const blockCx = blockCenterAt(tCur);

      /* 背景网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const yy = padL * 0.8 + ((groundY - padL) * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(width - padR, yy);
        ctx.stroke();
      }

      /* 地面 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.36)' : 'rgba(63,61,56,0.34)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, groundY);
      ctx.lineTo(width - padR, groundY);
      ctx.stroke();
      for (let hx = padL + 8; hx < width - padR; hx += 15) {
        ctx.beginPath();
        ctx.moveTo(hx, groundY);
        ctx.lineTo(hx - 6, groundY + 7);
        ctx.stroke();
      }

      /* 木板 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 8;
      }
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.13)' : 'rgba(63,61,56,0.08)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.rect(plankX, plankTop, plankWpx, plankH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      label('m₂', plankX + plankWpx - 16, plankTop + plankH / 2, cNeutral, false);

      /* dark-window 运动残影尾迹 */
      if (dark) {
        const trailStep = Math.max(0.012, animDur * 0.02);
        for (let k = 4; k >= 1; k--) {
          const tt = tCur - trailStep * k;
          if (tt <= 0) continue;
          const gx = blockCenterAt(tt);
          ctx.save();
          ctx.globalAlpha = 0.30 - k * 0.06;
          ctx.fillStyle = cKin;
          ctx.beginPath();
          ctx.rect(gx - blockW / 2, blockTop, blockW, blockH);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 滑块 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.fillStyle = cKin;
      ctx.globalAlpha = dark ? 0.22 : 0.14;
      ctx.beginPath();
      ctx.rect(blockCx - blockW / 2, blockTop, blockW, blockH);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = cKin;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(blockCx - blockW / 2, blockTop, blockW, blockH);
      ctx.stroke();
      ctx.restore();
      label('m₁', blockCx, blockTop + blockH / 2, cKin, false);

      /* 初速度 v₀ 箭头 */
      const v0Hi = hi('v0');
      const v0StartX = blockCx + blockW / 2 + 4;
      const v0StartY = blockTop + blockH / 2;
      const v0Len = compact ? 34 : 44;
      ctx.save();
      if (dark && v0Hi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      arrow(v0StartX, v0StartY, v0StartX + v0Len, v0StartY, cKin, v0Hi ? 3.2 : 2.0, 7);
      ctx.restore();
      label('v₀', v0StartX + v0Len + 12, v0StartY, cKin, v0Hi, 'left');
      hitsRef.current.push({ sym: 'v0', x: v0StartX + v0Len, y: v0StartY, r: 22 });

      /* 摩擦力矢量：滑块受向后，木板受向前 */
      const fHi = hi('f');
      const fLen = compact ? 28 : 36;
      const fBlockY = blockTop + blockH / 2;
      const fBlockTipX = blockCx - blockW / 2 - 6 - fLen;
      ctx.save();
      if (dark && fHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(
        blockCx - blockW / 2 - 6,
        fBlockY,
        fBlockTipX,
        fBlockY,
        cForce,
        fHi ? 3.2 : 2.0,
        7
      );
      ctx.restore();
      label('f', fBlockTipX - 10, fBlockY, cForce, fHi, 'right');
      hitsRef.current.push({ sym: 'f', x: fBlockTipX, y: fBlockY, r: 24 });

      const fPlankStartX = plankX + plankWpx * 0.58;
      const fPlankY = plankTop + plankH / 2;
      const fPlankTipX = fPlankStartX + fLen;
      ctx.save();
      if (dark && fHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      arrow(
        fPlankStartX,
        fPlankY,
        fPlankTipX,
        fPlankY,
        cForce,
        fHi ? 3.2 : 2.0,
        7
      );
      ctx.restore();
      label('f′', fPlankTipX + 10, fPlankY, cForce, fHi, 'left');

      /* 加速度 a₁（滑块） */
      const a1Hi = hi('a1');
      const a1StartX = blockCx;
      const a1StartY = blockTop - (compact ? 10 : 14);
      if (Math.abs(cur.a1) > 1e-3) {
        const len = clamp(Math.abs(cur.a1) * 9, 16, compact ? 36 : 48);
        const dir = Math.sign(cur.a1);
        const tipX = a1StartX + dir * len;
        ctx.save();
        if (dark && a1Hi) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        arrow(a1StartX, a1StartY, tipX, a1StartY, cAcc, a1Hi ? 3.0 : 1.9, 6);
        ctx.restore();
        label('a₁', tipX + dir * 12, a1StartY, cAcc, a1Hi, dir > 0 ? 'left' : 'right');
        hitsRef.current.push({ sym: 'a1', x: tipX, y: a1StartY, r: 22 });
      } else {
        label('a₁=0', a1StartX, a1StartY, cAcc, a1Hi, 'center', { mono: true });
        hitsRef.current.push({ sym: 'a1', x: a1StartX, y: a1StartY, r: 22 });
      }

      /* 加速度 a₂（木板） */
      const a2Hi = hi('a2');
      const a2StartX = plankX + plankWpx * 0.28;
      const a2StartY = groundY + (compact ? 12 : 16);
      if (Math.abs(cur.a2) > 1e-3) {
        const len = clamp(Math.abs(cur.a2) * 10, 16, compact ? 36 : 48);
        const dir = Math.sign(cur.a2);
        const tipX = a2StartX + dir * len;
        ctx.save();
        if (dark && a2Hi) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        arrow(a2StartX, a2StartY, tipX, a2StartY, cAcc, a2Hi ? 3.0 : 1.9, 6);
        ctx.restore();
      } else {
        label('a₂=0', a2StartX, a2StartY, cAcc, a2Hi, 'center', { mono: true });
      }

      /* ---------- 下部：双体 v-t 图 ---------- */
      const tMaxPlot = Math.max(tStop, 0.25);
      const vMaxPlot = Math.max(v0 * 1.1, 0.5);
      const mapX = (tt: number) => plotL + (plotR - plotL) * clamp(tt / tMaxPlot, 0, 1);
      const mapY = (vv: number) => plotBottom - plotH * clamp(vv / vMaxPlot, 0, 1);

      /* 网格 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.09)' : 'rgba(63,61,56,0.07)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const yy = plotTop + (plotH * i) / 4;
        ctx.beginPath();
        ctx.moveTo(plotL, yy);
        ctx.lineTo(plotR, yy);
        ctx.stroke();
      }
      for (let i = 1; i <= 5; i++) {
        const xx = plotL + ((plotR - plotL) * i) / 6;
        ctx.beginPath();
        ctx.moveTo(xx, plotTop);
        ctx.lineTo(xx, plotBottom);
        ctx.stroke();
      }

      /* 坐标轴 */
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.45)' : 'rgba(63,61,56,0.42)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(plotL, plotTop);
      ctx.lineTo(plotL, plotBottom);
      ctx.lineTo(plotR, plotBottom);
      ctx.stroke();
      label('v/(m·s⁻¹)', plotL - 4, plotTop - 8, cNeutral, false, 'left', { mono: true });
      label('t/s', plotR, plotBottom + 9, cNeutral, false, 'right', { mono: true });

      /* 阴影：划痕面积 Δx（v₁ 与 v₂ 之间，0 → t共速） */
      ctx.save();
      ctx.beginPath();
      let startedPath = false;
      for (const p of pts) {
        if (p.t > tCo + 1e-9) break;
        const px = mapX(p.t);
        const py = mapY(p.v1);
        if (!startedPath) {
          ctx.moveTo(px, py);
          startedPath = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        if (p.t > tCo + 1e-9) continue;
        ctx.lineTo(mapX(p.t), mapY(p.v2));
      }
      ctx.closePath();
      ctx.fillStyle = cEnergy;
      ctx.globalAlpha = dark ? 0.20 : 0.13;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();

      /* 阴影区斜线纹理 */
      ctx.save();
      ctx.beginPath();
      let startedHatch = false;
      for (const p of pts) {
        if (p.t > tCo + 1e-9) break;
        if (!startedHatch) {
          ctx.moveTo(mapX(p.t), mapY(p.v1));
          startedHatch = true;
        } else {
          ctx.lineTo(mapX(p.t), mapY(p.v1));
        }
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i];
        if (p.t > tCo + 1e-9) continue;
        ctx.lineTo(mapX(p.t), mapY(p.v2));
      }
      ctx.closePath();
      ctx.clip();
      ctx.strokeStyle = cEnergy;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      const hStep = 9;
      for (let hx = plotL - plotH; hx < plotR + plotH; hx += hStep) {
        ctx.beginPath();
        ctx.moveTo(hx, plotBottom);
        ctx.lineTo(hx + plotH, plotTop);
        ctx.stroke();
      }
      ctx.restore();

      /* Δx 标签与命中区 */
      const dxHi = hi('dx');
      const dxMidX = mapX(tCo * 0.55);
      const dxMidY =
        (mapY(sampleAt(tCo * 0.55).v1) + mapY(sampleAt(tCo * 0.55).v2)) / 2;
      const dxLabelY = clamp(dxMidY, plotTop + 12, plotBottom - 12);
      label(
        `Δx = ${scratch.toFixed(2)} m`,
        clamp(dxMidX, plotL + 44, plotR - 44),
        dxLabelY,
        cEnergy,
        dxHi,
        'center',
        { mono: true, maxWidth: Math.max(72, plotR - plotL - 12) }
      );
      hitsRef.current.push({
        sym: 'dx',
        x: clamp(dxMidX, plotL + 20, plotR - 20),
        y: dxLabelY,
        r: 30
      });

      /* v₁、v₂ 曲线 */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.strokeStyle = cKin;
      ctx.lineWidth = 2;
      ctx.beginPath();
      let first1 = true;
      for (const p of pts) {
        if (p.t > tStop + 1e-9) break;
        const px = mapX(p.t);
        const py = mapY(p.v1);
        if (first1) {
          ctx.moveTo(px, py);
          first1 = false;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();

      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      let first2 = true;
      for (const p of pts) {
        if (p.t > tStop + 1e-9) break;
        const px = mapX(p.t);
        const py = mapY(p.v2);
        if (first2) {
          ctx.moveTo(px, py);
          first2 = false;
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.restore();

      /* 共速竖线 */
      if (tCo < tStop - 1e-3) {
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = cNeutral;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mapX(tCo), plotTop);
        ctx.lineTo(mapX(tCo), plotBottom);
        ctx.stroke();
        ctx.restore();
        label('共速', mapX(tCo) + 4, plotTop + 4, cNeutral, false, 'left');
      }

      /* 当前时刻游标 */
      const curX = mapX(tCur);
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(curX, plotTop);
      ctx.lineTo(curX, plotBottom);
      ctx.stroke();
      ctx.restore();
      const dotColor1 = dark ? '#60A5FA' : '#2563EB';
      ctx.fillStyle = dotColor1;
      ctx.beginPath();
      ctx.arc(curX, mapY(cur.v1), 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(curX, mapY(cur.v2), 3.4, 0, Math.PI * 2);
      ctx.fill();

      /* 图例 */
      label('— v₁ 滑块   -- v₂ 木板', plotR - 6, plotTop + 8, cKin, false, 'right', {
        maxWidth: Math.max(60, width - 2 * MARGIN)
      });

      /* 加速度 a₂ 命中区（不依赖 compact） */
      const plankAccTipX =
        a2StartX +
        (Math.abs(cur.a2) > 1e-3
          ? Math.sign(cur.a2) * clamp(Math.abs(cur.a2) * 10, 16, compact ? 36 : 48)
          : 0);
      hitsRef.current.push({
        sym: 'a2',
        x: clamp(plankAccTipX, padL, width - padR),
        y: a2StartY,
        r: 24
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
    v0,
    m1,
    m2,
    mu1,
    mu2,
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
        aria-label="板块模型实验：滑块与木板摩擦力、加速度及双体速度时间图与划痕面积"
      />
    </div>
  );
};

export default BlockPlankLab;
