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
 * 天平 + 量筒测固体密度
 * 参数：mass（质量 g）、vol0（量筒初读数 mL）、volAdd（物体排开水体积 mL）、
 * readErr（0 平视 / 1 俯视 / 2 仰视）
 * 悬停符号：m / V0 / Vd / err / V / rho
 * 物理关系：V = V2 - V0，ρ = m / V；俯视末读数偏大 2 mL、仰视偏小 2 mL。
 */
export const ExpDensityMeasureLab: FC<LabRuntimeProps> = ({
  params,
  surface,
  highlightedSymbol,
  onHoverSymbol,
  compact = false
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);

  const mass = clamp(asNumber(params.mass, 54), 20, 200);
  const vol0 = clamp(asNumber(params.vol0, 40), 20, 60);
  const volAdd = clamp(asNumber(params.volAdd, 20), 10, 80);
  const readErr = Math.round(clamp(asNumber(params.readErr, 0), 0, 2));

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cEnergy = semanticColor('energy', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;

    const bias = readErr === 1 ? 2 : readErr === 2 ? -2 : 0;
    const Vread = Math.max(1, volAdd + bias);
    const rhoRead = mass / Vread;
    const rhoTrue = mass / volAdd;
    const errText =
      readErr === 0
        ? '平视：读数准确'
        : readErr === 1
          ? '俯视：末读数偏大'
          : '仰视：末读数偏小';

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
      const panelH = Math.max(100, panelBottom - panelTop);

      /* 背景网格 */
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
        '天平 + 量筒测固体密度',
        margin,
        titleY,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );
      drawLabel(
        errText,
        width - margin,
        titleY,
        hi('err') ? cForce : cAcc,
        hi('err'),
        'right',
        'middle',
        minFont
      );

      const dividerX = width * 0.45;
      drawLine(dividerX, panelTop + 4, dividerX, panelBottom - 4, cNeutral, 1, true, 0.22);

      /* ---------------- 左侧：托盘天平 ---------------- */
      const leftPad = margin;
      const leftW = dividerX - leftPad;
      const cx = leftPad + leftW * 0.5;
      const baseY = panelBottom - 4;
      const colTop = panelTop + panelH * 0.19;
      const beamY = panelTop + panelH * 0.44;
      const beamHalf = Math.min(leftW * 0.31, panelH * 0.38);
      const panY = beamY + panelH * 0.20;
      const panW = Math.max(34, beamHalf * 0.62);

      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.14)' : 'rgba(63,62,58,0.08)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - leftW * 0.27, baseY);
      ctx.lineTo(cx + leftW * 0.27, baseY);
      ctx.lineTo(cx + leftW * 0.21, baseY - 12);
      ctx.lineTo(cx - leftW * 0.21, baseY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawLine(cx, baseY - 12, cx, colTop, cNeutral, 3, false, 0.85);
      drawLine(cx - 8, baseY - 12, cx + 8, baseY - 12, cNeutral, 2, false, 0.75);
      drawLine(cx - beamHalf, beamY, cx + beamHalf, beamY, cNeutral, 3.2, false, 0.9);
      drawLine(cx - 5, beamY, cx, beamY - 12, cNeutral, 1.4, false, 0.75);
      drawLine(cx + 5, beamY, cx, beamY - 12, cNeutral, 1.4, false, 0.75);
      drawLine(cx, beamY + 4, cx, beamY + 18, cNeutral, 1.6, false, 0.7);

      /* 吊盘 */
      const panXs = [cx - beamHalf, cx + beamHalf];
      panXs.forEach((px) => {
        drawLine(px, beamY, px - panW * 0.34, panY, cNeutral, 1.1, false, 0.7);
        drawLine(px, beamY, px + panW * 0.34, panY, cNeutral, 1.1, false, 0.7);
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(196,193,184,0.13)' : 'rgba(63,62,58,0.07)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(px, panY, panW, Math.max(4, panW * 0.17), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      /* 左盘待测物块 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(127,168,206,0.32)' : 'rgba(35,90,140,0.22)';
      ctx.strokeStyle = cKin;
      ctx.lineWidth = 1.6;
      const bx = cx - beamHalf - 15;
      const bw = 30;
      const bh = Math.min(28, 12 + mass * 0.08);
      ctx.beginPath();
      ctx.roundRect(bx, panY - bh - 2, bw, bh, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 右盘砝码 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(200,168,107,0.26)' : 'rgba(154,107,31,0.18)';
      ctx.strokeStyle = cAcc;
      ctx.lineWidth = 1.4;
      [0, 1].forEach((i) => {
        const w = 18 - i * 4;
        const h = 12 - i * 3;
        const wx = cx + beamHalf - 20 + i * 20;
        ctx.beginPath();
        ctx.roundRect(wx, panY - h - 2, w, h, 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();

      const massLabelY = Math.min(panelBottom - 10, baseY + 14);
      drawLabel(
        `m = ${mass.toFixed(1)} g`,
        cx,
        massLabelY,
        hi('m') ? cForce : cEnergy,
        hi('m'),
        'center',
        'middle',
        minFont,
        true
      );
      hitsRef.current.push({ sym: 'm', x: cx, y: massLabelY, r: 34 });

      /* ---------------- 右侧：量筒 ---------------- */
      const avail = width - dividerX - margin;
      const cylW = Math.min(compact ? 66 : 84, Math.max(46, avail * 0.27));
      const cylHalf = cylW / 2;
      const cx2 = dividerX + avail * 0.25 + cylHalf * 0.15;
      const topY = panelTop + 6;
      const bottomY = panelBottom - 4;
      const cylH = Math.max(80, bottomY - topY);
      const maxVol = 150;
      const innerPad = 8;
      const levelOf = (v: number) =>
        bottomY - innerPad - (clamp(v, 0, maxVol) / maxVol) * (cylH - innerPad * 2);
      const level0 = levelOf(vol0);
      const level2 = levelOf(vol0 + Vread);
      const trueLevel2 = levelOf(vol0 + volAdd);

      /* 量筒玻璃体 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(127,168,206,0.05)' : 'rgba(35,90,140,0.035)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx2 - cylHalf, topY, cylW, cylH, 7);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 水 */
      const waterTop = level2;
      ctx.save();
      const grad = ctx.createLinearGradient(0, waterTop, 0, bottomY);
      grad.addColorStop(0, dark ? 'rgba(127,168,206,0.42)' : 'rgba(35,90,140,0.28)');
      grad.addColorStop(1, dark ? 'rgba(127,168,206,0.24)' : 'rgba(35,90,140,0.16)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(
        cx2 - cylHalf + 3,
        waterTop,
        cylW - 6,
        Math.max(0, bottomY - 4 - waterTop),
        5
      );
      ctx.fill();
      ctx.restore();

      /* 待测物块沉在量筒底部 */
      const objH = clamp(volAdd * ((cylH - innerPad * 2) / maxVol) * 0.78, 10, cylH * 0.34);
      const objW = Math.max(18, cylW * 0.48);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.28)' : 'rgba(63,62,58,0.2)';
      ctx.strokeStyle = hi('Vd') ? cForce : cNeutral;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx2 - objW / 2, bottomY - innerPad - objH, objW, objH, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 刻度线 */
      for (let v = 0; v <= maxVol; v += 10) {
        const ty = levelOf(v);
        const major = v % 30 === 0;
        drawLine(
          cx2 - cylHalf + 4,
          ty,
          cx2 - cylHalf + (major ? 14 : 9),
          ty,
          cNeutral,
          major ? 1.3 : 1,
          false,
          major ? 0.65 : 0.35
        );
        if (major && !compact) {
          drawLabel(
            String(v),
            cx2 - cylHalf - 4,
            ty,
            cNeutral,
            false,
            'right',
            'middle',
            Math.max(9.5, minFont - 1.5),
            true
          );
        }
      }

      /* 初读数、末读数与真实末读数参考线 */
      drawLine(cx2 - cylHalf - 3, level0, cx2 + cylHalf + 2, level0, cNeutral, 1.2, true, 0.55);
      drawLine(
        cx2 - cylHalf - 3,
        trueLevel2,
        cx2 + cylHalf + 2,
        trueLevel2,
        cKin,
        1.1,
        true,
        0.38
      );
      drawLine(cx2 - cylHalf - 3, level2, cx2 + cylHalf + 4, level2, cKin, 1.8, false, 0.9);

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx2, level2, cylHalf - 4, 2.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = dark ? 'rgba(127,168,206,0.82)' : 'rgba(35,90,140,0.72)';
      ctx.fill();
      ctx.restore();

      drawLabel(
        `V₀=${vol0.toFixed(0)}mL`,
        cx2 - cylHalf - 5,
        level0 + (level0 > panelTop + panelH * 0.7 ? 11 : -11),
        hi('V0') ? cForce : cNeutral,
        hi('V0'),
        'right',
        'middle',
        Math.max(9.5, minFont - 1.5),
        true
      );
      hitsRef.current.push({
        sym: 'V0',
        x: cx2 - cylHalf - 28,
        y: level0,
        r: 24
      });

      drawLabel(
        `Vd=${volAdd.toFixed(0)}mL`,
        cx2,
        level2 - 12,
        hi('Vd') ? cForce : cKin,
        hi('Vd'),
        'center',
        'middle',
        Math.max(9.5, minFont - 0.5),
        true
      );
      hitsRef.current.push({ sym: 'Vd', x: cx2, y: level2 - 12, r: 28 });

      /* 视线与眼睛 */
      const eyeX = cx2 + cylHalf + Math.min(72, avail * 0.28);
      const eyeY =
        readErr === 0 ? level2 : readErr === 1 ? level2 - Math.min(42, cylH * 0.18) : level2 + Math.min(42, cylH * 0.18);
      const targetX = cx2 + cylHalf - 3;
      drawLine(eyeX - 8, eyeY, targetX, level2, hi('err') ? cForce : cAcc, 1.4, true, 0.8);

      ctx.save();
      ctx.strokeStyle = hi('err') ? cForce : cAcc;
      ctx.fillStyle = dark ? '#09090B' : '#FFFFFF';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = hi('err') ? cForce : cAcc;
      ctx.fill();
      ctx.restore();

      const errShort = readErr === 0 ? '平视' : readErr === 2 ? '仰视' : '俯视';
      drawLabel(
        errShort,
        eyeX,
        eyeY - 19,
        hi('err') ? cForce : cAcc,
        hi('err'),
        'center',
        'middle',
        Math.max(9.5, minFont - 1),
        true
      );
      hitsRef.current.push({ sym: 'err', x: eyeX, y: eyeY, r: 24 });

      /* 量筒读数 */
      drawLabel(
        `V₂读=${(vol0 + Vread).toFixed(1)}mL`,
        cx2,
        topY + 15,
        hi('V') ? cForce : cKin,
        hi('V'),
        'center',
        'middle',
        Math.max(9.5, minFont - 0.5),
        true
      );

      /* ---------------- 底部结果 ---------------- */
      const hudY1 = height - hudH + (compact ? 12 : 14);
      const hudY2 = hudY1 + minFont * 1.5;
      drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
      drawLabel(
        `V = ${Vread.toFixed(1)} mL    ρ测 = ${rhoRead.toFixed(2)} g/cm³`,
        margin,
        hudY1,
        hi('rho') || hi('V') ? cForce : cEnergy,
        hi('rho') || hi('V'),
        'left',
        'middle',
        minFont,
        true
      );
      drawLabel(
        `V₀=${vol0.toFixed(0)}mL  Vd=${volAdd.toFixed(0)}mL  ρ真=${rhoTrue.toFixed(2)} g/cm³  ${errText}`,
        margin,
        hudY2,
        cNeutral,
        false,
        'left',
        'middle',
        Math.max(9.5, minFont - 1),
        false
      );
      hitsRef.current.push({ sym: 'V', x: margin + 48, y: hudY1, r: 26 });
      hitsRef.current.push({ sym: 'rho', x: margin + 160, y: hudY1, r: 30 });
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
        draw();
      }
    };

    const onLeave = () => {
      canvas.style.cursor = 'default';
      if (hoverRef.current !== null) {
        hoverRef.current = null;
        onHoverSymbol?.(null);
        draw();
      }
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

    return () => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [mass, vol0, volAdd, readErr, surface, highlightedSymbol, onHoverSymbol, compact]);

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
        aria-label="天平与量筒测固体密度实验：质量、量筒初读数、排水体积与视线读数误差"
      />
    </div>
  );
};

export default ExpDensityMeasureLab;
