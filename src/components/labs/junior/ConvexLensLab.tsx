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
 * 凸透镜成像实验：u / f / hObj 参数驱动，三条特殊光线与实像/虚像性质读数。
 * - 支持 dark-window（深空插页）与 light-board（白板）
 * - DPR 自适应、ResizeObserver、active=false 时停止 RAF 休眠
 * - 悬停 u / v / f / h 标注触发 onHoverSymbol；highlightedSymbol 加粗高亮
 */
export const ConvexLensLab: FC<LabRuntimeProps> = ({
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

  const u = clamp(asNumber(params.u, 30), 1, 120);
  const f = clamp(asNumber(params.f, 10), 2, 40);
  const hObj = clamp(asNumber(params.hObj, 4), 0.5, 15);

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

    const nearFocus = Math.abs(u - f) < 0.05;
    const vSigned = nearFocus ? 0 : (u * f) / (u - f);
    const vAbs = Math.abs(vSigned);
    const isReal = !nearFocus && vSigned > 0;
    const hImg = nearFocus ? 0 : hObj * (vAbs / u);
    const mag = nearFocus ? 0 : vAbs / u;

    let sizeLab: string | null = null;
    if (!nearFocus) {
      if (isReal) {
        if (Math.abs(mag - 1) <= 0.02) sizeLab = '等大';
        else sizeLab = mag > 1 ? '放大' : '缩小';
      } else {
        sizeLab = '放大';
      }
    }
    const natureText = nearFocus
      ? '不成像'
      : `${isReal ? '倒立' : '正立'} · ${sizeLab ?? ''} · ${isReal ? '实像' : '虚像'}`;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const arrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number,
      head = 7,
      dashed = false
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const doubleArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number,
      dashed = false
    ) => {
      arrow(x1, y1, x2, y2, color, lineWidth, 6, dashed);
      arrow(x2, y2, x1, y1, color, lineWidth, 6, dashed);
    };

    const label = (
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

    const strokePath = (
      pts: Array<[number, number]>,
      color: string,
      lineWidth: number,
      alpha = 0.85,
      dashed = false,
      glow = true
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = alpha;
      if (dark && glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 24 : 30;
      const padB = compact ? 60 : 76;
      const plotBottom = height - padB;
      const plotH = Math.max(80, plotBottom - padT);
      const axisY = padT + plotH * 0.46;
      const lensX = width * 0.5;

      const maxDist = Math.max(u, nearFocus ? f * 2.2 : vAbs, f * 2.15, f * 1.4) * 1.05;
      const maxH = Math.max(hObj, nearFocus ? hObj : hImg, 0.01) * 1.22;
      const scaleW = (width * 0.45) / maxDist;
      const scaleH = Math.max(12, axisY - padT - 10) / maxH;
      const scale = Math.max(0.05, Math.min(scaleW, scaleH));

      const lensHalf = clamp(maxH * scale * 0.78 + 24, 36, plotH * 0.3);
      const fPx = f * scale;
      const uPx = u * scale;
      const ox = lensX - uPx;
      const tipY = axisY - hObj * scale;

      const dimRow1 = Math.min(plotBottom - 48, axisY + lensHalf + 16);
      const dimRow2 = dimRow1 + 24;
      const xR = width - 12;
      const xL = 12;

      /* 背景淡网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 5; i++) {
        const xx = 12 + ((width - 24) * i) / 6;
        ctx.beginPath();
        ctx.moveTo(xx, padT);
        ctx.lineTo(xx, plotBottom);
        ctx.stroke();
      }
      ctx.restore();

      /* 主光轴 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.42)' : 'rgba(63,61,56,0.38)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(8, axisY);
      ctx.lineTo(width - 8, axisY);
      ctx.stroke();
      ctx.restore();

      /* 绘图区裁剪：光路与物体不进入底部读数区 */
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, plotBottom + 2);
      ctx.clip();

      /* 焦点与二倍焦距刻度 */
      const focusHi = hi('f');
      const markXs: Array<{ x: number; txt: string; label: string }> = [
        { x: lensX - 2 * fPx, txt: '2F', label: '2F' },
        { x: lensX - fPx, txt: 'F', label: 'F' },
        { x: lensX + fPx, txt: 'F′', label: 'F′' },
        { x: lensX + 2 * fPx, txt: '2F′', label: '2F′' }
      ];
      for (const m of markXs) {
        if (m.x < 4 || m.x > width - 4) continue;
        ctx.save();
        ctx.strokeStyle = focusHi ? cField : cNeutral;
        ctx.globalAlpha = focusHi ? 0.95 : 0.55;
        ctx.lineWidth = focusHi ? 2 : 1.2;
        if (dark && focusHi) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.moveTo(m.x, axisY - 7);
        ctx.lineTo(m.x, axisY + 7);
        ctx.stroke();
        ctx.restore();
        label(m.txt, m.x, axisY + 18, focusHi ? cField : cNeutral, focusHi, 'center', 'middle', minFont, true);
      }

      /* 凸透镜轮廓 */
      const pulse = 0.82 + 0.18 * Math.sin(elapsedRef.current * 2.4);
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = cField;
      ctx.beginPath();
      ctx.moveTo(lensX, axisY - lensHalf);
      ctx.quadraticCurveTo(lensX - 15, axisY, lensX, axisY + lensHalf);
      ctx.quadraticCurveTo(lensX + 15, axisY, lensX, axisY - lensHalf);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = focusHi ? 2.6 : 2;
      ctx.globalAlpha = pulse;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(lensX, axisY - lensHalf);
      ctx.quadraticCurveTo(lensX - 15, axisY, lensX, axisY + lensHalf);
      ctx.quadraticCurveTo(lensX + 15, axisY, lensX, axisY - lensHalf);
      ctx.stroke();
      ctx.restore();

      /* 三条特殊光线 */
      const rayAlpha = 0.85;
      const rayLw = 1.8;

      // 光线 1：平行主光轴入射 → 折射后过另一侧焦点
      if (!nearFocus) {
        const yR1 = tipY + (axisY - tipY) * ((xR - lensX) / Math.max(fPx, 0.001));
        strokePath(
          [
            [ox, tipY],
            [lensX, tipY],
            [xR, yR1]
          ],
          cField,
          rayLw,
          rayAlpha,
          false,
          true
        );
        if (isReal === false) {
          const yL1 = tipY + (axisY - tipY) * ((xL - lensX) / Math.max(fPx, 0.001));
          strokePath(
            [
              [lensX, tipY],
              [xL, yL1]
            ],
            cField,
            rayLw,
            0.45,
            true,
            false
          );
        }
      } else {
        const yR1 = tipY + (axisY - tipY) * ((xR - lensX) / Math.max(fPx, 0.001));
        strokePath(
          [
            [ox, tipY],
            [lensX, tipY],
            [xR, yR1]
          ],
          cField,
          rayLw,
          rayAlpha,
          false,
          true
        );
      }

      // 光线 2：过光心不改变方向
      const slope2 = (axisY - tipY) / Math.max(lensX - ox, 0.001);
      strokePath(
        [
          [ox, tipY],
          [xR, axisY + slope2 * (xR - lensX)]
        ],
        cField,
        rayLw,
        rayAlpha,
        false,
        true
      );
      if (!isReal && !nearFocus) {
        strokePath(
          [
            [ox, tipY],
            [xL, axisY + slope2 * (xL - lensX)]
          ],
          cField,
          rayLw,
          0.45,
          true,
          false
        );
      }

      // 光线 3：过近侧焦点入射 → 折射后平行主光轴
      if (!nearFocus) {
        const yL3 = tipY + (axisY - tipY) * (u / (u - f));
        if (Number.isFinite(yL3) && Math.abs(yL3 - tipY) < 6000) {
          strokePath(
            [
              [ox, tipY],
              [lensX, yL3],
              [xR, yL3]
            ],
            cField,
            rayLw,
            rayAlpha,
            false,
            true
          );
          if (isReal === false) {
            const slope3 = (yL3 - tipY) / Math.max(lensX - ox, 0.001);
            strokePath(
              [
                [ox, tipY],
                [xL, tipY + slope3 * (xL - ox)]
              ],
              cField,
              rayLw,
              0.45,
              true,
              false
            );
          }
        }
      }

      /* 光脉冲与渐隐尾迹（dark 下沿光心光线运动） */
      if (dark && active && isPlaying) {
        const endY2 = axisY + slope2 * (xR - lensX);
        if (Number.isFinite(endY2)) {
          const dx = xR - ox;
          const dy = endY2 - tipY;
          const head = (elapsedRef.current * 0.55) % 1;
          for (let k = 0; k < 4; k++) {
            const s = head - k * 0.045;
            if (s < 0 || s > 1) continue;
            const px = ox + dx * s;
            const py = tipY + dy * s;
            ctx.save();
            ctx.globalAlpha = 0.35 - k * 0.075;
            ctx.fillStyle = cField;
            ctx.shadowColor = cField;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(px, py, k === 0 ? 2.4 : 1.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      /* 物体箭头 */
      const hHi = hi('h');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = hHi ? 12 : 8;
      }
      arrow(ox, axisY, ox, tipY, cNeutral, hHi ? 3.4 : 2.4, 7);
      ctx.restore();
      label('h', ox - 8, (axisY + tipY) / 2, cNeutral, hHi, 'right', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'h', x: ox, y: (axisY + tipY) / 2, r: 24 });

      /* 像箭头 */
      if (!nearFocus) {
        const imgX = isReal ? lensX + vAbs * scale : lensX - vAbs * scale;
        const imgTipY = isReal ? axisY + hImg * scale : axisY - hImg * scale;
        const vHi = hi('v');
        ctx.save();
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = vHi ? 12 : 9;
        }
        arrow(imgX, axisY, imgX, imgTipY, cEnergy, vHi ? 3.4 : 2.4, 7, !isReal);
        ctx.restore();
        label(
          isReal ? '实像' : '虚像',
          imgX + (isReal ? 9 : -9),
          imgTipY + (isReal ? 11 : -11),
          cEnergy,
          vHi,
          isReal ? 'left' : 'right',
          'middle'
        );
      }

      /* 焦距 f 标注（透镜上方） */
      const fBracketY = Math.max(padT + 10, axisY - lensHalf - 12);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = focusHi ? 12 : 8;
      }
      doubleArrow(lensX, fBracketY, lensX + fPx, fBracketY, cField, focusHi ? 3 : 1.5);
      ctx.restore();
      label(
        `f=${f.toFixed(1)}`,
        lensX + fPx / 2,
        fBracketY - 12,
        cField,
        focusHi,
        'center',
        'middle',
        minFont,
        true
      );
      hitsRef.current.push({ sym: 'f', x: lensX + fPx / 2, y: fBracketY, r: 26 });

      /* 物距 u 标注 */
      const uHi = hi('u');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = uHi ? 12 : 8;
      }
      doubleArrow(ox, dimRow1, lensX, dimRow1, cKin, uHi ? 3 : 1.5);
      ctx.restore();
      label(
        `u=${u.toFixed(1)}cm`,
        (ox + lensX) / 2,
        dimRow1 + 14,
        cKin,
        uHi,
        'center',
        'middle',
        minFont,
        true
      );
      hitsRef.current.push({ sym: 'u', x: (ox + lensX) / 2, y: dimRow1, r: 26 });

      /* 像距 v 标注 */
      const vHi = hi('v');
      if (!nearFocus) {
        const imgX = isReal ? lensX + vAbs * scale : lensX - vAbs * scale;
        const vX1 = Math.min(lensX, imgX);
        const vX2 = Math.max(lensX, imgX);
        ctx.save();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = vHi ? 12 : 8;
        }
        doubleArrow(vX1, dimRow2, vX2, dimRow2, cAcc, vHi ? 3 : 1.5, !isReal);
        ctx.restore();
        label(
          `v=${vAbs.toFixed(1)}cm${isReal ? '' : '(虚)'}`,
          (vX1 + vX2) / 2,
          dimRow2 + 14,
          cAcc,
          vHi,
          'center',
          'middle',
          minFont,
          true
        );
        hitsRef.current.push({ sym: 'v', x: (vX1 + vX2) / 2, y: dimRow2, r: 26 });
      } else {
        hitsRef.current.push({ sym: 'v', x: lensX, y: dimRow2, r: 24 });
      }

      ctx.restore(); // end clip

      /* 底部读数 */
      const hudFs = minFont;
      const hud2Y = height - margin - hudFs / 2;
      const hud1Y = hud2Y - (compact ? 18 : 21);
      label(
        compact
          ? `u=${u.toFixed(1)} f=${f.toFixed(1)} h=${hObj.toFixed(1)}`
          : `u=${u.toFixed(1)} cm   f=${f.toFixed(1)} cm   h=${hObj.toFixed(1)} cm`,
        margin,
        hud1Y,
        cNeutral,
        false,
        'left',
        'middle',
        hudFs,
        true
      );
      label(
        nearFocus
          ? 'u = f：折射光线平行，不成像'
          : `v=${vAbs.toFixed(1)} cm   m=${mag.toFixed(2)}   ${natureText}`,
        margin,
        hud2Y,
        nearFocus ? cForce : cEnergy,
        false,
        'left',
        'middle',
        hudFs,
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
  }, [u, f, hObj, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="凸透镜成像实验：三条特殊光线、物距像距与实像虚像性质读数"
      />
    </div>
  );
};

export default ConvexLensLab;
