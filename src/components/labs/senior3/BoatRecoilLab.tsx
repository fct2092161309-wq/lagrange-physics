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

interface DragState {
  active: boolean;
  pointerId: number;
  offsetPx: number;
}

interface BoatGeom {
  ppm: number;
  comScreenX: number;
  comWorld: number;
  personX: number;
  personY: number;
  personR: number;
  deckY: number;
  boatLeftX: number;
  boatRightX: number;
  sceneLeft: number;
  sceneRight: number;
  sceneTop: number;
  sceneBottom: number;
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
 * 人船模型与反冲实验：m1（人）/ m2（船）/ L（相对位移）。
 * 水平动量守恒且系统质心不动：m1x1 = m2x2，x1+x2 = sL；
 * - 支持在画布上直接拖动小人沿甲板行走，实时标注 x1 / x2
 * - 波光水面、金属船体、质心静止光轴与 m1x1=m2x2 平衡读数
 * - 悬停 m1 / m2 / x1 / x2 触发 onHoverSymbol，highlightedSymbol 高亮
 */
export const BoatRecoilLab: FC<LabRuntimeProps> = ({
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
  const sRef = useRef(0);
  const dragRef = useRef<DragState>({ active: false, pointerId: -1, offsetPx: 0 });
  const geomRef = useRef<BoatGeom>({
    ppm: 40,
    comScreenX: 320,
    comWorld: 0,
    personX: 240,
    personY: 240,
    personR: 30,
    deckY: 220,
    boatLeftX: 200,
    boatRightX: 400,
    sceneLeft: 20,
    sceneRight: 620,
    sceneTop: 60,
    sceneBottom: 380
  });

  const m1 = clamp(asNumber(params.m1, 60), 20, 120);
  const m2 = clamp(asNumber(params.m2, 120), 40, 300);
  const L = clamp(asNumber(params.L, 4), 1.5, 8);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (lastResetRef.current !== resetSignal) {
      lastResetRef.current = resetSignal;
      elapsedRef.current = 0;
      sRef.current = 0;
      dragRef.current.active = false;
      hoverRef.current = null;
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cEnergy = semanticColor('energy', surface);
    const cField = semanticColor('field', surface);

    /* ── 物理量 ── */
    const total = m1 + m2;
    const frac1 = m2 / total; // 人位移占相对位移比例
    const frac2 = m1 / total; // 船位移占相对位移比例
    const maxX1 = frac1 * L;
    const maxX2 = frac2 * L;
    const comWorld = (-m1 * L) / (2 * total);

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

    const doubleArrow = (
      ax1: number,
      ay1: number,
      ax2: number,
      ay2: number,
      color: string,
      lw: number
    ) => {
      arrow(ax1, ay1, ax2, ay2, color, lw, 5);
      arrow(ax2, ay2, ax1, ay1, color, lw, 5);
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
        let loTxt = 0;
        let hiTxt = out.length;
        while (loTxt < hiTxt) {
          const midTxt = Math.ceil((loTxt + hiTxt) / 2);
          if (ctx.measureText(`${out.slice(0, midTxt)}…`).width <= limitW) loTxt = midTxt;
          else hiTxt = midTxt - 1;
        }
        out = loTxt > 0 ? `${out.slice(0, loTxt)}…` : '';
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

      /* 播放态由时间推进进度；拖动 / 暂停时保持 sRef 当前值 */
      if (isPlaying && !dragRef.current.active) {
        const cyc = elapsedRef.current % 5;
        const pr = clamp(cyc / 4.4, 0, 1);
        sRef.current = pr < 0.5 ? 2 * pr * pr : 1 - 2 * (1 - pr) * (1 - pr);
      }
      const sCur = clamp(sRef.current, 0, 1);
      const x1Cur = frac1 * sCur * L;
      const x2Cur = frac2 * sCur * L;

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 10 : 14;
      const padB = compact ? 10 : 12;
      const contentW = Math.max(120, width - padL - padR);

      const stripH = compact ? 44 : 54;
      const sceneTop = padT + stripH;
      const sceneBottom = height - padB;
      const sceneH = Math.max(70, sceneBottom - sceneTop);
      const sceneLeft = padL - 4;
      const sceneRight = width - padR + 4;
      const sceneW = Math.max(80, sceneRight - sceneLeft);

      /* ── 顶部信息条 ── */
      drawLabel(
        '人船模型 · 水平动量守恒',
        padL + 2,
        padT + 10,
        cEnergy,
        true,
        'left',
        false,
        compact ? 11.5 : 13,
        contentW * 0.62
      );
      drawLabel(
        compact ? '拖动小人' : '⇔ 直接拖动小人',
        padL + contentW,
        padT + 10,
        rgba(cNeutral, dark ? 0.78 : 0.68),
        false,
        'right',
        false,
        compact ? 11.5 : 12,
        contentW * 0.36
      );

      const colW = contentW / 5;
      const row2Y = padT + (compact ? 31 : 35);
      const cols = [
        padL + 2,
        padL + colW + 2,
        padL + colW * 2 + 2,
        padL + colW * 3 + 2,
        padL + colW * 4 + 2
      ];
      const m1Text = compact ? `m1=${m1.toFixed(0)}` : `m1 = ${m1.toFixed(1)} kg`;
      const m2Text = compact ? `m2=${m2.toFixed(0)}` : `m2 = ${m2.toFixed(1)} kg`;
      const lText = compact ? `L=${L.toFixed(1)}` : `L = ${L.toFixed(1)} m`;
      const x1Text = compact ? `x1=${x1Cur.toFixed(2)}` : `x1 = ${x1Cur.toFixed(2)} m`;
      const x2Text = compact ? `x2=${x2Cur.toFixed(2)}` : `x2 = ${x2Cur.toFixed(2)} m`;
      drawLabel(m1Text, cols[0], row2Y, hi('m1') ? cKin : rgba(cKin, dark ? 0.92 : 0.88), hi('m1'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(m2Text, cols[1], row2Y, hi('m2') ? cField : rgba(cField, dark ? 0.92 : 0.88), hi('m2'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(lText, cols[2], row2Y, rgba(cNeutral, dark ? 0.9 : 0.82), false, 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(x1Text, cols[3], row2Y, hi('x1') ? cKin : rgba(cKin, dark ? 0.92 : 0.88), hi('x1'), 'left', true, compact ? 11.5 : 12, colW - 6);
      drawLabel(x2Text, cols[4], row2Y, hi('x2') ? cField : rgba(cField, dark ? 0.92 : 0.88), hi('x2'), 'left', true, compact ? 11.5 : 12, colW - 6);
      pushHit('m1', cols[0] + 18, row2Y, 22);
      pushHit('m2', cols[1] + 18, row2Y, 22);
      pushHit('x1', cols[3] + 18, row2Y, 22);
      pushHit('x2', cols[4] + 18, row2Y, 22);

      /* ── 场景：天空 + 水面 ── */
      const sceneGrad = ctx.createLinearGradient(0, sceneTop, 0, sceneBottom);
      sceneGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.08)' : 'rgba(37,99,235,0.05)');
      sceneGrad.addColorStop(1, dark ? 'rgba(13,148,136,0.09)' : 'rgba(13,148,136,0.06)');
      ctx.save();
      ctx.fillStyle = sceneGrad;
      rrPath(sceneLeft, sceneTop - 4, sceneW, sceneH + 6, 10);
      ctx.fill();
      ctx.restore();

      const waterY = sceneTop + sceneH * 0.41;
      const waterGrad = ctx.createLinearGradient(0, waterY, 0, sceneBottom);
      waterGrad.addColorStop(0, dark ? 'rgba(45,212,191,0.16)' : 'rgba(13,148,136,0.12)');
      waterGrad.addColorStop(0.55, dark ? 'rgba(37,99,235,0.10)' : 'rgba(37,99,235,0.07)');
      waterGrad.addColorStop(1, dark ? 'rgba(8,12,20,0.32)' : 'rgba(37,99,235,0.035)');
      ctx.save();
      ctx.beginPath();
      ctx.rect(sceneLeft + 1, waterY, sceneW - 2, sceneBottom - waterY - 1);
      ctx.clip();
      ctx.fillStyle = waterGrad;
      ctx.fillRect(sceneLeft + 1, waterY, sceneW - 2, sceneBottom - waterY);
      /* 波光水纹 */
      const wavePhase = elapsedRef.current * 1.35;
      for (let wv = 0; wv < 8; wv++) {
        const wy = waterY + 7 + (wv * (sceneBottom - waterY - 14)) / 8;
        const amp = (1.4 + (wv % 3) * 0.7) * (compact ? 0.8 : 1);
        const wph = wavePhase + wv * 0.85;
        const wgrad = ctx.createLinearGradient(sceneLeft, 0, sceneRight, 0);
        wgrad.addColorStop(0, rgba(cField, 0));
        wgrad.addColorStop(0.22, rgba(cField, dark ? 0.26 : 0.18 - wv * 0.008));
        wgrad.addColorStop(0.55, rgba(cField, dark ? 0.36 : 0.24 - wv * 0.01));
        wgrad.addColorStop(0.82, rgba(cKin, dark ? 0.22 : 0.14));
        wgrad.addColorStop(1, rgba(cKin, 0));
        ctx.save();
        ctx.strokeStyle = wgrad;
        ctx.lineWidth = wv % 3 === 0 ? 1.5 : 1;
        ctx.beginPath();
        for (let wx = sceneLeft + 4; wx <= sceneRight - 4; wx += 12) {
          const wyy = wy + Math.sin(wx * 0.028 + wph) * amp + Math.sin(wx * 0.011 - wph * 0.6) * amp * 0.6;
          if (wx === sceneLeft + 4) ctx.moveTo(wx, wyy);
          else ctx.lineTo(wx, wyy);
        }
        ctx.stroke();
        ctx.restore();
      }
      /* 水面高光碎钻 */
      for (let sp = 0; sp < 16; sp++) {
        const hx = sceneLeft + ((Math.sin(sp * 127.31) * 0.5 + 0.5) * sceneW);
        const hy = waterY + 8 + (Math.abs(Math.sin(sp * 43.7)) * (sceneBottom - waterY - 16));
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(wavePhase * 0.9 + sp * 1.7));
        ctx.save();
        ctx.fillStyle = rgba(cField, (dark ? 0.42 : 0.3) * tw);
        ctx.beginPath();
        ctx.ellipse(hx, hy, 5 + (sp % 3) * 2, 1.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      /* 水天线 */
      ctx.save();
      ctx.strokeStyle = rgba(cField, dark ? 0.5 : 0.42);
      ctx.lineWidth = 1.5;
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = 10;
      }
      ctx.beginPath();
      ctx.moveTo(sceneLeft + 2, waterY);
      ctx.lineTo(sceneRight - 2, waterY);
      ctx.stroke();
      ctx.restore();

      /* 计算世界 → 屏幕映射（质心固定在画布中轴） */
      const worldSpan = L + maxX2;
      const ppm = (sceneW * 0.84) / worldSpan;
      const comScreenX = sceneLeft + sceneW * 0.5;
      const mapWX = (wx: number): number => comScreenX + (wx - comWorld) * ppm;

      const boatH = clamp(sceneH * 0.15, 24, 56);
      const hullTop = waterY - boatH * 0.5;
      const hullBottom = waterY + boatH * 0.55;
      const deckY = hullTop;
      const boatLeftPx = mapWX(-x2Cur - L / 2);
      const boatRightPx = mapWX(-x2Cur + L / 2);
      const boatW = Math.max(20, boatRightPx - boatLeftPx);
      const boatCx = (boatLeftPx + boatRightPx) / 2;
      const personPx = mapWX(-L / 2 + x1Cur);
      const personH = clamp(sceneH * 0.24, 32, 74);
      const personFeetY = deckY - 1;
      const personCy = personFeetY - personH * 0.5;

      geomRef.current = {
        ppm,
        comScreenX,
        comWorld,
        personX: personPx,
        personY: personCy,
        personR: Math.max(24, personH * 0.55),
        deckY,
        boatLeftX: boatLeftPx,
        boatRightX: boatRightPx,
        sceneLeft,
        sceneRight,
        sceneTop,
        sceneBottom
      };

      /* ── 初始船位虚影 ── */
      const initLeftPx = mapWX(-L / 2);
      const initRightPx = mapWX(L / 2);
      const initCx = mapWX(0);
      const ghostPath = (gLeft: number, gRight: number) => {
        const gW = Math.max(10, gRight - gLeft);
        ctx.beginPath();
        ctx.moveTo(gLeft, hullTop);
        ctx.quadraticCurveTo(gLeft + gW * 0.06, hullBottom, gLeft + gW * 0.25, hullBottom);
        ctx.lineTo(gLeft + gW * 0.76, hullBottom);
        ctx.quadraticCurveTo(gRight - gW * 0.04, hullBottom, gRight, hullTop - boatH * 0.12);
        ctx.lineTo(gRight, hullTop);
        ctx.closePath();
      };
      if (sCur > 0.015) {
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.28 : 0.22);
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 5]);
        ghostPath(initLeftPx, initRightPx);
        ctx.stroke();
        ctx.restore();
      }

      /* 船体水面倒影 */
      ctx.save();
      ctx.globalAlpha = dark ? 0.42 : 0.3;
      const reflGrad = ctx.createLinearGradient(0, hullBottom, 0, hullBottom + boatH * 0.85);
      reflGrad.addColorStop(0, rgba(cField, 0.5));
      reflGrad.addColorStop(1, rgba(cField, 0));
      ctx.fillStyle = reflGrad;
      ctx.beginPath();
      ctx.moveTo(boatLeftPx + boatW * 0.08, hullBottom - 2);
      ctx.lineTo(boatRightPx - boatW * 0.04, hullBottom - 2);
      ctx.lineTo(boatRightPx - boatW * 0.16, hullBottom + boatH * 0.8);
      ctx.lineTo(boatLeftPx + boatW * 0.24, hullBottom + boatH * 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      /* 船体涟漪 */
      const ripplePhase = 0.5 + 0.5 * Math.sin(elapsedRef.current * 2.1);
      ctx.save();
      ctx.strokeStyle = rgba(cField, dark ? 0.25 : 0.18);
      ctx.lineWidth = 1;
      for (let rr = 0; rr < 2; rr++) {
        ctx.beginPath();
        ctx.ellipse(
          boatCx,
          waterY + boatH * 0.12,
          boatW * (0.5 + rr * 0.08 + ripplePhase * 0.015),
          Math.max(3, boatH * (0.11 + rr * 0.05)),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();

      /* ── 金属船体 ── */
      const boatHi = hi('m2') || hi('x2');
      ctx.save();
      if (dark) {
        ctx.shadowColor = cField;
        ctx.shadowBlur = boatHi ? 18 : 9;
      }
      const hullGrad = ctx.createLinearGradient(0, hullTop, 0, hullBottom);
      if (dark) {
        hullGrad.addColorStop(0, 'rgba(226,232,240,0.34)');
        hullGrad.addColorStop(0.35, 'rgba(148,163,184,0.24)');
        hullGrad.addColorStop(0.7, 'rgba(13,148,136,0.30)');
        hullGrad.addColorStop(1, 'rgba(30,64,80,0.42)');
      } else {
        hullGrad.addColorStop(0, 'rgba(241,245,249,0.95)');
        hullGrad.addColorStop(0.35, 'rgba(203,213,225,0.85)');
        hullGrad.addColorStop(0.7, 'rgba(13,148,136,0.34)');
        hullGrad.addColorStop(1, 'rgba(15,118,110,0.42)');
      }
      ctx.fillStyle = hullGrad;
      ctx.strokeStyle = boatHi ? cField : rgba(cField, dark ? 0.85 : 0.75);
      ctx.lineWidth = boatHi ? 2.6 : 1.8;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(boatLeftPx, hullTop);
      ctx.quadraticCurveTo(
        boatLeftPx + boatW * 0.06,
        hullBottom,
        boatLeftPx + boatW * 0.25,
        hullBottom
      );
      ctx.lineTo(boatLeftPx + boatW * 0.76, hullBottom);
      ctx.quadraticCurveTo(
        boatRightPx - boatW * 0.04,
        hullBottom,
        boatRightPx,
        hullTop - boatH * 0.12
      );
      ctx.lineTo(boatRightPx, hullTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 船体高光、舷窗与铆钉 */
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(boatLeftPx + boatW * 0.04, hullTop + boatH * 0.12);
      ctx.lineTo(boatRightPx - boatW * 0.03, hullTop + boatH * 0.12);
      ctx.stroke();
      ctx.strokeStyle = rgba(cAcc, dark ? 0.75 : 0.65);
      ctx.lineWidth = Math.max(1.6, boatH * 0.07);
      ctx.beginPath();
      ctx.moveTo(boatLeftPx + boatW * 0.03, hullTop + boatH * 0.34);
      ctx.lineTo(boatRightPx - boatW * 0.035, hullTop + boatH * 0.34);
      ctx.stroke();
      for (let rv = 0; rv < 6; rv++) {
        const rivetX = boatLeftPx + boatW * (0.12 + rv * 0.145);
        ctx.fillStyle = rgba(cNeutral, dark ? 0.55 : 0.45);
        ctx.beginPath();
        ctx.arc(rivetX, hullTop + boatH * 0.62, Math.max(1, boatH * 0.035), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      /* 甲板与船舷 */
      ctx.save();
      const deckGrad = ctx.createLinearGradient(0, hullTop - 3, 0, hullTop + 4);
      deckGrad.addColorStop(0, rgba(cAcc, dark ? 0.62 : 0.55));
      deckGrad.addColorStop(1, rgba(cAcc, dark ? 0.25 : 0.25));
      ctx.fillStyle = deckGrad;
      rrPath(boatLeftPx - 2, hullTop - 4, boatW + 4, Math.max(4, boatH * 0.14), 2);
      ctx.fill();
      ctx.strokeStyle = rgba(cAcc, 0.8);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      /* ── 质心静止光轴 ── */
      ctx.save();
      const axisGrad = ctx.createLinearGradient(0, sceneTop + 6, 0, sceneBottom - 6);
      axisGrad.addColorStop(0, rgba(cEnergy, 0));
      axisGrad.addColorStop(0.12, rgba(cEnergy, dark ? 0.75 : 0.6));
      axisGrad.addColorStop(0.88, rgba(cEnergy, dark ? 0.75 : 0.6));
      axisGrad.addColorStop(1, rgba(cEnergy, 0));
      ctx.strokeStyle = axisGrad;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 5]);
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(comScreenX, sceneTop + 6);
      ctx.lineTo(comScreenX, sceneBottom - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      const axisPulse = 0.5 + 0.5 * Math.sin(elapsedRef.current * 2.6);
      ctx.strokeStyle = rgba(cEnergy, dark ? 0.55 : 0.45);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(comScreenX, waterY, 7 + axisPulse * 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(comScreenX, waterY, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = cEnergy;
      ctx.fill();
      ctx.restore();
      drawLabel(
        'O 质心静止光轴',
        comScreenX,
        sceneTop + 12,
        cEnergy,
        true,
        'center',
        false,
        compact ? 11.5 : 12,
        sceneW * 0.55
      );

      /* ── 人位移 x1 尺寸线 ── */
      const yArrow1 = Math.max(sceneTop + 30, deckY - personH - 28);
      const x1Hi = hi('x1');
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.3 : 0.24);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(initLeftPx, yArrow1 - 4);
      ctx.lineTo(initLeftPx, hullTop);
      ctx.moveTo(personPx, yArrow1 - 4);
      ctx.lineTo(personPx, personFeetY - personH);
      ctx.stroke();
      ctx.restore();
      if (x1Cur > 0.02) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = x1Hi ? 10 : 5;
        }
        doubleArrow(initLeftPx, yArrow1, personPx, yArrow1, x1Hi ? cKin : rgba(cKin, 0.95), x1Hi ? 2.4 : 1.7);
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = cKin;
        ctx.beginPath();
        ctx.arc(initLeftPx, yArrow1, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const x1LabelX = clamp((initLeftPx + personPx) / 2, sceneLeft + 36, sceneRight - 36);
      drawLabel(
        `x1 = ${x1Cur.toFixed(2)} m`,
        x1Cur > 0.25 ? x1LabelX : clamp(personPx + 10, sceneLeft + 40, sceneRight - 40),
        yArrow1 - 11,
        cKin,
        x1Hi,
        x1Cur > 0.25 ? 'center' : 'left',
        true,
        compact ? 11.5 : 12,
        sceneW * 0.42
      );
      pushHit('x1', x1LabelX, yArrow1, 22);
      pushHit('x1', personPx, personCy, Math.max(22, personH * 0.5));

      /* ── 船位移 x2 尺寸线 ── */
      const panelH = compact ? 46 : 56;
      const panelW = Math.min(contentW * 0.92, compact ? 300 : 440);
      const panelX = width * 0.5 - panelW / 2;
      const panelY = sceneBottom - panelH - 4;
      const yArrow2 = clamp(waterY + boatH * 0.95 + 10, waterY + boatH * 0.7, panelY - 24);
      const x2Hi = hi('x2');
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.3 : 0.24);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(initCx, hullBottom + 2);
      ctx.lineTo(initCx, yArrow2 + 4);
      ctx.moveTo(boatCx, hullBottom + 2);
      ctx.lineTo(boatCx, yArrow2 + 4);
      ctx.stroke();
      ctx.restore();
      if (x2Cur > 0.02) {
        ctx.save();
        if (dark) {
          ctx.shadowColor = cField;
          ctx.shadowBlur = x2Hi ? 10 : 5;
        }
        doubleArrow(initCx, yArrow2, boatCx, yArrow2, x2Hi ? cField : rgba(cField, 0.95), x2Hi ? 2.4 : 1.7);
        ctx.restore();
      } else {
        ctx.save();
        ctx.fillStyle = cField;
        ctx.beginPath();
        ctx.arc(initCx, yArrow2, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      const x2LabelX = clamp((initCx + boatCx) / 2, sceneLeft + 36, sceneRight - 36);
      drawLabel(
        `x2 = ${x2Cur.toFixed(2)} m`,
        x2Cur > 0.25 ? x2LabelX : clamp(boatCx - 10, sceneLeft + 40, sceneRight - 40),
        yArrow2 + 11,
        cField,
        x2Hi,
        x2Cur > 0.25 ? 'center' : 'right',
        true,
        compact ? 11.5 : 12,
        sceneW * 0.42
      );
      pushHit('x2', x2LabelX, yArrow2, 22);
      pushHit('x2', boatCx, (hullTop + hullBottom) / 2, Math.max(24, boatW * 0.35));

      /* ── 小人（可拖动） ── */
      const personHi = hi('m1') || hi('x1') || dragRef.current.active;
      /* 脚下可拖拽光环 */
      if (personHi) {
        ctx.save();
        ctx.strokeStyle = rgba(cKin, dark ? 0.65 : 0.55);
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(personPx, personFeetY, Math.max(14, personH * 0.28), Math.max(4, personH * 0.08), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      /* 人物阴影 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(4,8,15,0.35)' : 'rgba(63,61,56,0.18)';
      ctx.beginPath();
      ctx.ellipse(personPx, personFeetY + 1, personH * 0.16, personH * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const hipY = personFeetY - personH * 0.44;
      const shoulderY = personFeetY - personH * 0.76;
      const headY = personFeetY - personH * 0.88;
      const headR = personH * 0.12;
      const legSpread = personH * 0.09;
      /* 腿 */
      ctx.save();
      ctx.strokeStyle = hi('m1') ? cKin : rgba(cKin, dark ? 0.95 : 0.85);
      ctx.lineWidth = Math.max(2, personH * 0.075);
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = personHi ? 12 : 5;
      }
      ctx.beginPath();
      ctx.moveTo(personPx - legSpread * 0.3, hipY);
      ctx.lineTo(personPx - legSpread, personFeetY);
      ctx.moveTo(personPx + legSpread * 0.3, hipY);
      ctx.lineTo(personPx + legSpread, personFeetY);
      ctx.stroke();
      /* 躯干 */
      const torsoGrad = ctx.createLinearGradient(personPx, shoulderY, personPx, hipY);
      torsoGrad.addColorStop(0, rgba(cKin, dark ? 0.95 : 0.9));
      torsoGrad.addColorStop(1, rgba(cField, dark ? 0.75 : 0.55));
      ctx.fillStyle = torsoGrad;
      ctx.strokeStyle = hi('m1') ? cKin : rgba(cKin, 0.85);
      ctx.lineWidth = 1.2;
      rrPath(
        personPx - personH * 0.11,
        shoulderY,
        personH * 0.22,
        hipY - shoulderY + personH * 0.04,
        personH * 0.1
      );
      ctx.fill();
      ctx.stroke();
      /* 手臂 */
      ctx.strokeStyle = rgba(cKin, dark ? 0.95 : 0.85);
      ctx.lineWidth = Math.max(1.8, personH * 0.06);
      ctx.beginPath();
      ctx.moveTo(personPx + personH * 0.06, shoulderY + personH * 0.06);
      ctx.lineTo(personPx + personH * 0.21, shoulderY + personH * 0.2);
      ctx.stroke();
      /* 头 */
      ctx.fillStyle = dark ? 'rgba(226,232,240,0.92)' : 'rgba(255,255,255,0.95)';
      ctx.strokeStyle = hi('m1') ? cKin : rgba(cKin, 0.9);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(personPx, headY, headR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLabel('m1', personPx, headY - headR - 9, cKin, hi('m1'), 'center', true, compact ? 11.5 : 12, sceneW * 0.25);
      pushHit('m1', personPx, personCy, Math.max(24, personH * 0.55));

      /* 船质量标签 */
      drawLabel(
        `m2 · 船长 L=${L.toFixed(1)} m`,
        boatCx,
        hullTop - boatH * 0.62,
        cField,
        hi('m2'),
        'center',
        false,
        compact ? 11.5 : 12,
        boatW * 0.9
      );
      pushHit('m2', boatCx, (hullTop + hullBottom) / 2, Math.max(24, boatW * 0.35));

      /* ── 底部动量平衡读数面板 ── */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.66)' : 'rgba(255,255,255,0.84)';
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.18)' : 'rgba(63,61,56,0.14)';
      ctx.lineWidth = 1;
      rrPath(panelX, panelY, panelW, panelH, 9);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const moment = m1 * x1Cur;
      const moment2 = m2 * x2Cur;
      const line1Y = panelY + (compact ? 11 : 13);
      const line2Y = panelY + (compact ? 24 : 30);
      const line3Y = panelY + (compact ? 37 : 46);
      drawLabel(
        'm₁·x₁ = m₂·x₂',
        panelX + panelW * 0.5,
        line1Y,
        cEnergy,
        true,
        'center',
        false,
        compact ? 11.5 : 12.5,
        panelW - 16
      );
      drawLabel(
        `${m1.toFixed(0)}×${x1Cur.toFixed(2)} = ${m2.toFixed(0)}×${x2Cur.toFixed(2)} = ${moment.toFixed(1)} kg·m`,
        panelX + panelW * 0.5,
        line2Y,
        hi('x1') || hi('x2') ? cKin : rgba(cNeutral, dark ? 0.92 : 0.84),
        hi('x1') || hi('x2'),
        'center',
        true,
        compact ? 11.5 : 11.5,
        panelW - 12
      );
      drawLabel(
        `全程 x₁=${maxX1.toFixed(2)} m · x₂=${maxX2.toFixed(2)} m · m₁x₁=m₂x₂=${(m1 * maxX1).toFixed(1)}`,
        panelX + panelW * 0.5,
        line3Y,
        rgba(cNeutral, dark ? 0.75 : 0.65),
        false,
        'center',
        true,
        compact ? 11.5 : 11.5,
        panelW - 12
      );
      void moment2;
      pushHit('m1', panelX + panelW * 0.3, line1Y, 22);
      pushHit('x1', panelX + panelW * 0.3, line2Y, 22);
      pushHit('m2', panelX + panelW * 0.7, line1Y, 22);
      pushHit('x2', panelX + panelW * 0.7, line2Y, 22);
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

    const sFromPersonScreenX = (sx: number): number => {
      const geom = geomRef.current;
      const worldX = geom.comWorld + (sx - geom.comScreenX) / Math.max(0.01, geom.ppm);
      return clamp((worldX + L / 2) / Math.max(1e-6, frac1 * L), 0, 1);
    };

    const hitPersonOrDeck = (px: number, py: number): boolean => {
      const geom = geomRef.current;
      const nearPerson = Math.hypot(px - geom.personX, py - geom.personY) <= geom.personR + 6;
      const onDeck =
        py >= geom.deckY - 18 &&
        py <= geom.deckY + 18 &&
        px >= geom.boatLeftX - 4 &&
        px <= geom.boatRightX + 4;
      return nearPerson || onDeck;
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      if (!hitPersonOrDeck(px, py)) return;
      const geom = geomRef.current;
      const nearPerson = Math.hypot(px - geom.personX, py - geom.personY) <= geom.personR + 6;
      dragRef.current = {
        active: true,
        pointerId: ev.pointerId,
        offsetPx: nearPerson ? geom.personX - px : 0
      };
      sRef.current = sFromPersonScreenX(px + dragRef.current.offsetPx);
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore pointer capture failures */
      }
      canvas.style.cursor = 'grabbing';
      ev.preventDefault();
      draw();
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        sRef.current = sFromPersonScreenX(px + dragRef.current.offsetPx);
        draw();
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
      canvas.style.cursor = hitPersonOrDeck(px, py) ? 'grab' : best ? 'pointer' : 'default';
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
  }, [m1, m2, L, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="人船模型与反冲实验：拖动画布上的小人，观察质心静止光轴与 x1、x2 位移关系"
      />
    </div>
  );
};

export default BoatRecoilLab;
