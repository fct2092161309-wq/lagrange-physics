import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Play, Repeat, Square } from 'lucide-react';
import type { LabModelId, LabParamSpec, LabRuntimeProps } from '../../types/lagrange';
import { SEMANTIC_COLORS } from '../../lib/semantic';
import { isStaticLab } from '../labs/registry';

export interface LabStageHostProps {
  /** 物理实验组件：只写物理逻辑，外观与运行时状态全部由宿主接管 */
  lab: React.ComponentType<LabRuntimeProps>;
  labId: LabModelId;
  params: LabParamSpec[];
  values: Record<string, number>;
  onParamChange: (key: string, value: number) => void;
  /** dark-window = 深空氛围画布；light-board = 浅色氛围画布 */
  surface?: 'dark-window' | 'light-board';
  highlightedSymbol?: string | null;
  onHoverSymbol?: (sym: string | null) => void;
  compact?: boolean;
  className?: string;
}

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
/** 单次演示时长（毫秒）：走完一次清晰物理过程后自动定格 */
const SINGLE_RUN_MS = 4600;

function digitsOf(p: LabParamSpec): number {
  if (p.digits !== undefined) return p.digits;
  if (p.step >= 1) return 0;
  return Math.min(3, (String(p.step).split('.')[1] ?? '').length);
}

interface ResolvedToggle {
  title: string;
  options: { value: number; label: string }[];
}

/** 识别枚举 / 开关 / 小整数档位参数，自动渲染为分段切换按钮，替代冗余拖条 */
function resolveParamToggle(spec: LabParamSpec): ResolvedToggle | null {
  if (spec.options && spec.options.length > 0) {
    return { title: spec.label, options: spec.options };
  }
  if (spec.step !== 1 || !Number.isInteger(spec.min) || !Number.isInteger(spec.max)) return null;
  const count = spec.max - spec.min + 1;
  if (count < 2 || count > 6) return null;

  const stripKey = (s: string) => s.replace(new RegExp(`\\s+${spec.key}$`, 'i'), '').trim();
  const parenMatch = spec.label.match(/^(.*?)[（(]([^）)]+)[）)]\s*$/);
  if (parenMatch) {
    const rawTitle = stripKey(parenMatch[1].trim());
    const parts = parenMatch[2]
      .split(/[/,，]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const parsed: { value: number; label: string }[] = [];
    for (const part of parts) {
      const m = part.match(/^(-?\d+)\s*[=:：]?\s*(.+)$/);
      if (m) {
        const val = Number(m[1]);
        const lbl = m[2].trim();
        if (val >= spec.min && val <= spec.max && lbl) {
          parsed.push({ value: val, label: lbl });
        }
      }
    }
    if (parsed.length === count) {
      return { title: rawTitle || spec.label, options: parsed };
    }
  }

  const cleanTitle = stripKey(spec.label);
  const options: { value: number; label: string }[] = [];
  for (let val = spec.min; val <= spec.max; val++) {
    const lbl =
      spec.key === 'nLevel'
        ? `n=${val}`
        : spec.unit
          ? `${val}${spec.unit}`
          : String(val);
    options.push({ value: val, label: lbl });
  }
  return { title: cleanTitle || spec.label, options };
}

/** 精密仪器风参数数值框：支持点击手填精确数值，回车/失焦限幅生效 */
const ParamNumberInput: React.FC<{
  spec: LabParamSpec;
  value: number;
  accent: string;
  onCommit: (next: number) => void;
}> = ({ spec, value, accent, onCommit }) => {
  const digits = digitsOf(spec);
  const formatted = value.toFixed(digits);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(formatted);

  useEffect(() => {
    if (!editing) setDraft(formatted);
  }, [formatted, editing]);

  const commit = () => {
    setEditing(false);
    const parsed = Number(draft.trim());
    if (!Number.isFinite(parsed)) {
      setDraft(formatted);
      return;
    }
    const clamped = Math.max(spec.min, Math.min(spec.max, parsed));
    const rounded = Number(clamped.toFixed(digits));
    setDraft(rounded.toFixed(digits));
    if (rounded !== value) onCommit(rounded);
  };

  return (
    <span
      className="inline-flex shrink-0 items-baseline gap-1 rounded-[4px] border px-1.5 py-px transition-colors duration-150 focus-within:border-[var(--brand)]"
      style={{
        borderColor: editing ? 'var(--brand)' : 'var(--hairline)',
        backgroundColor: 'var(--bg)'
      }}
    >
      <input
        type="text"
        inputMode="decimal"
        value={editing ? draft : formatted}
        aria-label={`${spec.label} 数值输入`}
        title={`点击手动输入（范围 ${spec.min}–${spec.max}）`}
        onFocus={(e) => {
          setEditing(true);
          setDraft(formatted);
          e.currentTarget.select();
        }}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            setEditing(false);
            setDraft(formatted);
            e.currentTarget.blur();
          }
        }}
        className="font-mono-num w-[48px] bg-transparent text-right text-[12px] font-semibold leading-4 outline-none"
        style={{ color: accent }}
      />
      {spec.unit && (
        <span className="font-mono-num text-[11px] leading-4" style={{ color: 'var(--muted)' }}>
          {spec.unit}
        </span>
      )}
    </span>
  );
};

