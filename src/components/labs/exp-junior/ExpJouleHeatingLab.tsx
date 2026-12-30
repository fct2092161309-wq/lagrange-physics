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
 * 焦耳定律 U 形管实验
 * 参数：I（电流 A）、R1 / R2（电阻 Ω）、mode（0 串联比 R / 1 并联比 I）
 * 悬停符号：I / R1 / R2 / Q1 / Q2 / t / mode
 * 物理关系：Q = I²Rt；串联 I1=I2，Q1/Q2=R1/R2；并联 U 相同，Q1/Q2=R2/R1。
 */
export const ExpJouleHeatingLab: FC<LabRuntimeProps> = ({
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

  const I = clamp(asNumber(params.I, 1.5), 0.5, 2.5);
  const R1 = clamp(asNumber(params.R1, 5), 5, 20);
  const R2 = clamp(asNumber(params.R2, 10), 5, 20);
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
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const series = mode === 0;
    const I1 = series ? I : (I * R2) / (R1 + R2);
    const I2 = series ? I : (I * R1) / (R1 + R2);
    const Q1 = I1 * I1 * R1;
    const Q2 = I2 * I2 * R2;
    const ratio = Q1 / Math.max(Q2, 1e-6);
    const maxQ = Math.max(Q1, Q2, 1e-6);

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

    const drawDoubleArrow = (
      x: number,
      y1: number,
      y2: number,
      color: string,
      lw: number
    ) => {
      const top = Math.min(y1, y2);
      const bot = Math.max(y1, y2);
      drawLine(x, top, x, bot, color, lw, false, 0.85);
      [top, bot].forEach((yy, idx) => {
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        const dir = idx === 0 ? 1 : -1;
        ctx.moveTo(x, yy);
        ctx.lineTo(x - 5, yy + 7 * dir);
        ctx.lineTo(x + 5, yy + 7 * dir);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    };

    const drawUTube = (
      cx: number,
      tubeTop: number,
      tubeBottom: number,
      baselineY: number,
      dh: number,
      color: string,
      sym: string,
      title: string,
      reading: string
    ) => {
      const half = 11;
      const xL = cx - half;
      const xR = cx + half;
      const yL = baselineY + dh / 2;
      const yR = baselineY - dh / 2;

      /* 玻璃管外轮廓 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(xL, tubeTop);
      ctx.lineTo(xL, tubeBottom - 12);
      ctx.quadraticCurveTo(xL, tubeBottom, xL + 12, tubeBottom);
      ctx.lineTo(xR - 12, tubeBottom);
      ctx.quadraticCurveTo(xR, tubeBottom, xR, tubeBottom - 12);
      ctx.lineTo(xR, tubeTop);
      ctx.stroke();
      ctx.restore();

      /* 液体柱：左臂液面较低，右臂液面较高 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(118,179,157,0.48)' : 'rgba(30,111,92,0.32)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(xL - 6, yL);
      ctx.lineTo(xL - 6, tubeBottom - 6);
      ctx.quadraticCurveTo(xL - 6, tubeBottom - 6, xL + 2, tubeBottom - 6);
      ctx.lineTo(xR - 2, tubeBottom - 6);
      ctx.quadraticCurveTo(xR + 6, tubeBottom - 6, xR + 6, tubeBottom - 6);
      ctx.lineTo(xR + 6, yR);
      ctx.lineTo(xR - 6, yR);
      ctx.lineTo(xR - 6, tubeBottom - 13);
      ctx.lineTo(xL + 6, tubeBottom - 13);
      ctx.lineTo(xL + 6, yL);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      /* 液面线 */
      drawLine(xL - 6, yL, xL + 6, yL, cField, 1.5, false, 0.95);
      drawLine(xR - 6, yR, xR + 6, yR, cField, 1.5, false, 0.95);
      drawLine(cx - half - 8, baselineY, cx + half + 12, baselineY, cNeutral, 1, true, 0.32);

      const arrowX = xR + 17;
      if (dh > 3) {
        drawDoubleArrow(arrowX, yR, yL, hi(sym) ? cForce : cEnergy, 1.4);
      }
      drawLabel(
        reading,
        cx,
        tubeTop - 10,
        hi(sym) ? cForce : color,
        hi(sym),
        'center',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      drawLabel(
        title,
        arrowX + 2,
        baselineY,
        hi(sym) ? cForce : color,
        hi(sym),
        'left',
        'middle',
        compact ? 9 : 10,
        true
      );
      hitsRef.current.push({ sym, x: cx, y: baselineY, r: 30 });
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
        '焦耳定律：探究电流产生的热量',
        margin,
        titleY,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );
      drawLabel(
        series ? '串联：比电阻 R' : '并联：比电流 I',
        width - margin,
        titleY,
        hi('mode') ? cForce : cAcc,
        hi('mode'),
        'right',
        'middle',
        minFont
      );
      hitsRef.current.push({ sym: 'mode', x: width - margin - 48, y: titleY, r: 38 });

      const boxW = clamp(width * 0.215, 78, 142);
      const boxH = clamp(panelH * 0.26, 42, 84);
      const boxTop = panelTop + panelH * 0.43;
      const boxBottom = boxTop + boxH;
      const centers = [width * 0.27, width * 0.73];
      const tubeTop = panelTop + panelH * 0.07;
      const tubeBottom = boxTop - 6;
      const armH = Math.max(34, tubeBottom - tubeTop);
      const baselineY = tubeTop + armH * 0.5;
      const maxDH = armH * 0.56;
      const tDisplay = active && isPlaying ? elapsedRef.current : Math.max(elapsedRef.current, 8);
      const rise = 1 - Math.exp(-Math.max(0, tDisplay) / 3.6);
      const maxDHNow = maxDH * rise;
      const dh1 = (maxDHNow * Q1) / maxQ;
      const dh2 = (maxDHNow * Q2) / maxQ;

      const drawBox = (
        cx: number,
        qValue: number,
        sym: string,
        label: string,
        coilColor: string
      ) => {
        const bx = cx - boxW / 2;

        /* 盒内热空气微暖色 */
        ctx.save();
        const heatAlpha = 0.04 + 0.12 * rise * (qValue / maxQ);
        ctx.fillStyle = dark
          ? `rgba(165,148,200,${heatAlpha})`
          : `rgba(99,74,140,${heatAlpha * 0.8})`;
        ctx.strokeStyle = hi(sym) ? cForce : cNeutral;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(bx, boxTop, boxW, boxH, 7);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* 接线柱 */
        const terminals = [bx + boxW * 0.24, bx + boxW * 0.76];
        terminals.forEach((tx) => {
          ctx.save();
          ctx.fillStyle = cAcc;
          ctx.beginPath();
          ctx.arc(tx, boxBottom, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        /* 电阻丝线圈 */
        const coilW = boxW * 0.56;
        const coilX = cx - coilW / 2;
        const coilY = boxTop + boxH * 0.48;
        ctx.save();
        ctx.strokeStyle = hi(sym) ? cForce : coilColor;
        ctx.lineWidth = 2.1;
        ctx.lineJoin = 'round';
        if (dark) {
          ctx.shadowColor = coilColor;
          ctx.shadowBlur = 5;
        }
        ctx.beginPath();
        const turns = 7;
        for (let k = 0; k <= turns * 2; k++) {
          const px = coilX + (coilW * k) / (turns * 2);
          const py = coilY + (k % 2 === 0 ? -7 : 7);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();

        drawLabel(
          label,
          cx,
          boxTop + boxH * 0.8,
          hi(sym) ? cForce : coilColor,
          hi(sym),
          'center',
          'middle',
          compact ? 9.5 : 11,
          true
        );
        hitsRef.current.push({ sym, x: cx, y: boxTop + boxH * 0.48, r: 30 });
      };

      /* 两个密闭盒与 U 形管 */
      drawBox(centers[0], Q1, 'R1', `R1=${R1.toFixed(0)}Ω`, cKin);
      drawBox(centers[1], Q2, 'R2', `R2=${R2.toFixed(0)}Ω`, cAcc);

      drawUTube(
        centers[0],
        tubeTop,
        tubeBottom,
        baselineY,
        dh1,
        cEnergy,
        'Q1',
        `Q1=${Q1.toFixed(2)}`,
        `Δh1=${dh1.toFixed(1)}`
      );
      drawUTube(
        centers[1],
        tubeTop,
        tubeBottom,
        baselineY,
        dh2,
        cEnergy,
        'Q2',
        `Q2=${Q2.toFixed(2)}`,
        `Δh2=${dh2.toFixed(1)}`
      );

      /* 盒顶与 U 形管连接颈 */
      centers.forEach((cx) => {
        drawLine(cx, tubeBottom, cx, boxTop, cNeutral, 3, false, 0.55);
      });

      /* 底部小电路示意 */
      const stripY = boxBottom + Math.max(22, (panelBottom - boxBottom) * 0.48);
      const circuitColor = cAcc;
      if (series) {
        const lx = width * 0.24;
        const rx = width * 0.76;
        drawLine(lx, stripY, rx, stripY, circuitColor, 1.6, false, 0.78);
        /* 电池 */
        ctx.save();
        ctx.fillStyle = dark ? '#09090B' : '#FFFFFF';
        ctx.fillRect(lx - 12, stripY - 12, 24, 24);
        ctx.strokeStyle = cAcc;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(lx - 5, stripY - 10);
        ctx.lineTo(lx - 5, stripY + 10);
        ctx.moveTo(lx + 4, stripY - 5);
        ctx.lineTo(lx + 4, stripY + 5);
        ctx.stroke();
        ctx.restore();
        drawLabel('串联', width * 0.86, stripY, cNeutral, false, 'left', 'middle', compact ? 9 : 10, false);
      } else {
        const jx1 = width * 0.32;
        const jx2 = width * 0.64;
        const yUp = stripY - 10;
        const yDn = stripY + 10;
        drawLine(width * 0.24, stripY, jx1, stripY, circuitColor, 1.5, false, 0.78);
        drawLine(jx1, yUp, jx1, yDn, circuitColor, 1.5, false, 0.78);
        drawLine(jx1, yUp, jx2, yUp, circuitColor, 1.5, false, 0.78);
        drawLine(jx1, yDn, jx2, yDn, circuitColor, 1.5, false, 0.78);
        drawLine(jx2, yUp, jx2, yDn, circuitColor, 1.5, false, 0.78);
        drawLine(jx2, stripY, width * 0.76, stripY, circuitColor, 1.5, false, 0.78);
        /* 电池 */
        ctx.save();
        ctx.fillStyle = dark ? '#09090B' : '#FFFFFF';
        ctx.fillRect(width * 0.24 - 12, stripY - 12, 24, 24);
        ctx.strokeStyle = cAcc;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(width * 0.24 - 5, stripY - 10);
        ctx.lineTo(width * 0.24 - 5, stripY + 10);
        ctx.moveTo(width * 0.24 + 4, stripY - 5);
        ctx.lineTo(width * 0.24 + 4, stripY + 5);
        ctx.stroke();
        ctx.restore();
        drawLabel('并联', width * 0.86, stripY, cNeutral, false, 'left', 'middle', compact ? 9 : 10, false);
      }

      /* 时间标记 */
      const tX = width * 0.5;
      drawLabel(
        `t=${tDisplay.toFixed(1)}s`,
        tX,
        panelTop + 4,
        hi('t') ? cForce : cNeutral,
        hi('t'),
        'center',
        'middle',
        compact ? 9 : 10,
        true
      );
      hitsRef.current.push({ sym: 't', x: tX, y: panelTop + 4, r: 24 });

      /* 底部结论 */
      const hudY1 = height - hudH + (compact ? 12 : 14);
      const hudY2 = hudY1 + minFont * 1.5;
      drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
      drawLabel(
        `I=${I.toFixed(1)} A   R1=${R1.toFixed(0)}Ω   R2=${R2.toFixed(0)}Ω   Q1/Q2=${ratio.toFixed(2)}`,
        margin,
        hudY1,
        hi('I') || hi('Q1') || hi('Q2') ? cForce : cEnergy,
        hi('I') || hi('Q1') || hi('Q2'),
        'left',
        'middle',
        minFont,
        true
      );
      drawLabel(
        series
          ? `串联：I1=I2=${I1.toFixed(2)}A，Q∝R → Q1/Q2=R1/R2`
          : `并联：I1=${I1.toFixed(2)}A，I2=${I2.toFixed(2)}A，Q∝1/R → Q1/Q2=R2/R1`,
        margin,
        hudY2,
        cNeutral,
        false,
        'left',
        'middle',
        Math.max(9.5, minFont - 1),
        false
      );
      hitsRef.current.push({ sym: 'I', x: margin + 20, y: hudY1, r: 24 });
      hitsRef.current.push({ sym: 'Q1', x: margin + 225, y: hudY1, r: 26 });
      hitsRef.current.push({ sym: 'Q2', x: margin + 250, y: hudY1, r: 26 });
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
    I,
    R1,
    R2,
    mode,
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
        aria-label="焦耳定律 U 形管实验：电流、电阻、串联与并联模式以及液面高度差"
      />
    </div>
  );
};

export default ExpJouleHeatingLab;
