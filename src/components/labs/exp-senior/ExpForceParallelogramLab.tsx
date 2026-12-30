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
 * 验证力的平行四边形定则实验：F1 / F2 / θ（两弹簧秤拉力夹角）。
 * - 木板白纸场景：固定锚点 G + 橡皮筋 + 结点 O，两弹簧秤拉力 F1 / F2 对称展开
 * - 虚线平行四边形作图，对角线为理论合力 F；单秤实测等效力 F′（1.02F，+1.5° 读数误差）虚线对比
 * - 读数面板：F（理论）/ F′（实测）/ Δ，结论「F 与 F′ 近似重合 → 平行四边形定则成立」
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 F1 / F2 / theta / F / Fp 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ExpForceParallelogramLab: FC<LabRuntimeProps> = ({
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

  const F1 = clamp(asNumber(params.F1, 6), 2, 10);
  const F2 = clamp(asNumber(params.F2, 8), 2, 10);
  const theta = clamp(asNumber(params.theta, 90), 30, 150);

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
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 合成物理量 ---------- */
    const thRad = (theta * Math.PI) / 180;
    const half = thRad / 2;
    const sinH = Math.sin(half);
    const cosH = Math.cos(half);
    const F = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(thRad));
    const Fp = 1.02 * F;
    const delta = Math.abs(Fp - F);
    /* 画布 y 向下：F1 在 +x 上方（-θ/2），F2 在下方（+θ/2）；
       对角线方向即真实合力方向（F1=F2 时恰沿 +x） */
    const diagAng = Math.atan2((F2 - F1) * sinH, (F1 + F2) * cosH);
    const fpAng = diagAng + (1.5 * Math.PI) / 180;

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

      /* ---------- 场景 / 读数面板布局 ---------- */
      const sidePanel = width >= (compact ? 470 : 560);
      const panelW = compact ? 148 : 178;
      const panelH = compact ? 74 : 84;
      let sceneR = xR;
      let sceneB = contentBottom;
      let panelX: number;
      let panelY: number;
      let panelPW: number;
      let panelPH: number;
      if (sidePanel) {
        panelPW = panelW;
        panelX = xR - panelW;
        panelY = padT;
        panelPH = Math.max(60, contentBottom - padT);
        sceneR = panelX - (compact ? 10 : 14);
      } else {
        panelX = xL;
        panelY = contentBottom - panelH;
        panelPW = Math.max(60, xR - xL);
        panelPH = panelH;
        sceneB = panelY - (compact ? 8 : 12);
      }
      const sceneL = xL;
      const sceneT = padT;
      const sceneW = Math.max(80, sceneR - sceneL);
      const sceneH = Math.max(80, sceneB - sceneT);

      /* ---------- 标题 ---------- */
      drawLabel('验证力的平行四边形定则', xL, titleY, cNeutral, false, 'left', titleSize);
      drawLabel(
        `θ = ${theta.toFixed(0)}° · F = ${F.toFixed(1)} N`,
        xR,
        titleY,
        cForce,
        false,
        'right',
        titleSize,
        true
      );

      /* ---------- 木板 / 白纸 ---------- */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.05)' : 'rgba(255,255,255,0.66)';
      ctx.strokeStyle = dark ? 'rgba(196,193,184,0.16)' : 'rgba(63,62,58,0.14)';
      ctx.lineWidth = 1;
      ctx.fillRect(sceneL, sceneT, sceneW, sceneH);
      ctx.strokeRect(sceneL, sceneT, sceneW, sceneH);
      ctx.restore();

      /* ---------- 呼吸动画与结点抖动（确定性） ---------- */
      const t = elapsedRef.current;
      const breath = 1 + 0.015 * Math.sin((2 * Math.PI * t) / 3);
      const ox0 = sceneL + sceneW * 0.38;
      const oy0 = sceneT + sceneH * 0.5;
      const ox = ox0 + 0.5 * Math.sin((2 * Math.PI * t) / 1.7);
      const oy = oy0 + 0.5 * Math.sin((2 * Math.PI * t) / 2.3 + 1.1);

      /* ---------- 自适应 N→px 比例（含呼吸峰值余量） ---------- */
      const mX = compact ? 26 : 34;
      const mY = compact ? 24 : 30;
      const availX = Math.max(20, sceneR - ox0 - mX);
      const availUp = Math.max(16, oy0 - sceneT - mY);
      const availDown = Math.max(16, sceneB - oy0 - mY);
      const worst = 1.015;
      const scale = clamp(
        Math.min(
          availX / Math.max(1e-6, Fp * worst),
          availX / Math.max(1e-6, F1 * cosH * worst),
          availX / Math.max(1e-6, F2 * cosH * worst),
          availUp / Math.max(1e-6, F1 * sinH * worst),
          availDown / Math.max(1e-6, F2 * sinH * worst)
        ),
        2.5,
        34
      );

      const L1 = F1 * scale * breath;
      const L2 = F2 * scale * breath;
      const LF = F * scale * breath;
      const LFp = Fp * scale * breath;
      const a1 = -half;
      const a2 = half;
      const tip1x = ox + L1 * Math.cos(a1);
      const tip1y = oy + L1 * Math.sin(a1);
      const tip2x = ox + L2 * Math.cos(a2);
      const tip2y = oy + L2 * Math.sin(a2);
      const cornerX = ox + LF * Math.cos(diagAng);
      const cornerY = oy + LF * Math.sin(diagAng);
      const fpTipX = ox + LFp * Math.cos(fpAng);
      const fpTipY = oy + LFp * Math.sin(fpAng);
      const dashOff = -((t * 9) % 14);

      /* ---------- 固定锚点 G 与橡皮筋 ---------- */
      const gx = sceneL + clamp(sceneW * 0.05, 6, 16);
      const gy = oy0;
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 14);
      ctx.lineTo(gx, gy + 14);
      ctx.stroke();
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = -12; k <= 10; k += 6) {
        ctx.moveTo(gx, gy + k);
        ctx.lineTo(gx - 5, gy + k + 5);
      }
      ctx.stroke();
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(ox - 3, oy);
      ctx.stroke();
      ctx.restore();
      drawLabel('G', gx, gy + 24, cNeutral, false, 'center', compact ? 11.5 : 12, true);

      /* ---------- 夹角圆弧 θ ---------- */
      const thetaHi = hi('theta');
      const rArc = Math.min(
        clamp(Math.min(L1, L2) * 0.3, 12, 32),
        Math.min(L1, L2) * 0.6
      );
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = thetaHi ? 2.4 : 1.5;
      if (thetaHi && dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.arc(ox, oy, rArc, a1, a2);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        `θ=${theta.toFixed(0)}°`,
        ox + rArc + 15,
        oy - 7,
        cNeutral,
        thetaHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'theta', x: ox + rArc * 0.9, y: oy, r: 20 });

      /* ---------- 虚线平行四边形作图 ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 4]);
      ctx.lineDashOffset = dashOff;
      ctx.beginPath();
      ctx.moveTo(tip1x, tip1y);
      ctx.lineTo(cornerX, cornerY);
      ctx.moveTo(tip2x, tip2y);
      ctx.lineTo(cornerX, cornerY);
      ctx.stroke();
      ctx.restore();

      /* ---------- 两弹簧秤拉力 F1 / F2 ---------- */
      const f1Hi = hi('F1');
      const f2Hi = hi('F2');
      ctx.save();
      if (f1Hi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      arrow(ox, oy, tip1x, tip1y, cForce, f1Hi ? 3.2 : 2.2, 7);
      ctx.restore();
      ctx.save();
      if (f2Hi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      arrow(ox, oy, tip2x, tip2y, cForce, f2Hi ? 3.2 : 2.2, 7);
      ctx.restore();

      /* ---------- 弹簧秤镜筒（沿力方向的小矩形） ---------- */
      const barrel = (ang: number, len: number, emphasized: boolean) => {
        if (len < 28) return;
        const bl = clamp(len * 0.3, 14, Math.min(30, len - 14));
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        ctx.fillStyle = dark ? 'rgba(14,19,17,0.92)' : 'rgba(255,255,255,0.94)';
        ctx.strokeStyle = emphasized
          ? cForce
          : dark
            ? 'rgba(196,193,184,0.7)'
            : 'rgba(63,62,58,0.65)';
        ctx.lineWidth = emphasized ? 1.8 : 1.2;
        if (emphasized && dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.rect(10, -4.5, bl, 9);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let k = 1; k <= 3; k++) {
          const tx = 10 + (bl * k) / 4;
          ctx.moveTo(tx, -4.5);
          ctx.lineTo(tx, -1.5);
        }
        ctx.stroke();
        ctx.restore();
      };
      barrel(a1, L1, f1Hi);
      barrel(a2, L2, f2Hi);

      drawLabel(
        `F₁=${F1.toFixed(1)} N`,
        tip1x + 4,
        tip1y - 12,
        cForce,
        f1Hi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      drawLabel(
        `F₂=${F2.toFixed(1)} N`,
        tip2x + 4,
        tip2y + 13,
        cForce,
        f2Hi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'F1', x: (ox + tip1x) / 2, y: (oy + tip1y) / 2, r: 22 });
      hitsRef.current.push({ sym: 'F2', x: (ox + tip2x) / 2, y: (oy + tip2y) / 2, r: 22 });

      /* ---------- 理论合力 F（对角线，粗实线） ---------- */
      const fHi = hi('F');
      ctx.save();
      if (fHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      arrow(ox, oy, cornerX, cornerY, cForce, fHi ? 4 : 3, 8);
      ctx.restore();
      const fLabelDy = diagAng >= 0 ? -13 : 15;
      drawLabel(
        `F=${F.toFixed(1)} N`,
        cornerX + 10 * Math.cos(diagAng),
        cornerY + 10 * Math.sin(diagAng) + fLabelDy,
        cForce,
        fHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'F', x: (ox + cornerX) / 2, y: (oy + cornerY) / 2, r: 22 });

      /* ---------- 实测等效力 F′（虚线，1.02F，+1.5°） ---------- */
      const fpHi = hi('Fp');
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.setLineDash([7, 4]);
      ctx.lineDashOffset = dashOff;
      if (fpHi && dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 12;
      }
      arrow(ox, oy, fpTipX, fpTipY, cForce, fpHi ? 3 : 2, 7);
      ctx.restore();
      drawLabel(
        `F′=${Fp.toFixed(1)} N`,
        fpTipX + 10 * Math.cos(fpAng),
        fpTipY + 10 * Math.sin(fpAng) + 13,
        cForce,
        fpHi,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'Fp', x: (ox + fpTipX) / 2, y: (oy + fpTipY) / 2, r: 22 });

      /* ---------- 结点 O ---------- */
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel('O', ox - 11, oy - 11, cNeutral, false, 'center', compact ? 11.5 : 12, true);

      /* ---------- 读数面板 ---------- */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.06)' : 'rgba(63,62,58,0.05)';
      ctx.strokeStyle = dark ? 'rgba(196,193,184,0.16)' : 'rgba(63,62,58,0.14)';
      ctx.lineWidth = 1;
      ctx.fillRect(panelX, panelY, panelPW, panelPH);
      ctx.strokeRect(panelX, panelY, panelPW, panelPH);
      ctx.restore();

      const rowSize = compact ? 11.5 : 12;
      const lx = panelX + 12;
      const fRow = `F = ${F.toFixed(1)} N（理论）`;
      const fpRow = `F′ = ${Fp.toFixed(1)} N（实测）`;
      const dRow = `Δ = ${delta.toFixed(2)} N`;
      if (sidePanel) {
        let ry = panelY + 18;
        drawLabel('测量结果', lx, ry, cNeutral, false, 'left', titleSize);
        ry += compact ? 20 : 24;
        drawLabel(fRow, lx, ry, cForce, fHi, 'left', rowSize, true);
        ry += compact ? 17 : 19;
        drawLabel(fpRow, lx, ry, cForce, fpHi, 'left', rowSize, true);
        ry += compact ? 17 : 19;
        drawLabel(dRow, lx, ry, cNeutral, fpHi, 'left', rowSize, true);
        ry += compact ? 24 : 28;
        drawLabel('F 与 F′ 近似重合', lx, ry, cNeutral, false, 'left', rowSize);
        ry += compact ? 16 : 18;
        drawLabel('→ 平行四边形定则成立', lx, ry, cNeutral, false, 'left', rowSize);
      } else {
        drawLabel('测量结果', lx, panelY + 13, cNeutral, false, 'left', titleSize);
        drawLabel(fRow, lx, panelY + 31, cForce, fHi, 'left', rowSize, true);
        drawLabel(fpRow, lx, panelY + 48, cForce, fpHi, 'left', rowSize, true);
        drawLabel(dRow, lx, panelY + 65, cNeutral, fpHi, 'left', rowSize, true);
        const noteX = panelX + panelPW * 0.52;
        drawLabel('F 与 F′ 近似重合', noteX, panelY + 34, cNeutral, false, 'left', rowSize);
        drawLabel('→ 平行四边形定则成立', noteX, panelY + 52, cNeutral, false, 'left', rowSize);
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
  }, [F1, F2, theta, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="验证力的平行四边形定则实验：结点 O、两弹簧秤拉力 F1 F2、理论合力 F 与实测等效力 F′ 对比"
      />
    </div>
  );
};

export default ExpForceParallelogramLab;
