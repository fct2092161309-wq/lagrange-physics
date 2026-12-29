import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface BinaryCompassProps {
  /** 当前所在宇宙 */
  current: 'planet-a' | 'planet-b';
  /** 当前知识原子 id；切换时带给对方宇宙实现「同知识点虫洞」 */
  atomId?: string | null;
  /** 单击切到另一宇宙（同一知识原子） */
  onSwitch: (target: 'planet-a' | 'planet-b', atomId?: string | null) => void;
  /** 长按返回双星门户 */
  onReturnPortal: () => void;
  size?: number;
  className?: string;
}

const LONG_PRESS_MS = 520;
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/**
 * 双星罗盘：
 * - 单击：一键虫洞切换至另一星球（星球 A 探索 ↔ 星球 B 应试，保持同一知识原子）；
 * - 长按（~520ms）：外圈主色蓄力进度环转满后平滑退回双星选择门户。
 */
export const BinaryCompass: React.FC<BinaryCompassProps> = ({
  current,
  atomId = null,
  onSwitch,
  onReturnPortal,
  size = 34,
  className = ''
}) => {
  const [pressing, setPressing] = useState(false);
  const timerRef = useRef<number | null>(null);
  const firedLongRef = useRef(false);
  const activePointerRef = useRef<number | null>(null);

  const other: 'planet-a' | 'planet-b' = current === 'planet-a' ? 'planet-b' : 'planet-a';
  const currentLabel = current === 'planet-a' ? '探索' : '应试';
  const otherLabel = other === 'planet-a' ? '探索' : '应试';
  const hint = `单击切至${otherLabel} · 长按回双星门户`;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setPressing(false);
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const startHold = useCallback(() => {
    clearTimer();
    firedLongRef.current = false;
    setPressing(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      firedLongRef.current = true;
      setPressing(false);
      onReturnPortal();
    }, LONG_PRESS_MS);
  }, [clearTimer, onReturnPortal]);

  const endHold = useCallback(
    (shouldSwitch: boolean) => {
      const wasLong = firedLongRef.current;
      clearTimer();
      firedLongRef.current = false;
      if (shouldSwitch && !wasLong) {
        onSwitch(other, atomId);
      }
    },
    [clearTimer, onSwitch, other, atomId]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    startHold();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    endHold(true);
  };

  const onPointerCancel = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointerRef.current !== e.pointerId) return;
    activePointerRef.current = null;
    endHold(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const onKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      endHold(true);
    }
  };

  const r = 15;
  const circ = 2 * Math.PI * r;
  const isA = current === 'planet-a';

  return (
    <button
      type="button"
      title={hint}
      aria-label={`当前在${currentLabel}宇宙；${hint}`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerLeave={() => {
        if (activePointerRef.current === null) clearTimer();
      }}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={() => {
        activePointerRef.current = null;
        clearTimer();
      }}
      onContextMenu={(e) => e.preventDefault()}
      className={`group relative inline-flex h-9 shrink-0 select-none items-center gap-2 rounded-[4px] border pl-1.5 pr-3 transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${className}`}
      style={{
        touchAction: 'none',
        borderColor: pressing ? 'var(--brand-border)' : 'var(--hairline)',
        backgroundColor: 'transparent',
        transitionTimingFunction: EASE_OUT
      }}
    >
      <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" className="overflow-visible">
          {/* 细轨道底环 */}
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            stroke="var(--hairline)"
            strokeWidth="1.25"
          />
          {/* 长按蓄力环（转满即回双星门户） */}
          <circle
            cx="18"
            cy="18"
            r={r}
            fill="none"
            stroke="var(--brand)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={pressing ? 0 : circ}
            transform="rotate(-90 18 18)"
            style={{
              transition: pressing
                ? `stroke-dashoffset ${LONG_PRESS_MS}ms linear`
                : 'stroke-dashoffset 140ms ease-out'
            }}
          />
          {/* 双星连线与两颗环绕星球：实心为当前宇宙，空心为目标宇宙 */}
          <g
            style={{
              transformOrigin: '18px 18px',
              transform: isA ? 'rotate(-24deg)' : 'rotate(156deg)',
              transition: `transform 420ms ${EASE_OUT}`
            }}
          >
            <line x1="11.5" y1="18" x2="24.5" y2="18" stroke="var(--muted)" strokeWidth="1" opacity="0.45" />
            <circle cx="11.2" cy="18" r="4.1" fill="var(--brand)" />
            <circle
              cx="24.8"
              cy="18"
              r="3.2"
              fill="var(--bg)"
              stroke="var(--ink)"
              strokeWidth="1.4"
              opacity="0.82"
            />
          </g>
        </svg>
      </span>
      <span className="flex flex-col items-start leading-none">
        <span className="text-[12.5px] font-semibold tracking-wide" style={{ color: 'var(--ink)' }}>
          {currentLabel}
        </span>
        <span className="mt-0.5 text-[10px]" style={{ color: 'var(--muted)' }}>
          {pressing ? '松开取消 · 回星门' : `点切${otherLabel} · 长按回门`}
        </span>
      </span>
    </button>
  );
};

export default BinaryCompass;
