import { useEffect, useRef } from 'react';
import type { FC } from 'react';
import type { LabRuntimeProps } from '../../../types/lagrange';
import { semanticColor } from '../../../lib/semantic';
import { CANVAS_FONT_MONO, CANVAS_FONT_SANS } from '../../../lib/theme';
import { formatSci } from '../../../lib/formatMath';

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

function fmtNum(v: number, digits: number): string {
  if (v !== 0 && (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3)) return formatSci(v, 2);
  return v.toFixed(digits);
}

/**
 * 理想变压器动态分析实验：U₁ / n₁ / n₂ / R 参数驱动。
 * - 铁芯 + 原副线圈匝数可视化、交流电源与负载电阻、实时交流波形
 * - 动态高亮箭头演示「先副后原」因果顺序：U₁ → U₂ → I₂ → I₁
 *   U₂ = (n₂/n₁)·U₁，I₂ = U₂/R，I₁ = (n₂/n₁)·I₂，P = U₁I₁ = U₂I₂
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 U1 / U2 / I1 / I2 / n1 / n2 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const TransformerAcLab: FC<LabRuntimeProps> = ({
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

  const U1 = clamp(asNumber(params.U1, 220), 5, 1000);
  const n1 = clamp(Math.round(asNumber(params.n1, 1000)), 50, 5000);
  const n2 = clamp(Math.round(asNumber(params.n2, 200)), 50, 5000);
  const R = clamp(asNumber(params.R, 10), 0.5, 500);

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

    /* ---------- 理想变压器关系 ---------- */
    const U2 = U1 * (n2 / n1);
    const I2 = U2 / R;
    const I1 = I2 * (n2 / n1);
    const P = U2 * I2;

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const arrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lineWidth: number,
      head = 6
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
      mono = false,
      maxWidth?: number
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
      const canvasMaxW = Math.max(12, width - margin * 2);
      const maxW = Math.max(12, Math.min(canvasMaxW, maxWidth ?? canvasMaxW));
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

    const textWidthOf = (text: string, size: number, mono = false): number => {
      ctx.save();
      ctx.font = `500 ${size}px ${mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS}`;
      const w = ctx.measureText(text).width;
      ctx.restore();
      return w;
    };

    const roundRectPath = (
      x: number,
      y: number,
      w: number,
      h: number,
      r: number
    ) => {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    };

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 16 : 20;
      const padR = compact ? 16 : 20;
      const padT = compact ? 18 : 22;
      const padB = compact ? 26 : 34;
      const contentBottom = height - padB;
      const usable = Math.max(80, contentBottom - padT);

      const elapsed = elapsedRef.current;
      const phase = elapsed * ((2 * Math.PI) / 3.2);

      /* ---------- 因果链：U₁ → U₂ → I₂ → I₁ ---------- */
      const chainH = clamp(usable * 0.16, 26, 36);
      const chainY = padT;
      const gap = compact ? 8 : 20;
      const pillW = Math.max(28, (width - padL - padR - 3 * gap) / 4);
      const pillH = chainH;

      const seqPhase = elapsed / 0.95;
      const seqRaw = ((seqPhase % 4) + 4) % 4;
      const seqIdx = Math.floor(seqRaw);
      const seqFrac = seqRaw - seqIdx;
      const seqPulse = 0.45 + 0.55 * Math.sin(seqFrac * Math.PI);
      const activeKey =
        seqIdx === 0 ? 'U1' : seqIdx === 1 ? 'U2' : seqIdx === 2 ? 'I2' : 'I1';

      interface ChainNode {
        key: string;
        text: string;
        color: string;
      }
      const nodes: ChainNode[] = [
        { key: 'U1', text: `U₁=${fmtNum(U1, 1)} V`, color: cEnergy },
        { key: 'U2', text: `U₂=${fmtNum(U2, 1)} V`, color: cEnergy },
        { key: 'I2', text: `I₂=${fmtNum(I2, 2)} A`, color: cField },
        { key: 'I1', text: `I₁=${fmtNum(I1, 2)} A`, color: cField }
      ];

      nodes.forEach((node, i) => {
        const px = padL + i * (pillW + gap);
        const py = chainY;
        const activeNode = activeKey === node.key;
        const emphasized = activeNode || hi(node.key);
        const glow = activeNode ? seqPulse : 1;

        ctx.save();
        ctx.fillStyle = node.color;
        ctx.globalAlpha = emphasized ? 0.16 + 0.1 * glow : 0.07;
        roundRectPath(px, py, pillW, pillH, 7);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = node.color;
        ctx.globalAlpha = emphasized ? 0.55 + 0.45 * glow : 0.42;
        ctx.lineWidth = activeNode ? 2.2 : 1.2;
        if (dark) {
          ctx.shadowColor = node.color;
          ctx.shadowBlur = emphasized ? 12 : 8;
        }
        roundRectPath(px, py, pillW, pillH, 7);
        ctx.stroke();
        ctx.restore();

        drawLabel(
          node.text,
          px + pillW / 2,
          py + pillH / 2,
          node.color,
          emphasized,
          'center',
          compact ? 11.5 : 12,
          true,
          pillW - 6
        );
        hitsRef.current.push({
          sym: node.key,
          x: px + pillW / 2,
          y: py + pillH / 2,
          r: Math.max(18, Math.min(38, pillW / 2))
        });

        if (i < nodes.length - 1) {
          const x1 = px + pillW + 3;
          const x2 = px + pillW + gap - 3;
          const y = py + pillH / 2;
          const arrowActive = activeKey === nodes[i + 1].key;
          ctx.save();
          if (dark) {
            ctx.shadowColor = cAcc;
            ctx.shadowBlur = arrowActive ? 12 : 8;
          }
          arrow(x1, y, x2, y, arrowActive ? cAcc : cNeutral, arrowActive ? 2.4 : 1.2, 5);
          ctx.restore();
        }
      });

      /* ---------- 电路区域布局 ---------- */
      const circuitTop = chainY + pillH + (compact ? 10 : 14);
      const waveH = clamp((contentBottom - circuitTop) * 0.27, 44, 70);
      const waveTop = contentBottom - waveH;
      const circuitBottom = waveTop - 6;
      const midY = (circuitTop + circuitBottom) / 2;
      const railHalf = clamp((circuitBottom - circuitTop) * 0.3, 22, 54);
      const topRailY = midY - railHalf;
      const bottomRailY = midY + railHalf;

      const xSrc = padL + (compact ? 24 : 34);
      const srcR = compact ? 11 : 15;
      const xLoad = width - padR - (compact ? 40 : 54);
      const xCoreL = width * 0.38;
      const xCoreR = width * 0.56;
      const coreTop = topRailY - 11;
      const coreBottom = bottomRailY + 11;
      const coilOff = compact ? 6 : 8;
      const coilH = clamp(railHalf * 1.15, 24, 60);
      const coilTop = midY - coilH / 2;
      const coilBottom = midY + coilH / 2;
      const loadHalf = clamp(railHalf * 0.42, 11, 24);
      const loadTop = midY - loadHalf;
      const loadBottom = midY + loadHalf;

      /* ---------- 铁芯 ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = compact ? 4 : 5;
      ctx.lineCap = 'butt';
      if (dark) {
        ctx.shadowColor = 'rgba(203,213,225,0.25)';
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      ctx.moveTo(xCoreL, coreTop);
      ctx.lineTo(xCoreL, coreBottom);
      ctx.moveTo(xCoreR, coreTop);
      ctx.lineTo(xCoreR, coreBottom);
      ctx.moveTo(xCoreL, coreTop);
      ctx.lineTo(xCoreR, coreTop);
      ctx.moveTo(xCoreL, coreBottom);
      ctx.lineTo(xCoreR, coreBottom);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        '铁芯',
        (xCoreL + xCoreR) / 2,
        coreBottom - 12,
        cNeutral,
        false,
        'center',
        compact ? 11.5 : 12
      );

      /* ---------- 导线 ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.8;
      ctx.lineWidth = 1.7;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      // 原线圈回路
      ctx.moveTo(xSrc, midY - srcR);
      ctx.lineTo(xSrc, topRailY);
      ctx.lineTo(xCoreL - coilOff, topRailY);
      ctx.lineTo(xCoreL - coilOff, coilTop);
      ctx.moveTo(xSrc, midY + srcR);
      ctx.lineTo(xSrc, bottomRailY);
      ctx.lineTo(xCoreL - coilOff, bottomRailY);
      ctx.lineTo(xCoreL - coilOff, coilBottom);
      // 副线圈回路
      ctx.moveTo(xCoreR + coilOff, coilTop);
      ctx.lineTo(xCoreR + coilOff, topRailY);
      ctx.lineTo(xLoad, topRailY);
      ctx.lineTo(xLoad, loadTop);
      ctx.moveTo(xCoreR + coilOff, coilBottom);
      ctx.lineTo(xCoreR + coilOff, bottomRailY);
      ctx.lineTo(xLoad, bottomRailY);
      ctx.lineTo(xLoad, loadBottom);
      ctx.stroke();
      ctx.restore();

      /* ---------- 交流电源 ---------- */
      ctx.save();
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = hi('U1') ? 12 : 8;
      }
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(xSrc, midY, srcR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = cEnergy;
      ctx.lineWidth = 1.7;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 8;
      }
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const px = xSrc - srcR * 0.55 + u * srcR * 1.1;
        const py = midY - Math.sin(u * Math.PI * 2) * srcR * 0.36;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      /* ---------- 铁芯磁通 ---------- */
      const fluxSign = Math.cos(phase) >= 0 ? 1 : -1;
      const fluxY = coreTop + 18;
      const fluxLen = Math.max(14, (xCoreR - xCoreL) * 0.42);
      if (dark && elapsed > 0.02) {
        for (let g = 3; g >= 1; g--) {
          const prevSign = Math.cos(phase - g * 0.35) >= 0 ? 1 : -1;
          ctx.save();
          ctx.globalAlpha = 0.06 + 0.16 * (1 - g / 4);
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 8;
          arrow(
            (xCoreL + xCoreR) / 2 - (prevSign * fluxLen * (1 - g * 0.08)) / 2,
            fluxY,
            (xCoreL + xCoreR) / 2 + (prevSign * fluxLen * (1 - g * 0.08)) / 2,
            fluxY,
            cAcc,
            1.2,
            4
          );
          ctx.restore();
        }
      }
      ctx.save();
      ctx.globalAlpha = 0.7;
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = 10;
      }
      arrow(
        (xCoreL + xCoreR) / 2 - (fluxSign * fluxLen) / 2,
        fluxY,
        (xCoreL + xCoreR) / 2 + (fluxSign * fluxLen) / 2,
        fluxY,
        cAcc,
        1.6,
        5
      );
      ctx.restore();
      drawLabel(
        'Φ',
        (xCoreL + xCoreR) / 2,
        fluxY + 13,
        cAcc,
        false,
        'center',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 原副线圈 ---------- */
      const drawCoil = (
        x: number,
        dir: number,
        turns: number,
        topY: number,
        botY: number,
        color: string,
        emphasized: boolean
      ) => {
        const h = botY - topY;
        if (h <= 4) return;
        const step = h / turns;
        const bulge = clamp(step * 0.85, 3, 9) * dir;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = emphasized ? 2.8 : 1.8;
        ctx.lineJoin = 'round';
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = emphasized ? 12 : 8;
        }
        ctx.beginPath();
        ctx.moveTo(x, topY);
        for (let i = 0; i < turns; i++) {
          const y0 = topY + i * step;
          const y1 = y0 + step;
          ctx.bezierCurveTo(
            x + bulge,
            y0 + step * 0.12,
            x + bulge,
            y1 - step * 0.12,
            x,
            y1
          );
        }
        ctx.stroke();
        ctx.restore();
      };

      const nVis1 = clamp(Math.round(Math.sqrt(n1 / 20)), 3, 11);
      const nVis2 = clamp(Math.round(Math.sqrt(n2 / 20)), 3, 11);
      const n1Hi = hi('n1');
      const n2Hi = hi('n2');
      drawCoil(xCoreL - coilOff, -1, nVis1, coilTop, coilBottom, cForce, n1Hi);
      drawCoil(xCoreR + coilOff, 1, nVis2, coilTop, coilBottom, cForce, n2Hi);

      const nLabelY = coreTop - 9;
      const nLabelMaxW = Math.max(20, xCoreR - xCoreL - 6);
      drawLabel(
        `n₁=${n1}匝`,
        xCoreL,
        nLabelY,
        cNeutral,
        n1Hi,
        'center',
        compact ? 11.5 : 12,
        true,
        nLabelMaxW
      );
      drawLabel(
        `n₂=${n2}匝`,
        xCoreR,
        nLabelY,
        cNeutral,
        n2Hi,
        'center',
        compact ? 11.5 : 12,
        true,
        nLabelMaxW
      );
      hitsRef.current.push({ sym: 'n1', x: xCoreL, y: nLabelY, r: 24 });
      hitsRef.current.push({ sym: 'n2', x: xCoreR, y: nLabelY, r: 24 });
      hitsRef.current.push({ sym: 'n1', x: xCoreL - coilOff, y: midY, r: 24 });
      hitsRef.current.push({ sym: 'n2', x: xCoreR + coilOff, y: midY, r: 24 });

      /* ---------- 电压标签 U₁ / U₂ ---------- */
      const u1Emph = hi('U1') || activeKey === 'U1';
      const u2Emph = hi('U2') || activeKey === 'U2';
      const u1X = xSrc + srcR + (compact ? 8 : 10);
      const u2X = xCoreR + coilOff + (compact ? 6 : 10);
      const u1MaxW = Math.max(24, xCoreL - coilOff - 4 - u1X);
      const u2MaxW = Math.max(24, xLoad - 4 - u2X);
      drawLabel(
        `U₁=${fmtNum(U1, 1)} V`,
        u1X,
        midY,
        cEnergy,
        u1Emph,
        'left',
        compact ? 11.5 : 12,
        true,
        u1MaxW
      );
      drawLabel(
        `U₂=${fmtNum(U2, 1)} V`,
        u2X,
        midY,
        cEnergy,
        u2Emph,
        'left',
        compact ? 11.5 : 12,
        true,
        u2MaxW
      );
      hitsRef.current.push({
        sym: 'U1',
        x: u1X + (compact ? 30 : 42),
        y: midY,
        r: 28
      });
      hitsRef.current.push({
        sym: 'U2',
        x: u2X + (compact ? 30 : 42),
        y: midY,
        r: 28
      });

      /* ---------- 电流箭头 I₁ / I₂ ---------- */
      const iDir1 = Math.sin(phase) >= 0 ? 1 : -1;
      const iDir2 = Math.sin(phase) >= 0 ? -1 : 1;
      const i1Emph = hi('I1') || activeKey === 'I1';
      const i2Emph = hi('I2') || activeKey === 'I2';
      const xPrimArrow = (xSrc + (xCoreL - coilOff)) / 2;
      const xSecArrow = (xCoreR + coilOff + xLoad) / 2;
      const iArrowLen = compact ? 26 : 34;

      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = i1Emph ? 12 : 8;
      }
      arrow(
        xPrimArrow - (iDir1 * iArrowLen) / 2,
        topRailY,
        xPrimArrow + (iDir1 * iArrowLen) / 2,
        topRailY,
        cField,
        i1Emph ? 2.8 : 2,
        6
      );
      ctx.restore();
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = i2Emph ? 12 : 8;
      }
      arrow(
        xSecArrow - (iDir2 * iArrowLen) / 2,
        topRailY,
        xSecArrow + (iDir2 * iArrowLen) / 2,
        topRailY,
        cField,
        i2Emph ? 2.8 : 2,
        6
      );
      ctx.restore();
      drawLabel(
        `I₁=${fmtNum(I1, 2)} A`,
        xPrimArrow,
        topRailY + (compact ? 11 : 13),
        cField,
        i1Emph,
        'center',
        compact ? 11.5 : 12,
        true
      );
      drawLabel(
        `I₂=${fmtNum(I2, 2)} A`,
        xSecArrow,
        topRailY + (compact ? 11 : 13),
        cField,
        i2Emph,
        'center',
        compact ? 11.5 : 12,
        true
      );
      hitsRef.current.push({ sym: 'I1', x: xPrimArrow, y: topRailY, r: 26 });
      hitsRef.current.push({ sym: 'I2', x: xSecArrow, y: topRailY, r: 26 });

      /* ---------- 负载电阻 R ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(xLoad, loadTop);
      const zigs = 6;
      const rh = loadBottom - loadTop;
      for (let i = 1; i < zigs; i++) {
        const yy = loadTop + (rh * i) / zigs;
        const xx = xLoad + (i % 2 === 0 ? -1 : 1) * (compact ? 5 : 7);
        ctx.lineTo(xx, yy);
      }
      ctx.lineTo(xLoad, loadBottom);
      ctx.stroke();
      ctx.restore();
      const rLabelX = xLoad + (compact ? 7 : 10);
      drawLabel('R', rLabelX, midY - 8, cNeutral, false, 'left', compact ? 11.5 : 12);
      drawLabel(
        `${fmtNum(R, 1)}Ω`,
        rLabelX,
        midY + 8,
        cNeutral,
        false,
        'left',
        compact ? 11.5 : 12,
        true
      );

      /* ---------- 交流波形条 ---------- */
      const plotTop = waveTop + (compact ? 20 : 24);
      const plotBottom = contentBottom - 4;
      const waveMid = (plotTop + plotBottom) / 2;
      const waveHalf = Math.max(8, (plotBottom - plotTop) / 2 - 2);
      const boxX0 = padL + 6;
      const boxX1 = width - padR - 6;

      const waveTitleY = waveTop + 9;
      const waveTitleSize = compact ? 11.5 : 12;
      const pText = `P=${fmtNum(P, 2)} W`;
      const pW = textWidthOf(pText, waveTitleSize, true);
      const leftTitleMaxW = Math.max(24, width - padL - padR - pW - 12);
      drawLabel(
        '先副后原 U₁→U₂→I₂→I₁ · u₁实/u₂虚',
        padL,
        waveTitleY,
        cNeutral,
        false,
        'left',
        waveTitleSize,
        false,
        leftTitleMaxW
      );
      drawLabel(
        pText,
        width - padR,
        waveTitleY,
        cEnergy,
        hi('U1') || hi('U2'),
        'right',
        waveTitleSize,
        true
      );

      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.12)' : 'rgba(63,61,56,0.10)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(boxX0, waveMid);
      ctx.lineTo(boxX1, waveMid);
      ctx.stroke();
      ctx.restore();

      const uMax = Math.max(U1, U2, 1e-6);
      const amp1 = Math.max(1.5, waveHalf * 0.92 * (U1 / uMax));
      const amp2 = Math.max(1.5, waveHalf * 0.92 * (U2 / uMax));
      const samples = 110;
      const xAt = (i: number) => boxX0 + ((boxX1 - boxX0) * i) / samples;
      const oscAt = (i: number) => Math.sin(phase - (i / samples) * 4 * Math.PI);

      const drawWave = (
        amp: number,
        color: string,
        emphasized: boolean,
        dashed: boolean
      ) => {
        /* 波形余辉尾迹（仅 dark）：前序相位残影多段渐隐 */
        if (dark && elapsed > 0.02) {
          for (let g = 2; g >= 1; g--) {
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.2;
            ctx.globalAlpha = 0.07 + (2 - g) * 0.06;
            if (dashed) ctx.setLineDash([4, 4]);
            ctx.beginPath();
            for (let i = 0; i <= samples; i++) {
              const px = xAt(i);
              const py =
                waveMid - amp * Math.sin(phase - g * 0.38 - (i / samples) * 4 * Math.PI);
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = emphasized ? 2.5 : 1.8;
        ctx.globalAlpha = dashed ? (emphasized ? 0.95 : 0.72) : 1;
        if (dashed) ctx.setLineDash([5, 4]);
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = emphasized ? 12 : 9;
        }
        ctx.beginPath();
        for (let i = 0; i <= samples; i++) {
          const px = xAt(i);
          const py = waveMid - amp * oscAt(i);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      };

      drawWave(amp1, cEnergy, hi('U1') || activeKey === 'U1', false);
      drawWave(amp2, cEnergy, hi('U2') || activeKey === 'U2', true);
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
  }, [U1, n1, n2, R, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="理想变压器动态分析实验：铁芯原副线圈、交流波形与先副后原因果顺序 U1 到 U2 到 I2 到 I1"
      />
    </div>
  );
};

export default TransformerAcLab;
