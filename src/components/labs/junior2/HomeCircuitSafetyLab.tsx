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
 * 家庭电路与测电笔故障诊断实验
 * 参数：loadCount（并联灯数）、fault（0 正常 / 1 零线断路 / 2 短路）
 * 悬停符号：U / I / P
 * - 火线 L、零线 N、地线 PE 三线；开关控火线；测电笔氖管亮灭；短路/断路故障现象
 */
export const HomeCircuitSafetyLab: FC<LabRuntimeProps> = ({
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

  const loadCount = Math.round(clamp(asNumber(params.loadCount, 2), 1, 6));
  const fault = Math.round(clamp(asNumber(params.fault, 0), 0, 2));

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

    const minFont = compact ? 10.5 : 12;
    const margin = compact ? 10 : 14;

    const U = 220;
    const P_LAMP = 60;
    const R_SHORT = 1;
    const normalP = loadCount * P_LAMP;
    const normalI = normalP / U;
    const I_now = fault === 0 ? normalI : fault === 1 ? 0 : U / R_SHORT;
    const P_now = fault === 0 ? normalP : fault === 1 ? 0 : U * (U / R_SHORT);
    const lampsLit = fault === 0;
    const livePenLit = true;
    const neutralPenLit = fault === 1 || fault === 2;

    const formatPower = (p: number): string => {
      if (p >= 1000) return `${(p / 1000).toFixed(1)} kW`;
      return `${p.toFixed(0)} W`;
    };
    const formatCurrent = (cur: number): string => {
      if (cur >= 10) return `${cur.toFixed(0)} A`;
      return `${cur.toFixed(2)} A`;
    };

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

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 18 : 24;
      const padB = compact ? 48 : 60;
      const plotTop = padT;
      const plotBottom = height - padB;
      const plotH = Math.max(90, plotBottom - plotTop);

      const xStart = width * 0.13;
      const xEnd = width * 0.87;
      const liveY = plotTop + plotH * 0.17;
      const neutralY = plotTop + plotH * 0.43;
      const groundY = plotTop + plotH * 0.72;
      const faultX = width * 0.2;
      const branchStartX = width * 0.32;
      const branchEndX = width * 0.82;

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

      /* 火线 L（红色） */
      const liveHi = hi('U');
      drawLine(xStart, liveY, xEnd, liveY, cForce, liveHi ? 3 : 2.4, false, 0.95, true);
      drawLabel('火线 L', xStart - 8, liveY, cForce, liveHi, 'right', 'middle', minFont - 1);

      /* 零线 N（蓝色）：fault=1 时在 faultX 处断开 */
      if (fault === 1) {
        drawLine(xStart, neutralY, faultX - 11, neutralY, cKin, 2.4, false, 0.95, true);
        drawLine(faultX + 11, neutralY, xEnd, neutralY, cKin, 2.4, false, 0.7, true);
        /* 断口 */
        drawLine(faultX - 10, neutralY - 8, faultX - 2, neutralY + 8, cForce, 2.4, false, 1, true);
        drawLine(faultX - 2, neutralY + 8, faultX + 6, neutralY - 8, cForce, 2.4, false, 1, true);
        drawLabel('零线断路', faultX, neutralY - 22, cForce, true, 'center', 'middle', minFont, true);
        drawLabel('灯全灭', faultX, neutralY + 22, cForce, false, 'center', 'middle', minFont - 1);
      } else {
        drawLine(xStart, neutralY, xEnd, neutralY, cKin, 2.4, false, 0.95, true);
      }
      drawLabel('零线 N', xStart - 8, neutralY, cKin, false, 'right', 'middle', minFont - 1);

      /* 地线 PE（青绿） */
      drawLine(xStart, groundY, xEnd, groundY, cField, 2.2, false, 0.9, true);
      drawLabel('地线 PE', xStart - 8, groundY, cField, false, 'right', 'middle', minFont - 1);
      /* 地线末端接地符号 */
      const gxSym = xEnd - 16;
      drawLine(gxSym, groundY, gxSym, groundY + 10, cField, 1.6, false, 0.85, false);
      for (let gi = 0; gi < 3; gi++) {
        const half = 10 - gi * 3;
        drawLine(gxSym - half, groundY + 12 + gi * 5, gxSym + half, groundY + 12 + gi * 5, cField, 1.6, false, 0.85, false);
      }
      drawLabel('地线正常不带电', xStart + 8, groundY - 12, cField, false, 'left', 'middle', minFont - 2);

      /* 短路点：fault=2 时火线与零线直接相连 */
      if (fault === 2) {
        const zigTop = liveY;
        const zigBot = neutralY;
        const midY = (zigTop + zigBot) / 2;
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.moveTo(faultX, zigTop);
        ctx.lineTo(faultX, midY - 22);
        ctx.lineTo(faultX - 7, midY - 12);
        ctx.lineTo(faultX + 7, midY - 2);
        ctx.lineTo(faultX - 7, midY + 8);
        ctx.lineTo(faultX + 7, midY + 18);
        ctx.lineTo(faultX, midY + 24);
        ctx.lineTo(faultX, zigBot);
        ctx.stroke();
        /* 火花 */
        const sparkR = 12 + (active && isPlaying && !stopped ? 3 * Math.abs(Math.sin(elapsedRef.current * 6)) : 0);
        ctx.strokeStyle = cAcc;
        ctx.lineWidth = 2;
        for (let sk = 0; sk < 8; sk++) {
          const sa = (sk * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(faultX + Math.cos(sa) * 5, midY + Math.sin(sa) * 5);
          ctx.lineTo(faultX + Math.cos(sa) * sparkR, midY + Math.sin(sa) * sparkR);
          ctx.stroke();
        }
        ctx.restore();
        drawLabel('短路点', faultX + 14, midY, cForce, true, 'left', 'middle', minFont, true);
      }

      /* 各并联支路：开关（控火线）→ 灯 → 零线 */
      const branchXs: number[] = [];
      if (loadCount <= 1) {
        branchXs.push((branchStartX + branchEndX) / 2);
      } else {
        for (let bi = 0; bi < loadCount; bi++) {
          branchXs.push(branchStartX + ((branchEndX - branchStartX) * bi) / (loadCount - 1));
        }
      }

      for (let li = 0; li < branchXs.length; li++) {
        const bx = branchXs[li];
        const swTopY = liveY + 14;
        const swBotY = liveY + 31;
        const lampY = neutralY - 30;
        const lampR = clamp(plotH * 0.045, 10, 14);

        /* 火线到开关 */
        drawLine(bx, liveY, bx, swTopY, cForce, 1.8, false, 0.9, false);
        /* 开关符号（闭合） */
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.fillStyle = dark ? '#0B1220' : '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(bx, swTopY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(bx, swBotY, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx, swTopY);
        ctx.lineTo(bx, swBotY);
        ctx.stroke();
        ctx.restore();
        drawLabel('S', bx - 7, (swTopY + swBotY) / 2, cForce, false, 'right', 'middle', minFont - 2, true);

        /* 开关到灯 */
        drawLine(bx, swBotY, bx, lampY - lampR, cForce, 1.8, false, 0.85, false);

        /* 灯符号 */
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, lampY, lampR, 0, Math.PI * 2);
        ctx.fillStyle = lampsLit
          ? dark
            ? 'rgba(251,191,36,0.22)'
            : 'rgba(251,191,36,0.20)'
          : dark
            ? 'rgba(148,163,184,0.08)'
            : 'rgba(63,61,56,0.04)';
        ctx.strokeStyle = lampsLit ? cEnergy : cNeutral;
        ctx.lineWidth = lampsLit ? 2.2 : 1.5;
        ctx.globalAlpha = lampsLit ? 1 : 0.65;
        if (lampsLit && dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = 14;
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = lampsLit ? cEnergy : cNeutral;
        ctx.globalAlpha = lampsLit ? 0.9 : 0.5;
        ctx.lineWidth = 1.3;
        const dCross = lampR * 0.72;
        ctx.beginPath();
        ctx.moveTo(bx - dCross, lampY - dCross);
        ctx.lineTo(bx + dCross, lampY + dCross);
        ctx.moveTo(bx + dCross, lampY - dCross);
        ctx.lineTo(bx - dCross, lampY + dCross);
        ctx.stroke();
        ctx.restore();

        if (lampsLit) {
          ctx.save();
          ctx.strokeStyle = cEnergy;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.7;
          if (dark) {
            ctx.shadowColor = cEnergy;
            ctx.shadowBlur = 8;
          }
          for (let rk = 0; rk < 8; rk++) {
            const ra = (rk * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(bx + Math.cos(ra) * (lampR + 4), lampY + Math.sin(ra) * (lampR + 4));
            ctx.lineTo(bx + Math.cos(ra) * (lampR + 9), lampY + Math.sin(ra) * (lampR + 9));
            ctx.stroke();
          }
          ctx.restore();
        }

        /* 灯到零线 */
        drawLine(bx, lampY + lampR, bx, neutralY, cKin, 1.8, false, lampsLit ? 0.9 : 0.55, false);
        if (branchXs.length <= 4) {
          drawLabel(`灯${li + 1}`, bx + lampR + 6, lampY - lampR + 2, lampsLit ? cEnergy : cNeutral, false, 'left', 'middle', minFont - 1);
        }
      }

      /* 播放时沿火线支路运动的电流点（仅正常状态） */
      if (lampsLit && active && isPlaying && !stopped) {
        const flow = (elapsedRef.current * 0.5) % 1;
        ctx.save();
        ctx.fillStyle = cForce;
        ctx.globalAlpha = 0.85;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        for (const bx of branchXs) {
          const dotY = liveY + (neutralY - liveY) * flow;
          ctx.beginPath();
          ctx.arc(bx, dotY, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      /* 顶部读数：U / P / I */
      const uHi = hi('U');
      const pHi = hi('P');
      const iHi = hi('I');
      drawLabel(`U=${U} V`, margin + 4, plotTop + 10, cEnergy, uHi, 'left', 'middle', minFont + 1, true);
      hitsRef.current.push({ sym: 'U', x: margin + 38, y: plotTop + 10, r: 30 });
      drawLabel(`P=${formatPower(P_now)}`, margin + 88, plotTop + 10, cEnergy, pHi, 'left', 'middle', minFont + 1, true);
      hitsRef.current.push({ sym: 'P', x: margin + 124, y: plotTop + 10, r: 32 });
      drawLabel(`I=${formatCurrent(I_now)}`, margin + 190, plotTop + 10, cField, iHi, 'left', 'middle', minFont + 1, true);
      hitsRef.current.push({ sym: 'I', x: margin + 224, y: plotTop + 10, r: 32 });

      /* 故障状态横幅（右上） */
      const statusText =
        fault === 0
          ? `正常：${loadCount} 盏灯并联，开关控火线，P=${formatPower(normalP)}`
          : fault === 1
            ? '零线断路：灯全灭，测火线与零线氖管都亮'
            : '短路：电流极大，灯灭，空气开关跳闸';
      drawLabel(
        statusText,
        width - margin - 4,
        plotTop + 28,
        fault === 0 ? cField : cForce,
        true,
        'right',
        'middle',
        minFont - 0.5
      );

      /* 测电笔（火线 / 零线）氖管亮灭 */
      const penY = Math.min(plotBottom - 16, groundY + 66);
      const penW = clamp(width * 0.14, 62, 86);
      const penH = 12;
      const drawTestPen = (
        px: number,
        labelText: string,
        lit: boolean,
        wireColor: string
      ) => {
        /* 笔身 */
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(203,213,225,0.12)' : 'rgba(63,61,56,0.08)';
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(px + 12, penY - penH / 2, penW, penH, penH / 2);
        ctx.fill();
        ctx.stroke();
        /* 笔尖 */
        ctx.beginPath();
        ctx.moveTo(px + 12, penY - 4);
        ctx.lineTo(px, penY);
        ctx.lineTo(px + 12, penY + 4);
        ctx.closePath();
        ctx.fillStyle = cNeutral;
        ctx.fill();
        /* 氖管窗口 */
        const tubeX = px + 12 + penW * 0.62;
        const tubeW = penW * 0.24;
        ctx.beginPath();
        ctx.roundRect(tubeX, penY - 4, tubeW, 8, 4);
        ctx.fillStyle = lit ? cForce : dark ? 'rgba(148,163,184,0.16)' : 'rgba(63,61,56,0.10)';
        ctx.strokeStyle = lit ? cForce : cNeutral;
        ctx.lineWidth = lit ? 1.8 : 1.1;
        if (lit) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 14;
        }
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        if (lit) {
          ctx.save();
          ctx.strokeStyle = cForce;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.8;
          if (dark) {
            ctx.shadowColor = cForce;
            ctx.shadowBlur = 10;
          }
          for (let rk = 0; rk < 6; rk++) {
            const ra = (rk * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(tubeX + tubeW / 2 + Math.cos(ra) * 7, penY + Math.sin(ra) * 7);
            ctx.lineTo(tubeX + tubeW / 2 + Math.cos(ra) * 11, penY + Math.sin(ra) * 11);
            ctx.stroke();
          }
          ctx.restore();
        }
        drawLabel(
          `${labelText}：氖管${lit ? '亮' : '灭'}`,
          px,
          penY - penH / 2 - 12,
          lit ? wireColor : cNeutral,
          lit,
          'left',
          'middle',
          minFont - 1
        );
      };
      drawTestPen(margin + 8, '测火线', livePenLit, cForce);
      drawTestPen(margin + 8 + penW + 96, '测零线', neutralPenLit, cKin);

      /* 底部 HUD */
      drawLabel(
        `U=${U}V  load=${loadCount}  fault=${fault}  ${fault === 0 ? '正常' : fault === 1 ? '零线断路' : '短路'}  P=${formatPower(P_now)}  I=${formatCurrent(I_now)}`,
        margin,
        height - margin - minFont / 2,
        cField,
        false,
        'left',
        'middle',
        minFont,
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
  }, [loadCount, fault, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="家庭电路与测电笔故障实验：火线零线地线、开关控火线、氖管亮灭与短路断路"
      />
    </div>
  );
};

export default HomeCircuitSafetyLab;
