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
 * 平面镜成像与光的反射/折射实验
 * 参数：angleI（入射角）、n2（水的折射率）、mode（0 平面镜 / 1 折射与泳池变浅）
 * 悬停符号：i / r / n / d
 * - 平面镜模式：等大、等距、正立虚像，法线与反射光路，r = i
 * - 折射模式：空气→水界面、法线、入射/折射光路、池底实际深度 d 与视深 d/n
 */
export const PlaneMirrorRefractionLab: FC<LabRuntimeProps> = ({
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

  const angleI = clamp(asNumber(params.angleI, 45), 5, 80);
  const n2 = clamp(asNumber(params.n2, 1.33), 1, 2.5);
  const mode = Math.round(clamp(asNumber(params.mode, 0), 0, 1));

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
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cField = semanticColor('field', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const minFont = compact ? 11 : 12;
    const margin = compact ? 10 : 14;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const drawLabel = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      baseline: CanvasTextBaseline = 'middle',
      sizeOverride?: number,
      mono = false
    ) => {
      const size = Math.max(sizeOverride ?? minFont, minFont);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${size}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      const maxW = Math.max(20, width - margin * 2);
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
      const tw = ctx.measureText(content).width;
      let dx = x;
      if (align === 'left') dx = clamp(x, margin, Math.max(margin, width - margin - tw));
      else if (align === 'right') dx = clamp(x, margin + tw, Math.max(margin + tw, width - margin));
      else dx = clamp(x, margin + tw / 2, Math.max(margin + tw / 2, width - margin - tw / 2));
      const dy = clamp(y, margin + size / 2, Math.max(margin + size / 2, height - margin - size / 2));
      ctx.fillText(content, dx, dy);
      ctx.restore();
    };

    const drawLine = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      dashed = false,
      alpha = 0.9,
      glow = true
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha;
      if (dashed) ctx.setLineDash([5, 4]);
      if (dark && glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    };

    const drawArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      head = 7,
      dashed = false,
      alpha = 0.95
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alpha;
      if (dashed) ctx.setLineDash([5, 4]);
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return ang;
    };

    const drawDoubleArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      dashed = false
    ) => {
      drawArrow(x1, y1, x2, y2, color, lw, 6, dashed, 0.9);
      drawArrow(x2, y2, x1, y1, color, lw, 6, dashed, 0.9);
    };

    const drawAngleArc = (
      cx: number,
      cy: number,
      radius: number,
      angleA: number,
      angleB: number,
      color: string,
      text: string,
      emphasized: boolean
    ): { x: number; y: number } => {
      let diff = angleB - angleA;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = emphasized ? 2.4 : 1.5;
      ctx.globalAlpha = emphasized ? 0.95 : 0.78;
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = emphasized ? 10 : 0;
      }
      ctx.beginPath();
      ctx.arc(cx, cy, radius, angleA, angleA + diff, diff < 0);
      ctx.stroke();
      ctx.restore();
      const mid = angleA + diff / 2;
      const lx = cx + Math.cos(mid) * (radius + 15);
      const ly = cy + Math.sin(mid) * (radius + 15);
      drawLabel(text, lx, ly, color, emphasized, 'center', 'middle', minFont, true);
      return { x: lx, y: ly };
    };

    const drawRightAngle = (
      px: number,
      py: number,
      ux: number,
      uy: number,
      vx: number,
      vy: number,
      size: number,
      color: string
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(px + ux * size, py + uy * size);
      ctx.lineTo(px + (ux + vx) * size, py + (uy + vy) * size);
      ctx.lineTo(px + vx * size, py + vy * size);
      ctx.stroke();
      ctx.restore();
    };

    const drawBackground = (plotTop: number, plotBottom: number) => {
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 5; k++) {
        const gx = margin + ((width - margin * 2) * k) / 6;
        ctx.beginPath();
        ctx.moveTo(gx, plotTop);
        ctx.lineTo(gx, plotBottom);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawMode0 = (plotTop: number, plotBottom: number, plotH: number) => {
      const axisY = plotTop + plotH * 0.6;
      const mirrorX = width * 0.56;
      const mirrorTop = Math.max(plotTop + 8, axisY - plotH * 0.36);
      const mirrorBottom = Math.min(plotBottom - 8, axisY + plotH * 0.3);
      const dPx = Math.min(width * 0.22, width - mirrorX - margin - 8);
      const ox = mirrorX - dPx;
      const ix = mirrorX + dPx;
      const hPx = clamp(plotH * 0.22, 26, 72);
      const objTipY = axisY - hPx;
      const imgTipY = axisY - hPx;

      drawBackground(plotTop, plotBottom);

      /* 主光轴 */
      drawLine(margin, axisY, width - margin, axisY, cNeutral, 1.1, false, 0.38, false);

      /* 镜面 */
      const mirrorHi = hi('d');
      ctx.save();
      ctx.strokeStyle = mirrorHi ? cEnergy : cNeutral;
      ctx.lineWidth = mirrorHi ? 3.4 : 2.6;
      if (dark) {
        ctx.shadowColor = mirrorHi ? cEnergy : cNeutral;
        ctx.shadowBlur = mirrorHi ? 12 : 6;
      }
      ctx.beginPath();
      ctx.moveTo(mirrorX, mirrorTop);
      ctx.lineTo(mirrorX, mirrorBottom);
      ctx.stroke();
      ctx.restore();

      /* 镜背斜线 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.1;
      const hatchStep = 12;
      for (let hy = mirrorTop + 4; hy < mirrorBottom; hy += hatchStep) {
        ctx.beginPath();
        ctx.moveTo(mirrorX, hy);
        ctx.lineTo(mirrorX + 10, hy + 10);
        ctx.stroke();
      }
      ctx.restore();
      drawLabel('镜面', mirrorX + 15, mirrorTop + 12, cNeutral, false, 'left', 'middle');

      /* 物箭头 */
      const objHi = hi('d');
      drawArrow(ox, axisY, ox, objTipY, cKin, objHi ? 3.2 : 2.4, 7, false);
      drawLabel('物', ox - 8, axisY - 4, cKin, objHi, 'right', 'middle');

      /* 虚像箭头（等大等距） */
      const imgHi = hi('d');
      ctx.save();
      ctx.globalAlpha = 0.9;
      drawArrow(ix, axisY, ix, imgTipY, cEnergy, imgHi ? 3.2 : 2.3, 7, true);
      ctx.restore();
      drawLabel('虚像', ix + 8, axisY - 4, cEnergy, imgHi, 'left', 'middle');

      /* 反射光路：从物顶射向镜面一点，再按反射定律反射 */
      const hitY = axisY - hPx * 0.55;
      const incDx = mirrorX - ox;
      const incDy = hitY - objTipY;
      const rayLen = Math.hypot(incDx, incDy) || 1;
      const ux = incDx / rayLen;
      const uy = incDy / rayLen;

      /* 法线（水平，垂直于镜面） */
      const normalHi = hi('i') || hi('r');
      drawLine(mirrorX, hitY, mirrorX - Math.min(120, dPx * 0.75), hitY, cAcc, 1.6, true, 0.8, false);
      drawLine(mirrorX, hitY, mirrorX + Math.min(80, dPx * 0.45), hitY, cAcc, 1.2, true, 0.4, false);
      drawLabel('法线', mirrorX - Math.min(120, dPx * 0.75) - 4, hitY - 11, cAcc, normalHi, 'right', 'middle');
      drawRightAngle(mirrorX, hitY, -1, 0, 0, -1, 9, cAcc);

      /* 入射光线：物顶 → 入射点 */
      drawArrow(ox, objTipY, mirrorX, hitY, cField, 2, 7, false);
      /* 反射光线：入射点 → 左下方 */
      const outLen = Math.min(width * 0.34, plotH * 0.85);
      const reflX = mirrorX - ux * outLen;
      const reflY = hitY + uy * outLen;
      drawArrow(mirrorX, hitY, reflX, reflY, cField, 2, 7, false);
      /* 反射光线反向延长线（虚线）到虚像顶 */
      drawLine(mirrorX, hitY, ix, imgTipY, cField, 1.4, true, 0.5, false);

      /* 第二条光线：垂直镜面入射后原路返回，反向延长到虚像顶 */
      const m2x = mirrorX;
      const m2y = objTipY;
      drawArrow(ox, objTipY, m2x, m2y, cField, 1.6, 6, false, 0.85);
      const backLen = Math.min(dPx * 0.7, 110);
      drawArrow(m2x, m2y, m2x - backLen, m2y, cField, 1.6, 6, false, 0.8);
      drawLine(m2x, m2y, ix, imgTipY, cField, 1.3, true, 0.42, false);

      /* 播放时沿入射与反射光路行进光子波包 */
      if (active && isPlaying) {
        const phase = (elapsedRef.current * 0.65) % 1;
        const drawPulse = (ax: number, ay: number, bx: number, by: number, tVal: number) => {
          const px = ax + (bx - ax) * tVal;
          const py = ay + (by - ay) * tVal;
          ctx.save();
          ctx.fillStyle = cAcc;
          if (dark) {
            ctx.shadowColor = cAcc;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(px, py, 3.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
        if (phase < 0.5) {
          drawPulse(ox, objTipY, mirrorX, hitY, phase * 2);
          drawPulse(ox, objTipY, m2x, m2y, phase * 2);
        } else {
          const t2 = (phase - 0.5) * 2;
          drawPulse(mirrorX, hitY, reflX, reflY, t2);
          drawPulse(m2x, m2y, m2x - backLen, m2y, t2);
        }
      }

      /* 入射角 i 与反射角 r */
      const M = { x: mirrorX, y: hitY };
      const normalLeftAngle = Math.atan2(0, -1); // π
      const toObjAngle = Math.atan2(objTipY - M.y, ox - M.x);
      const toReflAngle = Math.atan2(reflY - M.y, reflX - M.x);
      const arcR = clamp(Math.min(dPx * 0.3, 42), 22, 42);
      const iPos = drawAngleArc(M.x, M.y, arcR, normalLeftAngle, toObjAngle, cKin, 'i', hi('i'));
      const rPos = drawAngleArc(M.x, M.y, arcR, normalLeftAngle, toReflAngle, cKin, 'r', hi('r'));
      hitsRef.current.push({ sym: 'i', x: iPos.x, y: iPos.y, r: 26 });
      hitsRef.current.push({ sym: 'r', x: rPos.x, y: rPos.y, r: 26 });

      /* 物距 / 像距（等距）标注 */
      const dimY = Math.min(plotBottom - 20, axisY + Math.max(46, plotH * 0.2));
      const dimHi = hi('d');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = dimHi ? 12 : 7;
      }
      drawDoubleArrow(ox, dimY, mirrorX, dimY, cEnergy, dimHi ? 3 : 1.5);
      drawDoubleArrow(mirrorX, dimY, ix, dimY, cEnergy, dimHi ? 3 : 1.5);
      ctx.restore();
      drawLine(ox, axisY, ox, dimY + 8, cEnergy, 1, true, 0.35, false);
      drawLine(ix, axisY, ix, dimY + 8, cEnergy, 1, true, 0.35, false);
      drawLabel('d', (ox + mirrorX) / 2, dimY + 15, cEnergy, dimHi, 'center', 'middle', minFont, true);
      drawLabel("d′ = d", (mirrorX + ix) / 2, dimY + 15, cEnergy, dimHi, 'center', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'd', x: (ox + ix) / 2, y: dimY, r: 30 });

      /* 顶部结论 */
      drawLabel('平面镜成像：等大 · 等距 · 正立虚像    r = i', margin + 4, plotTop + 10, cEnergy, false, 'left', 'middle', minFont);

      /* n 徽标（平面镜模式不参与成像，保留符号提示） */
      drawLabel(`n = ${n2.toFixed(2)}（折射模式使用）`, margin + 4, plotBottom - 8, cNeutral, hi('n'), 'left', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'n', x: margin + 4, y: plotBottom - 16, r: 34 });

      /* 底部说明 */
      drawLabel(
        `i = ${angleI.toFixed(0)}°   r = ${angleI.toFixed(0)}°   d = d′（等距）`,
        margin,
        height - margin - minFont / 2,
        cKin,
        false,
        'left',
        'middle',
        minFont,
        true
      );
    };

    const drawMode1 = (plotTop: number, plotBottom: number, plotH: number) => {
      const waterY = plotTop + plotH * 0.43;
      const bottomY = plotBottom - 14;
      const ox = width * 0.42;
      const oy = waterY;
      const sinI = Math.sin((angleI * Math.PI) / 180);
      const sinR = clamp(sinI / n2, 0, 1);
      const rDeg = (Math.asin(sinR) * 180) / Math.PI;

      drawBackground(plotTop, plotBottom);

      /* 水体填充 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(45,212,191,0.10)' : 'rgba(13,148,136,0.09)';
      ctx.fillRect(margin, waterY, width - margin * 2, bottomY - waterY);
      ctx.restore();

      /* 空气 / 水 界面 */
      drawLine(margin, waterY, width - margin, waterY, cField, 2, false, 0.85, true);
      drawLine(margin, bottomY, width - margin, bottomY, cNeutral, 1.4, false, 0.6, false);
      drawLabel('空气', margin + 8, waterY - 16, cNeutral, false, 'left', 'middle');
      drawLabel('水', margin + 8, waterY + 18, cField, false, 'left', 'middle');

      /* 法线 */
      const normalHi = hi('i') || hi('r');
      drawLine(ox, plotTop + 6, ox, bottomY, cAcc, 1.6, true, 0.8, false);
      drawLabel('法线', ox + 8, plotTop + 16, cAcc, normalHi, 'left', 'middle');
      drawRightAngle(ox, oy, 1, 0, 0, -1, 9, cAcc);

      /* 入射光线：空气左上 → O */
      const inLen = Math.min((oy - plotTop - 10) / Math.max(Math.cos((angleI * Math.PI) / 180), 0.2), width * 0.3);
      const sx = ox - Math.sin((angleI * Math.PI) / 180) * inLen;
      const sy = oy - Math.cos((angleI * Math.PI) / 180) * inLen;
      drawArrow(sx, sy, ox, oy, cField, 2.2, 8, false);
      drawLabel('入射光', sx + 4, sy - 12, cField, false, 'left', 'middle');

      /* 反射光线（弱） */
      const reflLen = Math.min(inLen * 0.62, width * 0.22);
      const rx = ox + Math.sin((angleI * Math.PI) / 180) * reflLen;
      const ry = oy - Math.cos((angleI * Math.PI) / 180) * reflLen;
      drawArrow(ox, oy, rx, ry, cField, 1.2, 6, true, 0.45);
      drawLabel('反射光', rx + 4, ry - 10, cField, false, 'left', 'middle', minFont - 1);

      /* 折射光线：O → 水下右下方 */
      const maxDown = bottomY - oy;
      const rRad = (rDeg * Math.PI) / 180;
      const dirX = Math.sin(rRad);
      const dirY = Math.cos(rRad);
      let refrLen = maxDown / Math.max(dirY, 0.2);
      const maxX = width - margin - 170;
      if (dirX > 0.0001 && ox + dirX * refrLen > maxX) {
        refrLen = Math.max(0, (maxX - ox) / dirX);
      }
      const tx = ox + dirX * refrLen;
      const ty = oy + dirY * refrLen;
      const endX = tx;
      const endY = clamp(ty, oy, bottomY);
      drawArrow(ox, oy, endX, endY, cField, 2.2, 8, false);
      drawLabel(`r = ${rDeg.toFixed(1)}°`, endX + 6, endY - 12, cKin, hi('r'), 'left', 'middle', minFont, true);

      /* 播放时行进光子波包：空气中快，入水后按 1/n₂ 明显减速 */
      if (active && isPlaying) {
        const split = 1 / (1 + n2);
        const phase = (elapsedRef.current * 0.52) % 1;
        let px: number;
        let py: number;
        if (phase < split) {
          const f = phase / split;
          px = sx + (ox - sx) * f;
          py = sy + (oy - sy) * f;
        } else {
          const f = (phase - split) / (1 - split);
          px = ox + (endX - ox) * f;
          py = oy + (endY - oy) * f;
        }
        ctx.save();
        ctx.fillStyle = cAcc;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 角度弧 */
      const arcR = clamp(Math.min(plotH * 0.16, 46), 24, 46);
      const upAngle = -Math.PI / 2;
      const inAngle = Math.atan2(sy - oy, sx - ox);
      const iPos = drawAngleArc(ox, oy, arcR, upAngle, inAngle, cKin, `i = ${angleI.toFixed(0)}°`, hi('i'));
      hitsRef.current.push({ sym: 'i', x: iPos.x, y: iPos.y, r: 28 });

      const downAngle = Math.PI / 2;
      const refrAngle = Math.atan2(ty - oy, tx - ox);
      const rPos = drawAngleArc(ox, oy, arcR * 0.9, downAngle, refrAngle, cKin, 'r', hi('r'));
      hitsRef.current.push({ sym: 'r', x: rPos.x, y: rPos.y, r: 28 });

      /* 折射率 n 标注 */
      const nHi = hi('n');
      const nX = width - margin - 64;
      const nY = plotTop + 14;
      drawLabel(`n = ${n2.toFixed(2)}`, nX, nY, cField, nHi, 'right', 'middle', minFont + 1, true);
      drawLabel('sin i / sin r = n', nX, nY + 17, cField, nHi, 'right', 'middle', minFont - 1, true);
      hitsRef.current.push({ sym: 'n', x: nX - 22, y: nY + 8, r: 32 });

      /* 泳池变浅：实际深度 d 与视深 d/n */
      const poolX = width * 0.85;
      const depthPx = bottomY - waterY;
      const appPx = depthPx / n2;
      const appY = waterY + appPx;
      const dHi = hi('d');

      drawLine(poolX - 26, waterY, poolX + 26, waterY, cField, 1.6, false, 0.8, false);
      drawDoubleArrow(poolX, waterY + 3, poolX, bottomY - 3, cNeutral, dHi ? 3 : 1.6);
      drawDoubleArrow(poolX - 16, waterY + 3, poolX - 16, appY, cEnergy, dHi ? 3 : 1.6, true);
      drawLine(poolX - 26, appY, poolX + 26, appY, cEnergy, 1.4, true, 0.8, false);
      drawLabel('池底', poolX + 6, bottomY - 8, cNeutral, false, 'left', 'middle', minFont - 1);
      drawLabel(`d`, poolX + 12, (waterY + bottomY) / 2, dHi ? cEnergy : cNeutral, dHi, 'left', 'middle', minFont, true);
      drawLabel("d/n", poolX - 22, (waterY + appY) / 2, cEnergy, dHi, 'right', 'middle', minFont, true);
      drawLabel('视深', poolX + 8, appY - 9, cEnergy, dHi, 'left', 'middle', minFont - 1);
      hitsRef.current.push({ sym: 'd', x: poolX, y: (waterY + bottomY) / 2, r: 36 });

      /* 池底观感小眼睛 */
      const eyeX = poolX;
      const eyeY = Math.max(plotTop + 14, waterY - 34);
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.18)' : 'rgba(63,61,56,0.10)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 13, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = cNeutral;
      ctx.fill();
      ctx.restore();

      /* 底部 HUD */
      drawLabel(
        `sin i / sin r = ${(Math.sin((angleI * Math.PI) / 180) / Math.max(Math.sin((rDeg * Math.PI) / 180), 0.0001)).toFixed(2)}   n = ${n2.toFixed(2)}   i = ${angleI.toFixed(0)}°   r = ${rDeg.toFixed(1)}°   d视深 = d/n`,
        margin,
        height - margin - minFont / 2,
        cField,
        false,
        'left',
        'middle',
        minFont,
        true
      );
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 20 : 26;
      const padB = compact ? 46 : 58;
      const plotTop = padT;
      const plotBottom = height - padB;
      const plotH = Math.max(90, plotBottom - plotTop);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, plotBottom + 2);
      ctx.clip();

      if (mode === 0) {
        drawMode0(plotTop, plotBottom, plotH);
      } else {
        drawMode1(plotTop, plotBottom, plotH);
      }

      ctx.restore();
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
      for (const hitItem of hitsRef.current) {
        const dist = Math.hypot(px - hitItem.x, py - hitItem.y);
        if (dist <= hitItem.r && dist < bestD) {
          best = hitItem.sym;
          bestD = dist;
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
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [angleI, n2, mode, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="平面镜成像与光的折射实验：等大等距虚像、法线、光路与泳池视深"
      />
    </div>
  );
};

export default PlaneMirrorRefractionLab;
