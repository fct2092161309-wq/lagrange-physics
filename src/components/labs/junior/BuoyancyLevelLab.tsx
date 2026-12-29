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

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 浮力液面变化实验：ρ物 / ρ液 / V / depth 参数驱动，沉浮平衡、G 与 F浮 矢量、
 * 液面随 V排 上升与 Δh 读数。
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 Fb / G / rho / Vdis 触发 onHoverSymbol；highlightedSymbol 高亮
 */
export const BuoyancyLevelLab: FC<LabRuntimeProps> = ({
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

  const rhoObj = clamp(asNumber(params.rhoObj, 800), 100, 3000);
  const rhoLiq = clamp(asNumber(params.rhoLiq, 1000), 500, 2000);
  const V = clamp(asNumber(params.V, 200), 20, 800);
  const depth = clamp(asNumber(params.depth, 14), 6, 30);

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

    const g = 10;
    const S = 200; // cm²
    const V_m3 = V * 1e-6;
    const float = rhoObj < rhoLiq - 0.5;
    const suspend = Math.abs(rhoObj - rhoLiq) <= 0.5;

    const Vdis = float ? V * (rhoObj / rhoLiq) : V;
    const G = rhoObj * V_m3 * g;
    const Fb = rhoLiq * (Vdis * 1e-6) * g;
    const deltaH = Vdis / S;
    const stateText = float ? '漂浮' : suspend ? '悬浮' : '沉底';
    const balanceText = float || suspend ? 'F浮 = G' : 'F浮 < G';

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

    const doubleArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number
    ) => {
      arrow(x1, y1, x2, y2, color, lineWidth, 6);
      arrow(x2, y2, x1, y1, color, lineWidth, 6);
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
      weightOverride?: number,
      mono = false
    ) => {
      const size = Math.max(sizeOverride ?? minFont, minFont);
      ctx.save();
      ctx.font = `${weightOverride ?? (emphasized ? 700 : 500)} ${size}px ${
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

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 22 : 30;
      const padB = compact ? 54 : 70;
      const plotBottom = height - padB;
      const cx = width * 0.4;
      const containerW = clamp(width * 0.31, 110, 215);
      const left = cx - containerW / 2;
      const right = cx + containerW / 2;
      const yBottom = plotBottom - 8;
      const yTop = padT + (compact ? 22 : 30);
      const innerH = Math.max(60, yBottom - yTop);

      const cubeSideCm = Math.cbrt(V);
      const capCm = Math.max(36, depth + deltaH + 3, cubeSideCm + 4);
      const sY = innerH / capCm;
      const scaleX = containerW / 22;

      const levelY = yBottom - clamp(depth + deltaH, 0, capCm) * sY;
      const origY = yBottom - clamp(depth, 0, capCm) * sY;
      const subFrac = clamp(Vdis / V, 0, 1);

      const objW = Math.max(20, cubeSideCm * scaleX);
      const objH = Math.max(20, cubeSideCm * sY);

      let baseCenterY = yBottom - objH / 2 - 2;
      if (float) {
        baseCenterY = levelY + subFrac * objH - objH / 2;
      } else if (suspend) {
        baseCenterY = levelY + (yBottom - levelY) * 0.5;
      }
      const bobAmp = float ? 1.8 : suspend ? 0.8 : 0;
      const bobFreq = float ? 2.4 : 1.8;
      const bob =
        active && isPlaying && bobAmp > 0 ? Math.sin(elapsedRef.current * bobFreq) * bobAmp : 0;
      const objCenterY = baseCenterY + bob;
      const objLeft = cx - objW / 2;
      const objTop = objCenterY - objH / 2;
      const rr = Math.min(5, objW / 4, objH / 4);

      const traceRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      /* 容器（透明玻璃槽） */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.035)' : 'rgba(63,61,56,0.025)';
      ctx.fillRect(left, yTop, containerW, innerH);
      ctx.restore();

      /* 液体 */
      ctx.save();
      ctx.fillStyle = hexToRgba(cField, dark ? 0.2 : 0.16);
      ctx.beginPath();
      ctx.moveTo(left, levelY);
      ctx.lineTo(right, levelY);
      ctx.lineTo(right, yBottom);
      ctx.lineTo(left, yBottom);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      /* 液面（带轻微波动） */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = 2.2;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      const waveSegs = 16;
      for (let i = 0; i <= waveSegs; i++) {
        const px = left + (containerW * i) / waveSegs;
        const waveAmp = active && isPlaying ? 1.2 : 0;
        const py = levelY + Math.sin(i * 0.7 + elapsedRef.current * 2.2) * waveAmp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* 原液面虚线 */
      if (deltaH > 0.005) {
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(203,213,225,0.4)' : 'rgba(63,61,56,0.35)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(left - 6, origY);
        ctx.lineTo(right + 6, origY);
        ctx.stroke();
        ctx.restore();
        label('原液面', left - 8, origY, cNeutral, false, 'right', 'middle');
      }

      /* 运动主体尾迹：dark 下浮沉残影，多段 alpha 渐隐 */
      if (dark && active && isPlaying && bobAmp > 0) {
        for (let k = 1; k <= 3; k++) {
          const ghostBob =
            Math.sin((elapsedRef.current - k * 0.06) * bobFreq) * bobAmp;
          const ghostTop = baseCenterY + ghostBob - objH / 2;
          ctx.save();
          ctx.globalAlpha = 0.22 - k * 0.05;
          ctx.fillStyle = hexToRgba(cEnergy, 0.5);
          traceRoundRect(objLeft, ghostTop, objW, objH, rr);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 物体 */
      ctx.save();
      traceRoundRect(objLeft, objTop, objW, objH, rr);
      ctx.fillStyle = hexToRgba(cEnergy, 0.16);
      ctx.fill();
      ctx.restore();

      /* 浸入液体部分着色 */
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, levelY, containerW, yBottom - levelY);
      ctx.clip();
      ctx.fillStyle = hexToRgba(cField, 0.22);
      ctx.fillRect(objLeft, objTop, objW, objH);
      ctx.restore();

      /* 物体描边 */
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.lineWidth = 2.2;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 9;
      }
      ctx.beginPath();
      ctx.rect(objLeft, objTop, objW, objH);
      ctx.stroke();
      ctx.restore();

      /* 容器壁与底部 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(left, yTop);
      ctx.lineTo(left, yBottom);
      ctx.lineTo(right, yBottom);
      ctx.lineTo(right, yTop);
      ctx.stroke();
      ctx.restore();

      /* 液面升高 Δh 标注 */
      const dhHi = hi('Vdis');
      const bracketX = right + (compact ? 12 : 18);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = dhHi ? 12 : 9;
      }
      doubleArrow(bracketX, origY, bracketX, levelY, cAcc, dhHi ? 2.8 : 1.5);
      ctx.restore();
      label(
        compact ? `Δh=${deltaH.toFixed(2)}cm` : `Δh=${deltaH.toFixed(2)} cm`,
        bracketX + 8,
        (origY + levelY) / 2,
        cAcc,
        dhHi,
        'left',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'Vdis', x: bracketX + 22, y: (origY + levelY) / 2, r: compact ? 24 : 28 });

      /* 密度标签 */
      const rhoHi = hi('rho');
      const rhoText =
        compact || width < 480
          ? `ρ液=${rhoLiq} ρ物=${rhoObj}`
          : `ρ液 = ${rhoLiq} kg/m³   ρ物 = ${rhoObj} kg/m³`;
      label(
        rhoText,
        left,
        padT + (compact ? 2 : 4),
        cField,
        rhoHi,
        'left',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'rho', x: left + (compact ? 60 : 120), y: padT + 4, r: compact ? 30 : 46 });

      /* 力矢量 G / F浮 */
      const maxForce = Math.max(G, Fb, 0.001);
      const lenMax = compact ? 36 : 52;
      const availUp = Math.max(16, objCenterY - (yTop - 18));
      const availDown = Math.max(16, yBottom - objCenterY - 4);
      const fScale = Math.min(
        lenMax / maxForce,
        Fb > 1e-6 ? availUp / Fb : Infinity,
        G > 1e-6 ? availDown / G : Infinity
      );
      const lenFb = Math.max(8, Fb * fScale);
      const lenG = Math.max(8, G * fScale);

      const fbHi = hi('Fb');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = fbHi ? 12 : 9;
      }
      arrow(cx, objCenterY, cx, objCenterY - lenFb, cField, fbHi ? 3.4 : 2.4, 7);
      ctx.restore();
      label(
        compact ? 'F浮' : `F浮=${Fb.toFixed(2)}N`,
        cx + 9,
        objCenterY - lenFb - 8,
        cField,
        fbHi,
        'left',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'Fb', x: cx, y: objCenterY - lenFb, r: compact ? 22 : 26 });

      const gHi = hi('G');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = gHi ? 12 : 9;
      }
      arrow(cx, objCenterY, cx, objCenterY + lenG, cForce, gHi ? 3.4 : 2.4, 7);
      ctx.restore();
      label(
        compact ? 'G' : `G=${G.toFixed(2)}N`,
        cx + 9,
        objCenterY + lenG + 10,
        cForce,
        gHi,
        'left',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({ sym: 'G', x: cx, y: objCenterY + lenG, r: compact ? 22 : 26 });

      /* 状态与 V排 读数（容器右侧） */
      const infoX = right + (compact ? 100 : 118);
      const infoRow = compact ? 18 : 21;
      const infoTop = yTop + (compact ? 6 : 8);
      const infoCompact = compact || width < 560;
      label(
        stateText,
        infoX,
        infoTop,
        cEnergy,
        false,
        'left',
        'middle',
        compact ? 12 : 13,
        700
      );
      label(
        balanceText,
        infoX,
        infoTop + infoRow,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );
      label(
        infoCompact ? `V排=${Vdis.toFixed(0)}` : `V排=${Vdis.toFixed(1)} cm³`,
        infoX,
        infoTop + infoRow * 2,
        cField,
        dhHi,
        'left',
        'middle',
        minFont,
        undefined,
        true
      );
      hitsRef.current.push({
        sym: 'Vdis',
        x: right + (compact ? 36 : 62),
        y: objCenterY,
        r: compact ? 22 : 26
      });

      /* 底部读数 */
      const hudFs = minFont;
      const hud2Y = height - margin - hudFs / 2;
      const hud1Y = hud2Y - (compact ? 18 : 21);
      const hudCompactText = compact || width < 520;
      label(
        hudCompactText
          ? `G=${G.toFixed(2)}N F浮=${Fb.toFixed(2)}N`
          : `G = ${G.toFixed(2)} N   F浮 = ${Fb.toFixed(2)} N   V排 = ${Vdis.toFixed(1)} cm³   Δh = ${deltaH.toFixed(2)} cm`,
        margin,
        hud1Y,
        cNeutral,
        false,
        'left',
        'middle',
        hudFs,
        undefined,
        true
      );
      label(
        hudCompactText
          ? `${stateText} Δh=${deltaH.toFixed(2)}cm`
          : `${stateText}（${balanceText}）   V排 = ${Vdis.toFixed(1)} cm³，Δh = V排 / S（S = 200 cm²）`,
        margin,
        hud2Y,
        cKin,
        false,
        'left',
        'middle',
        hudFs,
        undefined,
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
  }, [rhoObj, rhoLiq, V, depth, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="浮力液面变化实验：沉浮平衡、重力与浮力矢量、排开液体体积与液面升高"
      />
    </div>
  );
};

export default BuoyancyLevelLab;