class LabErrorBoundary extends React.Component<
  { labId: string; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { labId: string }) {
    if (prevProps.labId !== this.props.labId && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
          style={{ backgroundColor: 'var(--canvas-bg)', color: 'var(--ink)' }}
        >
          <p className="m-0 text-[15px] font-medium">当前渲染上下文需要重置</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded-md border px-3.5 py-1.5 text-[13px] font-medium"
            style={{ borderColor: 'var(--brand)', color: 'var(--brand)' }}
          >
            重新加载实验
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * 统一实验窗宿主（默认静止初态 + 点击「演示一次」走一轮自动停 + 跟随全站统一色调）：
 * - 不在画布上堆多余提示浮条；
 * - 底部独立操控与参数托盘，绝不遮挡任何画布内容；
 * - 3D 场景静止态下仍可随时拖拽 OrbitControls 旋转缩放。
 */
export const LabStageHost: React.FC<LabStageHostProps> = ({
  lab: Lab,
  labId,
  params,
  values,
  onParamChange,
  surface = 'dark-window',
  highlightedSymbol = null,
  onHoverSymbol,
  compact = false,
  className = ''
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const runTimerRef = useRef<number | null>(null);
  const [inView, setInView] = useState(true);
  const [docVisible, setDocVisible] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loopMode, setLoopMode] = useState(false);
  const [runNonce, setRunNonce] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [isFull, setIsFull] = useState(false);
  const [cssFull, setCssFull] = useState(false);

  const active = inView && docVisible;
  const dark = surface === 'dark-window';
  const staticLab = isStaticLab(labId);

  const clearRunTimer = useCallback(() => {
    if (runTimerRef.current !== null) {
      window.clearTimeout(runTimerRef.current);
      runTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearRunTimer();
    setIsPlaying(false);
    setLoopMode(false);
    setResetSignal((s) => s + 1);
  }, [labId, clearRunTimer]);

  useEffect(() => clearRunTimer, [clearRunTimer]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setDocVisible(!document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFull(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      if (document.fullscreenElement === stageRef.current) {
        document.exitFullscreen().catch(() => undefined);
      }
    };
  }, []);

  useEffect(() => {
    if (!cssFull) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCssFull(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cssFull]);

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen().catch(() => undefined);
      return;
    }
    if (cssFull) {
      setCssFull(false);
      return;
    }
    if (typeof el.requestFullscreen === 'function') {
      el.requestFullscreen().catch(() => setCssFull(true));
    } else {
      setCssFull(true);
    }
  }, [cssFull]);

  const handleRunOnce = useCallback(() => {
    if (isPlaying) {
      clearRunTimer();
      setIsPlaying(false);
      setResetSignal((s) => s + 1);
      return;
    }
    clearRunTimer();
    setResetSignal((s) => s + 1);
    setRunNonce((n) => n + 1);
    setIsPlaying(true);
    if (!loopMode) {
      runTimerRef.current = window.setTimeout(() => {
        setIsPlaying(false);
        runTimerRef.current = null;
      }, SINGLE_RUN_MS);
    }
  }, [isPlaying, loopMode, clearRunTimer]);

  const handleToggleLoop = useCallback(() => {
    setLoopMode((prev) => {
      const next = !prev;
      if (next) {
        clearRunTimer();
      } else if (isPlaying) {
        clearRunTimer();
        runTimerRef.current = window.setTimeout(() => {
          setIsPlaying(false);
          runTimerRef.current = null;
        }, SINGLE_RUN_MS);
      }
      return next;
    });
  }, [clearRunTimer, isPlaying]);

  const full = isFull || cssFull;
  const cols = Math.min(3, Math.max(1, params.length));

  return (
    <div
      ref={stageRef}
      data-surface={surface}
      data-active={active}
      data-playing={isPlaying}
      className={`lsh-stage relative flex flex-col overflow-hidden ${cssFull ? 'lsh-cssfull' : ''} ${className}`}
      style={{
        aspectRatio: full ? 'auto' : compact ? '16 / 9' : '16 / 10',
        backgroundColor: 'var(--canvas-bg)',
        border: '1px solid var(--hairline)',
        borderRadius: 6
      }}
    >
      <style>{`
        .lsh-stage:fullscreen { width: 100vw !important; height: 100vh !important; aspect-ratio: auto !important; border-radius: 0 !important; border: none !important; }
        .lsh-stage.lsh-cssfull { position: fixed; inset: 0; z-index: 60; width: 100vw; height: 100vh; aspect-ratio: auto; border-radius: 0; }
        .lsh-range { -webkit-appearance: none; appearance: none; width: 100%; height: 18px; background: transparent; cursor: pointer; }
        .lsh-range::-webkit-slider-runnable-track { height: 2.5px; border-radius: 2px; background: var(--lsh-track); }
        .lsh-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 13px; height: 13px; margin-top: -5.25px; border-radius: 50%; border: 2px solid var(--surface); background: var(--lsh-accent); box-shadow: 0 0 0 3px var(--lsh-accent-soft); transition: transform 140ms ${EASE_OUT}; }
        .lsh-range:active::-webkit-slider-thumb { transform: scale(1.18); }
        .lsh-range::-moz-range-track { height: 2.5px; border-radius: 2px; background: var(--lsh-track); }
        .lsh-range::-moz-range-thumb { width: 13px; height: 13px; border-radius: 50%; border: 2px solid var(--surface); background: var(--lsh-accent); box-shadow: 0 0 0 3px var(--lsh-accent-soft); transition: transform 140ms ${EASE_OUT}; }
        .lsh-range:active::-moz-range-thumb { transform: scale(1.18); }
        .lsh-range:focus-visible { outline: none; }
        @keyframes lshRunProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      `}</style>

      {/* 纯净物理画布视口：无多余悬浮遮挡条，带局部错误恢复 */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0">
          <LabErrorBoundary labId={labId}>
            <Lab
              labId={labId}
              params={values}
              onParamChange={onParamChange}
              highlightedSymbol={highlightedSymbol}
              onHoverSymbol={onHoverSymbol}
              surface={surface}
              isPlaying={staticLab ? false : isPlaying}
              resetSignal={resetSignal}
              active={active}
              compact={compact}
            />
          </LabErrorBoundary>
        </div>
      </div>

      {/* 底部统一操控条 + 独立参数滑块托盘 */}
      <div
        className="relative shrink-0 border-t"
        style={{
          borderColor: 'var(--hairline)',
          backgroundColor: 'var(--surface)'
        }}
      >
        {!staticLab && isPlaying && !loopMode && (
          <div
            key={runNonce}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-0 h-[2px] origin-left"
            style={{
              backgroundColor: 'var(--brand)',
              animation: `lshRunProgress ${SINGLE_RUN_MS}ms linear forwards`
            }}
          />
        )}

        <div
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2"
          style={{
            borderBottom: params.length > 0 ? '1px solid var(--hairline)' : undefined
          }}
        >
          {staticLab ? (
            <span className="text-[12px] tracking-wide" style={{ color: 'var(--muted)' }}>
              静态平衡模型 · 调节下方参数实时响应
            </span>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRunOnce}
                aria-pressed={isPlaying}
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[12.5px] font-semibold tracking-wide transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]"
                style={{
                  backgroundColor: isPlaying ? '#DC2626' : 'var(--brand)',
                  color: isPlaying ? '#FFFFFF' : 'var(--brand-ink)',
                  transitionTimingFunction: EASE_OUT
                }}
              >
                {isPlaying ? (
                  <>
                    <Square size={11} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                    停止
                  </>
                ) : (
                  <>
                    <Play size={12} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                    {loopMode ? '开始循环' : '演示一次'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleLoop}
                aria-pressed={loopMode}
                title={loopMode ? '当前：连续循环（点击切回单次演示）' : '当前：单次演示（点击开启循环）'}
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-150 active:scale-[0.97]"
                style={{
                  borderColor: loopMode ? 'var(--brand-border)' : 'var(--hairline)',
                  color: loopMode ? 'var(--brand)' : 'var(--muted)',
                  backgroundColor: loopMode ? 'var(--brand-soft)' : 'transparent'
                }}
              >
                <Repeat size={12} strokeWidth={1.8} aria-hidden="true" />
                循环
              </button>
            </div>
          )}

          <button
            type="button"
            aria-label={full ? '退出全屏' : '全屏'}
            aria-pressed={full}
            title={full ? '退出全屏' : '全屏'}
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.96]"
            style={{ color: 'var(--muted)' }}
          >
            {full ? <Minimize2 size={13.5} strokeWidth={1.8} /> : <Maximize2 size={13.5} strokeWidth={1.8} />}
          </button>
        </div>

        {params.length > 0 && (
          <div
            role="group"
            aria-label="实验参数"
            className="grid gap-x-5 gap-y-2 px-3.5 py-2.5"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {params.map((p) => {
              const entry = SEMANTIC_COLORS[p.role];
              const accent = dark ? entry.dark : entry.light;
              const soft = dark ? entry.softDark : entry.softLight;
              const v = values[p.key] ?? p.defaultValue;
              const toggle = resolveParamToggle(p);

              if (toggle) {
                const totalChars = toggle.options.reduce((sum, o) => sum + o.label.length, 0);
                const spanWide = cols >= 2 && (toggle.options.length >= 4 || totalChars >= 9);
                return (
                  <div
                    key={p.key}
                    className={`min-w-0 ${spanWide ? 'col-span-2' : ''}`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span
                        className="truncate text-[12px] font-medium leading-4"
                        style={{ color: 'var(--muted)' }}
                      >
                        {toggle.title}
                      </span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label={toggle.title}
                      className="flex flex-wrap gap-1 rounded-[5px] border p-0.5"
                      style={{
                        borderColor: 'var(--hairline)',
                        backgroundColor: 'var(--bg)'
                      }}
                    >
                      {toggle.options.map((opt) => {
                        const activeOpt = Math.round(v) === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={activeOpt}
                            onClick={() => onParamChange(p.key, opt.value)}
                            className="min-w-0 flex-1 whitespace-nowrap rounded-[3px] px-1.5 py-1 text-[11.5px] leading-4 transition-colors duration-150 active:scale-[0.98]"
                            style={{
                              backgroundColor: activeOpt ? soft : 'transparent',
                              color: activeOpt ? accent : 'var(--muted)',
                              fontWeight: activeOpt ? 600 : 500,
                              boxShadow: activeOpt ? `inset 0 0 0 1px ${accent}` : 'none'
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const text = `${v.toFixed(digitsOf(p))} ${p.unit}`.trim();
              return (
                <div key={p.key} className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`param-${labId}-${p.key}`}
                      className="truncate text-[12px] font-medium leading-4"
                      style={{ color: 'var(--muted)' }}
                    >
                      {p.label}
                    </label>
                    <ParamNumberInput
                      spec={p}
                      value={v}
                      accent={accent}
                      onCommit={(next) => onParamChange(p.key, next)}
                    />
                  </div>
                  <input
                    id={`param-${labId}-${p.key}`}
                    type="range"
                    className="lsh-range mt-0.5"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={v}
                    aria-label={p.label}
                    aria-valuetext={text}
                    onChange={(e) => onParamChange(p.key, Number(e.target.value))}
                    style={
                      {
                        '--lsh-accent': accent,
                        '--lsh-accent-soft': soft,
                        '--lsh-track': dark ? 'rgba(236,234,228,0.18)' : 'rgba(20,20,19,0.15)'
                      } as React.CSSProperties
                    }
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default LabStageHost;
