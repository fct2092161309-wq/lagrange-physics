import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { renderLivingLatex } from '../../lib/katexLiving';

export type SymbolTrend = 'up' | 'down' | 'invariant';

export interface LivingFormulaProps {
  latex: string;
  display?: boolean;
  activeSymbol?: string | null;
  trends?: Record<string, SymbolTrend>;
  trendNonce?: number;
  onHoverSymbol?: (sym: string | null) => void;
  onSelectSymbol?: (sym: string) => void;
  className?: string;
}

/**
 * 活公式渲染器：
 * - 基于 KaTeX \htmlData{sym=KEY} 与受限 trust 白名单实现逐符号 DOM 挂钩
 * - 支持悬停/点击符号 ↔ 物理画布矢量双向高亮
 * - 支持拖参时直接在受影响符号上触发 ↑ / ↓ 脉动反馈
 */
export const LivingFormula: React.FC<LivingFormulaProps> = ({
  latex,
  display = true,
  activeSymbol = null,
  trends,
  trendNonce = 0,
  onHoverSymbol,
  onSelectSymbol,
  className = ''
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const html = useMemo(() => renderLivingLatex(latex, display), [latex, display]);
  const [fitScale, setFitScale] = useState(1);

  /* 长公式自适应缩放到容器宽度，彻底消除横向滚动条与右端裁切 */
  useLayoutEffect(() => {
    if (!display) {
      setFitScale(1);
      return;
    }
    const el = hostRef.current;
    if (!el) return;
    const measure = () => {
      const katexEl = el.querySelector<HTMLElement>('.katex-display > .katex, .katex');
      if (!katexEl) return;
      const avail = el.clientWidth - 10;
      if (avail <= 40) return;
      // 暂时以基准字号测真实宽度，再按比例精确收紧
      const prevSize = el.style.fontSize;
      el.style.fontSize = '100%';
      const naturalW = Math.max(katexEl.scrollWidth, katexEl.getBoundingClientRect().width);
      el.style.fontSize = prevSize;
      if (naturalW > avail && naturalW > 0) {
        const next = Math.max(0.64, Math.min(1, (avail / naturalW) * 0.97));
        setFitScale(Math.round(next * 100) / 100);
      } else {
        setFitScale(1);
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [html, display]);

  /* 同步外部/内部高亮态到 data-sym 节点 */
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const nodes = el.querySelectorAll<HTMLElement>('[data-sym]');
    nodes.forEach((node) => {
      const sym = node.dataset.sym ?? '';
      node.classList.toggle('sym-active', Boolean(activeSymbol && sym === activeSymbol));
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
    });
  }, [activeSymbol, html]);

  /* 同步实时因果趋势 ↑ / ↓ 脉动 */
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const nodes = el.querySelectorAll<HTMLElement>('[data-sym]');
    nodes.forEach((node) => {
      node.classList.remove('sym-trend-up', 'sym-trend-down', 'sym-trend-invariant');
      const sym = node.dataset.sym ?? '';
      const t = trends?.[sym];
      if (!t) return;
      // 触发重排以重播脉动动画
      void node.offsetWidth;
      node.classList.add(
        t === 'up' ? 'sym-trend-up' : t === 'down' ? 'sym-trend-down' : 'sym-trend-invariant'
      );
    });
  }, [trends, trendNonce, html]);

  const findSym = (target: EventTarget | null): string | null => {
    if (!(target instanceof HTMLElement)) return null;
    const hit = target.closest<HTMLElement>('[data-sym]');
    return hit?.dataset.sym ?? null;
  };

  return (
    <div
      ref={hostRef}
      className={`living-formula select-none overflow-x-auto ${className}`}
      style={display && fitScale < 1 ? { fontSize: `${Math.round(fitScale * 100)}%` } : undefined}
      onMouseOver={(e) => {
        const sym = findSym(e.target);
        if (sym) onHoverSymbol?.(sym);
      }}
      onMouseOut={(e) => {
        const from = findSym(e.target);
        const to = findSym(e.relatedTarget);
        if (from && from !== to) onHoverSymbol?.(null);
      }}
      onClick={(e) => {
        const sym = findSym(e.target);
        if (sym) onSelectSymbol?.(sym);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const sym = findSym(e.target);
          if (sym) {
            e.preventDefault();
            onSelectSymbol?.(sym);
          }
        }
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

export default LivingFormula;
