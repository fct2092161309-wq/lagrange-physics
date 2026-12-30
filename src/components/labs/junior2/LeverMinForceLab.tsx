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
 * 杠杆动态平衡与最小动力实验
 * 参数：G（物重/阻力）、L2（阻力臂）、L1（支点到动力作用点距离，α=90° 时力臂最大）、alpha（动力与杠杆夹角）
 * 悬停符号：F1 / L1 / F2 / L2
 * 物理关系：F1 · L1 · sinα = F2 · L2，F2 = G；α=90° 时垂线力臂最大，F1 最小 = G·L2/L1
 */
export const LeverMinForceLab: FC<LabRuntimeProps> = ({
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

  const G = clamp(asNumber(params.G, 4), 0.5, 20);
  const L2 = clamp(asNumber(params.L2, 0.5), 0.1, 2);
  const L1 = clamp(asNumber(params.L1, 1.2), 0.2, 3);
  const alpha = clamp(asNumber(params.alpha, 60), 15, 165);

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
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const minFont = compact ? 11 : 12;
    const margin = compact ? 10 : 14;
    const Fmin = (G * L2) / Math.max(L1, 0.0001);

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
      alphaVal = 0.9,
      glow = true
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alphaVal;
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
      alphaVal = 0.95
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.globalAlpha = alphaVal;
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
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(px + ux * size, py + uy * size);
      ctx.lineTo(px + (ux + vx) * size, py + (uy + vy) * size);
      ctx.lineTo(px + vx * size, py + vy * size);
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 20 : 26;
      const padB = compact ? 50 : 64;
      const plotTop = padT;
      const plotBottom = height - padB;
      const plotH = Math.max(90, plotBottom - plotTop);
      const axisY = plotTop + plotH * 0.46;

      const pivotX = width * 0.42;
      const maxArm = Math.max(L1, L2, 0.2);
      const scale = Math.min((width * 0.37) / maxArm, (height * 0.34) / maxArm);
      const loadX = pivotX - L2 * scale;
      const effortX = pivotX + L1 * scale;
      const rodHalfLeft = Math.max(26, pivotX - loadX + 24);
      const rodHalfRight = Math.max(30, effortX - pivotX + 26);

      /* 背景网格 */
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

      /* 杠杆杆体 */
      const rodX1 = Math.max(margin + 4, pivotX - rodHalfLeft);
      const rodX2 = Math.min(width - margin - 4, pivotX + rodHalfRight);
      drawLine(rodX1, axisY, rodX2, axisY, cNeutral, 5, false, 0.85, true);
      drawLine(rodX1, axisY - 2, rodX2, axisY - 2, dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.5)', 1, false, 0.5, false);

      /* 支点 O 与支架 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.16)' : 'rgba(63,61,56,0.10)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pivotX, axisY + 4);
      ctx.lineTo(pivotX - 18, axisY + 30);
      ctx.lineTo(pivotX + 18, axisY + 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pivotX - 26, axisY + 31);
      ctx.lineTo(pivotX + 26, axisY + 31);
      ctx.stroke();
      for (let sx = -24; sx <= 20; sx += 8) {
        ctx.beginPath();
        ctx.moveTo(pivotX + sx, axisY + 31);
        ctx.lineTo(pivotX + sx - 5, axisY + 38);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(pivotX, axisY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel('O', pivotX - 10, axisY + 12, cNeutral, false, 'right', 'middle', minFont + 1, true);

      /* 阻力点 F2（重物 G） */
      const boxW = 26;
      const boxH = 20;
      const boxTop = axisY + 18;
      drawLine(loadX, axisY, loadX, boxTop, cNeutral, 1.8, false, 0.85, false);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(248,113,113,0.16)' : 'rgba(201,64,50,0.10)';
      ctx.strokeStyle = cForce;
      ctx.lineWidth = 2;
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = hi('F2') ? 12 : 6;
      }
      ctx.beginPath();
      ctx.rect(loadX - boxW / 2, boxTop, boxW, boxH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLabel('G', loadX, boxTop + boxH / 2, cForce, hi('F2'), 'center', 'middle', minFont, true);

      const alphaNow =
        active && isPlaying && !stopped
          ? 28 + 124 * (0.5 - 0.5 * Math.cos(((elapsedRef.current % 4.4) / 4.4) * Math.PI * 2))
          : alpha;
      const alphaRad = (alphaNow * Math.PI) / 180;
      const sinAlpha = Math.sin(alphaRad);
      const cosAlpha = Math.cos(alphaRad);
      const F1 = (G * L2) / Math.max(L1 * sinAlpha, 0.0001);
      const isMin = Math.abs(alphaNow - 90) <= 3.0;

      const maxForceRef = Math.max(G, F1, Fmin, 0.01);
      const maxArrow = clamp(plotH * 0.2, 34, 62);
      const lenF2 = clamp((G / maxForceRef) * maxArrow, 18, maxArrow);
      const lenF1 = clamp((F1 / maxForceRef) * maxArrow, 18, maxArrow);

      const f2StartY = boxTop + boxH + 2;
      const f2EndY = f2StartY + lenF2;
      drawArrow(loadX, f2StartY, loadX, f2EndY, cForce, hi('F2') ? 3.2 : 2.2, 7, false);
      drawLabel('F2=G', loadX + 8, (f2StartY + f2EndY) / 2, cForce, hi('F2'), 'left', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'F2', x: loadX, y: (f2StartY + f2EndY) / 2, r: 28 });

      /* 动力 F1：沿 alpha 方向（从杠杆向外 +x 顺时针转到力方向） */
      const pStartX = effortX;
      const pStartY = axisY;
      const pEndX = pStartX + cosAlpha * lenF1;
      const pEndY = pStartY + sinAlpha * lenF1;
      drawArrow(pStartX, pStartY, pEndX, pEndY, cForce, hi('F1') ? 3.4 : 2.4, 8, false);
      drawLabel('F1', pEndX + cosAlpha * 14, pEndY + sinAlpha * 14, cForce, hi('F1'), 'center', 'middle', minFont + 1, true);
      hitsRef.current.push({
        sym: 'F1',
        x: (pStartX + pEndX) / 2,
        y: (pStartY + pEndY) / 2,
        r: 30
      });

      /* 方向角 alpha 弧 */
      const arcR = clamp(plotH * 0.14, 24, 40);
      const arcHi = hi('F1');
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.lineWidth = arcHi ? 2.4 : 1.5;
      ctx.globalAlpha = arcHi ? 0.95 : 0.75;
      if (dark && arcHi) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(pStartX, pStartY, arcR, 0, alphaRad, false);
      ctx.stroke();
      ctx.restore();
      const arcMid = alphaRad / 2;
      drawLabel(
        `α=${alphaNow.toFixed(0)}°`,
        pStartX + Math.cos(arcMid) * (arcR + 18),
        pStartY + Math.sin(arcMid) * (arcR + 18),
        cKin,
        arcHi,
        'center',
        'middle',
        minFont,
        true
      );

      /* 垂线力臂：O 到 F1 作用线的垂足 */
      const lineT = (pivotX - pStartX) * cosAlpha;
      const footX = pStartX + lineT * cosAlpha;
      const footY = pStartY + lineT * sinAlpha;
      const armLenPx = Math.abs(L1 * scale * sinAlpha);
      const armHi = hi('L1');
      drawLine(pivotX, axisY, footX, footY, cKin, armHi ? 3 : 1.8, true, 0.9, true);
      const perpDx = footX - pivotX;
      const perpDy = footY - axisY;
      const perpLen = Math.hypot(perpDx, perpDy) || 1;
      const forceDirNorm = Math.hypot(cosAlpha, sinAlpha) || 1;
      drawRightAngle(
        footX,
        footY,
        -perpDx / perpLen,
        -perpDy / perpLen,
        cosAlpha / forceDirNorm,
        sinAlpha / forceDirNorm,
        9,
        cKin
      );

      /* 力臂长度标签 */
      if (armLenPx > 22) {
        const midArmX = (pivotX + footX) / 2;
        const midArmY = (axisY + footY) / 2;
        drawLabel(
          `L1·sinα=${(L1 * sinAlpha).toFixed(2)}m`,
          midArmX,
          midArmY - 12,
          cKin,
          armHi,
          'center',
          'middle',
          minFont - 1,
          true
        );
        hitsRef.current.push({ sym: 'L1', x: midArmX, y: midArmY, r: 30 });
      } else {
        hitsRef.current.push({ sym: 'L1', x: pivotX + 18, y: axisY + 18, r: 28 });
      }

      /* 最小动力提示（α=90° 时垂线力臂最大） */
      const badgeX = width - margin - 8;
      const badgeY = plotTop + 16;
      const minHi = hi('F1');
      drawLabel(
        `Fmin = G·L2/L1 = ${Fmin.toFixed(2)} N（α=90°）`,
        badgeX,
        badgeY,
        isMin ? cEnergy : cNeutral,
        minHi || isMin,
        'right',
        'middle',
        minFont,
        true
      );
      drawLabel(
        `F1 = ${F1.toFixed(2)} N`,
        badgeX,
        badgeY + 19,
        cForce,
        minHi,
        'right',
        'middle',
        minFont + 1,
        true
      );
      if (isMin) {
        drawLabel('当前 α = 90°：动力最小', badgeX, badgeY + 38, cEnergy, true, 'right', 'middle', minFont, true);
      }
      hitsRef.current.push({ sym: 'F1', x: badgeX - 70, y: badgeY + 19, r: 34 });

      /* 力臂 L2 / L1 尺寸双箭头 */
      const dimY = plotBottom - 24;
      const l2Hi = hi('L2');
      const l1Hi = hi('L1');
      drawLine(loadX, axisY + 42, loadX, dimY + 8, cKin, 1, true, 0.35, false);
      drawLine(pivotX, axisY + 38, pivotX, dimY + 8, cKin, 1, true, 0.35, false);
      drawLine(effortX, axisY + 8, effortX, dimY + 8, cKin, 1, true, 0.35, false);

      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = l2Hi ? 12 : 7;
      }
      drawDoubleArrow(loadX, dimY, pivotX, dimY, cKin, l2Hi ? 3 : 1.6);
      ctx.restore();
      drawLabel(
        `L2=${L2.toFixed(2)}m`,
        (loadX + pivotX) / 2,
        dimY + 14,
        cKin,
        l2Hi,
        'center',
        'middle',
        minFont,
        true
      );
      hitsRef.current.push({ sym: 'L2', x: (loadX + pivotX) / 2, y: dimY, r: 30 });

      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = l1Hi ? 12 : 7;
      }
      drawDoubleArrow(pivotX, dimY, effortX, dimY, cKin, l1Hi ? 3 : 1.6);
      ctx.restore();
      drawLabel(
        `L1=${L1.toFixed(2)}m`,
        (pivotX + effortX) / 2,
        dimY + 14,
        cKin,
        l1Hi,
        'center',
        'middle',
        minFont,
        true
      );
      hitsRef.current.push({ sym: 'L1', x: (pivotX + effortX) / 2, y: dimY, r: 30 });

      /* 顶部平衡方程 */
      drawLabel(
        '杠杆平衡：F1·L1·sinα = F2·L2',
        margin + 4,
        plotTop + 12,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );

      /* 底部 HUD */
      drawLabel(
        `G=${G.toFixed(1)}N  L2=${L2.toFixed(2)}m  L1=${L1.toFixed(2)}m  α=${alphaNow.toFixed(0)}°   F1=${F1.toFixed(2)}N  Fmin=${Fmin.toFixed(2)}N`,
        margin,
        height - margin - minFont / 2,
        cForce,
        false,
        'left',
        'middle',
        minFont,
        true
      );

      /* 播放时在力箭头端点缓慢脉动 */
      if (active && isPlaying && !stopped) {
        const pulse = 0.5 + 0.5 * Math.sin(elapsedRef.current * 3.2);
        ctx.save();
        ctx.globalAlpha = 0.25 + 0.35 * pulse;
        ctx.fillStyle = cForce;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.arc(pEndX, pEndY, 5 + pulse * 3, 0, Math.PI * 2);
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
  }, [G, L2, L1, alpha, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="杠杆动态平衡与最小动力实验：支点、垂线力臂、方向角与最小动力"
      />
    </div>
  );
};

export default LeverMinForceLab;
