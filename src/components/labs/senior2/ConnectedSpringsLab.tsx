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
 * 连接体与弹簧突变实验：m₁ / m₂ / k / cut（0 未剪 / 1 剪轻绳 / 2 剪弹簧）。
 * - 天花板 — 弹簧 — 物块 1(m₁) — 轻绳 — 物块 2(m₂) 的竖直悬挂串联体
 * - 剪断瞬间对比：弹簧弹力不突变 vs 轻绳拉力骤零，输出瞬时加速度 a₁ / a₂ 及方向
 * - 支持 dark-window / light-board、DPR 自适应、ResizeObserver、active=false 休眠
 * - 悬停 Fsp / T / G1 / G2 / a1 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const ConnectedSpringsLab: FC<LabRuntimeProps> = ({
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

  const m1 = clamp(asNumber(params.m1, 2), 0.5, 20);
  const m2 = clamp(asNumber(params.m2, 3), 0.5, 20);
  const k = clamp(asNumber(params.k, 200), 20, 2000);
  const cut = Math.round(clamp(asNumber(params.cut, 0), 0, 2));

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
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    /* ---------- 物理量（g = 10 m/s²，向上为正） ---------- */
    const g = 10;
    const FspPre = (m1 + m2) * g;
    const TPre = m2 * g;
    const G1 = m1 * g;
    const G2 = m2 * g;
    const extPre = FspPre / k;
    const EpPre = (FspPre * FspPre) / (2 * k);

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

      const padL = compact ? 16 : 24;
      const padR = compact ? 16 : 20;
      const padT = compact ? 20 : 26;
      const padB = compact ? 78 : 90;
      const contentBottom = height - padB;

      const panelX = width * (compact ? 0.6 : 0.61);
      const diagramRight = panelX - (compact ? 6 : 12);
      const cx = padL + (diagramRight - padL) * 0.52;

      const ceilingY = padT + 10;
      const avail = Math.max(48, contentBottom - ceilingY);
      const sc = clamp(avail / 270, 0.55, 1);

      /* 真实物理几何：自然长 L₀ + 平衡伸长 x₀ = Fsp/k；轻绳长度严格恒定不可伸长 */
      const naturalSpringLen = 26 * sc;
      const extPx = clamp(extPre * 52 * sc, 12 * sc, 54 * sc);
      const eqSpringLen = naturalSpringLen + extPx;
      const blockW = (compact ? 40 : 50) * clamp(sc, 0.78, 1);
      const blockH = (compact ? 24 : 30) * clamp(sc, 0.78, 1);
      const stringLen = 46 * sc;

      /* 严格尊重用户所选 cut 模式：
       * cut=0 未剪：静止平衡，演示时整体作微幅耦合简谐振动（弹簧伸缩，轻绳严格定长不断）
       * cut=1 剪轻绳：轻绳从中点真实剪断，两截固定长度随 m₁/m₂ 各自运动，m₁ 向上回弹简谐振动，m₂ 自由落体
       * cut=2 剪弹簧：弹簧从中点真实剪断，上下两半瞬间缩回自然长 L₀/2，m₁+m₂ 失重共同自由落体（轻绳松弛不拉长）
       */
      const cyc = elapsedRef.current % 4.5;
      const cutMoment = 0.25;
      const isCutNow = cut !== 0 && (!isPlaying || cyc >= cutMoment);
      const tau = isPlaying && cut !== 0 && cyc >= cutMoment ? cyc - cutMoment : 0;

      const Fsp = isCutNow && cut === 2 ? 0 : FspPre;
      const T = isCutNow ? 0 : TPre;
      const a1Up = !isCutNow ? 0 : cut === 1 ? FspPre / m1 - g : -g;
      const a2Up = !isCutNow ? 0 : -g;

      const eqBlock1Top = ceilingY + eqSpringLen;
      const eqBlock2Top = eqBlock1Top + blockH + stringLen;
      const maxFall2 = Math.max(8, contentBottom - (eqBlock2Top + blockH) - 4);
      const maxFall1 = Math.max(8, contentBottom - (eqBlock1Top + blockH + stringLen + blockH) - 4);

      let dy1 = 0;
      let dy2 = 0;
      if (isPlaying) {
        if (cut === 0) {
          // 未剪断：从弹簧自然长 L₀ 挂重物释放，经阻尼伸长至平衡位置 L₀ + x₀；dy1 === dy2 严格保持轻绳定长不可伸长
          const wSys = clamp(Math.sqrt(k / Math.max(m1 + m2, 0.5)) * 0.55, 2.8, 7.2);
          const settle = Math.exp(-cyc * 1.15) * Math.cos(wSys * cyc);
          const dy = -extPx * settle;
          dy1 = clamp(dy, -(eqSpringLen - naturalSpringLen * 0.55), maxFall2);
          dy2 = dy1;
        } else if (cut === 1 && tau > 0) {
          // 剪轻绳：m₁ 绕新平衡位置 L₀ + m₁g/k 向上简谐回弹，m₂ 自由落体向下
          const w1 = clamp(Math.sqrt(k / Math.max(m1, 0.2)) * 0.55, 3.0, 9.0);
          const newEqShift = extPx * (m2 / (m1 + m2));
          const maxUp = Math.max(8 * sc, eqSpringLen - naturalSpringLen * 0.42);
          const amp1 = Math.min(newEqShift, maxUp * 0.5);
          const rawDy1 = -amp1 * (1 - Math.cos(w1 * tau) * Math.exp(-tau * 0.28));
          dy1 = clamp(rawDy1, -maxUp, maxFall1 * 0.5);
          // m₂ 匀加速自由下落，触底即停
          dy2 = Math.min(maxFall2, 68 * sc * tau * tau);
        } else if (cut === 2 && tau > 0) {
          // 剪弹簧：弹簧弹力与绳拉力同时消失，m₁ 与 m₂ 以相同重力加速度 g 一起自由落体
          const fall = Math.min(maxFall1, 68 * sc * tau * tau);
          dy1 = fall;
          dy2 = fall;
        }
      }

      const block1Top = eqBlock1Top + dy1;
      const block1CY = block1Top + blockH / 2;
      const block1Bottom = block1Top + blockH;
      const block2Top = eqBlock2Top + dy2;
      const block2CY = block2Top + blockH / 2;
      const midStringEq = eqBlock1Top + blockH + stringLen / 2;
      const midStringCur = (block1Bottom + block2Top) / 2;

      const pulse = 0.5 + 0.5 * Math.sin(elapsedRef.current * 5.2);

      const maxForce = Math.max(FspPre, G1, G2, TPre, 1);
      const fMaxPx = clamp(46 * sc, 24, 52);
      const fLen = (f: number): number => (f <= 1e-9 ? 0 : (f / maxForce) * fMaxPx);

      const xG = cx - blockW / 2 - 15 * sc;
      const xF = cx + blockW / 2 + 17 * sc;
      const xA = cx + blockW / 2 + (compact ? 46 : 60) * sc;

      /* ---------- 地板参考线（明确下落终点） ---------- */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.16)' : 'rgba(63,61,56,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, contentBottom);
      ctx.lineTo(diagramRight, contentBottom);
      ctx.stroke();
      ctx.restore();

      /* ---------- 天花板 ---------- */
      ctx.save();
      ctx.strokeStyle = cNeutral;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 62 * sc, ceilingY);
      ctx.lineTo(cx + 62 * sc, ceilingY);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = -5; i <= 5; i++) {
        const hx = cx + i * 11 * sc;
        ctx.moveTo(hx, ceilingY);
        ctx.lineTo(hx - 6 * sc, ceilingY - 7 * sc);
      }
      ctx.stroke();
      ctx.restore();

      /* ---------- 自然长 L₀ 参考刻度 ---------- */
      const l0Y = ceilingY + naturalSpringLen;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.28)' : 'rgba(63,61,56,0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 26 * sc, l0Y);
      ctx.lineTo(cx - 10 * sc, l0Y);
      ctx.stroke();
      ctx.restore();
      drawLabel('L₀', cx - 29 * sc, l0Y, cNeutral, false, 'right', compact ? 11.5 : 12, true);

      /* ---------- 弹簧（未剪连至 m₁；剪弹簧后上下两半迅速缩回各自自然长 L₀/2，绝不拉伸） ---------- */
      const springHi = hi('Fsp');
      const drawZig = (yA: number, yB: number, coils = 9) => {
        if (yB - yA < 2) return;
        const lead = Math.min(4 * sc, (yB - yA) * 0.15);
        const start = yA + lead;
        const end = yB - lead;
        ctx.beginPath();
        ctx.moveTo(cx, yA);
        ctx.lineTo(cx, start);
        for (let i = 1; i < coils; i++) {
          const yy = start + ((end - start) * i) / coils;
          const xx = cx + (i % 2 === 0 ? -1 : 1) * 7.5 * sc;
          ctx.lineTo(xx, yy);
        }
        ctx.lineTo(cx, end);
        ctx.lineTo(cx, yB);
        ctx.stroke();
      };
      ctx.save();
      ctx.strokeStyle = springHi ? cForce : cNeutral;
      ctx.lineWidth = springHi ? 2.6 : 1.7;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      if (dark && springHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      if (isCutNow && cut === 2) {
        // 剪断弹簧后，上下两半各自在 ~0.12s 内弹回固定自然半长 L₀/2（附加微小余振）
        const halfNat = naturalSpringLen * 0.48;
        const relax = isPlaying ? 1 - Math.exp(-tau / 0.055) : 1;
        const tremor = isPlaying ? Math.sin(tau * 34) * Math.exp(-tau * 7) * 2.2 * sc : 0;
        const halfLen = Math.max(8 * sc, halfNat + (eqSpringLen * 0.46 - halfNat) * (1 - relax) + tremor);
        // 上半段固定挂在天花板下，永不随 m₁ 下拉
        drawZig(ceilingY, ceilingY + halfLen, 5);
        // 下半段固定在 m₁ 顶部，随 m₁ 一起自由落体
        drawZig(Math.max(ceilingY + halfLen + 4 * sc, block1Top - halfLen), block1Top, 5);
      } else {
        drawZig(ceilingY, block1Top, 10);
      }
      ctx.restore();

      /* ---------- 轻绳（严格不可伸长：未剪时长度恒为 stringLen；剪轻绳后两截固定长度随各自物块脱离） ---------- */
      const stringHi = hi('T');
      ctx.save();
      ctx.strokeStyle = stringHi ? cForce : cNeutral;
      ctx.lineWidth = stringHi ? 2.5 : 1.6;
      ctx.lineCap = 'round';
      if (dark && stringHi) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = 10;
      }
      if (isCutNow && cut === 1) {
        // 剪断轻绳：上截固定长度挂在 m₁ 底部随 m₁ 上升，下截固定长度随 m₂ 下落，中间断口自然拉开
        const stubLen = stringLen * 0.34;
        const sway = isPlaying ? Math.sin(tau * 9.5) * 3.5 * sc * Math.exp(-tau * 0.4) : 1.8 * sc;
        // 上截轻绳（随 m₁ 回弹微摆）
        ctx.beginPath();
        ctx.moveTo(cx, block1Bottom);
        ctx.quadraticCurveTo(cx + sway * 0.7, block1Bottom + stubLen * 0.55, cx + sway, block1Bottom + stubLen);
        ctx.stroke();
        // 下截轻绳（随 m₂ 自由下落微飘）
        const lowerTopY = Math.max(block1Bottom + stubLen + 6 * sc, block2Top - stubLen);
        ctx.beginPath();
        ctx.moveTo(cx, block2Top);
        ctx.quadraticCurveTo(cx - sway * 0.6, (block2Top + lowerTopY) / 2, cx - sway * 0.9, lowerTopY);
        ctx.stroke();
      } else if (isCutNow && cut === 2) {
        // 剪断弹簧后两物块共同失重下落：轻绳保持原长但拉力为 0（略显松弛微弯）
        const slack = isPlaying ? Math.min(3.8 * sc, tau * 12 * sc) : 2.5 * sc;
        ctx.beginPath();
        ctx.moveTo(cx, block1Bottom);
        ctx.quadraticCurveTo(cx + slack, midStringCur, cx, block2Top);
        ctx.stroke();
      } else {
        // 未剪断：绷直且长度严格恒定
        ctx.beginPath();
        ctx.moveTo(cx, block1Bottom);
        ctx.lineTo(cx, block2Top);
        ctx.stroke();
      }
      ctx.restore();

      /* ---------- 剪断标记（仅在剪断发生瞬间或静止 t=0⁺ 展示，播放脱离后渐淡免遮挡） ---------- */
      if (isCutNow) {
        const breakY = cut === 1 ? midStringEq : ceilingY + eqSpringLen * 0.5;
        const markAlpha = isPlaying ? clamp(1 - tau / 0.85, 0, 1) : 1;
        if (markAlpha > 0.04) {
          ctx.save();
          ctx.strokeStyle = cForce;
          ctx.globalAlpha = (0.45 + 0.35 * pulse) * markAlpha;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(cx, breakY, (9 + 4 * pulse) * sc, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = markAlpha;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(cx - 5.5 * sc, breakY - 6 * sc);
          ctx.lineTo(cx + 5.5 * sc, breakY + 6 * sc);
          ctx.moveTo(cx + 5.5 * sc, breakY - 6 * sc);
          ctx.lineTo(cx - 5.5 * sc, breakY + 6 * sc);
          ctx.stroke();
          drawLabel('剪断', cx + 13 * sc, breakY - 11 * sc, cForce, true, 'left', compact ? 11.5 : 12);
          ctx.restore();
        }
      }

      /* ---------- 物块 ---------- */
      const drawBlock = (centerY: number, labelText: string, sym: string) => {
        const x = cx - blockW / 2;
        const y = centerY - blockH / 2;
        const isHi = hi(sym);
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(203,213,225,0.14)' : 'rgba(63,61,56,0.08)';
        ctx.strokeStyle = isHi ? cForce : cNeutral;
        ctx.lineWidth = isHi ? 2.4 : 1.5;
        if (dark) {
          ctx.shadowColor = isHi ? cForce : cNeutral;
          ctx.shadowBlur = isHi ? 12 : 8;
        }
        ctx.beginPath();
        ctx.rect(x, y, blockW, blockH);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLabel(
          labelText,
          cx,
          centerY,
          cNeutral,
          false,
          'center',
          compact ? 11.5 : 12,
          true
        );
      };
      drawBlock(block1CY, 'm₁', 'G1');
      drawBlock(block2CY, 'm₂', 'G2');

      /* ---------- 力矢量 ---------- */
      const g1Len = fLen(G1);
      const g2Len = fLen(G2);
      const fspLen = fLen(Fsp);
      const tLen = Math.min(fLen(T), stringLen * 0.32);
      const g1Hi = hi('G1');
      const g2Hi = hi('G2');

      // Fsp：弹簧弹力（向上拉物块 1）
      if (fspLen > 1) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = springHi ? 12 : 8;
        }
        arrow(xF, block1Top + 2, xF, block1Top - fspLen, cForce, springHi ? 3.2 : 2, 7);
        ctx.restore();
        drawLabel(
          Fsp > 0 ? 'F_sp' : 'F_sp=0',
          xF + 8,
          block1Top - fspLen * 0.55 - 4,
          cForce,
          springHi,
          'left',
          compact ? 11.5 : 12,
          true
        );
      } else {
        drawLabel(
          'F_sp=0',
          xF + 8,
          block1Top - 16 * sc,
          cForce,
          springHi,
          'left',
          compact ? 11.5 : 12,
          true
        );
      }

      // G1 / G2：重力（向下）
      ctx.save();
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = g1Hi ? 12 : 8;
      }
      arrow(xG, block1CY, xG, block1CY + Math.max(g1Len, 8), cForce, g1Hi ? 3 : 1.9, 6);
      ctx.restore();
      drawLabel(
        'G₁',
        xG - 7,
        block1CY + Math.max(g1Len, 8) * 0.55,
        cForce,
        g1Hi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      ctx.save();
      if (dark) {
        ctx.shadowColor = cForce;
        ctx.shadowBlur = g2Hi ? 12 : 8;
      }
      arrow(xG, block2CY, xG, block2CY + Math.max(g2Len, 8), cForce, g2Hi ? 3 : 1.9, 6);
      ctx.restore();
      drawLabel(
        'G₂',
        xG - 7,
        block2CY + Math.max(g2Len, 8) * 0.55,
        cForce,
        g2Hi,
        'right',
        compact ? 11.5 : 12,
        true
      );

      // T：轻绳拉力（物块 1 向下、物块 2 向上）
      if (T > 1e-6 && tLen > 1) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = stringHi ? 12 : 8;
        }
        arrow(xF, block1Bottom, xF, block1Bottom + tLen, cForce, stringHi ? 3 : 1.9, 6);
        arrow(xF, block2Top, xF, block2Top - tLen, cForce, stringHi ? 3 : 1.9, 6);
        ctx.restore();
        drawLabel('T', xF + 8, midStringCur, cForce, stringHi, 'left', compact ? 11.5 : 12, true);
      } else {
        drawLabel('T=0', xF + 8, midStringCur, cForce, stringHi, 'left', compact ? 11.5 : 12, true);
      }

      /* ---------- 瞬时加速度矢量 ---------- */
      const a1Hi = hi('a1');
      const aLen = (a: number): number =>
        Math.abs(a) < 1e-6 ? 0 : clamp(12 + Math.sqrt(Math.abs(a)) * 3.2, 14, 44) * sc;

      const a1Len = aLen(a1Up);
      const a2Len = aLen(a2Up);

      if (a1Len > 0) {
        const y0 = block1CY;
        const y1 = a1Up > 0 ? y0 - a1Len : y0 + a1Len;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = a1Hi ? 12 : 8;
        }
        arrow(xA, y0, xA, y1, cAcc, a1Hi ? 3.2 : 2.1, 7);
        ctx.restore();
        drawLabel(
          'a₁',
          xA + 8,
          (y0 + y1) / 2,
          cAcc,
          a1Hi,
          'left',
          compact ? 11.5 : 12,
          true
        );
      } else {
        drawLabel('a₁=0', xA + 6, block1CY, cAcc, a1Hi, 'left', compact ? 11.5 : 12, true);
      }

      if (a2Len > 0) {
        const y0 = block2CY;
        const y1 = a2Up > 0 ? y0 - a2Len : y0 + a2Len;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = hi('a1') ? 12 : 8;
        }
        arrow(xA, y0, xA, y1, cAcc, 2.1, 7);
        ctx.restore();
        drawLabel(
          'a₂',
          xA + 8,
          (y0 + y1) / 2,
          cAcc,
          false,
          'left',
          compact ? 11.5 : 12,
          true
        );
      } else {
        drawLabel('a₂=0', xA + 6, block2CY, cAcc, false, 'left', compact ? 11.5 : 12, true);
      }

      /* ---------- 右侧读数面板 ---------- */
      const rowH = compact ? 16 : 18;
      const panelTop = padT + 2;
      const titleSize = compact ? 11.5 : 12.5;
      const stateColor = cut === 0 ? cKin : cForce;
      const stateText =
        cut === 0 ? '未剪断 · 系统平衡' : cut === 1 ? '剪断轻绳 · t = 0⁺' : '剪断弹簧 · t = 0⁺';

      drawLabel('瞬时受力分析', panelX, panelTop + 4, cNeutral, false, 'left', titleSize, false);
      drawLabel(stateText, panelX, panelTop + 4 + rowH + 2, stateColor, cut !== 0, 'left', titleSize, false);

      const dividerY = panelTop + 4 + rowH * 2 + 5;
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.22)' : 'rgba(63,61,56,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(panelX, dividerY);
      ctx.lineTo(width - padR, dividerY);
      ctx.stroke();
      ctx.restore();

      const a1Text =
        Math.abs(a1Up) < 0.05
          ? '0'
          : `${Math.abs(a1Up).toFixed(1)} ${a1Up > 0 ? '↑' : '↓'}`;
      const a2Text =
        Math.abs(a2Up) < 0.05
          ? '0'
          : `${Math.abs(a2Up).toFixed(1)} ${a2Up > 0 ? '↑' : '↓'}`;

      interface Row {
        sym?: string;
        text: string;
        color: string;
      }
      const rows: Row[] = [
        { sym: 'Fsp', text: `F_sp = ${Fsp.toFixed(1)} N`, color: cForce },
        { sym: 'T', text: `T = ${T.toFixed(1)} N`, color: cForce },
        { sym: 'a1', text: `a₁ = ${a1Text} m/s²`, color: cAcc },
        { text: `a₂ = ${a2Text} m/s²`, color: cAcc },
        { sym: 'G1', text: `G₁ = ${G1.toFixed(1)} N`, color: cForce },
        { sym: 'G2', text: `G₂ = ${G2.toFixed(1)} N`, color: cForce },
        { text: `x₀ = ${extPre.toFixed(3)} m`, color: cNeutral },
        { text: `E_p = ${EpPre.toFixed(1)} J`, color: cEnergy }
      ];

      const rowsTop = dividerY + rowH * 0.9;
      const maxRows = Math.max(1, Math.floor((contentBottom - rowsTop) / rowH));
      const shown = rows.slice(0, maxRows);
      shown.forEach((row, idx) => {
        const ry = rowsTop + idx * rowH + rowH * 0.35;
        drawLabel(
          row.text,
          panelX,
          ry,
          row.color,
          row.sym ? hi(row.sym) : false,
          'left',
          compact ? 11.5 : 12,
          true
        );
        if (row.sym) {
          hitsRef.current.push({ sym: row.sym, x: panelX + 34, y: ry, r: 13 });
        }
      });

      const noteSize = compact ? 11.5 : 12;
      const noteY = rowsTop + shown.length * rowH + rowH * 0.5;
      const note =
        cut === 1
          ? '弹簧弹力不突变，绳拉力骤零'
          : cut === 2
          ? '弹簧与绳的弹力同时消失'
          : 'F_sp 与 T 共同平衡两物块';
      if (noteY - noteSize / 2 >= rowsTop + shown.length * rowH - rowH * 0.6 && noteY + noteSize / 2 <= contentBottom) {
        drawLabel(note, panelX, noteY, cNeutral, false, 'left', noteSize, false);
      }

      /* ---------- 画布悬停热区 ---------- */
      hitsRef.current.push({
        sym: 'Fsp',
        x: xF,
        y: block1Top - Math.max(fspLen, 10) * 0.5,
        r: 24
      });
      hitsRef.current.push({ sym: 'T', x: cx, y: midStringCur, r: 22 });
      hitsRef.current.push({ sym: 'T', x: xF, y: midStringCur, r: 18 });
      hitsRef.current.push({
        sym: 'G1',
        x: xG,
        y: block1CY + Math.max(g1Len, 8) * 0.55,
        r: 22
      });
      hitsRef.current.push({
        sym: 'G2',
        x: xG,
        y: block2CY + Math.max(g2Len, 8) * 0.55,
        r: 22
      });
      hitsRef.current.push({
        sym: 'a1',
        x: xA,
        y: block1CY + (a1Up > 0 ? -1 : 1) * Math.max(a1Len, 8) * 0.5,
        r: 24
      });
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
  }, [m1, m2, k, cut, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="连接体与弹簧突变实验：悬挂双物块剪断轻绳或弹簧的瞬时受力与加速度对比"
      />
    </div>
  );
};

export default ConnectedSpringsLab;
