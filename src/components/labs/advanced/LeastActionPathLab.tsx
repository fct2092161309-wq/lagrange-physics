import { useEffect, useRef, useState } from 'react';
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

const THETA = (50 * Math.PI) / 180; // 固定抛射角
const SIN_T = Math.sin(THETA);
const SIN_2T = Math.sin(2 * THETA);
const N_SIMPSON = 240;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 最小作用量变分实验（星球 A · 作用量与前沿）：
 * 同端点同时长的自然真实轨 vs 可拖动中点的试探轨，实时数值积分 S=∫(T−V)dt，
 * S(b) 抛物线在 b=0 处取极小（δS=0）。悬停 S/T/V/L 触发 onHoverSymbol。
 */
export const LeastActionPathLab: FC<LabRuntimeProps> = ({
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
  const draggingRef = useRef(false);
  const lastResetRef = useRef(resetSignal);
  const [localBend, setLocalBend] = useState(0.55);

  const bend = clamp(asNumber(params.bend, localBend), -1, 1);
  const v0 = clamp(asNumber(params.v0, 12), 4, 24);
  const g = clamp(asNumber(params.g, 9.8), 1.6, 24);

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
    const cField = semanticColor('field', surface);
    const baseFontSize = compact ? 12 : 13;

    /* ── 物理量：端点 A=(0,0)、B=(R,0)，时长 T 固定 ── */
    const T = (2 * v0 * SIN_T) / g;
    const R = (v0 * v0 * SIN_2T) / g;
    const H = (v0 * v0 * SIN_T * SIN_T) / (2 * g);
    const bulge = 0.5 * H; // bend=1 时中点上抬量
    const vx = R / T;
    const vy0 = v0 * SIN_T;

    const yTrue = (t: number): number => vy0 * t - 0.5 * g * t * t;
    const eta = (t: number): number => (4 * bulge * t * (T - t)) / (T * T);
    const dEta = (t: number): number => (4 * bulge * (T - 2 * t)) / (T * T);
    const yTrial = (t: number): number => yTrue(t) + bend * eta(t);

    /** Simpson 数值积分 S = ∫(T−V)dt，m=1 */
    const action = (b: number): { S: number; Tavg: number; Vavg: number } => {
      const h = T / N_SIMPSON;
      let sum = 0;
      let sumT = 0;
      let sumV = 0;
      for (let i = 0; i <= N_SIMPSON; i++) {
        const t = i * h;
        const vy = vy0 - g * t + b * dEta(t);
        const y = yTrue(t) + b * eta(t);
        const kin = 0.5 * (vx * vx + vy * vy);
        const pot = g * Math.max(0, y);
        const w = i === 0 || i === N_SIMPSON ? 1 : i % 2 === 1 ? 4 : 2;
        sum += w * (kin - pot);
        sumT += w * kin;
        sumV += w * pot;
      }
      return { S: (sum * h) / 3, Tavg: (sumT * h) / (3 * T), Vavg: (sumV * h) / (3 * T) };
    };
    const nat = action(0);
    const trial = action(bend);
    const K = action(1).S - nat.S; // S(b) = S₀ + K·b²（一阶变分为零）
    const dS = trial.S - nat.S;

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const hi = (sym: string): boolean => highlightedSymbol === sym || hoverRef.current === sym;

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      font: 'sans' | 'mono' = 'sans',
      maxWidth?: number
    ): number => {
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${baseFontSize}px ${font === 'mono' ? CANVAS_FONT_MONO : CANVAS_FONT_SANS}`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      let out = text;
      if (maxWidth != null && ctx.measureText(out).width > maxWidth) {
        let s = out;
        while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) s = s.slice(0, -1);
        out = `${s}…`;
      }
      ctx.fillText(out, x, y);
      const w = ctx.measureText(out).width;
      ctx.restore();
      return w;
    };

    const strokePts = (
      pts: Array<[number, number]>,
      color: string,
      lw: number,
      alpha = 0.9,
      dashed = false,
      glow = 0
    ) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = alpha;
      if (dashed) ctx.setLineDash([6, 5]);
      if (dark && glow > 0) {
        ctx.shadowColor = color;
        ctx.shadowBlur = glow;
      }
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.restore();
    };

    /* ── 布局 ── */
    const padT = compact ? 18 : 24;
    const padB = compact ? 92 : 110;
    const plotBottom = height - padB;
    const groundY = plotBottom - 4;
    const ax = width * 0.09;
    const scale = Math.max(
      0.02,
      Math.min((width * 0.82) / R, (groundY - padT - 16) / (H * 1.62))
    );
    const bx = ax + R * scale;
    const toPx = (t: number, y: number): [number, number] => [ax + vx * t * scale, groundY - y * scale];
    const midTrueY = groundY - H * scale;
    const midX = ax + (R * scale) / 2;
    const handleY = groundY - (H + bend * bulge) * scale;
    const midLabelMaxW = Math.max(8, Math.min(midX - 16, width - 16 - midX) * 2);

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      /* 背景淡网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.06)' : 'rgba(63,61,56,0.05)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 7; i++) {
        const xx = (width * i) / 8;
        ctx.beginPath();
        ctx.moveTo(xx, padT);
        ctx.lineTo(xx, plotBottom);
        ctx.stroke();
      }
      ctx.restore();

      /* 地面 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.4)' : 'rgba(63,61,56,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(Math.max(16, ax - 24), groundY);
      ctx.lineTo(Math.min(width - 16, bx + 24), groundY);
      ctx.stroke();
      ctx.restore();
      label('A', Math.max(20, ax - 12), groundY - 12, cNeutral, false, 'center', 'mono');
      label('B', Math.min(width - 20, bx + 12), groundY - 12, cNeutral, false, 'center', 'mono');

      /* 变分族幽灵轨 */
      for (const gb of [-0.6, 0.6]) {
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= 80; i++) {
          const t = (T * i) / 80;
          pts.push(toPx(t, yTrue(t) + gb * eta(t)));
        }
        strokePts(pts, cEnergy, 1, 0.13);
      }

      /* 自然真实轨 */
      const truePts: Array<[number, number]> = [];
      for (let i = 0; i <= 120; i++) {
        const t = (T * i) / 120;
        truePts.push(toPx(t, yTrue(t)));
      }
      const sHi = hi('S');
      strokePts(truePts, cKin, sHi ? 3 : 2.2, 0.95, false, dark ? 10 : 0);
      label('自然真实轨 · δS=0', midX, midTrueY + 16, cKin, sHi, 'center', 'sans', midLabelMaxW);

      /* 试探轨 */
      if (Math.abs(bend) > 0.015) {
        const trialPts: Array<[number, number]> = [];
        for (let i = 0; i <= 120; i++) {
          const t = (T * i) / 120;
          trialPts.push(toPx(t, yTrial(t)));
        }
        strokePts(trialPts, cEnergy, 2.2, 0.95, true, dark ? 10 : 0);
        const trialLabelX = clamp(midX + 46, 16, Math.max(16, width - 16 - 44));
        const trialLabelY = Math.max(24, handleY - 16);
        label('试探轨', trialLabelX, trialLabelY, cEnergy, sHi, 'left', 'sans', Math.max(8, width - 16 - trialLabelX));
        // 中点引导线
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.globalAlpha = 0.4;
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(midX, midTrueY);
        ctx.lineTo(midX, handleY);
        ctx.stroke();
        ctx.restore();
      }

      /* 可拖动中点手柄 */
      const handleHi = sHi || draggingRef.current;
      ctx.save();
      ctx.fillStyle = cEnergy;
      ctx.strokeStyle = dark ? '#090D16' : '#FFFFFF';
      ctx.lineWidth = 2;
      if (dark && handleHi) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.arc(midX, handleY, handleHi ? 8.5 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      hitsRef.current.push({ sym: 'S', x: midX, y: handleY, r: 26 });

      /* 动画小球（同时长对比） */
      if (isPlaying && active) {
        const tAnim = elapsedRef.current % (T + 0.6);
        const t = Math.min(tAnim, T);
        const trailStep = T / 120;
        if (tAnim <= T) {
          ctx.save();
          ctx.fillStyle = cKin;
          for (let k = 8; k >= 1; k--) {
            const tt = t - k * trailStep;
            if (tt < 0) continue;
            const [px, py] = toPx(tt, yTrue(tt));
            ctx.globalAlpha = Math.max(0.06, 0.3 - k * 0.028);
            ctx.beginPath();
            ctx.arc(px, py, Math.max(1.4, 4.4 - k * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          ctx.save();
          ctx.fillStyle = cEnergy;
          for (let k = 8; k >= 1; k--) {
            const tt = t - k * trailStep;
            if (tt < 0) continue;
            const [px, py] = toPx(tt, yTrial(tt));
            ctx.globalAlpha = Math.max(0.06, 0.3 - k * 0.028);
            ctx.beginPath();
            ctx.arc(px, py, Math.max(1.4, 4.4 - k * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        const [nx, ny] = toPx(t, yTrue(t));
        const [tx2, ty2] = toPx(t, yTrial(t));
        ctx.save();
        ctx.fillStyle = cKin;
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(nx, ny, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = cEnergy;
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(tx2, ty2, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* ── 底部：读数 + S(b) 极小值槽 ── */
      const hudX = 16;
      const lineH = compact ? 18 : 20;
      const hudY1 = plotBottom + (compact ? 28 : 30);
      const hudY2 = hudY1 + lineH;
      const hudY3 = hudY2 + lineH;
      const panelW = Math.max(
        8,
        Math.min(
          compact ? 168 : 216,
          Math.min(Math.max(20, width * 0.34), Math.max(8, width - 32))
        )
      );
      const panelX = Math.max(16, width - panelW - 16);
      const panelY = plotBottom + (compact ? 8 : 10);
      const panelH = Math.max(20, height - 16 - panelY);
      const hudMaxW = Math.max(8, Math.min(width - 32, panelX - hudX - 12));

      const sLine = `S_true=${nat.S.toFixed(1)}  S_trial=${trial.S.toFixed(1)}  δS=${dS >= 0 ? '+' : ''}${dS.toFixed(2)}`;
      const sW = label(sLine, hudX, hudY1, cEnergy, sHi, 'left', 'mono', hudMaxW);
      hitsRef.current.push({ sym: 'S', x: hudX + Math.min(120, Math.max(16, sW / 2)), y: hudY1, r: 34 });

      const tHi = hi('T');
      const vHi = hi('V');
      const lHi = hi('L');
      const tW = label(`T̄=${trial.Tavg.toFixed(1)}`, hudX, hudY2, cKin, tHi, 'left', 'mono', hudMaxW);
      hitsRef.current.push({ sym: 'T', x: hudX + tW / 2, y: hudY2, r: 26 });
      const vX = hudX + tW + 12;
      const vAvail = hudX + hudMaxW - vX;
      if (vAvail >= 20) {
        const vW = label(`V̄=${trial.Vavg.toFixed(1)}`, vX, hudY2, cField, vHi, 'left', 'mono', vAvail);
        hitsRef.current.push({ sym: 'V', x: vX + vW / 2, y: hudY2, r: 26 });
      }

      const lW = label('L = T − V', hudX, hudY3, cNeutral, lHi, 'left', 'mono', hudMaxW);
      hitsRef.current.push({ sym: 'L', x: hudX + lW / 2, y: hudY3, r: 24 });
      const tX = hudX + lW + 14;
      const tAvail = hudX + hudMaxW - tX;
      if (tAvail >= 24) {
        label(`t=${T.toFixed(2)}s  m=1`, tX, hudY3, cNeutral, false, 'left', 'mono', tAvail);
      }

      /* S(b) 曲线：极小值槽在 b=0 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.25)' : 'rgba(63,61,56,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(panelX, panelY, panelW, panelH);
      ctx.restore();
      const sMin = nat.S;
      const sMax = nat.S + Math.max(K, 1e-6);
      const sx = (b: number): number => panelX + ((b + 1) / 2) * panelW;
      const sy = (s: number): number =>
        panelY + panelH - 14 - ((s - sMin) / (sMax - sMin)) * Math.max(8, panelH - 34);
      const curvePts: Array<[number, number]> = [];
      for (let i = 0; i <= 60; i++) {
        const b = -1 + (2 * i) / 60;
        curvePts.push([sx(b), sy(sMin + K * b * b)]);
      }
      strokePts(curvePts, cEnergy, sHi ? 2.4 : 1.8, 0.95, false, dark ? 9 : 0);
      // b=0 极小值槽
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.globalAlpha = 0.75;
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx(0), panelW >= 122 ? panelY + 20 : panelY + 36);
      ctx.lineTo(sx(0), panelY + panelH - 12);
      ctx.stroke();
      ctx.restore();
      const panelTopY = panelY + 12;
      label('S(b)', panelX + 8, panelTopY, cEnergy, sHi, 'left', 'mono', Math.max(8, panelW - 16));
      label(
        'δS=0',
        sx(0),
        panelW >= 122 ? panelTopY : panelY + 26,
        cKin,
        sHi,
        'center',
        'mono',
        Math.max(8, panelW - 12)
      );
      const bottomY = panelY + panelH - 11;
      label('−1', panelX + 7, bottomY, cNeutral, false, 'left', 'mono', Math.max(8, panelW / 2 - 8));
      label('+1', panelX + panelW - 7, bottomY, cNeutral, false, 'right', 'mono', Math.max(8, panelW / 2 - 8));
      // 当前 bend 标记
      ctx.save();
      ctx.fillStyle = cKin;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.arc(sx(bend), sy(sMin + K * bend * bend), 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      hitsRef.current.push({ sym: 'S', x: panelX + panelW / 2, y: panelY + panelH / 2, r: Math.max(panelW, panelH) / 2 });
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

    /* ── 交互：拖动中点 + 悬停符号 ── */
    const canvasPos = (ev: PointerEvent): [number, number] => {
      const rect = canvas.getBoundingClientRect();
      return [ev.clientX - rect.left, ev.clientY - rect.top];
    };
    const nearHandle = (px: number, py: number): boolean => Math.hypot(px - midX, py - handleY) <= 22;
    const setBendFromY = (py: number) => {
      const b = clamp((midTrueY - py) / Math.max(bulge * scale, 1e-3), -1, 1);
      const rounded = Math.round(b * 200) / 200;
      if (onParamChange) onParamChange('bend', rounded);
      else setLocalBend(rounded);
    };
    const onDown = (ev: PointerEvent) => {
      const [px, py] = canvasPos(ev);
      if (nearHandle(px, py)) {
        draggingRef.current = true;
        canvas.setPointerCapture(ev.pointerId);
        canvas.style.cursor = 'grabbing';
        setBendFromY(py);
        ev.preventDefault();
      }
    };
    const onMove = (ev: PointerEvent) => {
      const [px, py] = canvasPos(ev);
      if (draggingRef.current) {
        setBendFromY(py);
        return;
      }
      let best: string | null = null;
      let bestD = Infinity;
      for (const target of hitsRef.current) {
        const d = Math.hypot(px - target.x, py - target.y);
        if (d <= target.r && d < bestD) {
          best = target.sym;
          bestD = d;
        }
      }
      canvas.style.cursor = nearHandle(px, py) ? 'grab' : best ? 'pointer' : 'default';
      if (best !== hoverRef.current) {
        hoverRef.current = best;
        onHoverSymbol?.(best);
        if (!active || !isPlaying) draw();
      }
    };
    const onUp = (ev: PointerEvent) => {
      if (draggingRef.current) {
        draggingRef.current = false;
        canvas.style.cursor = 'grab';
        try {
          canvas.releasePointerCapture(ev.pointerId);
        } catch {
          /* 已释放 */
        }
      }
    };
    const onLeave = () => {
      if (!draggingRef.current) canvas.style.cursor = 'default';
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

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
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
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [bend, v0, g, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol, onParamChange]);

  const dark = surface === 'dark-window';
  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: dark ? '#090D16' : '#FFFFFF', touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="最小作用量变分实验：拖动试探轨中点，真实路径的作用量始终最小，δS 在自然轨道处为零"
      />
    </div>
  );
};

export default LeastActionPathLab;
