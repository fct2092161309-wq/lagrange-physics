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
 * 探究影响滑动摩擦力大小的因素
 * 参数：mass（质量 kg）、surfaceType（0 木板 / 1 棉布 / 2 毛巾）、
 * setup（0 拉木块 / 1 拉木板）
 * 悬停符号：m / mu / N / f / setup
 * 物理关系：N = mg，f = μN；拉木板时木块相对地面静止，测力计示数仍等于滑动摩擦力。
 */
export const ExpFrictionFactorsLab: FC<LabRuntimeProps> = ({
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

  const mass = clamp(asNumber(params.mass, 2), 1, 5);
  const surfaceType = Math.round(clamp(asNumber(params.surfaceType, 0), 0, 2));
  const setup = Math.round(clamp(asNumber(params.setup, 0), 0, 1));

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

    const muList = [0.3, 0.45, 0.6];
    const surfaceNames = ['木板', '棉布', '毛巾'];
    const mu = muList[surfaceType];
    const surfaceName = surfaceNames[surfaceType];
    const N = mass * 10;
    const f = mu * N;
    const surfaceColor = surfaceType === 0 ? cAcc : surfaceType === 1 ? cKin : cForce;

    let width = 640;
    let height = 400;
    let raf = 0;
    let stopped = false;
    let lastTs: number | null = null;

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

    const drawArrow = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      lw: number,
      head = 7
    ) => {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      if (dark) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 5;
      }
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

    const drawSurfaceTexture = (
      x: number,
      y: number,
      w: number,
      h: number,
      kind: number,
      color: string
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 1, y + 1, w - 2, h - 2);
      ctx.clip();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.42;
      if (kind === 0) {
        for (let i = 1; i <= 3; i++) {
          const gy = y + (h * i) / 4;
          ctx.beginPath();
          ctx.moveTo(x + 4, gy);
          ctx.bezierCurveTo(x + w * 0.3, gy - 3, x + w * 0.45, gy + 3, x + w - 4, gy);
          ctx.stroke();
        }
      } else if (kind === 1) {
        const step = 9;
        ctx.beginPath();
        for (let gx = x - h; gx < x + w + h; gx += step) {
          ctx.moveTo(gx, y);
          ctx.lineTo(gx + h, y + h);
          ctx.moveTo(gx + h, y);
          ctx.lineTo(gx, y + h);
        }
        ctx.stroke();
      } else {
        for (let gx = x + 6; gx < x + w - 4; gx += 10) {
          for (let gy = y + 4; gy < y + h - 2; gy += 8) {
            ctx.beginPath();
            ctx.arc(gx + ((gy / 8) % 2) * 4, gy, 1.5, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    };

    const drawSpringScale = (
      x: number,
      y: number,
      len: number,
      h: number,
      pullRight: boolean
    ) => {
      const bx = pullRight ? x : x - len;
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(196,193,184,0.14)' : 'rgba(63,62,58,0.08)';
      ctx.strokeStyle = hi('f') ? cForce : cEnergy;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bx, y - h / 2, len, h, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      /* 刻度 */
      for (let i = 0; i <= 5; i++) {
        const tx = bx + 10 + ((len - 20) * i) / 5;
        drawLine(tx, y - h / 2 + 4, tx, y - h / 2 + (i % 2 === 0 ? 11 : 8), cNeutral, 1, false, 0.6);
      }

      /* 内部拉簧 */
      const sx1 = bx + 12;
      const sx2 = bx + len - 12;
      ctx.save();
      ctx.strokeStyle = hi('f') ? cForce : cEnergy;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.9;
      if (dark) {
        ctx.shadowColor = cEnergy;
        ctx.shadowBlur = 4;
      }
      ctx.beginPath();
      ctx.moveTo(sx1, y);
      const teeth = 7;
      for (let i = 0; i <= teeth; i++) {
        const tx = sx1 + ((sx2 - sx1) * i) / teeth;
        const ty = y + (i % 2 === 0 ? -3.5 : 3.5);
        ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.restore();

      drawLabel(
        `f = ${f.toFixed(2)} N`,
        bx + len / 2,
        y - h / 2 - 12,
        hi('f') ? cForce : cEnergy,
        hi('f'),
        'center',
        'middle',
        compact ? 10 : 11.5,
        true
      );
      hitsRef.current.push({ sym: 'f', x: bx + len / 2, y: y - h / 2 - 12, r: 28 });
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
        '探究滑动摩擦力的大小与哪些因素有关',
        margin,
        titleY,
        cNeutral,
        false,
        'left',
        'middle',
        minFont
      );
      drawLabel(
        setup === 0 ? '操作：拉木块' : '操作：拉木板',
        width - margin,
        titleY,
        hi('setup') ? cForce : cKin,
        hi('setup'),
        'right',
        'middle',
        minFont
      );

      const animating = active && isPlaying;
      const t = elapsedRef.current;
      const phase = t > 0.001 ? (t * 0.38) % 1 : animating ? 0 : 0.16;

      const tableY = panelTop + panelH * 0.60;
      const boardH = clamp(panelH * 0.075, 14, 24);
      const boardTop = tableY - boardH;
      const boardL0 = width * 0.13;
      const boardW = width * 0.74;
      const maxShift = boardW * 0.1;
      const shift = phase * maxShift;

      /* 桌面与桌腿 */
      drawLine(margin, tableY, width - margin, tableY, cNeutral, 1.6, false, 0.55);
      drawLine(width * 0.12, tableY, width * 0.10, panelBottom - 4, cNeutral, 2, false, 0.32);
      drawLine(width * 0.88, tableY, width * 0.90, panelBottom - 4, cNeutral, 2, false, 0.32);

      const boardX = setup === 1 ? boardL0 + shift : boardL0;
      const boardY = boardTop;

      /* 长木板 */
      ctx.save();
      ctx.fillStyle = dark
        ? surfaceType === 0
          ? 'rgba(200,168,107,0.18)'
          : surfaceType === 1
            ? 'rgba(127,168,206,0.18)'
            : 'rgba(212,123,106,0.18)'
        : surfaceType === 0
          ? 'rgba(154,107,31,0.15)'
          : surfaceType === 1
            ? 'rgba(35,90,140,0.13)'
            : 'rgba(184,59,42,0.12)';
      ctx.strokeStyle = surfaceColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(boardX, boardY, boardW, boardH, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawSurfaceTexture(boardX, boardY, boardW, boardH, surfaceType, surfaceColor);

      const blockH = clamp(panelH * 0.16 + mass * 3.2, 34, 66);
      const blockW = blockH * 1.35;
      let blockX: number;
      if (setup === 0) {
        const travel = boardW * 0.16;
        blockX = boardL0 + boardW * 0.08 + shift * (travel / maxShift) + boardW * 0.04;
      } else {
        blockX = boardL0 + boardW * 0.5 - blockW / 2;
      }
      const blockBottom = boardY;
      const blockTop = blockBottom - blockH;
      const blockMidY = blockBottom - blockH / 2;

      /* 木块 */
      ctx.save();
      ctx.fillStyle = dark ? 'rgba(127,168,206,0.24)' : 'rgba(35,90,140,0.16)';
      ctx.strokeStyle = hi('m') ? cForce : cKin;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(blockX, blockTop, blockW, blockH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawLabel(
        `m=${mass.toFixed(1)}kg`,
        blockX + blockW / 2,
        blockMidY,
        hi('m') ? cForce : cNeutral,
        hi('m'),
        'center',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      hitsRef.current.push({ sym: 'm', x: blockX + blockW / 2, y: blockMidY, r: 26 });

      const scaleLen = clamp(boardW * 0.24, 74, 126);
      const scaleH = clamp(panelH * 0.075, 15, 22);
      const scaleY = blockMidY;

      if (setup === 0) {
        /* 拉木块：测力计右端用手拉动 */
        const scaleStart = blockX + blockW + 5;
        drawLine(blockX + blockW, blockMidY, scaleStart, scaleY, cNeutral, 2, false, 0.8);
        drawSpringScale(scaleStart, scaleY, scaleLen, scaleH, true);

        /* 手/拉环 */
        const hx = scaleStart + scaleLen + 10;
        ctx.save();
        ctx.strokeStyle = cNeutral;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(hx, scaleY, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        /* 力箭头：拉力向右、摩擦力向左 */
        drawArrow(blockX + blockW / 2, blockMidY + 3, blockX + blockW / 2 + 34, blockMidY + 3, cKin, 2.2, 7);
        drawArrow(blockX + blockW / 2, blockMidY - 4, blockX + blockW / 2 - 34, blockMidY - 4, cForce, 2.2, 7);
        drawLabel('F拉', blockX + blockW / 2 + 34, blockMidY + 17, cKin, false, 'center', 'middle', compact ? 9 : 10, true);
        drawLabel('f', blockX + blockW / 2 - 34, blockMidY - 18, cForce, hi('f'), 'center', 'middle', compact ? 9.5 : 11, true);
      } else {
        /* 拉木板：测力计左端固定在墙面，木块相对地面静止 */
        const wallX = margin + 4;
        drawLine(wallX, panelTop + panelH * 0.12, wallX, tableY, cNeutral, 3, false, 0.65);
        const scaleEnd = blockX - 6;
        const scaleStart = Math.max(wallX + 20, scaleEnd - scaleLen);
        drawLine(wallX, scaleY, scaleStart, scaleY, cNeutral, 1.6, false, 0.75);
        drawSpringScale(scaleStart, scaleY, scaleLen, scaleH, true);
        drawLine(scaleStart + scaleLen, scaleY, scaleEnd, blockMidY, cNeutral, 2, false, 0.8);

        /* 木块受摩擦力向右、固定拉力向左 */
        drawArrow(blockX + blockW / 2, blockMidY - 4, blockX + blockW / 2 + 34, blockMidY - 4, cForce, 2.2, 7);
        drawArrow(blockX + blockW / 2, blockMidY + 3, blockX + blockW / 2 - 34, blockMidY + 3, cKin, 2.2, 7);
        drawLabel('f', blockX + blockW / 2 + 34, blockMidY - 18, cForce, hi('f'), 'center', 'middle', compact ? 9.5 : 11, true);

        /* 木板向右运动箭头 */
        const arrowY = boardY + boardH + 15;
        drawArrow(boardL0 + boardW * 0.58, arrowY, boardL0 + boardW * 0.86, arrowY, surfaceColor, 1.8, 6);
        drawLabel('木板运动方向', boardL0 + boardW * 0.72, arrowY + 13, surfaceColor, false, 'center', 'middle', compact ? 9 : 10, false);
      }

      /* 压力 N 与重力 G 箭头 */
      const nX = setup === 0 ? blockX + 12 : blockX + blockW - 12;
      drawArrow(nX, blockTop + 2, nX, blockTop - 28, cField, 1.8, 6);
      drawLabel('N', nX + 10, blockTop - 20, cField, hi('N'), 'left', 'middle', compact ? 9.5 : 11, true);
      drawArrow(nX, blockBottom - 2, nX, blockBottom + 22, cNeutral, 1.5, 5);
      hitsRef.current.push({ sym: 'N', x: nX + 10, y: blockTop - 20, r: 24 });

      /* 接触面标签 */
      drawLabel(
        `${surfaceName}（μ=${mu.toFixed(2)}）`,
        boardX + 8,
        boardY - 10,
        hi('mu') ? cForce : surfaceColor,
        hi('mu'),
        'left',
        'middle',
        compact ? 9.5 : 11,
        true
      );
      hitsRef.current.push({ sym: 'mu', x: boardX + 8, y: boardY - 10, r: 30 });

      /* 底部公式与结论 */
      const hudY1 = height - hudH + (compact ? 12 : 14);
      const hudY2 = hudY1 + minFont * 1.5;
      drawLine(margin, height - hudH, width - margin, height - hudH, cNeutral, 1, true, 0.18);
      drawLabel(
        `N = mg = ${N.toFixed(1)} N    f = μN = ${f.toFixed(2)} N`,
        margin,
        hudY1,
        hi('f') || hi('mu') ? cForce : cEnergy,
        hi('f') || hi('mu'),
        'left',
        'middle',
        minFont,
        true
      );
      drawLabel(
        `m=${mass.toFixed(1)} kg   μ=${mu.toFixed(2)}   ${
          setup === 0 ? '拉木块：匀速拉动时示数 = f' : '拉木板：木块相对静止，示数仍 = f'
        }`,
        margin,
        hudY2,
        cNeutral,
        false,
        'left',
        'middle',
        Math.max(9.5, minFont - 1),
        false
      );
      hitsRef.current.push({ sym: 'f', x: margin + 95, y: hudY1, r: 30 });
      hitsRef.current.push({ sym: 'mu', x: margin + 28, y: hudY2, r: 24 });
      hitsRef.current.push({ sym: 'setup', x: width - margin - 56, y: titleY, r: 40 });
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
    mass,
    surfaceType,
    setup,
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
        aria-label="探究滑动摩擦力影响因素实验：质量、接触面材质、拉木块或拉木板装置"
      />
    </div>
  );
};

export default ExpFrictionFactorsLab;
