import { useEffect, useRef, useState } from 'react';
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

interface DragState {
  active: boolean;
  pointerId: number;
  lastPx: number;
  value: number;
}

interface RoadGeom {
  pxPerMeter: number;
  rulerY: number;
  rulerX1: number;
  rulerX2: number;
  handleX: number;
  handleY: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function rgba(hex: string, alpha: number): string {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * 追及与相遇实验：后车 A 以 vA 行驶、以 a 匀减速刹车，前车 B 以 vB 匀速；
 * 支持直接在画布上拖动初始间距 x0 标尺，实时联动画布下方 v-t 面积阴影，
 * 标记共速时刻、最小间距与防撞临界 x临界 = (vA−vB)²/(2a)。
 * 悬停 vA / vB / a / dx 触发 onHoverSymbol，highlightedSymbol 高亮。
 */
export const ChaseEncounterLab: FC<LabRuntimeProps> = ({
  params,
  surface,
  isPlaying,
  resetSignal,
  active,
  highlightedSymbol,
  onHoverSymbol,
  onParamChange,
  compact = false
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elapsedRef = useRef(0);
  const hitsRef = useRef<HitTarget[]>([]);
  const hoverRef = useRef<string | null>(null);
  const lastResetRef = useRef(resetSignal);
  const dragRef = useRef<DragState>({ active: false, pointerId: -1, lastPx: 0, value: 10 });
  const geomRef = useRef<RoadGeom>({
    pxPerMeter: 8,
    rulerY: 0,
    rulerX1: 0,
    rulerX2: 0,
    handleX: 0,
    handleY: 0
  });
  const [localX0, setLocalX0] = useState(10);

  const vA = clamp(asNumber(params.vA, 12), 4, 30);
  const vB = clamp(asNumber(params.vB, 8), 2, 25);
  const aA = clamp(asNumber(params.aA, 2), 0.5, 6);
  const x0 = clamp(asNumber(params.x0, localX0), 2, 40);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      dragRef.current.active = false;
      hoverRef.current = null;
      setLocalX0(10);
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cForce = semanticColor('force', surface);
    const cField = semanticColor('field', surface);

    /* ── 物理量：后车 A 以 aA 匀减速，前车 B 匀速 ── */
    const dv = vA - vB;
    const closing = dv > 1e-6;
    const tStop = vA / aA;
    const tEqual = closing ? dv / aA : 0;
    const xCrit = closing ? (dv * dv) / (2 * aA) : 0;
    const disc = dv * dv - 2 * aA * x0;
    const willHit = closing && disc > 1e-6;
    const tHit = willHit ? (dv - Math.sqrt(disc)) / aA : Infinity;
    const nearCrit = closing && !willHit && Math.abs(x0 - xCrit) < 0.15;
    const statusKind: 'safe' | 'crit' | 'hit' | 'no' = !closing ? 'no' : willHit ? 'hit' : nearCrit ? 'crit' : 'safe';
    const tStar = !closing ? 0 : willHit ? tHit : tEqual;
    const minGap = !closing ? x0 : willHit ? 0 : Math.max(0, x0 - xCrit);
    const rawTs = !closing ? 3.2 : willHit ? Math.max(tHit * 1.3, 1.8) : Math.max(tEqual * 1.25, 2.2);
    const Ts = clamp(rawTs, 1.6, 11);
    const tChartRaw = !closing
      ? Math.max(2.4, tStop * 0.6)
      : Math.max(tEqual * 1.2, willHit ? tHit * 1.3 : tEqual * 1.1, 1.4);
    const tChartMax = clamp(tChartRaw, 1.2, 30);

    const hi = (sym: string): boolean =>
      highlightedSymbol === sym || hoverRef.current === sym;

    const arrow = (
      ax1: number,
      ay1: number,
      ax2: number,
      ay2: number,
      color: string,
      lw: number,
      head = 6
    ) => {
      const ang = Math.atan2(ay2 - ay1, ax2 - ax1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax1, ay1);
      ctx.lineTo(ax2, ay2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax2, ay2);
      ctx.lineTo(ax2 - head * Math.cos(ang - 0.42), ay2 - head * Math.sin(ang - 0.42));
      ctx.lineTo(ax2 - head * Math.cos(ang + 0.42), ay2 - head * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const rrPath = (rx: number, ry: number, rw: number, rh: number, rad: number) => {
      const r = Math.max(0, Math.min(rad, rw / 2, rh / 2));
      ctx.beginPath();
      ctx.moveTo(rx + r, ry);
      ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, r);
      ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, r);
      ctx.arcTo(rx, ry + rh, rx, ry, r);
      ctx.arcTo(rx, ry, rx + rw, ry, r);
      ctx.closePath();
    };

    const drawLabel = (
      text: string,
      lx: number,
      ly: number,
      color: string,
      emphasized: boolean,
      align: CanvasTextAlign = 'center',
      mono = false,
      sizeOverride?: number,
      maxWidth?: number
    ) => {
      const minSize = compact ? 11.5 : 12;
      const fontSize = Math.max(sizeOverride ?? minSize, minSize);
      ctx.save();
      ctx.font = `${emphasized ? 700 : 500} ${fontSize}px ${
        mono ? CANVAS_FONT_MONO : CANVAS_FONT_SANS
      }`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      if (emphasized && dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 9;
      }
      const margin = 14;
      const limitW = Math.max(12, Math.min(width - margin * 2, maxWidth ?? width - margin * 2));
      let out = text;
      if (ctx.measureText(out).width > limitW) {
        let lo = 0;
        let hiIdx = out.length;
        while (lo < hiIdx) {
          const mid = Math.ceil((lo + hiIdx) / 2);
          if (ctx.measureText(`${out.slice(0, mid)}…`).width <= limitW) lo = mid;
          else hiIdx = mid - 1;
        }
        out = lo > 0 ? `${out.slice(0, lo)}…` : '';
      }
      const textW = ctx.measureText(out).width;
      let drawX = lx;
      if (align === 'left') drawX = clamp(lx, margin, Math.max(margin, width - margin - textW));
      else if (align === 'right') drawX = clamp(lx, margin + textW, Math.max(margin + textW, width - margin));
      else {
        const half = textW / 2;
        drawX = clamp(lx, margin + half, Math.max(margin + half, width - margin - half));
      }
      const drawY = clamp(ly, margin + fontSize / 2, Math.max(margin + fontSize / 2, height - margin - fontSize / 2));
      ctx.fillText(out, drawX, drawY);
      ctx.restore();
    };

    const pushHit = (sym: string, hx: number, hy: number, hr: number) => {
      hitsRef.current.push({ sym, x: hx, y: hy, r: hr });
    };

    let width = 640;
    let height = 400;

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 12 : 16;
      const padB = compact ? 10 : 14;
      const contentW = Math.max(120, width - padL - padR);
      const contentH = Math.max(120, height - padT - padB);

      const stripH = compact ? 36 : 44;
      const graphBoxH = Math.max(78, contentH * 0.36);
      const sceneAvailH = Math.max(64, contentH - stripH - graphBoxH - 8);
      const sceneTop = padT + stripH;
      const graphTop = sceneTop + sceneAvailH + 8;

      const roadLeft = padL + 2;
      const roadRight = width - padR - 2;
      const roadW = Math.max(80, roadRight - roadLeft);

      const roadCenterY = sceneTop + sceneAvailH * 0.64;
      const roadH = clamp(sceneAvailH * 0.25, 30, 58);
      const roadTop = roadCenterY - roadH / 2;
      const roadBottom = roadCenterY + roadH / 2;
      const rulerY = Math.max(sceneTop + 10, roadTop - clamp(sceneAvailH * 0.2, 18, 34));

      const carH = clamp(roadH * 0.78, 18, 42);
      const carLen = Math.min(clamp(carH * 2.25, 40, 104), roadW * 0.24);
      const carCenterY = roadCenterY - 2;

      const xDomainMax = Math.max(4, x0 + vB * Ts + 2);
      const xStartPx = roadLeft + carLen + 6;
      const xEndPx = Math.max(xStartPx + 24, roadRight - carLen - 4);
      const ppm = Math.max(0.25, (xEndPx - xStartPx) / xDomainMax);
      const mapWorld = (wx: number): number => xStartPx + wx * ppm;

      const rulerX1 = mapWorld(0);
      const rulerX2 = mapWorld(x0);
      const handleX = (rulerX1 + rulerX2) / 2;
      geomRef.current = { pxPerMeter: ppm, rulerY, rulerX1, rulerX2, handleX, handleY: rulerY };

      /* ── 动画时间 ── */
      const cyc = elapsedRef.current % 5;
      const progress = clamp(cyc / 4.4, 0, 1);
      const tSimRaw = progress * Ts;
      const tSim = willHit ? Math.min(tSimRaw, tHit) : tSimRaw;
      const xAfrontWorld =
        tSim <= tStop
          ? vA * tSim - 0.5 * aA * tSim * tSim
          : vA * tStop - 0.5 * aA * tStop * tStop;
      const xBrearWorld = x0 + vB * tSim;
      const speedA = Math.max(0, vA - aA * tSim);
      const speedB = vB;
      const liveGap = Math.max(0, xBrearWorld - xAfrontWorld);
      const atImpact = willHit && tSimRaw >= tHit - 1e-6;

      /* ── 场景背景 ── */
      const skyGrad = ctx.createLinearGradient(0, sceneTop, 0, roadBottom + 10);
      skyGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.05)' : 'rgba(37,99,235,0.035)');
      skyGrad.addColorStop(1, dark ? 'rgba(96,165,250,0.015)' : 'rgba(37,99,235,0.01)');
      ctx.save();
      ctx.fillStyle = skyGrad;
      rrPath(padL - 4, sceneTop - 4, contentW + 8, sceneAvailH + 6, 10);
      ctx.fill();
      ctx.restore();

      /* 远景速度线（水平雷达网格） */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.10 : 0.08);
      ctx.lineWidth = 1;
      for (let gidx = 0; gidx < 4; gidx++) {
        const gridY = sceneTop + (sceneAvailH * (gidx + 0.5)) / 4;
        ctx.beginPath();
        ctx.moveTo(padL + 8, gridY);
        ctx.lineTo(width - padR - 8, gridY);
        ctx.stroke();
      }
      ctx.restore();

      /* ── 路面 ── */
      const roadGrad = ctx.createLinearGradient(0, roadTop, 0, roadBottom);
      roadGrad.addColorStop(0, dark ? 'rgba(148,163,184,0.16)' : 'rgba(63,61,56,0.09)');
      roadGrad.addColorStop(1, dark ? 'rgba(15,23,42,0.42)' : 'rgba(63,61,56,0.05)');
      ctx.save();
      ctx.fillStyle = roadGrad;
      rrPath(roadLeft - 2, roadTop, roadW + 4, roadH, 8);
      ctx.fill();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.22 : 0.16);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      /* 车道虚线 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.32 : 0.24);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([10, 9]);
      ctx.beginPath();
      ctx.moveTo(roadLeft + 4, roadCenterY + roadH * 0.26);
      ctx.lineTo(roadRight - 4, roadCenterY + roadH * 0.26);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      /* 路面米制刻度 */
      ctx.save();
      const meterStep = xDomainMax > 120 ? 20 : xDomainMax > 60 ? 10 : xDomainMax > 25 ? 5 : 2;
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.25 : 0.18);
      ctx.lineWidth = 1;
      for (let mt = 0; mt <= xDomainMax + 0.01; mt += meterStep) {
        const mx = mapWorld(mt);
        if (mx > roadRight - 4) break;
        ctx.beginPath();
        ctx.moveTo(mx, roadBottom - 5);
        ctx.lineTo(mx, roadBottom);
        ctx.stroke();
      }
      ctx.restore();

      /* 初始位置虚线 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.24 : 0.18);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(rulerX1, rulerY + 8);
      ctx.lineTo(rulerX1, roadCenterY);
      ctx.moveTo(rulerX2, rulerY + 8);
      ctx.lineTo(rulerX2, roadCenterY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      /* ── 可拖动 x₀ 标尺 ── */
      const rulerHi = hi('dx');
      const rulerColor = rulerHi ? cForce : cNeutral;
      ctx.save();
      ctx.strokeStyle = rulerColor;
      ctx.fillStyle = rulerColor;
      ctx.lineWidth = rulerHi ? 2.2 : 1.5;
      if (dark) {
        ctx.shadowColor = rulerColor;
        ctx.shadowBlur = rulerHi ? 12 : 6;
      }
      ctx.beginPath();
      ctx.moveTo(rulerX1, rulerY);
      ctx.lineTo(rulerX2, rulerY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rulerX1, rulerY - 7);
      ctx.lineTo(rulerX1, rulerY + 7);
      ctx.moveTo(rulerX2, rulerY - 7);
      ctx.lineTo(rulerX2, rulerY + 7);
      ctx.stroke();
      /* 双向小箭头 */
      if (Math.abs(rulerX2 - rulerX1) > 16) {
        arrow(rulerX1 + 2, rulerY, rulerX1 + 10, rulerY, rulerColor, 1.4, 4);
        arrow(rulerX2 - 2, rulerY, rulerX2 - 10, rulerY, rulerColor, 1.4, 4);
      }
      /* 拖动手柄 */
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(handleX, rulerY, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.82)' : 'rgba(255,255,255,0.92)';
      ctx.fill();
      ctx.strokeStyle = rulerColor;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = rulerColor;
      for (let didx = -1; didx <= 1; didx++) {
        ctx.beginPath();
        ctx.arc(handleX + didx * 3, rulerY, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawLabel(
        `x₀ = ${x0.toFixed(1)} m`,
        handleX,
        rulerY - 15,
        rulerColor,
        rulerHi,
        'center',
        true,
        compact ? 11.5 : 12,
        contentW * 0.6
      );
      drawLabel(
        compact ? '拖动' : '⇔ 拖动画布标尺',
        handleX,
        rulerY + 16,
        rgba(cNeutral, dark ? 0.75 : 0.65),
        false,
        'center',
        false,
        compact ? 11.5 : 11.5,
        contentW * 0.5
      );
      pushHit('dx', handleX, rulerY, Math.max(24, Math.abs(rulerX2 - rulerX1) / 2 + 10));

      /* ── 车体绘制 ── */
      const maxSpeed = Math.max(vA, vB, 1);
      const drawCar = (
        anchorWorldX: number,
        isRearCar: boolean,
        speedVal: number,
        color: string,
        wheelAngleVal: number,
        carHi: boolean
      ) => {
        const anchorPx = mapWorld(anchorWorldX);
        const cLeft = isRearCar ? anchorPx - carLen : anchorPx;
        const cTop = carCenterY - carH / 2;

        /* 速度拖尾流光 */
        if (speedVal > 0.15) {
          const norm = clamp(speedVal / maxSpeed, 0, 1);
          ctx.save();
          ctx.lineCap = 'round';
          for (let sidx = 0; sidx < 3; sidx++) {
            const streakY = cTop + carH * (0.32 + sidx * 0.2);
            const streakLen = clamp((10 + norm * 38) * (1 - sidx * 0.18), 8, 52);
            const streakGrad = ctx.createLinearGradient(cLeft - 4 - streakLen, 0, cLeft - 4, 0);
            streakGrad.addColorStop(0, rgba(color, 0));
            streakGrad.addColorStop(1, rgba(color, dark ? 0.55 : 0.38));
            ctx.strokeStyle = streakGrad;
            ctx.lineWidth = sidx === 1 ? 2.2 : 1.3;
            ctx.beginPath();
            ctx.moveTo(cLeft - 4 - streakLen, streakY);
            ctx.lineTo(cLeft - 4, streakY);
            ctx.stroke();
          }
          ctx.restore();
        }

        /* 前照灯光锥 */
        const frontX = cLeft + carLen;
        const lightY = cTop + carH * 0.56;
        const beamGrad = ctx.createLinearGradient(frontX, 0, frontX + carLen * 0.42, 0);
        beamGrad.addColorStop(0, rgba(color, dark ? 0.34 : 0.22));
        beamGrad.addColorStop(1, rgba(color, 0));
        ctx.save();
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(frontX - 2, lightY);
        ctx.lineTo(frontX + carLen * 0.42, lightY - carH * 0.2);
        ctx.lineTo(frontX + carLen * 0.42, lightY + carH * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        /* 流线车体 */
        ctx.save();
        if (dark) {
          ctx.shadowColor = color;
          ctx.shadowBlur = carHi ? 18 : 10;
        }
        const bodyGrad = ctx.createLinearGradient(cLeft, cTop, cLeft + carLen, cTop + carH);
        bodyGrad.addColorStop(0, rgba(color, dark ? 0.46 : 0.34));
        bodyGrad.addColorStop(0.55, rgba(color, dark ? 0.24 : 0.18));
        bodyGrad.addColorStop(1, rgba(color, dark ? 0.12 : 0.10));
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = color;
        ctx.lineWidth = carHi ? 2.5 : 1.8;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(cLeft + carLen * 0.04, cTop + carH * 0.74);
        ctx.bezierCurveTo(
          cLeft + carLen * 0.08,
          cTop + carH * 0.34,
          cLeft + carLen * 0.24,
          cTop + carH * 0.14,
          cLeft + carLen * 0.44,
          cTop + carH * 0.15
        );
        ctx.bezierCurveTo(
          cLeft + carLen * 0.66,
          cTop + carH * 0.10,
          cLeft + carLen * 0.86,
          cTop + carH * 0.28,
          cLeft + carLen * 0.95,
          cTop + carH * 0.6
        );
        ctx.lineTo(cLeft + carLen * 0.97, cTop + carH * 0.76);
        ctx.quadraticCurveTo(cLeft + carLen * 0.5, cTop + carH * 0.86, cLeft + carLen * 0.03, cTop + carH * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* 车顶高光 */
        ctx.save();
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.72)';
        ctx.lineWidth = 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cLeft + carLen * 0.2, cTop + carH * 0.3);
        ctx.bezierCurveTo(
          cLeft + carLen * 0.36,
          cTop + carH * 0.14,
          cLeft + carLen * 0.58,
          cTop + carH * 0.12,
          cLeft + carLen * 0.74,
          cTop + carH * 0.24
        );
        ctx.stroke();
        ctx.restore();

        /* 车窗 */
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.62)' : 'rgba(255,255,255,0.82)';
        ctx.strokeStyle = rgba(color, 0.65);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cLeft + carLen * 0.3, cTop + carH * 0.5);
        ctx.lineTo(cLeft + carLen * 0.42, cTop + carH * 0.22);
        ctx.lineTo(cLeft + carLen * 0.66, cTop + carH * 0.22);
        ctx.lineTo(cLeft + carLen * 0.76, cTop + carH * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        /* 车轮 */
        const wheelR = Math.max(3.5, carH * 0.17);
        const wheelY = cTop + carH * 0.86;
        for (let widx = 0; widx < 2; widx++) {
          const wheelX = cLeft + carLen * (widx === 0 ? 0.23 : 0.77);
          ctx.save();
          ctx.fillStyle = dark ? 'rgba(4,8,15,0.92)' : 'rgba(40,40,38,0.92)';
          ctx.strokeStyle = rgba(color, 0.85);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(wheelX, wheelY, wheelR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = rgba(color, 0.9);
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let sp = 0; sp < 4; sp++) {
            const sang = wheelAngleVal + (sp * Math.PI) / 4;
            ctx.moveTo(
              wheelX - Math.cos(sang) * wheelR * 0.62,
              wheelY - Math.sin(sang) * wheelR * 0.62
            );
            ctx.lineTo(
              wheelX + Math.cos(sang) * wheelR * 0.62,
              wheelY + Math.sin(sang) * wheelR * 0.62
            );
          }
          ctx.stroke();
          ctx.restore();
        }

        /* 尾灯 */
        ctx.save();
        ctx.fillStyle = cForce;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 8;
        }
        ctx.beginPath();
        ctx.arc(cLeft + carLen * 0.045, cTop + carH * 0.52, Math.max(1.6, carH * 0.055), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        /* 车标徽记 */
        const badgeR = Math.max(7, carH * 0.2);
        const badgeX = cLeft + carLen * 0.52;
        const badgeY = cTop + carH * 0.44;
        ctx.save();
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.72)' : 'rgba(255,255,255,0.9)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLabel(
          isRearCar ? 'A' : 'B',
          badgeX,
          badgeY,
          color,
          carHi,
          'center',
          true,
          compact ? 11.5 : 12
        );

        /* 速度箭头 */
        const sx = cLeft + carLen * 0.5;
        const sy = cTop - 7;
        const sLen = clamp(10 + (speedVal / maxSpeed) * 26, 8, 38);
        const showSpeed = speedVal > 0.05;
        if (showSpeed) {
          ctx.save();
          if (dark) {
            ctx.shadowColor = color;
            ctx.shadowBlur = carHi ? 10 : 6;
          }
          arrow(sx, sy, sx + sLen, sy, color, carHi ? 2.6 : 1.8, 5);
          ctx.restore();
        }
        return { cLeft, cTop, frontX, bodyCx: cLeft + carLen * 0.5 };
      };

      const wheelAngleNow = elapsedRef.current * 2.4 + Math.max(0, xAfrontWorld) * 0.6;
      const carAgeom = drawCar(0, true, speedA, cKin, wheelAngleNow, hi('vA'));
      const carBgeom = drawCar(x0, false, speedB, cField, wheelAngleNow * 0.9, hi('vB'));

      /* 刹车加速度 a 箭头（指向左） */
      const aArrowLen = clamp(18 + aA * 3.5, 16, 36);
      const aArrowX = carAgeom.bodyCx;
      const aArrowY = roadBottom + (compact ? 12 : 14);
      ctx.save();
      if (dark) {
        ctx.shadowColor = cAcc;
        ctx.shadowBlur = hi('a') ? 10 : 6;
      }
      arrow(aArrowX, aArrowY, aArrowX - aArrowLen, aArrowY, cAcc, hi('a') ? 2.8 : 2, 6);
      ctx.restore();
      drawLabel(
        `a = ${aA.toFixed(1)} m/s²`,
        aArrowX + 7,
        aArrowY,
        cAcc,
        hi('a'),
        'left',
        true,
        compact ? 11.5 : 12,
        contentW * 0.42
      );

      /* 车体标签命中区 */
      pushHit('vA', carAgeom.bodyCx, carAgeom.cTop + carH * 0.5, Math.max(24, carLen * 0.5));
      pushHit('vB', carBgeom.bodyCx, carBgeom.cTop + carH * 0.5, Math.max(24, carLen * 0.5));
      pushHit('a', aArrowX - aArrowLen * 0.5, aArrowY, 20);
      pushHit('a', aArrowX + 18, aArrowY, 20);

      /* 碰撞闪光 */
      if (atImpact) {
        const impactPx = mapWorld(xBrearWorld);
        const impactY = carCenterY;
        const pulse = 0.55 + 0.45 * Math.sin(elapsedRef.current * 18);
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.fillStyle = cForce;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 18;
        }
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 2.2;
        for (let ridx = 0; ridx < 8; ridx++) {
          const rAng = (ridx * Math.PI) / 4;
          const innerR = (8 + pulse * 6) * (compact ? 0.85 : 1);
          const outerR = innerR + 12;
          ctx.beginPath();
          ctx.moveTo(impactPx + Math.cos(rAng) * innerR, impactY + Math.sin(rAng) * innerR);
          ctx.lineTo(impactPx + Math.cos(rAng) * outerR, impactY + Math.sin(rAng) * outerR);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(impactPx, impactY, 10 + pulse * 5, 0, Math.PI * 2);
        ctx.globalAlpha = 0.35;
        ctx.fill();
        ctx.restore();
        drawLabel(
          '碰撞!',
          impactPx,
          roadTop - 6,
          cForce,
          true,
          'center',
          true,
          compact ? 11.5 : 12
        );
      }

      /* 实时间距标注 */
      if (liveGap > 0.02 && tSim > 0.02) {
        const gapMid = mapWorld((xAfrontWorld + xBrearWorld) / 2);
        drawLabel(
          `dx = ${liveGap.toFixed(2)} m`,
          gapMid,
          roadBottom - 11,
          rgba(cNeutral, dark ? 0.82 : 0.72),
          false,
          'center',
          true,
          compact ? 11.5 : 11.5,
          contentW * 0.5
        );
      }

      /* ── 顶部信息条 ── */
      const statusColor =
        statusKind === 'hit' ? cForce : statusKind === 'crit' ? cAcc : statusKind === 'no' ? cKin : cField;
      const statusText =
        statusKind === 'hit'
          ? `将相撞 · t撞 = ${tHit.toFixed(2)} s`
          : statusKind === 'crit'
          ? `恰好临界 · 共速零间距`
          : statusKind === 'no'
          ? `追不上 · vA≤vB 间距增大`
          : `安全 · 最小间距 ${minGap.toFixed(2)} m`;
      drawLabel(
        statusText,
        padL + 2,
        padT + 9,
        statusColor,
        statusKind === 'hit' || statusKind === 'crit',
        'left',
        false,
        compact ? 11.5 : 12.5,
        contentW * 0.58
      );
      drawLabel(
        `x临 = ${xCrit.toFixed(2)} m`,
        padL + contentW,
        padT + 9,
        hi('dx') ? cForce : cNeutral,
        hi('dx'),
        'right',
        true,
        compact ? 11.5 : 12,
        contentW * 0.38
      );
      pushHit('dx', padL + contentW - 24, padT + 9, 26);
      pushHit('dx', handleX, rulerY, Math.max(22, Math.abs(rulerX2 - rulerX1) / 2 + 8));

      const colW = contentW / 3;
      const row2Y = padT + (compact ? 27 : 30);
      const col1X = padL + 2;
      const col2X = padL + colW + 2;
      const col3X = padL + colW * 2 + 2;
      drawLabel(
        compact ? `vA=${vA.toFixed(1)}` : `vA = ${vA.toFixed(1)} m/s`,
        col1X,
        row2Y,
        hi('vA') ? cKin : rgba(cKin, dark ? 0.95 : 0.9),
        hi('vA'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      drawLabel(
        compact ? `vB=${vB.toFixed(1)}` : `vB = ${vB.toFixed(1)} m/s`,
        col2X,
        row2Y,
        hi('vB') ? cField : rgba(cField, dark ? 0.95 : 0.9),
        hi('vB'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      drawLabel(
        compact ? `a=${aA.toFixed(1)}` : `a = ${aA.toFixed(1)} m/s²`,
        col3X,
        row2Y,
        hi('a') ? cAcc : rgba(cAcc, dark ? 0.95 : 0.9),
        hi('a'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      pushHit('vA', col1X + 24, row2Y, 22);
      pushHit('vB', col2X + 24, row2Y, 22);
      pushHit('a', col3X + 24, row2Y, 22);

      /* ── v-t 图像 ── */
      const boxX = padL - 2;
      const boxW = contentW + 4;
      const boxY = graphTop;
      const boxH = Math.max(64, height - padB - graphTop);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(148,163,184,0.055)' : 'rgba(63,61,56,0.035)';
      rrPath(boxX, boxY, boxW, boxH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.12)' : 'rgba(63,61,56,0.10)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const gx = padL + (compact ? 26 : 34);
      const gy = boxY + (compact ? 12 : 14);
      const gx2 = width - padR - 14;
      const gw = Math.max(50, gx2 - gx);
      const gy2 = height - padB - (compact ? 14 : 16);
      const gh = Math.max(30, gy2 - gy);
      const vMax = Math.max(vA, vB, 1) * 1.15;
      const mapT = (tt: number): number => gx + (clamp(tt, 0, tChartMax) / tChartMax) * gw;
      const mapV = (vv: number): number => gy2 - (clamp(vv, 0, vMax) / vMax) * gh;

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.14 : 0.12);
      ctx.lineWidth = 1;
      for (let gxIdx = 1; gxIdx <= 4; gxIdx++) {
        const gridX = gx + (gw * gxIdx) / 5;
        ctx.beginPath();
        ctx.moveTo(gridX, gy);
        ctx.lineTo(gridX, gy2);
        ctx.stroke();
      }
      for (let gvIdx = 1; gvIdx <= 3; gvIdx++) {
        const gridY = gy2 - (gh * gvIdx) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, gridY);
        ctx.lineTo(gx2, gridY);
        ctx.stroke();
      }
      ctx.restore();

      /* 坐标轴 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.5);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx, gy2);
      ctx.lineTo(gx2, gy2);
      ctx.stroke();
      ctx.restore();
      drawLabel(
        'v / (m·s⁻¹)',
        gx + 2,
        gy - 6,
        rgba(cNeutral, dark ? 0.8 : 0.72),
        false,
        'left',
        true,
        compact ? 11.5 : 11.5
      );
      drawLabel(
        't / s',
        gx2,
        gy2 + 11,
        rgba(cNeutral, dark ? 0.8 : 0.72),
        false,
        'right',
        true,
        compact ? 11.5 : 11.5
      );
      drawLabel(
        `${tChartMax.toFixed(1)} s`,
        gx2,
        gy2 - 6,
        rgba(cNeutral, dark ? 0.7 : 0.62),
        false,
        'right',
        true,
        compact ? 11.5 : 11.5
      );
      drawLabel(
        `${vMax.toFixed(0)}`,
        gx - 4,
        gy + 4,
        rgba(cNeutral, dark ? 0.7 : 0.62),
        false,
        'right',
        true,
        compact ? 11.5 : 11.5
      );

      ctx.save();
      ctx.beginPath();
      ctx.rect(gx, gy - 1, gw + 2, gh + 2);
      ctx.clip();

      /* v-t 面积阴影：两曲线间所夹面积 = 逼近位移 */
      if (closing && tStar > 0.005) {
        const segN = 44;
        ctx.beginPath();
        ctx.moveTo(mapT(0), mapV(vA));
        for (let si = 1; si <= segN; si++) {
          const st = (tStar * si) / segN;
          ctx.lineTo(mapT(st), mapV(Math.max(0, vA - aA * st)));
        }
        for (let si2 = segN; si2 >= 0; si2--) {
          const st2 = (tStar * si2) / segN;
          ctx.lineTo(mapT(st2), mapV(vB));
        }
        ctx.closePath();
        ctx.fillStyle = willHit
          ? rgba(cForce, dark ? 0.3 : 0.2)
          : rgba(cKin, dark ? 0.26 : 0.16);
        ctx.fill();
        const areaLabel = willHit ? x0 : xCrit;
        const midT = tStar * 0.48;
        const midV = (Math.max(0, vA - aA * midT) + vB) / 2;
        drawLabel(
          `面积 ${areaLabel.toFixed(2)} m`,
          mapT(midT),
          mapV(midV),
          willHit ? cForce : cKin,
          false,
          'center',
          true,
          compact ? 11.5 : 11.5,
          gw * 0.6
        );
        pushHit('dx', mapT(midT), mapV(midV), 22);
      }

      /* vA(t) 曲线 */
      ctx.save();
      ctx.strokeStyle = cKin;
      ctx.lineWidth = hi('vA') ? 3 : 2.1;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = hi('vA') ? 12 : 6;
      }
      ctx.beginPath();
      const curveN = 100;
      for (let ci = 0; ci <= curveN; ci++) {
        const ct = (tChartMax * ci) / curveN;
        const cv = Math.max(0, vA - aA * ct);
        if (ci === 0) ctx.moveTo(mapT(ct), mapV(cv));
        else ctx.lineTo(mapT(ct), mapV(cv));
      }
      ctx.stroke();
      ctx.restore();

      /* vB 水平线 */
      ctx.save();
      ctx.strokeStyle = cField;
      ctx.lineWidth = hi('vB') ? 3 : 2;
      ctx.setLineDash([7, 5]);
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = hi('vB') ? 12 : 6;
      }
      ctx.beginPath();
      ctx.moveTo(mapT(0), mapV(vB));
      ctx.lineTo(mapT(tChartMax), mapV(vB));
      ctx.stroke();
      ctx.restore();

      /* 共速点 */
      if (closing && tEqual <= tChartMax + 1e-6) {
        const eqX = mapT(tEqual);
        const eqY = mapV(vB);
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.45 : 0.4);
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(eqX, eqY);
        ctx.lineTo(eqX, gy2);
        ctx.stroke();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = cAcc;
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = 12;
        }
        ctx.beginPath();
        ctx.arc(eqX, eqY, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        const flipEqLabel = eqX > gx + gw * 0.72;
        drawLabel(
          `共速 ${tEqual.toFixed(2)} s`,
          flipEqLabel ? eqX - 6 : eqX + 6,
          eqY - 11,
          cAcc,
          hi('a'),
          flipEqLabel ? 'right' : 'left',
          true,
          compact ? 11.5 : 11.5,
          gw * 0.45
        );
      }

      /* 撞击点 */
      if (willHit && tHit <= tChartMax + 1e-6) {
        const hitX = mapT(tHit);
        const hitV = Math.max(0, vA - aA * tHit);
        const hitY = mapV(hitV);
        ctx.save();
        ctx.strokeStyle = cForce;
        ctx.lineWidth = 2.2;
        if (dark) {
          ctx.shadowColor = cForce;
          ctx.shadowBlur = 10;
        }
        ctx.beginPath();
        ctx.moveTo(hitX - 5, hitY - 5);
        ctx.lineTo(hitX + 5, hitY + 5);
        ctx.moveTo(hitX + 5, hitY - 5);
        ctx.lineTo(hitX - 5, hitY + 5);
        ctx.stroke();
        ctx.restore();
      }

      /* 当前时刻游标 */
      if (tSim > 0.01) {
        const nowT = Math.min(tSim, tChartMax);
        const nowX = mapT(nowT);
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.55 : 0.45);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(nowX, gy);
        ctx.lineTo(nowX, gy2);
        ctx.stroke();
        ctx.fillStyle = cKin;
        ctx.beginPath();
        ctx.arc(nowX, mapV(Math.max(0, vA - aA * nowT)), 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = cField;
        ctx.beginPath();
        ctx.arc(nowX, mapV(vB), 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();

      /* 曲线标签 */
      drawLabel(
        'vA',
        mapT(Math.min(tChartMax * 0.18, 0.5)),
        mapV(Math.max(0, vA - aA * Math.min(tChartMax * 0.18, 0.5))) - 9,
        cKin,
        hi('vA'),
        'left',
        true,
        compact ? 11.5 : 11.5
      );
      drawLabel(
        'vB',
        mapT(tChartMax * 0.72),
        mapV(vB) - 9,
        cField,
        hi('vB'),
        'center',
        true,
        compact ? 11.5 : 11.5
      );
      if (!closing) {
        drawLabel(
          'vA ≤ vB：无逼近面积',
          gx + gw * 0.5,
          gy + gh * 0.42,
          rgba(cNeutral, dark ? 0.75 : 0.65),
          false,
          'center',
          false,
          compact ? 11.5 : 11.5,
          gw * 0.8
        );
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

    const nearRuler = (px: number, py: number): boolean => {
      const geom = geomRef.current;
      const xLo = Math.min(geom.rulerX1, geom.rulerX2) - 18;
      const xHi = Math.max(geom.rulerX1, geom.rulerX2) + 18;
      const onLine = Math.abs(py - geom.rulerY) < 22 && px >= xLo && px <= xHi;
      const onHandle = Math.hypot(px - geom.handleX, py - geom.handleY) < 30;
      return onLine || onHandle;
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (!nearRuler(px, py)) return;
      dragRef.current = { active: true, pointerId: ev.pointerId, lastPx: px, value: x0 };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore pointer capture failures */
      }
      canvas.style.cursor = 'ew-resize';
      ev.preventDefault();
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        const scale = Math.max(0.01, geomRef.current.pxPerMeter);
        const deltaWorld = (px - dragRef.current.lastPx) / scale;
        dragRef.current.lastPx = px;
        const nextVal = clamp(Math.round((dragRef.current.value + deltaWorld) * 2) / 2, 2, 40);
        if (Math.abs(nextVal - dragRef.current.value) > 1e-9) {
          dragRef.current.value = nextVal;
          setLocalX0(nextVal);
          onParamChange?.('x0', nextVal);
        }
        return;
      }

      let best: string | null = null;
      let bestDist = Infinity;
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
        }
      }
      if (nearRuler(px, py)) best = 'dx';
      canvas.style.cursor = nearRuler(px, py) ? 'ew-resize' : best ? 'pointer' : 'default';
      if (best !== hoverRef.current) {
        hoverRef.current = best;
        onHoverSymbol?.(best);
        if (!active || !isPlaying) draw();
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== ev.pointerId) return;
      dragRef.current.active = false;
      try {
        canvas.releasePointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      canvas.style.cursor = 'default';
      if (!active || !isPlaying) draw();
    };

    const onLeave = () => {
      if (dragRef.current.active) return;
      canvas.style.cursor = 'default';
      if (hoverRef.current !== null) {
        hoverRef.current = null;
        onHoverSymbol?.(null);
        if (!active || !isPlaying) draw();
      }
    };

    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

    const tick = (now: number) => {
      if (stopped) return;
      if (lastTs == null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dt;
      draw();
      raf = requestAnimationFrame(tick);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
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
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onLeave);
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', resize);
    };
  }, [vA, vB, aA, x0, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol, onParamChange]);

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
        aria-label="追及与相遇实验：拖动初始间距标尺，观察后车刹车追前车的最小间距与碰撞临界"
      />
    </div>
  );
};

export default ChaseEncounterLab;
