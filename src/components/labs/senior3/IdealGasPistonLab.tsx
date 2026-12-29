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
  kind: 'none' | 'piston' | 'heat';
}

interface StageGeom {
  pistonHandleX: number;
  pistonHandleY: number;
  cylLeft: number;
  cylLen: number;
  heatX: number;
  heatTop: number;
  heatBottom: number;
  proc: number;
}

interface Molecule {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function asNumber(value: unknown, fallback: number): number {
  const v = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(v) ? v : fallback;
}

function rgba(hex: string, alpha: number): string {
  const rgbMatch = hex.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
  }
  const raw = hex.replace('#', '').trim();
  const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(148, 163, 184, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hexA: string, hexB: string, tVal: number): string {
  const parse = (hex: string): [number, number, number] => {
    const raw = hex.replace('#', '').trim();
    const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
    return [
      parseInt(full.slice(0, 2), 16) || 0,
      parseInt(full.slice(2, 4), 16) || 0,
      parseInt(full.slice(4, 6), 16) || 0
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const k = clamp(tVal, 0, 1);
  const rr = Math.round(r1 + (r2 - r1) * k).toString(16).padStart(2, '0');
  const gg = Math.round(g1 + (g2 - g1) * k).toString(16).padStart(2, '0');
  const bb = Math.round(b1 + (b2 - b1) * k).toString(16).padStart(2, '0');
  return `#${rr}${gg}${bb}`;
}

function seededMolecules(): Molecule[] {
  let seed = 20260321;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const list: Molecule[] = [];
  for (let idx = 0; idx < 26; idx++) {
    const angle = rand() * Math.PI * 2;
    const speed = 0.22 + rand() * 0.34;
    list.push({
      x: 0.06 + rand() * 0.88,
      y: 0.08 + rand() * 0.84,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      phase: rand() * Math.PI * 2
    });
  }
  return list;
}

/**
 * 理想气体气缸活塞实验
 * 参数：T（初态温度 T₀ / K）/ P（初态压强 p₀ / kPa）/ proc（0 等温 / 1 等压 / 2 等容）
 * 画布固定 n = 1 mol 理想气体，R = 8.314 J/(mol·K)，初态 V₀ = nRT₀/p₀。
 * - 左侧：绝热气缸 + 可拖动活塞（等温 / 等压过程）、弹性碰撞分子、等容锁止与调温手柄；
 * - 右侧：p-V 曲线（等温双曲线 / 等压水平线 / 等容竖直线）与做功阴影面积 W；
 *   等温 W = nRT ln(V/V₀)，等压 W = p₀(V−V₀)，等容 W = 0。
 * 悬停 p / V / T / W 触发 onHoverSymbol。
 */
export const IdealGasPistonLab: FC<LabRuntimeProps> = ({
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
  const dragRef = useRef<DragState>({ active: false, pointerId: -1, kind: 'none' });
  const strokeRef = useRef(1.3);
  const lastProcRef = useRef(-1);
  const moleculesRef = useRef<Molecule[]>(seededMolecules());
  const geomRef = useRef<StageGeom>({
    pistonHandleX: 0,
    pistonHandleY: 0,
    cylLeft: 0,
    cylLen: 100,
    heatX: 0,
    heatTop: 0,
    heatBottom: 0,
    proc: 0
  });

  const T = clamp(asNumber(params.T, 300), 200, 600);
  const P = clamp(asNumber(params.P, 100), 50, 200);
  const proc = Math.round(clamp(asNumber(params.proc, 0), 0, 2));

  const N_MOL = 1;
  const R_GAS = 8.314;
  const V0 = (N_MOL * R_GAS * T) / P; // L（因 P 以 kPa 计：nRT/P = 8.314T/P L）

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
      dragRef.current.kind = 'none';
      hoverRef.current = null;
      strokeRef.current = 1.3;
      lastProcRef.current = proc;
      moleculesRef.current = seededMolecules();
    }
    if (lastProcRef.current !== proc) {
      lastProcRef.current = proc;
      strokeRef.current = 1.3;
      dragRef.current.active = false;
      dragRef.current.kind = 'none';
    }

    const dark = surface === 'dark-window';
    const cNeutral = semanticColor('neutral', surface);
    const cKin = semanticColor('kinematics', surface);
    const cAcc = semanticColor('acceleration', surface);
    const cForce = semanticColor('force', surface);
    const cEnergy = semanticColor('energy', surface);
    const cField = semanticColor('field', surface);

    const hi = (sym: string): boolean => highlightedSymbol === sym || hoverRef.current === sym;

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

    let width = 640;
    let height = 400;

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

    const draw = () => {
      hitsRef.current = [];
      ctx.clearRect(0, 0, width, height);

      const padL = compact ? 14 : 20;
      const padR = compact ? 14 : 20;
      const padT = compact ? 12 : 16;
      const padB = compact ? 10 : 14;
      const contentW = Math.max(160, width - padL - padR);
      const contentH = Math.max(140, height - padT - padB);

      const stripH = compact ? 40 : 46;
      const row2Y = padT + (compact ? 27 : 30);
      const mainTop = padT + stripH;
      const mainH = Math.max(120, contentH - stripH);

      /* ── 当前局部状态（λ = V/V₀ 或 τ = T/T₀） ── */
      const cyc = elapsedRef.current % 5.2;
      const animPhase = isPlaying ? clamp(cyc / 4.4, 0, 1) : 0;
      const animEase = animPhase * animPhase * (3 - 2 * animPhase);
      let localStroke: number;
      if (proc === 2) {
        localStroke = isPlaying ? 1 + 0.36 * animEase : strokeRef.current;
      } else {
        localStroke = isPlaying ? 1 + 0.42 * animEase : strokeRef.current;
      }
      localStroke = clamp(localStroke, proc === 2 ? 0.7 : 0.55, proc === 2 ? 1.4 : 1.55);

      let lambda: number; // V / V₀
      let tauRatio: number; // T / T₀
      let pCur: number;
      let vCur: number;
      let tCur: number;
      let wVal: number;

      if (proc === 0) {
        lambda = localStroke;
        tauRatio = 1;
        vCur = V0 * lambda;
        pCur = P / lambda;
        tCur = T;
        wVal = P * V0 * Math.log(lambda);
      } else if (proc === 1) {
        lambda = localStroke;
        tauRatio = lambda;
        vCur = V0 * lambda;
        pCur = P;
        tCur = T * tauRatio;
        wVal = P * (vCur - V0);
      } else {
        lambda = 1;
        tauRatio = localStroke;
        vCur = V0;
        pCur = P * tauRatio;
        tCur = T * tauRatio;
        wVal = 0;
      }

      const procName = proc === 0 ? '等温过程 · pV = 常量' : proc === 1 ? '等压过程 · p = 常量' : '等容过程 · V = 常量';
      const procColor = proc === 0 ? cEnergy : proc === 1 ? cKin : cAcc;

      /* ── 顶部信息条 ── */
      drawLabel(
        `理想气体 n = 1 mol · ${procName}`,
        padL + 2,
        padT + 9,
        procColor,
        true,
        'left',
        false,
        compact ? 11.5 : 12.5,
        contentW * 0.62
      );
      drawLabel(
        `W = ${wVal.toFixed(0)} J`,
        padL + contentW,
        padT + 9,
        hi('W') ? cEnergy : rgba(cEnergy, 0.96),
        hi('W'),
        'right',
        true,
        compact ? 11.5 : 12.5,
        contentW * 0.34
      );
      pushHit('W', padL + contentW - 32, padT + 9, 30);

      const colW = contentW / 3;
      const col1X = padL + 2;
      const col2X = padL + colW + 2;
      const col3X = padL + colW * 2 + 2;
      drawLabel(
        compact ? `p=${pCur.toFixed(1)}` : `p = ${pCur.toFixed(1)} kPa`,
        col1X,
        row2Y,
        hi('p') ? cForce : rgba(cForce, 0.95),
        hi('p'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      drawLabel(
        compact ? `V=${vCur.toFixed(1)}` : `V = ${vCur.toFixed(1)} L`,
        col2X,
        row2Y,
        hi('V') ? cKin : rgba(cKin, 0.95),
        hi('V'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      drawLabel(
        compact ? `T=${tCur.toFixed(0)}` : `T = ${tCur.toFixed(0)} K`,
        col3X,
        row2Y,
        hi('T') ? cAcc : rgba(cAcc, 0.95),
        hi('T'),
        'left',
        true,
        compact ? 11.5 : 12.5,
        colW - 6
      );
      pushHit('p', col1X + 26, row2Y, 24);
      pushHit('V', col2X + 26, row2Y, 24);
      pushHit('T', col3X + 26, row2Y, 24);

      /* ── 左右分栏布局 ── */
      const gapBetween = compact ? 8 : 10;
      const leftW = Math.max(150, contentW * 0.5 - gapBetween / 2);
      const rightW = Math.max(150, contentW - leftW - gapBetween);
      const leftX = padL - 2;
      const rightX = padL + leftW + gapBetween;

      /* ── 左侧：气缸 + 活塞 + 分子 ── */
      ctx.save();
      const leftGrad = ctx.createLinearGradient(0, mainTop, 0, mainTop + mainH);
      leftGrad.addColorStop(0, dark ? 'rgba(167,139,250,0.055)' : 'rgba(124,58,237,0.04)');
      leftGrad.addColorStop(1, dark ? 'rgba(45,212,191,0.03)' : 'rgba(13,148,136,0.025)');
      ctx.fillStyle = leftGrad;
      rrPath(leftX, mainTop, leftW, mainH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const cylLeft = leftX + leftW * 0.11;
      const cylRight = leftX + leftW * 0.9;
      const cylLen = Math.max(60, cylRight - cylLeft);
      const cylCY = mainTop + mainH * 0.46;
      const cylH = clamp(mainH * 0.42, 62, 160);
      const cylTop = cylCY - cylH / 2;
      const cylBot = cylCY + cylH / 2;
      const pistonTravel = cylLen * 0.9;
      const lambdaToX = (lam: number): number => cylLeft + pistonTravel * (lam / 1.68);
      const pistonX = lambdaToX(lambda);
      const pistonW = clamp(cylH * 0.075, 7, 12);
      const gasWidth = Math.max(12, pistonX - cylLeft);

      /* 气体暖光 */
      const tempFrac = clamp((tCur - 200) / 400, 0, 1);
      const gasColor = mixHex(cField, cForce, tempFrac);
      const gasGrad = ctx.createLinearGradient(cylLeft, 0, pistonX, 0);
      gasGrad.addColorStop(0, rgba(gasColor, dark ? 0.2 : 0.14));
      gasGrad.addColorStop(1, rgba(gasColor, dark ? 0.07 : 0.05));
      ctx.save();
      ctx.fillStyle = gasGrad;
      rrPath(cylLeft, cylTop, gasWidth, cylH, 6);
      ctx.fill();
      ctx.restore();

      /* 气缸壁 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.62 : 0.5);
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = cNeutral;
        ctx.shadowBlur = 4;
      }
      ctx.beginPath();
      ctx.moveTo(cylLeft, cylTop - 3);
      ctx.lineTo(cylLeft, cylBot + 3);
      ctx.lineTo(cylRight, cylBot + 3);
      ctx.moveTo(cylLeft, cylTop - 3);
      ctx.lineTo(cylRight, cylTop - 3);
      ctx.stroke();
      ctx.restore();
      /* 左端封闭与右端开口 */
      ctx.save();
      ctx.fillStyle = rgba(cNeutral, dark ? 0.35 : 0.25);
      rrPath(cylLeft - 8, cylTop - 4, 8, cylH + 8, 3);
      ctx.fill();
      ctx.restore();

      /* 弹性碰撞分子 */
      const molCount = moleculesRef.current.length;
      const tempSpeedScale = Math.sqrt(Math.max(tCur, 1) / 300);
      const molRadius = clamp(cylH * 0.024, 2.1, 3.2);
      for (let mIdx = 0; mIdx < molCount; mIdx++) {
        const mol = moleculesRef.current[mIdx];
        const mx = cylLeft + molRadius + mol.x * Math.max(4, gasWidth - molRadius * 2);
        const my = cylTop + molRadius + mol.y * Math.max(4, cylH - molRadius * 2);
        const wobble = 0.75 + 0.25 * Math.sin(mol.phase + (isPlaying ? elapsedRef.current * 4 : 0));
        const tailLen = 5 + 5 * tempSpeedScale * wobble;
        const speedMag = Math.hypot(mol.vx, mol.vy) + 1e-6;
        const tx = mx - (mol.vx / speedMag) * tailLen;
        const ty = my - (mol.vy / speedMag) * tailLen;
        ctx.save();
        ctx.strokeStyle = rgba(gasColor, dark ? 0.4 : 0.3);
        ctx.lineWidth = 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.fillStyle = dark ? 'rgba(255,255,255,0.92)' : rgba(gasColor, 0.9);
        ctx.shadowColor = gasColor;
        ctx.shadowBlur = dark ? 9 : 3;
        ctx.beginPath();
        ctx.arc(mx, my, molRadius * (0.85 + 0.2 * wobble), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      /* 分子撞壁的瞬时弹性碰撞闪光（确定性位置） */
      const flashX = cylLeft + gasWidth * 0.86;
      const flashY = cylTop + cylH * 0.22;
      const flashPhase = isPlaying ? (elapsedRef.current * 2.3) % 1 : 0.35;
      if (flashPhase < 0.3) {
        const fa = 1 - flashPhase / 0.3;
        ctx.save();
        ctx.strokeStyle = rgba(cAcc, fa * (dark ? 0.85 : 0.65));
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(flashX, flashY, 4 + fa * 7, 0, Math.PI * 2);
        ctx.stroke();
        for (let rayIdx = 0; rayIdx < 4; rayIdx++) {
          const rang = (rayIdx * Math.PI) / 2 + 0.4;
          ctx.beginPath();
          ctx.moveTo(flashX + Math.cos(rang) * 8, flashY + Math.sin(rang) * 8);
          ctx.lineTo(flashX + Math.cos(rang) * (11 + fa * 5), flashY + Math.sin(rang) * (11 + fa * 5));
          ctx.stroke();
        }
        ctx.restore();
      }

      /* 活塞 */
      const pistonHi = hi('V') || dragRef.current.kind === 'piston';
      ctx.save();
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = pistonHi ? 14 : 6;
      }
      const pistonGrad = ctx.createLinearGradient(pistonX - pistonW, cylTop, pistonX + pistonW, cylBot);
      pistonGrad.addColorStop(0, dark ? 'rgba(148,163,184,0.36)' : 'rgba(100,116,139,0.3)');
      pistonGrad.addColorStop(0.5, dark ? 'rgba(226,232,240,0.32)' : 'rgba(51,65,85,0.22)');
      pistonGrad.addColorStop(1, dark ? 'rgba(148,163,184,0.2)' : 'rgba(100,116,139,0.18)');
      ctx.fillStyle = pistonGrad;
      ctx.strokeStyle = pistonHi ? cKin : rgba(cNeutral, dark ? 0.78 : 0.64);
      ctx.lineWidth = pistonHi ? 2.3 : 1.5;
      rrPath(pistonX, cylTop + 1, pistonW, cylH - 2, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      /* 活塞环 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.42 : 0.32);
      ctx.lineWidth = 1;
      for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
        const ry = cylTop + cylH * (0.28 + ringIdx * 0.44);
        ctx.beginPath();
        ctx.moveTo(pistonX + 1.5, ry);
        ctx.lineTo(pistonX + pistonW - 1.5, ry);
        ctx.stroke();
      }
      ctx.restore();
      /* 活塞杆 */
      const rodX2 = cylRight + leftW * 0.04;
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.66 : 0.54);
      ctx.lineWidth = clamp(cylH * 0.045, 4, 7);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pistonX + pistonW, cylCY);
      ctx.lineTo(rodX2, cylCY);
      ctx.stroke();
      ctx.restore();

      /* 活塞拖动手柄 / 等容锁定 */
      const handleX = rodX2;
      const handleY = cylCY;
      if (proc === 2) {
        /* 等容锁定图标 */
        const lockX = pistonX + pistonW / 2;
        const lockY = cylTop - 16;
        ctx.save();
        ctx.strokeStyle = rgba(cNeutral, dark ? 0.8 : 0.68);
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.86)' : 'rgba(255,255,255,0.92)';
        ctx.lineWidth = 1.6;
        rrPath(lockX - 7, lockY - 2, 14, 11, 3);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(lockX, lockY - 2, 5, Math.PI, 0, false);
        ctx.stroke();
        ctx.restore();
        drawLabel('等容锁定', pistonX + pistonW / 2, cylBot + 15, rgba(cNeutral, dark ? 0.78 : 0.66), false, 'center', false, compact ? 10.5 : 11);
      } else {
        const handleHi = pistonHi;
        ctx.save();
        if (dark) {
          ctx.shadowColor = cKin;
          ctx.shadowBlur = handleHi ? 15 : 6;
        }
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.9)' : 'rgba(255,255,255,0.95)';
        ctx.strokeStyle = handleHi ? cKin : rgba(cKin, 0.78);
        ctx.lineWidth = handleHi ? 2.4 : 1.6;
        ctx.beginPath();
        ctx.arc(handleX, handleY, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = handleHi ? cKin : rgba(cKin, 0.88);
        ctx.beginPath();
        ctx.moveTo(handleX - 4, handleY - 2.5);
        ctx.lineTo(handleX - 1, handleY);
        ctx.lineTo(handleX - 4, handleY + 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(handleX + 4, handleY - 2.5);
        ctx.lineTo(handleX + 1, handleY);
        ctx.lineTo(handleX + 4, handleY + 2.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawLabel(
          compact ? '拖活塞' : '⇔ 拖动活塞改 V',
          handleX,
          handleY + 20,
          rgba(cNeutral, dark ? 0.76 : 0.64),
          false,
          'center',
          false,
          compact ? 10.5 : 11,
          leftW * 0.34
        );
      }

      /* 等容模式的调温手柄（竖直热量滑杆） */
      const heatX = leftX + leftW * 0.06;
      const heatTop = cylTop;
      const heatBottom = cylBot;
      if (proc === 2) {
        const heatT = clamp((tauRatio - 0.7) / 0.7, 0, 1);
        const heatHandleY = heatBottom - (heatBottom - heatTop) * heatT;
        const heatHi = hi('T') || dragRef.current.kind === 'heat';
        ctx.save();
        ctx.strokeStyle = rgba(cAcc, dark ? 0.45 : 0.35);
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(heatX, heatTop);
        ctx.lineTo(heatX, heatBottom);
        ctx.stroke();
        ctx.strokeStyle = rgba(cAcc, dark ? 0.9 : 0.78);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(heatX, heatBottom);
        ctx.lineTo(heatX, heatHandleY);
        ctx.stroke();
        if (dark) {
          ctx.shadowColor = cAcc;
          ctx.shadowBlur = heatHi ? 14 : 6;
        }
        ctx.fillStyle = dark ? 'rgba(8,12,20,0.9)' : 'rgba(255,255,255,0.95)';
        ctx.strokeStyle = heatHi ? cAcc : rgba(cAcc, 0.8);
        ctx.lineWidth = heatHi ? 2.3 : 1.6;
        ctx.beginPath();
        ctx.arc(heatX, heatHandleY, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        drawLabel('T', heatX, heatTop - 12, heatHi ? cAcc : rgba(cAcc, 0.92), heatHi, 'center', true, compact ? 11 : 11.5);
        pushHit('T', heatX, heatHandleY, 22);
      }

      /* V 尺寸标注（气缸下方） */
      const dimY = cylBot + (compact ? 24 : 30);
      const vHi = hi('V');
      ctx.save();
      ctx.strokeStyle = vHi ? cKin : rgba(cKin, 0.72);
      ctx.lineWidth = vHi ? 2 : 1.3;
      if (dark) {
        ctx.shadowColor = cKin;
        ctx.shadowBlur = vHi ? 9 : 3;
      }
      ctx.beginPath();
      ctx.moveTo(cylLeft, dimY);
      ctx.lineTo(pistonX, dimY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cylLeft, dimY - 5);
      ctx.lineTo(cylLeft, dimY + 5);
      ctx.moveTo(pistonX, dimY - 5);
      ctx.lineTo(pistonX, dimY + 5);
      ctx.stroke();
      ctx.restore();
      arrow(cylLeft + 2, dimY, cylLeft + 11, dimY, vHi ? cKin : rgba(cKin, 0.72), 1.3, 4);
      arrow(pistonX - 2, dimY, pistonX - 11, dimY, vHi ? cKin : rgba(cKin, 0.72), 1.3, 4);
      drawLabel(
        `V = ${vCur.toFixed(1)} L`,
        (cylLeft + pistonX) / 2,
        dimY + (compact ? 12 : 14),
        vHi ? cKin : rgba(cKin, 0.94),
        vHi,
        'center',
        true,
        compact ? 11 : 11.5,
        leftW * 0.52
      );
      pushHit('V', (cylLeft + pistonX) / 2, dimY + 12, 24);
      pushHit('V', (cylLeft + pistonX) / 2, cylCY, Math.max(16, gasWidth * 0.4));

      /* 气缸上方 T 与 p 读数 */
      drawLabel(
        `T = ${tCur.toFixed(0)} K`,
        cylLeft + 2,
        cylTop - 16,
        hi('T') ? cAcc : rgba(cAcc, 0.95),
        hi('T'),
        'left',
        true,
        compact ? 11 : 11.5,
        leftW * 0.44
      );
      pushHit('T', cylLeft + 30, cylTop - 16, 26);
      drawLabel(
        `p = ${pCur.toFixed(1)} kPa`,
        pistonX + pistonW + 4,
        cylTop - 16,
        hi('p') ? cForce : rgba(cForce, 0.95),
        hi('p'),
        'right',
        true,
        compact ? 11 : 11.5,
        leftW * 0.44
      );
      pushHit('p', pistonX + pistonW - 10, cylTop - 16, 24);
      drawLabel(
        `V₀ = ${V0.toFixed(1)} L · n = 1 mol · R = 8.314`,
        leftX + leftW / 2,
        mainTop + mainH - 14,
        rgba(cNeutral, dark ? 0.72 : 0.62),
        false,
        'center',
        true,
        compact ? 10.5 : 11,
        leftW * 0.86
      );

      geomRef.current = {
        pistonHandleX: handleX,
        pistonHandleY: handleY,
        cylLeft,
        cylLen: pistonTravel,
        heatX,
        heatTop,
        heatBottom,
        proc
      };

      /* ── 右侧：p-V 图像与做功面积 ── */
      ctx.save();
      const rightGrad = ctx.createLinearGradient(0, mainTop, 0, mainTop + mainH);
      rightGrad.addColorStop(0, dark ? 'rgba(96,165,250,0.05)' : 'rgba(37,99,235,0.035)');
      rightGrad.addColorStop(1, dark ? 'rgba(167,139,250,0.03)' : 'rgba(124,58,237,0.025)');
      ctx.fillStyle = rightGrad;
      rrPath(rightX, mainTop, rightW, mainH, 10);
      ctx.fill();
      ctx.strokeStyle = dark ? 'rgba(203,213,225,0.10)' : 'rgba(63,61,56,0.09)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      const gx = rightX + (compact ? 34 : 40);
      const gy = mainTop + (compact ? 34 : 40);
      const gx2 = rightX + rightW - 14;
      const gy2 = mainTop + mainH - (compact ? 38 : 44);
      const gw = Math.max(50, gx2 - gx);
      const gh = Math.max(40, gy2 - gy);

      const vDomainMin = 0.5 * V0;
      const vDomainMax = 1.64 * V0;
      let pAxisMax: number;
      if (proc === 0) pAxisMax = P * 2.05;
      else if (proc === 1) pAxisMax = P * 1.35;
      else pAxisMax = P * Math.max(1.45, 1.42 * tauRatio);
      const mapVol = (vVal: number): number => gx + ((vVal - vDomainMin) / (vDomainMax - vDomainMin)) * gw;
      const mapPrs = (pVal: number): number => gy2 - (clamp(pVal, 0, pAxisMax) / pAxisMax) * gh;

      /* 网格 */
      ctx.save();
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.14 : 0.12);
      ctx.lineWidth = 1;
      for (let gIdx = 1; gIdx <= 4; gIdx++) {
        const gxx = gx + (gw * gIdx) / 5;
        ctx.beginPath();
        ctx.moveTo(gxx, gy);
        ctx.lineTo(gxx, gy2);
        ctx.stroke();
      }
      for (let gIdx = 1; gIdx <= 3; gIdx++) {
        const gyy = gy2 - (gh * gIdx) / 4;
        ctx.beginPath();
        ctx.moveTo(gx, gyy);
        ctx.lineTo(gx2, gyy);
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
      drawLabel('p / kPa', gx + 2, gy - 10, rgba(cNeutral, dark ? 0.82 : 0.72), hi('p'), 'left', true, compact ? 11 : 11.5);
      drawLabel('V / L', gx2, gy2 + 12, rgba(cNeutral, dark ? 0.82 : 0.72), hi('V'), 'right', true, compact ? 11 : 11.5);
      drawLabel(
        `p-V 过程曲线 · 阴影面积 = 做功 W`,
        rightX + rightW / 2,
        mainTop + 13,
        rgba(cNeutral, dark ? 0.78 : 0.68),
        false,
        'center',
        false,
        compact ? 10.5 : 11,
        rightW * 0.9
      );

      /* 刻度提示 */
      drawLabel(`${V0.toFixed(1)}`, mapVol(V0), gy2 + 11, rgba(cNeutral, dark ? 0.68 : 0.6), false, 'center', true, compact ? 10.5 : 11);
      drawLabel(`${P.toFixed(0)}`, gx - 4, mapPrs(P), rgba(cNeutral, dark ? 0.68 : 0.6), false, 'right', true, compact ? 10.5 : 11);
      drawLabel('0', gx - 4, gy2 - 2, rgba(cNeutral, dark ? 0.68 : 0.6), false, 'right', true, compact ? 10.5 : 11);

      ctx.save();
      ctx.beginPath();
      ctx.rect(gx, gy - 1, gw + 2, gh + 2);
      ctx.clip();

      /* 完整过程路径（淡虚线） */
      ctx.save();
      ctx.strokeStyle = rgba(procColor, dark ? 0.34 : 0.28);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      if (proc === 0) {
        ctx.beginPath();
        for (let sIdx = 0; sIdx <= 60; sIdx++) {
          const vv = vDomainMin + ((vDomainMax - vDomainMin) * sIdx) / 60;
          const pp = (P * V0) / vv;
          if (sIdx === 0) ctx.moveTo(mapVol(vv), mapPrs(pp));
          else ctx.lineTo(mapVol(vv), mapPrs(pp));
        }
        ctx.stroke();
      } else if (proc === 1) {
        ctx.beginPath();
        ctx.moveTo(mapVol(vDomainMin), mapPrs(P));
        ctx.lineTo(mapVol(vDomainMax), mapPrs(P));
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(mapVol(V0), mapPrs(0));
        ctx.lineTo(mapVol(V0), mapPrs(pAxisMax));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      /* 做功面积 */
      const expanding = proc === 0 ? lambda >= 1 : proc === 1 ? lambda >= 1 : false;
      const areaColor = proc === 2 ? cNeutral : expanding ? cEnergy : cForce;
      if (proc === 0 && Math.abs(lambda - 1) > 1e-4) {
        const segs = 48;
        ctx.beginPath();
        ctx.moveTo(mapVol(V0), mapPrs(P));
        for (let sIdx = 1; sIdx <= segs; sIdx++) {
          const vv = V0 + ((vCur - V0) * sIdx) / segs;
          ctx.lineTo(mapVol(vv), mapPrs((P * V0) / vv));
        }
        ctx.lineTo(mapVol(vCur), mapPrs(0));
        ctx.lineTo(mapVol(V0), mapPrs(0));
        ctx.closePath();
        ctx.fillStyle = rgba(areaColor, dark ? 0.26 : 0.18);
        ctx.fill();
      } else if (proc === 1 && Math.abs(lambda - 1) > 1e-4) {
        const xA = Math.min(mapVol(V0), mapVol(vCur));
        const xB = Math.max(mapVol(V0), mapVol(vCur));
        const yTop = mapPrs(P);
        const yBot = mapPrs(0);
        ctx.fillStyle = rgba(areaColor, dark ? 0.26 : 0.18);
        ctx.fillRect(xA, yTop, xB - xA, yBot - yTop);
      } else if (proc === 2) {
        ctx.fillStyle = rgba(cNeutral, dark ? 0.1 : 0.06);
        ctx.fillRect(mapVol(V0) - 5, Math.min(mapPrs(P), mapPrs(pCur)), 10, Math.abs(mapPrs(pCur) - mapPrs(P)));
      }

      /* 活动过程线 */
      ctx.save();
      ctx.strokeStyle = procColor;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      if (dark) {
        ctx.shadowColor = procColor;
        ctx.shadowBlur = 12;
      }
      if (proc === 0) {
        ctx.beginPath();
        const segs = 60;
        for (let sIdx = 0; sIdx <= segs; sIdx++) {
          const vv = V0 + ((vCur - V0) * sIdx) / segs;
          const pp = (P * V0) / vv;
          if (sIdx === 0) ctx.moveTo(mapVol(vv), mapPrs(pp));
          else ctx.lineTo(mapVol(vv), mapPrs(pp));
        }
        ctx.stroke();
      } else if (proc === 1) {
        ctx.beginPath();
        ctx.moveTo(mapVol(V0), mapPrs(P));
        ctx.lineTo(mapVol(vCur), mapPrs(P));
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(mapVol(V0), mapPrs(P));
        ctx.lineTo(mapVol(V0), mapPrs(pCur));
        ctx.stroke();
      }
      ctx.restore();

      /* 过程方向箭头 */
      if (proc !== 2 && Math.abs(lambda - 1) > 0.04) {
        const midLam = 1 + (lambda - 1) * 0.55;
        const midV = V0 * midLam;
        const midP = proc === 0 ? P / midLam : P;
        const midX = mapVol(midV);
        const midY = mapPrs(midP);
        const dirX = lambda > 1 ? 1 : -1;
        arrow(midX - dirX * 9, midY - (proc === 0 ? (lambda > 1 ? 5 : -5) : 0), midX + dirX * 9, midY, procColor, 1.8, 5);
      }

      /* 状态点 0 与 1 */
      const x0p = mapVol(V0);
      const y0p = mapPrs(P);
      const x1p = mapVol(vCur);
      const y1p = mapPrs(pCur);
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(8,12,20,0.9)' : 'rgba(255,255,255,0.95)';
      ctx.strokeStyle = rgba(cNeutral, dark ? 0.8 : 0.7);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x0p, y0p, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = procColor;
      if (dark) {
        ctx.shadowColor = procColor;
        ctx.shadowBlur = 14;
      }
      ctx.beginPath();
      ctx.arc(x1p, y1p, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      /* 状态文字与做功标注 */
      drawLabel('0', x0p - 8, y0p - 10, rgba(cNeutral, dark ? 0.82 : 0.72), false, 'center', true, compact ? 10.5 : 11);
      drawLabel(
        '1',
        x1p + (lambda >= 1 ? 9 : -9),
        y1p - (proc === 2 ? 0 : 10),
        procColor,
        true,
        'center',
        true,
        compact ? 10.5 : 11
      );
      if (proc === 2) {
        drawLabel(
          `W = 0`,
          mapVol(V0) + (vCur > V0 * 1.2 ? 8 : 0),
          (mapPrs(P) + mapPrs(pCur)) / 2,
          hi('W') ? cEnergy : rgba(cNeutral, dark ? 0.86 : 0.76),
          hi('W'),
          'center',
          true,
          compact ? 11 : 11.5,
          gw * 0.5
        );
        pushHit('W', mapVol(V0), (mapPrs(P) + mapPrs(pCur)) / 2, 26);
      } else if (Math.abs(lambda - 1) > 0.03) {
        const labelV = V0 + (vCur - V0) * 0.5;
        const labelP = proc === 0 ? P / (labelV / V0) * 0.46 : P * 0.44;
        drawLabel(
          `W = ${wVal.toFixed(0)} J`,
          mapVol(labelV),
          mapPrs(labelP),
          hi('W') ? cEnergy : rgba(areaColor, dark ? 0.95 : 0.9),
          hi('W'),
          'center',
          true,
          compact ? 11 : 11.5,
          gw * 0.62
        );
        pushHit('W', mapVol(labelV), mapPrs(labelP), 28);
      } else {
        drawLabel(
          '拖动活塞产生过程',
          rightX + rightW / 2,
          gy + gh * 0.3,
          rgba(cNeutral, dark ? 0.7 : 0.6),
          false,
          'center',
          false,
          compact ? 10.5 : 11,
          gw * 0.8
        );
      }

      ctx.restore();

      /* p-V 图像底部公式提示 */
      const formulaHint =
        proc === 0
          ? '等温：W = nRT ln(V/V₀) = p₀V₀ ln λ'
          : proc === 1
          ? '等压：W = p₀(V − V₀)'
          : '等容：W = 0，Q = ΔU';
      drawLabel(
        formulaHint,
        rightX + rightW / 2,
        mainTop + mainH - 13,
        rgba(procColor, dark ? 0.92 : 0.86),
        false,
        'center',
        true,
        compact ? 10.5 : 11,
        rightW * 0.9
      );
      pushHit('p', gx, gy + gh * 0.4, 26);
      pushHit('V', gx + gw * 0.5, gy2 + 12, 28);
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

    const nearPiston = (px: number, py: number): boolean => {
      const geom = geomRef.current;
      if (geom.proc === 2) return false;
      const onHandle = Math.hypot(px - geom.pistonHandleX, py - geom.pistonHandleY) <= 26;
      const pistonXp = geom.cylLeft + geom.cylLen * (strokeRef.current / 1.68);
      const onBar = Math.abs(px - pistonXp) <= 18;
      return onHandle || onBar;
    };

    const nearHeat = (px: number, py: number): boolean => {
      const geom = geomRef.current;
      if (geom.proc !== 2) return false;
      return Math.hypot(px - geom.heatX, py - (geom.heatTop + geom.heatBottom) / 2) <= (geom.heatBottom - geom.heatTop) / 2 + 8;
    };

    const pointerToLambda = (px: number): number => {
      const geom = geomRef.current;
      return clamp(((px - geom.cylLeft) / Math.max(1, geom.cylLen)) * 1.68, 0.55, 1.55);
    };

    const pointerToTau = (py: number): number => {
      const geom = geomRef.current;
      const spanLen = Math.max(1, geom.heatBottom - geom.heatTop);
      const frac = clamp((geom.heatBottom - py) / spanLen, 0, 1);
      return clamp(0.7 + frac * 0.7, 0.7, 1.4);
    };

    const onPointerDown = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;
      let kind: 'none' | 'piston' | 'heat' = 'none';
      if (nearPiston(px, py)) kind = 'piston';
      else if (nearHeat(px, py)) kind = 'heat';
      if (kind === 'none') return;
      dragRef.current = { active: true, pointerId: ev.pointerId, kind };
      try {
        canvas.setPointerCapture(ev.pointerId);
      } catch {
        /* ignore */
      }
      if (kind === 'piston') {
        const nextLam = Math.round(pointerToLambda(px) * 100) / 100;
        strokeRef.current = nextLam;
        onHoverSymbol?.(null);
        hoverRef.current = null;
        if (!active || !isPlaying) draw();
      } else {
        const nextTau = Math.round(pointerToTau(py) * 100) / 100;
        strokeRef.current = nextTau;
        hoverRef.current = null;
        if (!active || !isPlaying) draw();
      }
      canvas.style.cursor = kind === 'piston' ? 'ew-resize' : 'ns-resize';
      ev.preventDefault();
    };

    const onPointerMove = (ev: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      const py = ev.clientY - rect.top;

      if (dragRef.current.active && dragRef.current.pointerId === ev.pointerId) {
        if (dragRef.current.kind === 'piston') {
          const nextLam = Math.round(pointerToLambda(px) * 100) / 100;
          if (Math.abs(nextLam - strokeRef.current) > 1e-9) {
            strokeRef.current = nextLam;
            if (!active || !isPlaying) draw();
          }
        } else if (dragRef.current.kind === 'heat') {
          const nextTau = Math.round(pointerToTau(py) * 100) / 100;
          if (Math.abs(nextTau - strokeRef.current) > 1e-9) {
            strokeRef.current = nextTau;
            if (!active || !isPlaying) draw();
          }
        }
        return;
      }

      const overPiston = nearPiston(px, py);
      const overHeat = nearHeat(px, py);
      let best: string | null = null;
      let bestDist = Infinity;
      for (const target of hitsRef.current) {
        const dist = Math.hypot(px - target.x, py - target.y);
        if (dist <= target.r && dist < bestDist) {
          best = target.sym;
          bestDist = dist;
        }
      }
      if (overPiston) {
        best = 'V';
        canvas.style.cursor = 'ew-resize';
      } else if (overHeat) {
        best = 'T';
        canvas.style.cursor = 'ns-resize';
      } else {
        canvas.style.cursor = best ? 'pointer' : 'default';
      }
      if (best !== hoverRef.current) {
        hoverRef.current = best;
        onHoverSymbol?.(best);
        if (!active || !isPlaying) draw();
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (!dragRef.current.active || dragRef.current.pointerId !== ev.pointerId) return;
      dragRef.current.active = false;
      dragRef.current.kind = 'none';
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

    const advanceMolecules = (dt: number, speedScale: number) => {
      const list = moleculesRef.current;
      for (let idx = 0; idx < list.length; idx++) {
        const mol = list[idx];
        mol.x += mol.vx * dt * speedScale;
        mol.y += mol.vy * dt * speedScale;
        if (mol.x < 0.02) {
          mol.x = 0.02;
          mol.vx = Math.abs(mol.vx);
        } else if (mol.x > 0.98) {
          mol.x = 0.98;
          mol.vx = -Math.abs(mol.vx);
        }
        if (mol.y < 0.03) {
          mol.y = 0.03;
          mol.vy = Math.abs(mol.vy);
        } else if (mol.y > 0.97) {
          mol.y = 0.97;
          mol.vy = -Math.abs(mol.vy);
        }
      }
    };

    const tick = (now: number) => {
      if (stopped) return;
      if (lastTs == null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsedRef.current += dt;
      advanceMolecules(dt, 0.9);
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
  }, [T, P, proc, V0, surface, active, isPlaying, resetSignal, highlightedSymbol, compact, onHoverSymbol]);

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
        aria-label="理想气体气缸活塞实验：拖动活塞改变体积，观察分子弹性碰撞与右侧 p-V 曲线做功面积"
      />
    </div>
  );
};

export default IdealGasPistonLab;
