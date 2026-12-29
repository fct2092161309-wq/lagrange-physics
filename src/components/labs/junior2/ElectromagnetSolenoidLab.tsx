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
 * 通电螺线管与安培定则实验
 * 参数：I（电流）、N（匝数）、core（0 空心 / 1 铁芯）
 * 悬停符号：I / N / B
 * - 绕线电流方向、安培定则判定 N/S 极、外部磁感线、小磁针偏转与磁感应强度读数
 */
export const ElectromagnetSolenoidLab: FC<LabRuntimeProps> = ({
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

  const I = clamp(asNumber(params.I, 1.5), 0.2, 5);
  const N = Math.round(clamp(asNumber(params.N, 12), 5, 40));
  const core = Math.round(clamp(asNumber(params.core, 1), 0, 1));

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
    const cForce = semanticColor('force', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const minFont = compact ? 10.5 : 12;
    const margin = compact ? 10 : 14;

    // 教学示意：线圈长 0.1 m，铁芯约使 B 增强为 4 倍
    const coreFactor = core === 1 ? 4 : 1;
    const BmT = 0.012566 * N * I * coreFactor;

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

    const drawArrowHead = (
      tipX: number,
      tipY: number,
      ang: number,
      color: string,
      head: number,
      alphaVal = 0.95
    ) => {
      ctx.save();
      ctx.fillStyle = color;
      ctx.globalAlpha = alphaVal;
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
      }
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(tipX - head * Math.cos(ang - 0.42), tipY - head * Math.sin(ang - 0.42));
      ctx.lineTo(tipX - head * Math.cos(ang + 0.42), tipY - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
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

    const drawFieldLoop = (
      xStart: number,
      xEnd: number,
      axisY: number,
      coreR: number,
      bulge: number,
      above: boolean,
      color: string,
      emphasized: boolean,
      lineWidth: number
    ) => {
      const sign = above ? -1 : 1;
      const yStart = axisY + sign * (coreR * 0.15);
      const yCtrl = axisY + sign * (coreR + bulge);
      const p0 = { x: xStart, y: yStart };
      const p1 = { x: xStart, y: yCtrl };
      const p2 = { x: xEnd, y: yCtrl };
      const p3 = { x: xEnd, y: yStart };
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.globalAlpha = emphasized ? 0.95 : 0.62;
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = emphasized ? 12 : 5;
      }
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
      ctx.stroke();
      ctx.restore();

      // 三次贝塞尔 t=0.5 处切线水平，箭头沿 N→S 方向（左侧 N 极流向外侧再回到右侧 S 极）
      const midX = (p0.x + 3 * p1.x + 3 * p2.x + p3.x) / 8;
      const midY = (p0.y + 3 * p1.y + 3 * p2.y + p3.y) / 8;
      drawArrowHead(midX + 7, midY, 0, color, 7, emphasized ? 1 : 0.72);
      return { x: midX, y: midY };
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 20 : 24;
      const padB = compact ? 54 : 68;
      const plotTop = padT;
      const plotBottom = height - padB;
      const plotH = Math.max(90, plotBottom - plotTop);
      const axisY = plotTop + plotH * 0.47;
      const coilCenterX = width * 0.48;
      const coilW = width * 0.5;
      const xL = coilCenterX - coilW / 2;
      const xR = coilCenterX + coilW / 2;
      const coreR = clamp(plotH * 0.135, 24, 42);
      const visualTurns = Math.max(4, Math.min(22, N));
      const spacing = coilW / visualTurns;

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

      /* 外部磁感线（先画，位于线圈后方） */
      const fieldHi = hi('B');
      const topBulges = [clamp(plotH * 0.08, 18, 30), clamp(plotH * 0.14, 32, 48), clamp(plotH * 0.2, 46, 64)];
      const bottomBulges = [clamp(plotH * 0.08, 18, 30), clamp(plotH * 0.14, 32, 48)];
      let fieldHitX = coilCenterX;
      let fieldHitY = axisY - coreR - 24;
      for (let bi = 0; bi < topBulges.length; bi++) {
        const bulge = topBulges[bi];
        const hit = drawFieldLoop(
          xL - 8,
          xR + 8,
          axisY,
          coreR,
          bulge,
          true,
          cField,
          fieldHi,
          fieldHi ? 2.5 : 1.5
        );
        if (bi === 1) {
          fieldHitX = hit.x;
          fieldHitY = hit.y;
        }
      }
      for (let bi = 0; bi < bottomBulges.length; bi++) {
        drawFieldLoop(
          xL - 8,
          xR + 8,
          axisY,
          coreR,
          bottomBulges[bi],
          false,
          cField,
          fieldHi,
          fieldHi ? 2.5 : 1.5
        );
      }
      hitsRef.current.push({ sym: 'B', x: fieldHitX, y: fieldHitY, r: 34 });

      /* 铁芯 / 空心骨架 */
      const coreX = xL - 12;
      const coreW = coilW + 24;
      ctx.save();
      if (core === 1) {
        const grad = ctx.createLinearGradient(0, axisY - coreR, 0, axisY + coreR);
        if (dark) {
          grad.addColorStop(0, 'rgba(148,163,184,0.34)');
          grad.addColorStop(0.5, 'rgba(100,116,139,0.22)');
          grad.addColorStop(1, 'rgba(71,85,105,0.30)');
        } else {
          grad.addColorStop(0, 'rgba(71,85,105,0.22)');
          grad.addColorStop(0.5, 'rgba(148,163,184,0.16)');
          grad.addColorStop(1, 'rgba(71,85,105,0.20)');
        }
        ctx.fillStyle = grad;
        ctx.strokeStyle = cNeutral;
      } else {
        ctx.fillStyle = dark ? 'rgba(203,213,225,0.045)' : 'rgba(63,61,56,0.03)';
        ctx.strokeStyle = cNeutral;
      }
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.roundRect(coreX, axisY - coreR, coreW, coreR * 2, Math.min(10, coreR * 0.4));
      ctx.fill();
      if (core === 0) ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.restore();

      /* 线圈左端椭圆轮廓 */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(coreX, axisY, Math.max(4, spacing * 0.36), coreR, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(coreX + coreW, axisY, Math.max(4, spacing * 0.36), coreR, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      /* 绕线与电流方向（正面电流向上 → 安培定则 N 极在左） */
      const currentHi = hi('I');
      const topY = axisY - coreR - 4;
      const botY = axisY + coreR + 4;
      const wireColor = currentHi ? cKin : cNeutral;
      const arrowStep = visualTurns <= 12 ? 1 : 2;
      for (let ti = 0; ti < visualTurns; ti++) {
        const xTop = xL + ti * spacing + spacing * 0.28;
        const xBot = xTop + spacing * 0.46;
        const pathDx = xTop - xBot;
        const pathDy = topY - botY;
        const pathLen = Math.hypot(pathDx, pathDy) || 1;
        const dirX = pathDx / pathLen;
        const dirY = pathDy / pathLen;
        ctx.save();
        ctx.strokeStyle = wireColor;
        ctx.lineWidth = currentHi ? 2.7 : 2;
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.95;
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = currentHi ? 10 : 4;
        }
        ctx.beginPath();
        ctx.moveTo(xBot, botY);
        ctx.lineTo(xTop, topY);
        ctx.stroke();
        ctx.restore();

        if (ti % arrowStep === 0) {
          const midX = (xTop + xBot) / 2;
          const midY = (topY + botY) / 2;
          const headAng = Math.atan2(dirY, dirX);
          drawArrowHead(midX, midY, headAng, currentHi ? cKin : cAcc, 6.5, currentHi ? 1 : 0.85);
        }

        /* 绕组底部连接弧（背面示意） */
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.moveTo(xBot, botY);
        ctx.quadraticCurveTo(xBot + spacing * 0.28, botY + 4, xBot + spacing * 0.72, botY);
        ctx.stroke();
        ctx.restore();
      }
      // 两侧引线
      drawLine(xL - 44, axisY + coreR * 0.2, xL - 44, topY + 6, wireColor, 1.6, false, 0.8, false);
      drawLine(xL - 44, topY + 6, xL + spacing * 0.28, topY, wireColor, 1.6, false, 0.8, false);
      drawLine(xR + 42, axisY + coreR * 0.2, xR + 42, botY - 6, wireColor, 1.6, false, 0.8, false);
      drawLine(xR + 42, botY - 6, xR - spacing * 0.2, botY, wireColor, 1.6, false, 0.8, false);

      /* 播放时的电流移动光点 */
      if (active && isPlaying && !stopped) {
        const dotProgress = (elapsedRef.current * 0.9) % 1;
        for (let ti = 0; ti < visualTurns; ti += Math.max(1, Math.floor(visualTurns / 5))) {
          const xTop = xL + ti * spacing + spacing * 0.28;
          const xBot = xTop + spacing * 0.46;
          const px = xBot + (xTop - xBot) * dotProgress;
          const py = botY + (topY - botY) * dotProgress;
          ctx.save();
          ctx.fillStyle = cKin;
          ctx.globalAlpha = 0.9;
          if (dark) {
            ctx.shadowColor = cKin;
            ctx.shadowBlur = 12;
          }
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      /* 内部磁感线方向（S → N，即右 → 左） */
      const insideY = axisY;
      const insideHi = hi('B');
      drawLine(xR - 18, insideY, xL + 18, insideY, cField, insideHi ? 2.2 : 1.5, true, insideHi ? 0.95 : 0.7, true);
      drawArrowHead(xL + 18, insideY, Math.PI, cField, 8, insideHi ? 1 : 0.8);

      /* N / S 极标注 */
      const poleHi = hi('N');
      drawLabel('N', xL - 22, axisY, cForce, poleHi, 'center', 'middle', minFont + 10, true);
      drawLabel('S', xR + 22, axisY, cKin, poleHi, 'center', 'middle', minFont + 10, true);
      drawLabel('N 极', xL - 22, axisY + 24, cForce, poleHi, 'center', 'middle', minFont - 1);
      drawLabel('S 极', xR + 22, axisY + 24, cKin, poleHi, 'center', 'middle', minFont - 1);
      hitsRef.current.push({ sym: 'N', x: xL - 22, y: axisY + 10, r: 34 });
      hitsRef.current.push({ sym: 'N', x: xR + 22, y: axisY + 10, r: 34 });

      /* 铁芯/空心 标签 */
      drawLabel(
        core === 1 ? '铁芯（磁化后 B 增强）' : '空心线圈（无铁芯）',
        xL - 4,
        axisY - coreR - 12,
        cNeutral,
        false,
        'left',
        'middle',
        minFont - 1
      );

      /* 小磁针：位于右侧 S 极外侧，外磁场指向 S 极（向左），N 极（红）沿磁场方向 */
      const compassX = Math.min(width - margin - 26, xR + 70);
      const compassY = axisY - 10;
      const compassR = clamp(plotH * 0.07, 18, 24);
      const wobble = active && isPlaying && !stopped ? Math.sin(elapsedRef.current * 4) * 0.09 : 0;
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.72)';
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(compassX, compassY, compassR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 刻度
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1;
      for (let ck = 0; ck < 8; ck++) {
        const ca = (ck * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(compassX + Math.cos(ca) * (compassR - 4), compassY + Math.sin(ca) * (compassR - 4));
        ctx.lineTo(compassX + Math.cos(ca) * (compassR - 1), compassY + Math.sin(ca) * (compassR - 1));
        ctx.stroke();
      }
      ctx.restore();

      const needleLen = compassR * 0.72;
      const needleAng = Math.PI + wobble;
      const tipX = compassX + Math.cos(needleAng) * needleLen;
      const tipY = compassY + Math.sin(needleAng) * needleLen;
      const tailX = compassX - Math.cos(needleAng) * needleLen;
      const tailY = compassY - Math.sin(needleAng) * needleLen;
      const sideX = Math.cos(needleAng + Math.PI / 2) * 5;
      const sideY = Math.sin(needleAng + Math.PI / 2) * 5;
      ctx.save();
      ctx.fillStyle = cForce;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(compassX + sideX, compassY + sideY);
      ctx.lineTo(compassX - sideX, compassY - sideY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = cNeutral;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(compassX + sideX, compassY + sideY);
      ctx.lineTo(compassX - sideX, compassY - sideY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = cNeutral;
      ctx.beginPath();
      ctx.arc(compassX, compassY, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLabel('小磁针', compassX, compassY + compassR + 14, cNeutral, false, 'center', 'middle', minFont - 1);
      drawLabel('N 极沿磁场方向（指向 S 极）', compassX, compassY + compassR + 28, cNeutral, false, 'center', 'middle', minFont - 2);

      /* 顶部安培定则提示 */
      drawLabel(
        '安培定则：右手握螺线管，四指沿电流方向，拇指指向 N 极',
        margin + 4,
        plotTop + 10,
        cNeutral,
        false,
        'left',
        'middle',
        minFont - 1
      );

      /* 右上角读数（B / I / N） */
      const readX = width - margin - 4;
      const bHi = hi('B');
      const iHi = hi('I');
      const nHi = hi('N');
      drawLabel(`B ≈ ${BmT.toFixed(2)} mT`, readX, plotTop + 8, cField, bHi, 'right', 'middle', minFont + 1, true);
      drawLabel(`I = ${I.toFixed(2)} A`, readX, plotTop + 25, cKin, iHi, 'right', 'middle', minFont, true);
      drawLabel(`N = ${N} 匝 · ${core === 1 ? '铁芯' : '空心'}`, readX, plotTop + 42, nHi ? cAcc : cNeutral, nHi, 'right', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'B', x: readX - 38, y: plotTop + 8, r: 30 });
      hitsRef.current.push({ sym: 'I', x: readX - 34, y: plotTop + 25, r: 30 });
      hitsRef.current.push({ sym: 'N', x: readX - 48, y: plotTop + 42, r: 32 });

      /* 底部 HUD */
      drawLabel(
        `I=${I.toFixed(2)}A  N=${N}匝  core=${core === 1 ? '铁芯' : '空心'}   B∝N·I·(铁芯增强)  B≈${BmT.toFixed(2)}mT`,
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
  }, [I, N, core, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="通电螺线管安培定则实验：绕线电流、N/S 极、磁感线与小磁针偏转"
      />
    </div>
  );
};

export default ElectromagnetSolenoidLab;
