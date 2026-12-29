import React, { useMemo, useState } from 'react';
import type { LimitingCaseSpec } from '../../types/lagrange';
import { renderLivingLatex } from '../../lib/katexLiving';

export interface LimitingCaseCardProps {
  spec: LimitingCaseSpec;
  className?: string;
}

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/**
 * L2 极限退化对照器（DESIGN §3）：
 * 滑块从「完整高阶方程」连续退化到「经典极限方程」。
 * 两式同位叠放，透明度交叉淡化 + 过渡中段轻微 blur 弥合双影；
 * 只动 opacity / transform / filter，不触发重排。
 */
export const LimitingCaseCard: React.FC<LimitingCaseCardProps> = ({ spec, className = '' }) => {
  const [percent, setPercent] = useState(0);
  const t = percent / 100;
  const fromHtml = useMemo(() => renderLivingLatex(spec.fromEquation, true), [spec.fromEquation]);
  const toHtml = useMemo(() => renderLivingLatex(spec.toEquation, true), [spec.toEquation]);
  /* 交叉淡化中段的模糊量：两端为 0，中点最大 1.6px */
  const bridgeBlur = Math.min(1.6, 6.4 * t * (1 - t));
  const degenerate = percent === 100;

  return (
    <section
      aria-label={`极限退化对照器：${spec.title}`}
      className={`rounded-[6px] border p-6 ${className}`}
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--hairline)'
      }}
    >
      <style>{`
        .llc-eq .katex-display { margin: 0; }
        .llc-eq .katex { font-size: 1.12em; }
        .llc-range { -webkit-appearance: none; appearance: none; width: 100%; height: 20px; background: transparent; cursor: pointer; }
        .llc-range::-webkit-slider-runnable-track { height: 2.5px; border-radius: 2px; background: var(--hairline); }
        .llc-range::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 14px; height: 14px; margin-top: -5.75px; border-radius: 50%; border: 2px solid var(--surface); background: var(--brand); box-shadow: 0 0 0 4px var(--brand-soft); transition: transform 140ms ${EASE_OUT}; }
        .llc-range:active::-webkit-slider-thumb { transform: scale(1.15); }
        .llc-range::-moz-range-track { height: 2.5px; border-radius: 2px; background: var(--hairline); }
        .llc-range::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--surface); background: var(--brand); box-shadow: 0 0 0 4px var(--brand-soft); transition: transform 140ms ${EASE_OUT}; }
        .llc-range:active::-moz-range-thumb { transform: scale(1.15); }
        .llc-range:focus-visible { outline: none; }
      `}</style>

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-song m-0 text-[17px] font-semibold leading-6" style={{ color: 'var(--a-ink)' }}>
          {spec.title}
        </h3>
        <span className="font-mono-num text-[15px] leading-6" style={{ color: 'var(--a-muted)' }} aria-hidden="true">
          {percent}%
        </span>
      </div>

      {/* 两式叠放交叉淡化 */}
      <div className="llc-eq relative mt-4 grid min-h-[92px] place-items-center overflow-x-auto">
        <div
          className="col-start-1 row-start-1 max-w-full"
          style={{
            color: 'var(--a-ink)',
            opacity: 1 - t,
            filter: bridgeBlur > 0.05 ? `blur(${bridgeBlur.toFixed(2)}px)` : undefined,
            transform: `translateY(${(-3 * t).toFixed(2)}px)`,
            transition: `opacity 120ms linear, transform 160ms ${EASE_OUT}, filter 120ms linear`,
            pointerEvents: degenerate ? 'none' : undefined
          }}
          dangerouslySetInnerHTML={{ __html: fromHtml }}
        />
        <div
          className="col-start-1 row-start-1 max-w-full"
          style={{
            color: 'var(--a-ink)',
            opacity: t,
            filter: bridgeBlur > 0.05 ? `blur(${bridgeBlur.toFixed(2)}px)` : undefined,
            transform: `translateY(${(3 * (1 - t)).toFixed(2)}px)`,
            transition: `opacity 120ms linear, transform 160ms ${EASE_OUT}, filter 120ms linear`,
            pointerEvents: degenerate ? undefined : 'none'
          }}
          dangerouslySetInnerHTML={{ __html: toHtml }}
        />
      </div>

      {/* 极限参数滑块 */}
      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-3 text-[13px] leading-5" style={{ color: 'var(--a-muted)' }}>
          <span>完整理论</span>
          <span className="truncate text-center font-medium" style={{ color: 'var(--a-ink)' }}>
            {spec.parameterLabel}
          </span>
          <span>经典极限</span>
        </div>
        <input
          type="range"
          className="llc-range mt-1"
          min={0}
          max={100}
          step={1}
          value={percent}
          aria-label={spec.parameterLabel}
          aria-valuetext={`${percent}%：${degenerate ? '已退化到经典极限' : percent === 0 ? '完整高阶方程' : '向经典极限退化中'}`}
          onChange={(e) => setPercent(Number(e.target.value))}
        />
      </div>

      <p className="m-0 mt-3 text-[15px] leading-[1.7]" style={{ color: 'var(--a-muted)' }}>
        {spec.explanation}
        {degenerate && (
          <span
            className="ml-2 inline-block rounded px-2 py-0.5 align-middle text-[13px] font-medium"
            style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--brand)' }}
          >
            已退化
          </span>
        )}
      </p>
    </section>
  );
};

export default LimitingCaseCard;
