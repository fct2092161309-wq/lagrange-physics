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
 * 探究阻力对物体运动的影响（斜面小车）
 * 参数：releaseH（释放高度 cm）、surfaceType（0 毛巾 / 1 棉布 / 2 木板 / 3 理想光滑）
 * 悬停符号：h / mu / s / v / t
 * 物理关系：mgh = μmgs → s = h/μ；μ=0 时小车做匀速直线运动，永不停止。
 */
export const ExpNewtonFirstSlopeLab: FC<LabRuntimeProps> = ({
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

  const releaseH = clamp(asNumber(params.releaseH, 20), 10, 40);
  const surfaceType = Math.round(clamp(asNumber(params.surfaceType, 2), 0, 3));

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
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const muList = [0.5, 0.35, 0.2, 0];
    const surfaceNames = ['毛巾', '棉布', '木板', '理想光滑'];
    const shortNames = ['毛巾', '棉布', '木板', '光滑'];
    const mu = muList[surfaceType];
    const surfaceName = surfaceNames[surfaceType];
    const surfaceColors = [cForce, cAcc, cKin, cField];
    const surfaceColor = surfaceColors[surfaceType];

    const g = 980; // cm/s²
    const sinT = 0.5;
    const cosT = Math.sqrt(3) / 2;
    const tanT = Math.sqrt(3) / 3;
    const aRamp = g * sinT;
    const vBase = Math.sqrt(2 * g * releaseH); // cm/s
    const aDec = mu * g;
    const stopCm = mu > 0 ? (vBase * vBase) / (2 * aDec) : Infinity; // = h / μ
    const stopTime = mu > 0 ? vBase / aDec : Infinity;
    const tRamp = vBase / aRamp;
    const trackMaxCm = 210;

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
      const minFont = compact ? 10.5 : 12;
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
        ctx.shadowBlur = 6;
      }
      const maxW = Math.max(20, width - 16);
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
      ctx.fillText(content, x, y);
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
      alphaVal = 0.9
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alphaVal;
      if (dashed) ctx.setLineDash([4, 4]);
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 5;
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
      head = 6
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
      }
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

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dark ? '#09090B' : '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      const minFont = compact ? 10.5 : 12;
      const margin = compact ? 10 : 14;
      const titleY = margin + minFont * 0.8;
      const hudH = compact ? 42 : 48;
      const panelTop = titleY + minFont * 1.7;
      const panelBottom = height - hudH - 4;

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 5; k++) {
        const gx = margin + ((width - margin * 2) * k) / 6;
        ctx.beginPath();
        ctx.moveTo(gx, panelTop);
        ctx.lineTo(gx, panelBottom);
        ctx.stroke();
      }
      ctx.restore();

      drawLabel(
        '探究阻力对物体运动的影响',
        margin,
        titleY,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );
      drawLabel(
        `接触面：${surfaceName}`,
        width - margin,
        titleY,
        hi('mu') ? cForce : surfaceColor,
        hi('mu'),
        'right',
        'middle',
        minFont
      );
      hitsRef.current.push({ sym: 'mu', x: width - margin - 56, y: titleY, r: 40 });

      const groundY = panelTop + (panelBottom - panelTop) * 0.68;
      const xBase = width * 0.36;
      const trackSpan = width - margin - xBase;
      const scale = Math.min(trackSpan / trackMaxCm, (groundY - panelTop - 18) / 40);
      const hPx = releaseH * scale;
      const rampTopX = xBase - releaseH * tanT * scale;
      const rampTopY = groundY - hPx;
      const actualMaxCm = trackSpan / scale;

      /* 斜面 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.09)' : 'rgba(63,62,58,0.055)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(rampTopX, groundY);
      ctx.lineTo(rampTopX, rampTopY);
      ctx.lineTo(xBase, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLine(rampTopX, rampTopY, xBase, groundY, cNeutral, 2.6, false, 0.8);

      /* 斜面底端小圆弧 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(xBase, groundY, 12, Math.PI * 1.02, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();

      /* 高度尺寸线 */
      const dimX = Math.max(margin + 6, rampTopX - 16);
      drawLine(dimX, rampTopY, rampTopX - 2, rampTopY, cNeutral, 1, true, 0.45);
      drawLine(dimX, groundY, rampTopX - 2, groundY, cNeutral, 1, true, 0.35);
      drawLine(dimX, rampTopY, dimX, groundY, hi('h') ? cForce : cNeutral, 1.3, false, 0.75);
      drawArrow(dimX, (rampTopY + groundY) / 2, dimX, rampTopY, hi('h') ? cForce : cNeutral, 1.2, 5);
      drawArrow(dimX, (rampTopY + groundY) / 2, dimX, groundY, hi('h') ? cForce : cNeutral, 1.2, 5);
      drawLabel(
        `h=${releaseH.toFixed(0)}cm`,
        dimX - 4,
        rampTopY - 12,
        hi('h') ? cForce : cNeutral,
        hi('h'),
        'left',
        'middle',
        compact ? 9.5 : 10.5,
        true
      );
      hitsRef.current.push({ sym: 'h', x: dimX, y: (rampTopY + groundY) / 2, r: 30 });

      /* 水平接触面 */
      drawLine(xBase, groundY, width - margin, groundY, surfaceColor, 5, false, 0.75);
      drawLine(xBase, groundY + 4, width - margin, groundY + 4, cNeutral, 1, false, 0.25);
      if (surfaceType === 0) {
        ctx.save();
        ctx.strokeStyle = surfaceColor;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.45;
        for (let x = xBase + 6; x < width - margin; x += 10) {
          ctx.beginPath();
          ctx.arc(x, groundY + 2, 1.8, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (surfaceType === 1) {
        ctx.save();
        ctx.strokeStyle = surfaceColor;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;
        for (let x = xBase + 4; x < width - margin; x += 9) {
          ctx.beginPath();
          ctx.moveTo(x, groundY - 1);
          ctx.lineTo(x + 5, groundY + 5);
          ctx.stroke();
        }
        ctx.restore();
      } else if (surfaceType === 2) {
        ctx.save();
        ctx.strokeStyle = surfaceColor;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.4;
        for (let x = xBase + 10; x < width - margin; x += 34) {
          ctx.beginPath();
          ctx.moveTo(x, groundY + 1);
          ctx.bezierCurveTo(x + 10, groundY - 1, x + 18, groundY + 3, x + 28, groundY + 1);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        drawArrow(xBase + trackSpan * 0.42, groundY - 4, xBase + trackSpan * 0.74, groundY - 4, cField, 1.5, 6);
        drawLabel(
          '理想光滑：匀速直线运动，永不停止',
          xBase + trackSpan * 0.58,
          groundY - 18,
          cField,
          surfaceType === 3,
          'center',
          'middle',
          compact ? 9 : 10,
          true
        );
      }

      /* 其他表面的停止位置参考线 */
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        const sCm = releaseH / muList[sIdx];
        if (sCm > actualMaxCm) continue;
        const mx = xBase + sCm * scale;
        const current = sIdx === surfaceType;
        drawLine(mx, groundY - 7, mx, groundY + 7, current ? cForce : cNeutral, current ? 1.8 : 1.1, true, current ? 0.95 : 0.45);
        drawLabel(
          `${shortNames[sIdx]} ${sCm.toFixed(0)}cm`,
          clamp(mx, 36, width - 36),
          groundY + (sIdx % 2 === 0 ? 21 : 37),
          current ? cForce : cNeutral,
          current,
          'center',
          'middle',
          Math.max(8.5, minFont - 2),
          true
        );
      }
      if (surfaceType === 3) {
        drawLabel('s → ∞', width - margin, groundY + 22, cField, true, 'right', 'middle', compact ? 9.5 : 10.5, true);
      }
      hitsRef.current.push({
        sym: 's',
        x: mu > 0 ? xBase + Math.min(actualMaxCm, stopCm) * scale : width - margin - 12,
        y: groundY + 21,
        r: 30
      });

      /* ---------------- 小车运动学 ---------------- */
      const simT = elapsedRef.current * 0.9;
      let onRamp = true;
      let sAlong = 0;
      let sH = 0;
      let speed = 0;
      if (simT <= tRamp) {
        onRamp = true;
        sAlong = 0.5 * aRamp * simT * simT;
        speed = aRamp * simT;
      } else {
        onRamp = false;
        const th = simT - tRamp;
        if (mu > 0) {
          const raw = vBase * th - 0.5 * aDec * th * th;
          sH = clamp(raw, 0, stopCm);
          speed = Math.max(0, vBase - aDec * th);
        } else {
          sH = vBase * th;
          speed = vBase;
        }
      }
      const displayS = Number.isFinite(sH) && sH > actualMaxCm ? sH % actualMaxCm : sH;

      const carW = clamp(width * 0.075, 34, 52);
      const carBodyH = clamp((panelBottom - panelTop) * 0.062, 15, 24);
      const wheelR = clamp((panelBottom - panelTop) * 0.025, 4.5, 8);

      const drawCar = () => {
        if (onRamp) {
          const px = rampTopX + sAlong * scale * cosT;
          const py = rampTopY + sAlong * scale * sinT;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(Math.atan2(groundY - rampTopY, xBase - rampTopX));
          drawCarBody();
          ctx.restore();
        } else {
          const px = xBase + displayS * scale;
          ctx.save();
          ctx.translate(px, groundY);
          drawCarBody();
          ctx.restore();
        }
      };

      const drawCarBody = () => {
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(127,168,206,0.3)' : 'rgba(35,90,140,0.2)';
        ctx.strokeStyle = hi('v') ? cForce : cKin;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(-carW / 2, -(2 * wheelR + carBodyH), carW, carBodyH, 4);
        ctx.fill();
        ctx.stroke();
        /* 车头小窗 */
        ctx.beginPath();
        ctx.moveTo(carW * 0.12, -(2 * wheelR + carBodyH));
        ctx.lineTo(carW * 0.28, -(2 * wheelR + carBodyH + carBodyH * 0.45));
        ctx.lineTo(carW * 0.40, -(2 * wheelR + carBodyH + carBodyH * 0.45));
        ctx.lineTo(carW * 0.40, -(2 * wheelR + carBodyH));
        ctx.closePath();
        ctx.stroke();
        /* 车轮 */
        [-carW * 0.28, carW * 0.28].forEach((wx) => {
          ctx.beginPath();
          ctx.fillStyle = dark ? '#18181B' : '#E7E5E4';
          ctx.strokeStyle = cNeutral;
          ctx.lineWidth = 1.6;
          ctx.arc(wx, -wheelR, wheelR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        /* 速度箭头 */
        if (speed > 2) {
          const arrowLen = clamp(speed * 0.12, 8, 30);
          drawArrow(
            carW / 2 + 4,
            -(wheelR + carBodyH * 0.6),
            carW / 2 + 4 + arrowLen,
            -(wheelR + carBodyH * 0.6),
            cField,
            1.6,
            5
          );
        }
        ctx.restore();
      };

      drawCar();

      /* 当前状态提示 */
      if (!onRamp && mu > 0 && simT - tRamp >= stopTime + 0.01) {
        const stopX = xBase + stopCm * scale;
        drawLabel(
          '小车停下',
          stopX,
          groundY - carBodyH - 2 * wheelR - 16,
          cForce,
          true,
          'center',
          'middle',
          compact ? 9 : 10,
          true
        );
      }

      /* 底部 HUD */
      const hudY1 = height - hudH + (compact ? 12 : 14);
      const hudY2 = hudY1 + minFont * 1.5;
      drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
      drawLabel(
        `h=${releaseH.toFixed(0)}cm   μ=${mu.toFixed(2)}   s=${mu > 0 ? `${stopCm.toFixed(0)}cm` : '∞'}   v底≈${(vBase / 100).toFixed(2)}m/s`,
        margin,
        hudY1,
        hi('h') || hi('mu') || hi('s') || hi('v') ? cForce : cEnergy,
        hi('h') || hi('mu') || hi('s') || hi('v'),
        'left',
        'middle',
        minFont,
        true
      );
      drawLabel(
        mu > 0
          ? `t停≈${stopTime.toFixed(2)}s   由 mgh = μmgs 得 s = h/μ；阻力越小，滑行越远`
          : 'μ=0：不受阻力，小车保持匀速直线运动（理想实验，循环示意）',
        margin,
        hudY2,
        cNeutral,
        false,
        'left',
        'middle',
        Math.max(9.5, minFont - 1),
        false
      );
      hitsRef.current.push({ sym: 'h', x: margin + 22, y: hudY1, r: 24 });
      hitsRef.current.push({ sym: 'mu', x: margin + 88, y: hudY1, r: 24 });
      hitsRef.current.push({ sym: 's', x: margin + 145, y: hudY1, r: 24 });
      hitsRef.current.push({ sym: 'v', x: margin + 245, y: hudY1, r: 26 });
      hitsRef.current.push({ sym: 't', x: margin + 65, y: hudY2, r: 26 });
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
  }, [
    releaseH,
    surfaceType,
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
      style={{
        touchAction: 'none',
        backgroundColor: surface === 'dark-window' ? '#09090B' : '#FFFFFF'
      }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="探究阻力对物体运动影响的斜面小车实验：释放高度、接触面材质与滑行距离"
      />
    </div>
  );
};

export default ExpNewtonFirstSlopeLab;
