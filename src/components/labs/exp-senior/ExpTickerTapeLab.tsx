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

const SUB_DIGITS = ['₀', '₁', '₂', '₃', '₄', '₅', '₆'];

/**
 * 打点纸带 + 逐差法测加速度实验：a / v0 / freq（0 = 50 Hz，1 = 25 Hz）。
 * - 打点计时器振针动画 + 纸带按物理间距滚动，计数点 0..6 与逐段距离 s1..s6（cm）
 * - 每 5 个点取一个计数点：T = 0.1 s（50 Hz）或 0.2 s（25 Hz）
 * - 逐差法 a = [(s4+s5+s6)−(s1+s2+s3)] / (9T²)，v_k = (s_k+s_{k+1})/(2T)
 * - 下半区 v-t 图像：数据点随纸带推进出现，拟合直线 + 斜率/截距徽标
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 a / v0 / freq / T / x / v 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpTickerTapeLab: FC<LabRuntimeProps> = ({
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

  const a = clamp(asNumber(params.accel, 2), 0.5, 4);
  const v0 = clamp(asNumber(params.v0, 0.5), 0.2, 1.5);
  const freq = Math.round(clamp(asNumber(params.freq, 0), 0, 1));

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

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 打点物理量 ---------- */
    const hz = freq === 1 ? 25 : 50;
    const dotPeriod = 1 / hz;
    const T = 5 * dotPeriod; // 每 5 个点取一个计数点
    const tMax = 6 * T;
    const xAt = (t: number) => v0 * t + 0.5 * a * t * t;
    const x6 = xAt(tMax);
    const segs: number[] = [];
    for (let k = 1; k <= 6; k++) segs.push(v0 * T + a * T * T * (k - 0.5));
    const aMeas =
      (segs[3] + segs[4] + segs[5] - (segs[0] + segs[1] + segs[2])) / (9 * T * T);
    const vk = (k: number) => v0 + a * k * T; // = (s_k + s_{k+1}) / (2T)
    const cycle = tMax + 0.8;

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

    const drawLabel = (
      text: string,
      x: number,
      y: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      sizeOverride?: number,
      mono = false
    ) => {
      const minSize = compact ? 11.5 : 12;
      const size = Math.max(sizeOverride ?? minSize, minSize);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${size}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
      }
      /* HUD 安全区约束：四边 >= 16px，超宽自动省略 */
      const margin = 16;
      const maxW = Math.max(12, width - margin * 2);
      let content = text;
      if (ctx.measureText(content).width > maxW) {
        let lo = 0;
        let hi = content.length;
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2);
          if (ctx.measureText(`${content.slice(0, mid)}…`).width <= maxW) lo = mid;
          else hi = mid - 1;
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

      const padL = compact ? 18 : 30;
      const padR = compact ? 16 : 24;
      const titleSize = compact ? 11.5 : 12.5;
      const titleY = 16 + titleSize / 2 + 2;
      const padT = titleY + titleSize / 2 + (compact ? 10 : 12);
      const padB = compact ? 28 : 34;
      const contentBottom = height - padB;

      const xL = padL;
      const xR = width - padR;
      const usableH = Math.max(80, contentBottom - padT);
      const sceneH = usableH * 0.55;
      const graphTop = padT + sceneH;

      const tt = elapsedRef.current % cycle;
      const tNow = Math.min(tt, tMax);
      const xNow = xAt(tNow);
      const holding = tt > tMax;

      /* ---------- 标题 ---------- */
      drawLabel(
        compact ? '打点纸带 · 逐差法' : '打点纸带 · 逐差法测加速度',
        xL,
        titleY,
        cNeutral,
        false,
        'left',
        titleSize
      );
      drawLabel(
        `a=${a.toFixed(1)} · v₀=${v0.toFixed(2)}`,
        xR,
        titleY,
        cAcc,
        hi('a') || hi('v0'),
        'right',
        titleSize,
        true
      );

      /* ---------- 纸带场景几何 ---------- */
      const tapeH = clamp(sceneH * 0.16, 16, 28);
      const tapeY = padT + sceneH * 0.55;
      const tapeTop = tapeY - tapeH / 2;
      const tapeBottom = tapeY + tapeH / 2;
      const timerW = compact ? 54 : 68;
      const timerH = clamp(sceneH * 0.28, 20, 48);
      const boxTop = tapeTop - 2 - timerH;
      const strikerX = xL + timerW * 0.72;
      const scale = Math.max(8, (xR - strikerX - 12) / Math.max(x6, 1e-6));
      const tapeEndX = clamp(strikerX + xNow * scale + 6, strikerX, xR);
      const sxOf = (xi: number) => strikerX + (xNow - xi) * scale;

      /* ---------- 纸带 ---------- */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.06)';
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.42)' : 'rgba(63,61,56,0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.rect(xL, tapeTop, Math.max(2, tapeEndX - xL), tapeH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* ---------- 点迹（随纸带推进逐步出现） ---------- */
      const xHi = hi('x');
      const dotCount = Math.round(tMax / dotPeriod);
      for (let n = 0; n <= dotCount; n++) {
        const tn = n * dotPeriod;
        if (tn > tNow + 1e-9) break;
        const sx = sxOf(xAt(tn));
        if (sx < strikerX - 1 || sx > xR + 1) continue;
        const isCounting = n % 5 === 0;
        ctx.save();
        if (isCounting) {
          ctx.fillStyle = cNeutral;
          if (dark && xHi) {
            ctx.shadowColor = cNeutral;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(sx, tapeY, xHi ? 4 : 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = cNeutral;
          ctx.beginPath();
          ctx.arc(sx, tapeY, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        if (isCounting) {
          drawLabel(
            `${n / 5}`,
            sx,
            tapeTop - 7,
            cNeutral,
            xHi,
            'center',
            compact ? 11.5 : 12,
            true
          );
        }
      }

      /* ---------- 打点计时器 ---------- */
      const freqHi = hi('freq');
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.07)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = freqHi ? 2.4 : 1.6;
      if (dark && freqHi) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.rect(xL, boxTop, timerW, timerH);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLabel(
        '计时器',
        xL + timerW / 2,
        boxTop + timerH * 0.36,
        cNeutral,
        freqHi,
        'center',
        compact ? 11.5 : 12
      );
      const freqBadgeY = boxTop + 8;
      drawLabel(
        `${hz} Hz · T=${(5 / hz).toFixed(2)}s`,
        xL + timerW + 8,
        freqBadgeY,
        cNeutral,
        freqHi,
        'left',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'freq', x: xL + timerW + 52, y: freqBadgeY, r: 34 });

      /* ---------- 振针（打点频率上下振动） ---------- */
      let down = 0;
      if (!holding && tNow < tMax - 1e-9) {
        const phase = (tNow % dotPeriod) / dotPeriod;
        down = (1 + Math.cos(phase * Math.PI * 2)) / 2;
      }
      const tipY = tapeTop - 3 + down * (tapeH * 0.5 + 3);
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(strikerX, boxTop + timerH - 3);
      ctx.lineTo(strikerX, tipY);
      ctx.stroke();
      if (down > 0.8) {
        ctx.fillStyle = cAcc;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(strikerX, tapeY, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* ---------- 逐段距离 s1..s6（cm） ---------- */
      const segBaseY = tapeBottom + 7;
      for (let k = 1; k <= 6; k++) {
        if (tNow < k * T - 1e-9) break;
        const sx0 = sxOf(xAt((k - 1) * T));
        const sx1 = sxOf(xAt(k * T));
        if (sx1 < strikerX - 1) continue;
        const ax0 = Math.max(sx0, strikerX - 1);
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = xHi ? 2.2 : 1.3;
        if (dark && xHi) {
          ctx.shadowColor = cNeutral;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(ax0, segBaseY);
        ctx.lineTo(sx1, segBaseY);
        ctx.moveTo(ax0, segBaseY - 3);
        ctx.lineTo(ax0, segBaseY + 3);
        ctx.moveTo(sx1, segBaseY - 3);
        ctx.lineTo(sx1, segBaseY + 3);
        ctx.stroke();
        ctx.restore();
        drawLabel(
          `s${SUB_DIGITS[k]}=${(segs[k - 1] * 100).toFixed(1)} cm`,
          (ax0 + sx1) / 2,
          segBaseY + (k % 2 === 1 ? 11 : 25),
          cNeutral,
          xHi,
          'center',
          compact ? 11.5 : 12,
          true
        );
      }
      hitsRef.current.push({
        sym: 'x',
        x: (strikerX + xR) / 2,
        y: segBaseY + 14,
        r: Math.max(40, (xR - strikerX) / 2)
      });

      /* ---------- v-t 图像区 ---------- */
      const headerY = graphTop + 8;
      const tHi = hi('T');
      drawLabel(
        `T = ${T.toFixed(2)} s`,
        xL,
        headerY,
        cNeutral,
        tHi,
        'left',
        titleSize,
        true
      );
      hitsRef.current.push({ sym: 'T', x: xL + 42, y: headerY, r: 30 });
      const aHi = hi('a');
      drawLabel(
        `逐差法 a = ${aMeas.toFixed(2)} m/s²`,
        xR,
        headerY,
        cAcc,
        aHi,
        'right',
        titleSize,
        true
      );
      hitsRef.current.push({ sym: 'a', x: xR - 84, y: headerY, r: 34 });

      const gx0 = xL + (compact ? 36 : 46);
      const gx1 = xR - (compact ? 12 : 18);
      const gy1 = graphTop + (compact ? 26 : 30);
      const gy0 = contentBottom - (compact ? 16 : 20);
      const plotW = Math.max(40, gx1 - gx0);
      const plotH = Math.max(30, gy0 - gy1);
      const vMax = v0 + a * tMax;
      const vTop = Math.max(1, Math.ceil(vMax * 1.12 * 2) / 2);
      const mapT = (t: number) => gx0 + (t / tMax) * plotW;
      const mapV = (v: number) => gy0 - (v / vTop) * plotH;
      const vHi = hi('v');

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1;
      ctx.globalAlpha = dark ? 0.12 : 0.1;
      ctx.beginPath();
      for (let i = 1; i <= 4; i++) {
        const gy = mapV((vTop * i) / 4);
        ctx.moveTo(gx0, gy);
        ctx.lineTo(gx1, gy);
      }
      for (let k = 1; k <= 6; k++) {
        const gx = mapT(k * T);
        ctx.moveTo(gx, gy0);
        ctx.lineTo(gx, gy1);
      }
      ctx.stroke();
      ctx.restore();

      /* 坐标轴 */
      const axisColor = dark ? 'rgba(203,213,225,0.42)' : 'rgba(63,61,56,0.38)';
      arrow(gx0, gy0, gx1, gy0, axisColor, 1.4, 6);
      arrow(gx0, gy0, gx0, gy1, axisColor, 1.4, 6);
      drawLabel('t/s', gx1, gy0 + 12, cNeutral, false, 'right', compact ? 11.5 : 12, true);
      drawLabel(
        'v/(m·s⁻¹)',
        gx0 + 6,
        gy1 - 8,
        cNeutral,
        false,
        'left',
        compact ? 11.5 : 12,
        true
      );
      ctx.save();
      ctx.strokeStyle = axisColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 1; k <= 6; k++) {
        const gx = mapT(k * T);
        ctx.moveTo(gx, gy0);
        ctx.lineTo(gx, gy0 + 4);
      }
      for (let i = 1; i <= 4; i++) {
        const gy = mapV((vTop * i) / 4);
        ctx.moveTo(gx0 - 4, gy);
        ctx.lineTo(gx0, gy);
      }
      ctx.stroke();
      ctx.restore();
      for (let k = 0; k <= 5; k++) {
        drawLabel(
          (k * T).toFixed(2),
          mapT(k * T),
          gy0 + 12,
          cNeutral,
          false,
          'center',
          compact ? 11.5 : 12,
          true
        );
      }
      for (let i = 1; i <= 4; i++) {
        const vv = (vTop * i) / 4;
        drawLabel(
          vv.toFixed(1),
          gx0 - 6,
          mapV(vv),
          cNeutral,
          false,
          'right',
          compact ? 11.5 : 12,
          true
        );
      }

      /* 拟合直线 v = v0 + a·t（随纸带推进生长） */
      const tLineEnd = Math.min(tNow, tMax);
      if (mapT(tLineEnd) - gx0 > 1) {
        ctx.save();
        ctx.strokeStyle = cKin;
        ctx.lineWidth = vHi ? 3 : 2;
        ctx.lineCap = 'round';
        if (dark && vHi) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.moveTo(mapT(0), mapV(v0));
        ctx.lineTo(mapT(tLineEnd), mapV(v0 + a * tLineEnd));
        ctx.stroke();
        ctx.restore();
      }

      /* 数据点 (kT, v_k)，纸带经过计数点 k 后出现 */
      for (let k = 1; k <= 5; k++) {
        if (tNow < k * T - 1e-9) break;
        const px = mapT(k * T);
        const py = mapV(vk(k));
        ctx.save();
        ctx.fillStyle = cKin;
        if (dark && vHi) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(px, py, vHi ? (compact ? 4.2 : 5) : compact ? 3.2 : 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      hitsRef.current.push({
        sym: 'v',
        x: gx0 + plotW / 2,
        y: gy1 + plotH / 2,
        r: Math.max(plotW, plotH) / 2
      });

      /* 截距徽标 v0 */
      const v0Hi = hi('v0');
      const interceptY = mapV(v0) - 12;
      drawLabel(
        `v₀ = ${v0.toFixed(2)} m/s`,
        gx0 + 10,
        interceptY,
        cKin,
        v0Hi,
        'left',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'v0', x: gx0 + 56, y: interceptY, r: 30 });

      /* 斜率徽标 a */
      const slopeY = gy0 - 26;
      drawLabel(
        `a = Δv/Δt = ${a.toFixed(2)} m/s²`,
        gx1 - 4,
        slopeY,
        cAcc,
        aHi,
        'right',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'a', x: gx1 - 84, y: slopeY, r: 34 });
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
  }, [a, v0, freq, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="打点纸带测加速度实验：纸带动画、计数点间距与逐差法、v-t 图像"
      />
    </div>
  );
};

export default ExpTickerTapeLab;
