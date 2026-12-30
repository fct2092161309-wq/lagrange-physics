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
interface Photon {
  born: number;
  slit: 1 | -1;
  y: number; // 落点（米）
  tagged: boolean;
}
interface Hit {
  yn: number; // 归一化落点 [-1,1]
  xo: number; // 条带内横向偏移
}

const L_DIST = 1; // 缝→屏距离 (m)
const Y_MAX = 0.42; // 屏幕半高 (m)
const MAX_HITS = 12000;
const EMIT_RATE = 48; // 光子/秒（单次演示即可清晰累积出条纹）

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}
function asNumber(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function sinc(u: number): number {
  return Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u;
}
/** 可见光波长 → RGB（近似光谱色，端点衰减） */
function wavelengthRGB(wl: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (wl < 440) { r = -(wl - 440) / 60; b = 1; }
  else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
  else if (wl < 510) { g = 1; b = -(wl - 510) / 20; }
  else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
  else if (wl < 645) { r = 1; g = -(wl - 645) / 65; }
  else { r = 1; }
  let f = 1;
  if (wl < 420) f = 0.3 + (0.7 * (wl - 380)) / 40;
  else if (wl > 700) f = 0.3 + (0.7 * (750 - wl)) / 50;
  const gam = 0.8;
  return [
    Math.round(255 * Math.pow(r * f, gam)),
    Math.round(255 * Math.pow(g * f, gam)),
    Math.round(255 * Math.pow(b * f, gam))
  ];
}

/**
 * 量子双缝与单光子累积（星球 A · 量子前沿）：
 * 波模式：惠更斯波前 + 干涉条纹；光子模式：逐颗光子按 |ψ|² 采样累积。
 * 开路径探测器瞬间破坏干涉（非相干叠加）。悬停 lambda/d/I/dy 触发 onHoverSymbol。
 */
export const DoubleSlitQuantumLab: FC<LabRuntimeProps> = ({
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
  const hitsRef = useRef<Hit[]>([]);
  const photonsRef = useRef<Photon[]>([]);
  const emitAccRef = useRef(0);
  const hoverTargetsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);
  const lastDetectorRef = useRef<number | null>(null);
  const lastModeRef = useRef<number | null>(null);

  const wl = clamp(asNumber(params.wavelength, 550), 380, 750);
  const slitD = clamp(asNumber(params.slitD, 6), 2, 12);
  const mode = asNumber(params.mode, 0) >= 0.5 ? 1 : 0;
  const detector = asNumber(params.detector, 0) >= 0.5 ? 1 : 0;

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    /* 重置 / 探测器开关 / 模式切换 → 清空累积与飞行光子 */
    if (
      lastResetRef.current !== resetSignal ||
      lastDetectorRef.current !== detector ||
      lastModeRef.current !== mode
    ) {
      lastResetRef.current = resetSignal;
      lastDetectorRef.current = detector;
      lastModeRef.current = mode;
      elapsedRef.current = 0;
      hitsRef.current = [];
      photonsRef.current = [];
      emitAccRef.current = 0;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cField = semanticColor('field', surface);
    const cEnergy = semanticColor('energy', surface);
    const cForce = semanticColor('force', surface);
    const baseFontSize = compact ? 12 : 13;
    const [sr, sg, sb] = wavelengthRGB(wl);
    const spectral = (a: number): string => `rgba(${sr},${sg},${sb},${a})`;

    /* ── 物理：I(y) = cos²(πdy/λL)·sinc²(πay/λL)；探测后非相干叠加 ── */
    const lam = wl * 1e-9;
    const d = slitD * 1e-6;
    const a = d / 4;
    const dy = (lam * L_DIST) / d;
    const intensity = (y: number): number => {
      const u = (Math.PI * a * y) / (lam * L_DIST);
      if (detector) {
        const ys = d; // 几何投影偏移（L1=L2）
        const u1 = (Math.PI * a * (y - ys)) / (lam * L_DIST);
        const u2 = (Math.PI * a * (y + ys)) / (lam * L_DIST);
        return 0.5 * (sinc(u1) * sinc(u1) + sinc(u2) * sinc(u2));
      }
      const v = (Math.PI * d * y) / (lam * L_DIST);
      return Math.cos(v) * Math.cos(v) * sinc(u) * sinc(u);
    };
    const sampleY = (): number => {
      for (let i = 0; i < 200; i++) {
        const y = (Math.random() * 2 - 1) * Y_MAX;
        if (Math.random() < intensity(y)) return y;
      }
      return 0;
    };

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* 布局随尺寸实时计算 */
    const geom = () => {
      const sourceX = Math.max(22, width * 0.06);
      const barrierX = Math.max(sourceX + 40, width * 0.32);
      const screenX = Math.max(barrierX + 30, Math.min(width - 80, width * 0.7));
      const cy = height * 0.44;
      const sh = Math.min(height * 0.34, 200);
      const gapPx = clamp((slitD / 12) * 46, 14, 48); // 缝间距视觉夸张（强度按真实物理）
      const curveX0 = screenX + 26;
      const curveW = Math.max(
        4,
        Math.min(Math.max(30, width - screenX - 40), Math.max(4, width - 16 - curveX0))
      );
      return {
        sourceX,
        barrierX,
        screenX,
        cy,
        sh,
        slitY1: cy - gapPx / 2,
        slitY2: cy + gapPx / 2,
        curveX0,
        curveW,
        pyOf: (y: number): number => cy - (y / Y_MAX) * sh
      };
    };
    const lamPx = 16 + ((wl - 380) / 370) * 14;
    const cVis = 64; // 波前视觉速度 px/s

    /* 累积位图（屏幕条带） */
    const off = document.createElement('canvas');
    const offCtx = off.getContext('2d');

    const hi = (sym: string): boolean => highlightedSymbol === sym || hoverRef.current === sym;

    const label = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      font: 'sans' | 'mono' = 'mono',
      maxWidth?: number
    ): number => {
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${baseFontSize}px ${font === 'sans' ? CANVAS_FONT_SANS : CANVAS_FONT_MONO}`;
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

    const rebuildOff = () => {
      const g = geom();
      off.width = 16;
      off.height = Math.max(1, height);
      if (!offCtx) return;
      offCtx.clearRect(0, 0, 16, off.height);
      offCtx.fillStyle = spectral(0.85);
      for (const h of hitsRef.current) {
        offCtx.beginPath();
        offCtx.arc(3 + h.xo * 10, g.cy - h.yn * g.sh, 1.5, 0, Math.PI * 2);
        offCtx.fill();
      }
    };
    const deposit = (y: number) => {
      const g = geom();
      const hit: Hit = { yn: clamp(y / Y_MAX, -1, 1), xo: Math.random() };
      hitsRef.current.push(hit);
      if (hitsRef.current.length > MAX_HITS) {
        hitsRef.current.splice(0, 600);
        if (offCtx) {
          offCtx.fillStyle = dark ? 'rgba(9,13,22,0.3)' : 'rgba(255,255,255,0.3)';
          offCtx.fillRect(0, 0, 16, off.height);
        }
      }
      if (offCtx) {
        offCtx.fillStyle = spectral(0.85);
        offCtx.beginPath();
        offCtx.arc(3 + hit.xo * 10, g.cy - hit.yn * g.sh, 1.5, 0, Math.PI * 2);
        offCtx.fill();
      }
    };

    const draw = () => {
      hoverTargetsRef.current = [];
      ctx.clearRect(0, 0, width, height);
      const g = geom();
      const { sourceX, barrierX, screenX, cy, sh, slitY1, slitY2, curveX0, curveW, pyOf } = g;
      const t = elapsedRef.current;
      const phase = (t * cVis) % lamPx;
      const safeTop = 16 + baseFontSize * 0.62;

      /* 波动模式才绘制经典入射波前与缝后惠更斯波前；单光子模式严禁出现连续经典波 */
      if (mode === 0) {
        /* 入射波前（源 → 挡板） */
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, barrierX - 2, height);
        ctx.clip();
        ctx.strokeStyle = spectral(1);
        ctx.lineWidth = 1.4;
        if (dark) {
          ctx.shadowColor = spectral(1);
          ctx.shadowBlur = 8;
        }
        const maxR0 = Math.hypot(barrierX, height) + lamPx;
        for (let r = phase; r < maxR0; r += lamPx) {
          if (r < 2) continue;
          ctx.globalAlpha = clamp(0.5 - r / (maxR0 * 1.6), 0.06, 0.5);
          ctx.beginPath();
          ctx.arc(sourceX, cy, r, -1.1, 1.1);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        /* 单光子模式：极淡的光束准直通道（无波前），指向双缝 */
        ctx.save();
        ctx.setLineDash([3, 6]);
        ctx.strokeStyle = spectral(dark ? 0.16 : 0.2);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sourceX + 8, cy);
        ctx.lineTo(barrierX - 4, slitY1);
        ctx.moveTo(sourceX + 8, cy);
        ctx.lineTo(barrierX - 4, slitY2);
        ctx.stroke();
        ctx.restore();
      }

      /* 挡板 + 双缝 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 3.4;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(barrierX, cy - sh - 26);
      ctx.lineTo(barrierX, slitY1 - 5);
      ctx.moveTo(barrierX, slitY1 + 5);
      ctx.lineTo(barrierX, slitY2 - 5);
      ctx.moveTo(barrierX, slitY2 + 5);
      ctx.lineTo(barrierX, cy + sh + 26);
      ctx.stroke();
      ctx.restore();

      /* 缝后惠更斯波前（仅波动模式；开探测器时虚线示相干性破坏） */
      if (mode === 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(barrierX + 2, 0, screenX - barrierX - 2, height);
        ctx.clip();
        ctx.lineWidth = 1.2;
        if (detector) ctx.setLineDash([4, 5]);
        if (dark) {
          ctx.shadowColor = spectral(1);
          ctx.shadowBlur = 8;
        }
        const maxR1 = Math.hypot(screenX - barrierX, height) + lamPx;
        for (let si = 0; si < 2; si++) {
          const sy = si === 0 ? slitY1 : slitY2;
          const phaseShift = detector && si === 1 ? lamPx * 0.43 : 0;
          for (let r = (phase + phaseShift) % lamPx; r < maxR1; r += lamPx) {
            if (r < 2) continue;
            ctx.globalAlpha = clamp((detector ? 0.28 : 0.42) - r / (maxR1 * 1.5), 0.04, detector ? 0.28 : 0.42);
            ctx.strokeStyle = spectral(1);
            ctx.beginPath();
            ctx.arc(barrierX, sy, r, -1.35, 1.35);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else if (hitsRef.current.length === 0 && photonsRef.current.length === 0) {
        label(
          '单光子源就绪 · 点击「演示一次」逐颗发射累积',
          (barrierX + screenX) / 2,
          cy,
          cNeutral,
          false,
          'center',
          'sans',
          Math.max(40, screenX - barrierX - 20)
        );
      }

      /* 路径探测器 */
      if (detector) {
        for (const sy of [slitY1, slitY2]) {
          ctx.save();
          ctx.fillStyle = cForce;
          if (dark) {
            ctx.shadowColor = cForce;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(barrierX + 11, sy, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          label('D', barrierX + 11, Math.max(safeTop, sy - 12), cForce, hi('d'), 'center', 'sans');
        }
      }

      /* 屏幕条带：波模式即时干涉图样 / 光子模式累积 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.06)';
      ctx.fillRect(screenX, cy - sh, 16, sh * 2);
      ctx.restore();
      if (mode === 0) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = spectral(1);
          ctx.shadowBlur = 8;
        }
        for (let py = cy - sh; py <= cy + sh; py += 2) {
          const y = ((cy - py) / sh) * Y_MAX;
          const I = intensity(y);
          if (I < 0.01) continue;
          ctx.fillStyle = spectral(clamp(I, 0, 1) * 0.95);
          ctx.fillRect(screenX + 1, py, 14, 2);
        }
        ctx.restore();
      } else if (dark) {
        ctx.save();
        ctx.shadowColor = spectral(1);
        ctx.shadowBlur = 8;
        ctx.drawImage(off, screenX, 0, 16, height);
        ctx.restore();
      } else {
        ctx.drawImage(off, screenX, 0, 16, height);
      }
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(screenX, cy - sh - 8);
      ctx.lineTo(screenX, cy + sh + 8);
      ctx.stroke();
      ctx.restore();

      /* 飞行光子（单光子模式：无探测时经双缝叠加态传播、落地坍缩为单点；开探测时走确定狭缝并触发红环） */
      const dur1 = 0.36;
      const dur2 = 0.52;
      const photonXY = (ph: Photon, age: number, slitOverride?: 1 | -1): [number, number] | null => {
        if (age < 0) return null;
        const sy = (slitOverride ?? ph.slit) === 1 ? slitY1 : slitY2;
        if (age < dur1) {
          const f = age / dur1;
          const targetY = detector ? sy : cy;
          return [sourceX + (barrierX - sourceX) * f, cy + (targetY - cy) * f];
        }
        if (age < dur1 + dur2) {
          const f = (age - dur1) / dur2;
          return [barrierX + (screenX + 6 - barrierX) * f, sy + (pyOf(ph.y) - sy) * f];
        }
        return null;
      };
      if (mode === 1) {
        for (const ph of photonsRef.current) {
          const age = t - ph.born;
          if (detector || age < dur1) {
            const cur = photonXY(ph, age);
            if (!cur) continue;
            const [px, py] = cur;
            const sy = ph.slit === 1 ? slitY1 : slitY2;
            ctx.save();
            ctx.fillStyle = spectral(1);
            for (let k = 5; k >= 1; k--) {
              const tp = photonXY(ph, age - k * 0.026);
              if (!tp) continue;
              ctx.globalAlpha = Math.max(0.06, 0.32 - k * 0.05);
              ctx.beginPath();
              ctx.arc(tp[0], tp[1], Math.max(1.2, 2.2 - k * 0.15), 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
            ctx.save();
            ctx.fillStyle = spectral(0.96);
            if (dark) {
              ctx.shadowColor = spectral(1);
              ctx.shadowBlur = 9;
            }
            ctx.beginPath();
            ctx.arc(px, py, 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            if (detector && age >= dur1) ph.tagged = true;
            if (detector && ph.tagged && age < dur1 + 0.18) {
              ctx.save();
              ctx.strokeStyle = cForce;
              ctx.globalAlpha = 0.8;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(barrierX + 11, sy, 7, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            }
          } else {
            // 无路径探测器且已过双缝：以两条半透明量子幅轨迹同时奔向同一落点（不泄露路径）
            for (const s of [1, -1] as const) {
              const cur = photonXY(ph, age, s);
              if (!cur) continue;
              const [px, py] = cur;
              ctx.save();
              ctx.fillStyle = spectral(0.55);
              ctx.beginPath();
              ctx.arc(px, py, 2.1, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }

      /* 右侧强度曲线 I(y) */
      const iHi = hi('I');
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.3)' : 'rgba(63,61,56,0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(curveX0, cy - sh);
      ctx.lineTo(curveX0, cy + sh);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(curveX0, cy - sh);
      for (let py = cy - sh; py <= cy + sh; py += 2) {
        const y = ((cy - py) / sh) * Y_MAX;
        ctx.lineTo(curveX0 + intensity(y) * curveW, py);
      }
      ctx.lineTo(curveX0, cy + sh);
      ctx.closePath();
      ctx.fillStyle = cEnergy;
      ctx.globalAlpha = 0.08;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.lineWidth = iHi ? 2.8 : 1.8;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = iHi ? 12 : 9;
      }
      if (mode === 1) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (let py = cy - sh; py <= cy + sh; py += 2) {
        const y = ((cy - py) / sh) * Y_MAX;
        const x = curveX0 + intensity(y) * curveW;
        if (py === cy - sh) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
      ctx.restore();
      const curveCenterX = curveX0 + curveW / 2;
      const curveLabelMaxW = Math.max(8, Math.min(curveCenterX - 16, width - 16 - curveCenterX) * 2);
      label('I(y)', curveCenterX, Math.max(safeTop, cy - sh - 12), cEnergy, iHi, 'center', 'mono', curveLabelMaxW);
      hoverTargetsRef.current.push({ sym: 'I', x: curveCenterX, y: cy, r: Math.max(curveW, sh) * 0.7 });

      /* Δy 条纹间距标注（无探测器时） */
      if (!detector) {
        const dyHi = hi('dy');
        const y0 = pyOf(0);
        const y1 = pyOf(dy);
        ctx.save();
        ctx.strokeStyle = cKin;
        ctx.lineWidth = dyHi ? 2.4 : 1.4;
        if (dark && dyHi) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(screenX - 9, y0);
        ctx.lineTo(screenX - 9, y1);
        ctx.moveTo(screenX - 13, y0);
        ctx.lineTo(screenX - 5, y0);
        ctx.moveTo(screenX - 13, y1);
        ctx.lineTo(screenX - 5, y1);
        ctx.stroke();
        ctx.restore();
        label(
          'Δy',
          screenX - 18,
          (y0 + y1) / 2,
          cKin,
          dyHi,
          'right',
          'mono',
          Math.max(8, screenX - 34)
        );
        hoverTargetsRef.current.push({ sym: 'dy', x: screenX - 12, y: (y0 + y1) / 2, r: 26 });
      }

      /* d 缝间距标注 */
      const dHi = hi('d');
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = dHi ? 2.4 : 1.4;
      if (dark && dHi) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(barrierX - 12, slitY1);
      ctx.lineTo(barrierX - 12, slitY2);
      ctx.moveTo(barrierX - 16, slitY1);
      ctx.lineTo(barrierX - 8, slitY1);
      ctx.moveTo(barrierX - 16, slitY2);
      ctx.lineTo(barrierX - 8, slitY2);
      ctx.stroke();
      ctx.restore();
      label('d', barrierX - 22, (slitY1 + slitY2) / 2, cNeutral, dHi, 'right', 'mono', Math.max(8, barrierX - 38));
      hoverTargetsRef.current.push({ sym: 'd', x: barrierX - 14, y: cy, r: 30 });

      /* 光源 + λ 标注 */
      ctx.save();
      ctx.fillStyle = spectral(1);
      if (dark) {
        ctx.shadowColor = spectral(1);
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(sourceX, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      const lamHi = hi('lambda');
      const lambdaX = Math.max(16, sourceX + 6);
      const lambdaY = Math.max(safeTop, cy - sh - 14);
      label(`λ=${Math.round(wl)}nm`, lambdaX, lambdaY, cField, lamHi, 'left', 'mono', Math.max(8, width - 16 - lambdaX));
      hoverTargetsRef.current.push({
        sym: 'lambda',
        x: Math.min(width - 24, lambdaX + 30),
        y: lambdaY,
        r: 34
      });

      /* 底部读数 */
      const hudLineH = compact ? 19 : 21;
      const hudX = 16;
      const hudMaxW = Math.max(8, width - hudX - 16);
      const hudY2 = height - 16 - Math.ceil(baseFontSize * 0.62);
      const hudY1 = hudY2 - hudLineH;
      label(
        `λ=${Math.round(wl)}nm  d=${slitD.toFixed(1)}μm  a=d/4  L=1m  Δy=λL/d=${(dy * 100).toFixed(1)}cm`,
        hudX,
        hudY1,
        cNeutral,
        false,
        'left',
        'mono',
        hudMaxW
      );
      label(
        detector
          ? `路径已探测 · 干涉消失  ·  ${mode ? `光子计数=${hitsRef.current.length}` : '非相干叠加'}`
          : `无路径信息 · 干涉可见  ·  ${mode ? `光子计数=${hitsRef.current.length}` : '波前叠加'}`,
        hudX,
        hudY2,
        detector ? cForce : cField,
        false,
        'left',
        'mono',
        hudMaxW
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
      rebuildOff();
      draw();
    };

    const onMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      let best: string | null = null;
      let bestD = Infinity;
      for (const target of hoverTargetsRef.current) {
        const d2 = Math.hypot(px - target.x, py - target.y);
        if (d2 <= target.r && d2 < bestD) {
          best = target.sym;
          bestD = d2;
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
      /* 发射与沉积光子 */
      if (mode === 1) {
        emitAccRef.current += dt * EMIT_RATE;
        while (emitAccRef.current >= 1) {
          emitAccRef.current -= 1;
          photonsRef.current.push({
            born: elapsedRef.current,
            slit: Math.random() < 0.5 ? 1 : -1,
            y: sampleY(),
            tagged: false
          });
        }
        const t = elapsedRef.current;
        const keep: Photon[] = [];
        for (const ph of photonsRef.current) {
          if (t - ph.born >= 0.88) deposit(ph.y);
          else keep.push(ph);
        }
        photonsRef.current = keep;
      }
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
  }, [wl, slitD, mode, detector, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  const dark = surface === 'dark-window';
  return (
    <div
      ref={rootRef}
      className="relative h-full w-full overflow-hidden"
      style={{ backgroundColor: dark ? '#09090B' : '#FFFFFF', touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="量子双缝实验：波模式显示干涉条纹，光子模式逐颗累积出概率分布；打开路径探测器后干涉立即消失"
      />
    </div>
  );
};

export default DoubleSlitQuantumLab;
