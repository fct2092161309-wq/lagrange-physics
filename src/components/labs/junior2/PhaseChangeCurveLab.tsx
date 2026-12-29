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

interface PhaseStage {
  name: string;
  tempStart: number;
  tempEnd: number;
  qKJ: number;
  timeStart: number;
  timeEnd: number;
  weight: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * 晶体熔化与液体沸腾 T–t 曲线实验
 * 参数：power（加热功率 W）、pressure（气压 kPa）、substance（0 冰 / 1 海波）
 * 悬停符号：T / t / Q / p
 * - 冰：固态升温 → 0°C 熔化平台 → 液态升温 → 沸点平台（气压改变沸点）
 * - 海波：固态升温 → 48°C 熔化平台 → 液态升温（平台吸热温度不变）
 */
export const PhaseChangeCurveLab: FC<LabRuntimeProps> = ({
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

  const power = clamp(asNumber(params.power, 500), 300, 1000);
  const pressure = clamp(asNumber(params.pressure, 101), 70, 130);
  const substance = Math.round(clamp(asNumber(params.substance, 0), 0, 1));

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

    const isIce = substance === 0;
    const Tb = isIce ? 100 + 0.28 * (pressure - 101.3) : 70;
    const meltT = isIce ? 0 : 48;
    const Tmin = isIce ? -25 : 10;
    const Tmax = isIce ? 115 : 85;

    const qSolid = isIce ? 0.05 * 2.1 * 20 : 0.2 * 1.5 * 28;
    const qMelt = isIce ? 0.05 * 334 : 0.2 * 150;
    const qLiquid = isIce ? 0.05 * 4.2 * Tb : 0.2 * 2.0 * 22;
    const qBoil = isIce ? 0.05 * 2260 : 0;
    const qTotal = qSolid + qMelt + qLiquid + qBoil;

    const makeStage = (
      name: string,
      tempStart: number,
      tempEnd: number,
      qKJ: number,
      timeStart: number,
      weightRaw: number
    ): PhaseStage => {
      const duration = (qKJ * 1000) / power;
      return {
        name,
        tempStart,
        tempEnd,
        qKJ,
        timeStart,
        timeEnd: timeStart + duration,
        weight: weightRaw
      };
    };

    const rawWeights: number[] = [];
    if (isIce) {
      rawWeights.push(Math.sqrt(qSolid), Math.sqrt(qMelt), Math.sqrt(qLiquid), Math.sqrt(qBoil));
    } else {
      rawWeights.push(Math.sqrt(qSolid), Math.sqrt(qMelt), Math.sqrt(qLiquid));
    }
    const weightSum = rawWeights.reduce((acc, val) => acc + val, 0) || 1;
    const normWeights = rawWeights.map((val) => val / weightSum);

    const stageList: PhaseStage[] = [];
    let tCursor = 0;
    if (isIce) {
      stageList.push(makeStage('固态升温', -20, 0, qSolid, tCursor, normWeights[0]));
      tCursor += (qSolid * 1000) / power;
      stageList.push(makeStage('熔化（平台）', 0, 0, qMelt, tCursor, normWeights[1]));
      tCursor += (qMelt * 1000) / power;
      stageList.push(makeStage('液态升温', 0, Tb, qLiquid, tCursor, normWeights[2]));
      tCursor += (qLiquid * 1000) / power;
      stageList.push(makeStage('沸腾（平台）', Tb, Tb, qBoil, tCursor, normWeights[3]));
      tCursor += (qBoil * 1000) / power;
    } else {
      stageList.push(makeStage('固态升温', 20, 48, qSolid, tCursor, normWeights[0]));
      tCursor += (qSolid * 1000) / power;
      stageList.push(makeStage('熔化（平台）', 48, 48, qMelt, tCursor, normWeights[1]));
      tCursor += (qMelt * 1000) / power;
      stageList.push(makeStage('液态升温', 48, 70, qLiquid, tCursor, normWeights[2]));
      tCursor += (qLiquid * 1000) / power;
    }
    const totalTime = tCursor;
    // 以最小功率（300 W）对应的总加热时间作为横轴满量程，功率越大曲线越短越陡
    const tAxisMax = Math.max(1, (qTotal * 1000) / 300);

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

    const drawAxes = (
      x0: number,
      x1: number,
      yTop: number,
      yBot: number
    ) => {
      drawLine(x0, yTop - 4, x0, yBot, cNeutral, 1.5, false, 0.75, false);
      drawLine(x0, yBot, x1, yBot, cNeutral, 1.5, false, 0.75, false);
      /* 轴端小箭头 */
      drawLine(x0, yTop - 4, x0, yTop - 12, cNeutral, 1.5, false, 0.75, false);
      drawLine(x0 - 4, yTop - 8, x0, yTop - 13, cNeutral, 1.5, false, 0.75, false);
      drawLine(x0 + 4, yTop - 8, x0, yTop - 13, cNeutral, 1.5, false, 0.75, false);
      drawLine(x1, yBot, x1 + 8, yBot, cNeutral, 1.5, false, 0.75, false);
      drawLine(x1 + 4, yBot - 4, x1 + 9, yBot, cNeutral, 1.5, false, 0.75, false);
      drawLine(x1 + 4, yBot + 4, x1 + 9, yBot, cNeutral, 1.5, false, 0.75, false);
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padT = compact ? 18 : 24;
      const padB = compact ? 58 : 72;
      const plotTop = padT;
      const plotBottom = height - padB;
      const x0 = margin + 42;
      const x1 = width - margin - 8;
      const plotW = Math.max(80, x1 - x0);
      const yTop = plotTop + 8;
      const yBot = plotBottom - 24;
      const plotH = Math.max(60, yBot - yTop);

      const yOfT = (temp: number): number =>
        yBot - ((temp - Tmin) / Math.max(Tmax - Tmin, 1)) * plotH;
      const curveSpan = Math.min(plotW, (totalTime / tAxisMax) * plotW);
      const xOfStage = (cumWeight: number): number => x0 + curveSpan * cumWeight;

      /* 背景网格 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.07)' : 'rgba(63,61,56,0.06)';
      ctx.lineWidth = 1;
      for (let k = 1; k <= 4; k++) {
        const gy = yTop + (plotH * k) / 5;
        ctx.beginPath();
        ctx.moveTo(x0, gy);
        ctx.lineTo(x1, gy);
        ctx.stroke();
      }
      for (let k = 1; k <= 5; k++) {
        const gx = x0 + (plotW * k) / 5;
        ctx.beginPath();
        ctx.moveTo(gx, yTop);
        ctx.lineTo(gx, yBot);
        ctx.stroke();
      }
      ctx.restore();

      drawAxes(x0, x1, yTop, yBot);

      /* 坐标轴标签与刻度 */
      drawLabel('T/°C', x0 - 6, yTop + 4, cNeutral, hi('T'), 'right', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'T', x: x0 - 16, y: yTop + 4, r: 28 });
      drawLabel(`${Tmax}`, x0 - 7, yOfT(Tmax), cNeutral, false, 'right', 'middle', minFont - 1, true);
      drawLabel(`${Tmin}`, x0 - 7, yBot, cNeutral, false, 'right', 'middle', minFont - 1, true);
      drawLabel(
        `t/s (${Math.round(tAxisMax)}s)`,
        x1 - 2,
        yBot - 10,
        cNeutral,
        hi('t'),
        'right',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({ sym: 't', x: x1 - 36, y: yBot - 10, r: 30 });
      drawLabel('0', x0, yBot + 13, cNeutral, false, 'center', 'middle', minFont - 1, true);
      drawLabel(
        `${Math.round(tAxisMax / 2)}`,
        x0 + plotW / 2,
        yBot + 13,
        cNeutral,
        false,
        'center',
        'middle',
        minFont - 1,
        true
      );
      drawLabel(
        `${Math.round(tAxisMax)}`,
        x1,
        yBot + 13,
        cNeutral,
        false,
        'center',
        'middle',
        minFont - 1,
        true
      );

      /* 压力/沸点标签（右上，悬停 p） */
      const pText = isIce
        ? `气压 p=${pressure.toFixed(0)} kPa → 沸点 ${Tb.toFixed(1)}°C`
        : `气压 p=${pressure.toFixed(0)} kPa（影响水的沸点）`;
      drawLabel(pText, x1 - 2, plotTop + 10, cForce, hi('p'), 'right', 'middle', minFont, true);
      hitsRef.current.push({ sym: 'p', x: x1 - 80, y: plotTop + 10, r: 38 });

      /* 总吸热标签（左上，悬停 Q） */
      drawLabel(
        `Q总 = P·t = ${qTotal.toFixed(1)} kJ（P=${power.toFixed(0)}W，t=${totalTime.toFixed(0)}s）`,
        x0 + 4,
        plotTop + 10,
        cEnergy,
        hi('Q'),
        'left',
        'middle',
        minFont,
        true
      );
      hitsRef.current.push({ sym: 'Q', x: x0 + 92, y: plotTop + 10, r: 36 });

      /* 构建曲线路径点 */
      const curvePoints: Array<{ x: number; y: number; stageIdx: number }> = [];
      let cumWeight = 0;
      const stageGeom: Array<{ xStart: number; xEnd: number; yStart: number; yEnd: number; stage: PhaseStage }> = [];
      for (let si = 0; si < stageList.length; si++) {
        const st = stageList[si];
        const xStart = xOfStage(cumWeight);
        cumWeight += st.weight;
        const xEnd = xOfStage(cumWeight);
        const yStart = yOfT(st.tempStart);
        const yEnd = yOfT(st.tempEnd);
        stageGeom.push({ xStart, xEnd, yStart, yEnd, stage: st });
        const segSamples = 18;
        for (let k = 0; k <= segSamples; k++) {
          if (si > 0 && k === 0) continue;
          const frac = k / segSamples;
          curvePoints.push({
            x: xStart + (xEnd - xStart) * frac,
            y: yStart + (yEnd - yStart) * frac,
            stageIdx: si
          });
        }
      }

      /* 平台温度辅助虚线与标签 */
      const meltLabelY = yOfT(meltT) - 15;
      const meltMidX = (stageGeom[1].xStart + stageGeom[1].xEnd) / 2;
      const tHi = hi('T');
      drawLine(x0, yOfT(meltT), stageGeom[1].xEnd, yOfT(meltT), cEnergy, tHi ? 2.2 : 1.3, true, tHi ? 0.9 : 0.55, true);
      drawLabel(
        `${meltT.toFixed(0)}°C 熔点（平台）`,
        clamp(meltMidX, x0 + 42, x1 - 42),
        clamp(meltLabelY, yTop + 12, yBot - 12),
        cEnergy,
        tHi,
        'center',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({
        sym: 'T',
        x: clamp(meltMidX, x0 + 42, x1 - 42),
        y: clamp(meltLabelY, yTop + 12, yBot - 12),
        r: 32
      });

      if (isIce) {
        const boilGeom = stageGeom[3];
        const boilMidX = (boilGeom.xStart + boilGeom.xEnd) / 2;
        drawLine(x0, yOfT(Tb), boilGeom.xEnd, yOfT(Tb), cForce, tHi ? 2.2 : 1.3, true, tHi ? 0.9 : 0.55, true);
        drawLabel(
          `${Tb.toFixed(1)}°C 沸点（平台）`,
          clamp(boilMidX, x0 + 52, x1 - 52),
          clamp(yOfT(Tb) - 14, yTop + 12, yBot - 12),
          cForce,
          tHi,
          'center',
          'middle',
          minFont - 1,
          true
        );
        hitsRef.current.push({
          sym: 'T',
          x: clamp(boilMidX, x0 + 52, x1 - 52),
          y: clamp(yOfT(Tb) - 14, yTop + 12, yBot - 12),
          r: 32
        });
      }

      /* 曲线下方淡填充 */
      ctx.save();
      ctx.beginPath();
      if (curvePoints.length > 0) {
        ctx.moveTo(curvePoints[0].x, yBot);
        for (const cp of curvePoints) ctx.lineTo(cp.x, cp.y);
        ctx.lineTo(curvePoints[curvePoints.length - 1].x, yBot);
        ctx.closePath();
      }
      const fillGrad = ctx.createLinearGradient(0, yTop, 0, yBot);
      if (dark) {
        fillGrad.addColorStop(0, 'rgba(96,165,250,0.14)');
        fillGrad.addColorStop(1, 'rgba(96,165,250,0.015)');
      } else {
        fillGrad.addColorStop(0, 'rgba(37,99,235,0.10)');
        fillGrad.addColorStop(1, 'rgba(37,99,235,0.01)');
      }
      ctx.fillStyle = fillGrad;
      ctx.fill();
      ctx.restore();

      /* 分段绘制曲线：升温段红橙，平台段能量紫 */
      for (let si = 0; si < stageGeom.length; si++) {
        const geom = stageGeom[si];
        const isPlateau = geom.stage.tempEnd === geom.stage.tempStart;
        const segHi = isPlateau ? hi('Q') || hi('T') : tHi;
        ctx.save();
        ctx.strokeStyle = isPlateau ? cEnergy : cForce;
        ctx.lineWidth = segHi ? 3.4 : 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (dark) {
          ctx.shadowColor = isPlateau ? cEnergy : cForce;
          ctx.shadowBlur = segHi ? 12 : 7;
        }
        ctx.beginPath();
        ctx.moveTo(geom.xStart, geom.yStart);
        ctx.lineTo(geom.xEnd, geom.yEnd);
        ctx.stroke();
        ctx.restore();

        /* 阶段名称（足够宽时） */
        const segW = geom.xEnd - geom.xStart;
        if (segW > 40) {
          const midX = (geom.xStart + geom.xEnd) / 2;
          const midY = (geom.yStart + geom.yEnd) / 2;
          const ly = isPlateau ? clamp(midY + 16, yTop + 10, yBot - 10) : clamp(midY - 14, yTop + 10, yBot - 10);
          if (!isPlateau) {
            drawLabel(geom.stage.name, midX, ly, cForce, false, 'center', 'middle', minFont - 2);
          }
        }
      }

      /* 熔化阶段 Q 标注（可选小字） */
      const meltSegW = stageGeom[1].xEnd - stageGeom[1].xStart;
      if (meltSegW > 60) {
        drawLabel(
          `Q2=${qMelt.toFixed(1)}kJ`,
          (stageGeom[1].xStart + stageGeom[1].xEnd) / 2,
          yOfT(meltT) + 16,
          cEnergy,
          false,
          'center',
          'middle',
          minFont - 2,
          true
        );
      }

      /* 终点标记 */
      const lastPt = curvePoints[curvePoints.length - 1];
      if (lastPt) {
        ctx.save();
        ctx.fillStyle = cEnergy;
        if (dark) {
          ctx.shadowColor = cEnergy;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.arc(lastPt.x, lastPt.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 播放时沿曲线移动的加热点 */
      if (active && isPlaying && !stopped && curvePoints.length > 1) {
        const progress = (elapsedRef.current * 0.24) % 1;
        const fIdx = progress * (curvePoints.length - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(curvePoints.length - 1, i0 + 1);
        const frac = fIdx - i0;
        const px = curvePoints[i0].x + (curvePoints[i1].x - curvePoints[i0].x) * frac;
        const py = curvePoints[i0].y + (curvePoints[i1].y - curvePoints[i0].y) * frac;
        ctx.save();
        ctx.fillStyle = cAcc;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 14;
        }
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 阶段吸热量汇总 */
      const qParts: string[] = [];
      if (isIce) {
        qParts.push(`Q1=${qSolid.toFixed(1)}`, `Q2=${qMelt.toFixed(1)}`, `Q3=${qLiquid.toFixed(1)}`, `Q4=${qBoil.toFixed(1)} kJ`);
      } else {
        qParts.push(`Q1=${qSolid.toFixed(1)}`, `Q2=${qMelt.toFixed(1)}`, `Q3=${qLiquid.toFixed(1)} kJ`);
      }
      drawLabel(
        `吸热分配：${qParts.join('  ')}   晶体熔化/沸腾：吸热但温度不变`,
        margin + 4,
        height - padB / 2 - 2,
        cEnergy,
        hi('Q'),
        'left',
        'middle',
        minFont - 1,
        true
      );
      hitsRef.current.push({ sym: 'Q', x: margin + 80, y: height - padB / 2 - 2, r: 34 });

      /* 底部 HUD */
      drawLabel(
        `substance=${isIce ? '冰' : '海波'}  P=${power.toFixed(0)}W  p=${pressure.toFixed(0)}kPa  T熔=${meltT.toFixed(0)}°C${isIce ? `  T沸=${Tb.toFixed(1)}°C` : ''}  Q总=${qTotal.toFixed(1)}kJ  t总=${totalTime.toFixed(0)}s`,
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
  }, [power, pressure, substance, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

  return (
    <div ref={rootRef} className="relative h-full w-full overflow-hidden" style={{ touchAction: 'none' }}>
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label="晶体熔化与沸腾 T-t 曲线实验：温度平台期、气压对沸点的影响"
      />
    </div>
  );
};

export default PhaseChangeCurveLab;
