import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, GitBranch, X } from 'lucide-react';
import type { FormulaDerivationStep, LivingFormulaSpec, PhysicsSemanticRole, SymbolDefinition } from '../../types/lagrange';
import { SEMANTIC_COLORS } from '../../lib/semantic';
import { renderLivingLatex } from '../../lib/katexLiving';
import LivingFormula, { type SymbolTrend } from '../shared/LivingFormula';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

export interface LivingFormulaPanelProps {
  spec: LivingFormulaSpec;
  /** 符号 ↔ 画布双向高亮（共享悬停态） */
  activeSymbol: string | null;
  onHoverSymbol: (sym: string | null) => void;
  /** 解码条当前符号（点击符号 / 雷区符号打开） */
  selectedSymbol: string | null;
  onSelectSymbol: (sym: string | null) => void;
  /** 拖参实时因果脉动 ↑ / ↓ */
  trends: Record<string, SymbolTrend>;
  trendNonce: number;
  causalSummary: string | null;
}

const VECTOR_LABEL = { vector: '矢量', scalar: '标量', constant: '常量' } as const;

/* 标本卡底部的 5 色物理语义图例（全站唯一语义色字典） */
const LEGEND_ROLES: { role: PhysicsSemanticRole; short: string }[] = [
  { role: 'force', short: '力' },
  { role: 'kinematics', short: '运动' },
  { role: 'acceleration', short: '变化率' },
  { role: 'field', short: '场' },
  { role: 'energy', short: '能量' }
];

/**
 * 星球 B 活公式解剖台（DESIGN §4）：
 * 玻璃镜面标本卡 + 左主色光条；活公式零裁切；
 * 点击符号在公式下方内联展开「符号解码条」（不再浮动遮挡公式）；
 * 舒展的线性变形链（← 当前式 →）+ 全屏变形树。
 */
export const LivingFormulaPanel: React.FC<LivingFormulaPanelProps> = ({
  spec,
  activeSymbol,
  onHoverSymbol,
  selectedSymbol,
  onSelectSymbol,
  trends,
  trendNonce,
  causalSummary
}) => {
  const stripRef = useRef<HTMLDivElement | null>(null);
  const treeCloseRef = useRef<HTMLButtonElement | null>(null);
  /* 收起动画期间保留最后一次解码内容，避免 0fr 折叠时内容闪没 */
  const lastSymbolRef = useRef<SymbolDefinition | undefined>(undefined);

  const [treeOpen, setTreeOpen] = useState(false);

  const steps = spec.derivationChain;
  const symbol = selectedSymbol ? spec.symbols.find((s) => s.key === selectedSymbol) : undefined;
  if (symbol) lastSymbolRef.current = symbol;
  const shownSymbol = symbol ?? lastSymbolRef.current;

  useEffect(() => {
    setTreeOpen(false);
    lastSymbolRef.current = undefined;
  }, [spec.id]);

  const closeStrip = useCallback(() => onSelectSymbol(null), [onSelectSymbol]);

  /* Esc / 条外点击关闭解码条（点击其它符号则切换，不关闭） */
  useEffect(() => {
    if (!selectedSymbol) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStrip();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (stripRef.current?.contains(t)) return;
      if (t.closest?.('[data-sym]')) return;
      closeStrip();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [selectedSymbol, closeStrip]);

  /* ── 全屏变形树 ── */
  useEffect(() => {
    if (!treeOpen) return;
    treeCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTreeOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [treeOpen]);

  const childrenMap = useMemo(() => {
    const m = new Map<string, FormulaDerivationStep[]>();
    for (const s of steps) {
      if (!s.parentId) continue;
      const arr = m.get(s.parentId) ?? [];
      arr.push(s);
      m.set(s.parentId, arr);
    }
    return m;
  }, [steps]);
  const roots = steps.filter((s) => !s.parentId || !steps.some((p) => p.id === s.parentId));

  const renderTreeNode = (s: FormulaDerivationStep): React.ReactNode => {
    const kids = childrenMap.get(s.id) ?? [];
    const isRoot = !s.parentId || !steps.some((p) => p.id === s.parentId);
    return (
      <div className="lfp-tree-item" key={s.id}>
        <button
          type="button"
          onClick={() => setTreeOpen(false)}
          className="block w-full max-w-[520px] rounded-xl p-4 text-left transition-[background-color,box-shadow] duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
          style={{
            backgroundColor: 'var(--b-surface)',
            boxShadow: isRoot
              ? 'inset 0 0 0 1.5px var(--brand), inset 0 1px 0 rgba(255,255,255,0.08)'
              : 'inset 0 0 0 1px var(--hairline), inset 0 1px 0 rgba(255,255,255,0.06)'
          }}
        >
          <span className="block text-[14.5px] font-medium leading-5">{s.title}</span>
          <span
            className="lfp-eq mt-1.5 block overflow-hidden text-[14px]"
            style={{ color: 'var(--b-ink)' }}
            dangerouslySetInnerHTML={{ __html: renderLivingLatex(s.latex, true) }}
          />
          <span className="mt-1.5 block text-[13.5px] leading-5" style={{ color: 'var(--b-muted)' }}>{s.condition}</span>
          {s.cueWords.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1.5">
              {s.cueWords.map((w) => (
                <span key={w} className="rounded-full px-2 py-px text-[13px] leading-5" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--b-muted)' }}>
                  {w}
                </span>
              ))}
            </span>
          )}
          <span className="mt-2 block text-[13.5px] leading-[1.65]" style={{ color: 'var(--b-muted)' }}>{s.explanation}</span>
        </button>
        {kids.length > 0 && <div className="lfp-tree-kids ml-5 mt-3 space-y-3 border-l pl-5" style={{ borderColor: 'var(--b-hairline)' }}>{kids.map(renderTreeNode)}</div>}
      </div>
    );
  };

  return (
    <section aria-label={`活公式解剖台：${spec.name}`} className="relative shrink-0 px-6 pt-3.5">
      <style>{`
        .lfp-eq .katex-display { margin: 0.15em 0; }
        .lfp-specimen-formula .living-formula { padding: 4px 4px 6px; }
        .lfp-decode { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 240ms ${EASE_OUT}; }
        .lfp-decode[data-open='true'] { grid-template-rows: 1fr; }
        .lfp-decode-inner { min-height: 0; overflow: hidden; }
        .lfp-decode-body { opacity: 0; transform: translateY(-4px); transition: opacity 200ms ${EASE_OUT}, transform 240ms ${EASE_OUT}; }
        .lfp-decode[data-open='true'] .lfp-decode-body { opacity: 1; transform: translateY(0); }
        .lfp-tree-kids > .lfp-tree-item { position: relative; }
        .lfp-tree-kids > .lfp-tree-item::before { content: ''; position: absolute; left: -20px; top: 24px; width: 20px; height: 1px; background: var(--b-hairline); }
      `}</style>

      {/* 建筑感细线标本板（严格去 AI 味：无左侧 3px 彩条、无装饰玻璃模糊、无假高光） */}
      <div
        className="rounded-[6px] border"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--hairline)'
        }}
      >
        {/* 顶部单行：公式名 + 适用条件 + 右侧紧凑图例与变形树按钮 */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-4 pt-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <h2 className="m-0 text-[15px] font-semibold leading-5">{spec.name}</h2>
            <span
              className="rounded-full px-2 py-0.5 text-[11.5px] leading-4"
              style={{ backgroundColor: 'var(--surface-2)', color: 'var(--muted)' }}
            >
              {spec.conditionBadge}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <div role="group" aria-label="物理语义色图例" className="hidden items-center gap-2.5 xl:flex">
              {LEGEND_ROLES.map(({ role, short }) => (
                <span key={role} className="flex items-center gap-1 text-[11.5px]" style={{ color: 'var(--muted)' }} title={SEMANTIC_COLORS[role].label}>
                  <span aria-hidden="true" className="h-[5.5px] w-[5.5px] rounded-full" style={{ backgroundColor: `var(--eq-${role})` }} />
                  {short}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setTreeOpen(true)}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-medium transition-[background-color,color,transform] duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--ink)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
              style={{ color: 'var(--brand)', backgroundColor: 'var(--brand-soft)', transitionTimingFunction: EASE_OUT }}
            >
              <GitBranch size={12} strokeWidth={1.9} aria-hidden="true" />
              变形树
            </button>
          </div>
        </div>

        {/* 活公式：自适应容器缩放，点击任意符号即原位展开解码条 */}
        <div
          className="lfp-specimen-formula px-4 pb-1"
          style={{ fontSize: 'clamp(0.84rem, 0.92vw, 1.02rem)' }}
        >
          <LivingFormula
            latex={spec.primaryLatex}
            display
            activeSymbol={activeSymbol}
            trends={trends}
            trendNonce={trendNonce}
            onHoverSymbol={onHoverSymbol}
            onSelectSymbol={(s) => onSelectSymbol(s)}
          />
        </div>

        {/* 拖参因果一句话（有内容才占高，常态极简提示） */}
        {causalSummary ? (
          <p aria-live="polite" className="m-0 px-4 pb-2.5 text-[13px] leading-5" style={{ color: 'var(--brand)' }}>
            {causalSummary}
          </p>
        ) : (
          <p className="m-0 px-4 pb-2 text-[11.5px] leading-4" style={{ color: 'var(--muted)', opacity: 0.75 }}>
            悬停公式符号联动画布矢量 · 点击任意符号查看物理意义与易错点
          </p>
        )}

        {/* 符号解码条：点击符号在公式下方原位展开，绝不遮挡公式 */}
        <div className="lfp-decode px-4" data-open={Boolean(symbol)}>
          <div className="lfp-decode-inner">
            {shownSymbol && (
              <div
                ref={stripRef}
                role="region"
                aria-label={`符号解码：${shownSymbol.name}`}
                className="lfp-decode-body mb-3 rounded-[4px] border p-3.5"
                style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className="shrink-0 text-[18px] leading-7"
                    style={{ color: `var(--eq-${shownSymbol.role})` }}
                    dangerouslySetInnerHTML={{ __html: renderLivingLatex(shownSymbol.latex, false) }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="m-0 text-[15px] font-semibold leading-6">{shownSymbol.name}</p>
                    <p className="m-0 text-[12.5px]" style={{ color: 'var(--b-muted)' }}>
                      {VECTOR_LABEL[shownSymbol.vectorType]} · <span className="font-mono-num">{shownSymbol.unit}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="关闭符号解码"
                    onClick={closeStrip}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
                    style={{ color: 'var(--b-muted)', transitionTimingFunction: EASE_OUT }}
                  >
                    <X size={14} strokeWidth={1.8} />
                  </button>
                </div>

                <div className="mt-2 grid gap-x-6 gap-y-1 text-[13.5px] leading-[1.6] sm:grid-cols-2">
                  <p className="m-0 flex items-center gap-1.5">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: `var(--eq-${shownSymbol.role})` }} aria-hidden="true" />
                    <span style={{ color: 'var(--b-muted)' }}>{SEMANTIC_COLORS[shownSymbol.role].label}</span>
                  </p>
                  <p className="m-0">
                    <span style={{ color: 'var(--b-muted)' }}>正负号约定：</span>
                    {shownSymbol.signConvention}
                  </p>
                  <p className="m-0 sm:col-span-2">
                    <span style={{ color: 'var(--b-muted)' }}>画布对应：</span>
                    {shownSymbol.canvasTargetHint}
                  </p>
                </div>

                {shownSymbol.examPitfall && (
                  <div className="mt-2 flex items-start gap-1.5 rounded-lg p-2.5" style={{ backgroundColor: 'color-mix(in srgb, var(--eq-force) 8%, var(--surface-2))' }}>
                    <AlertTriangle size={14} strokeWidth={1.8} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: 'var(--eq-force)' }} />
                    <p className="m-0 text-[13.5px] leading-[1.6]">{shownSymbol.examPitfall}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 全屏变形树浮层（舒展节点与层级） */}
      {treeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`完整变形树：${spec.name}`}
          className="fixed inset-0 z-[70] flex flex-col"
          style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b px-6" style={{ borderColor: 'var(--b-hairline)' }}>
            <h2 className="m-0 text-[17px] font-semibold">变形树 · {spec.name}</h2>
            <button
              ref={treeCloseRef}
              type="button"
              aria-label="关闭变形树"
              onClick={() => setTreeOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
              style={{ color: 'var(--b-muted)', transitionTimingFunction: EASE_OUT }}
            >
              <X size={16} strokeWidth={1.8} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 sm:p-8">
            <div className="mx-auto max-w-[820px] space-y-4">{roots.map(renderTreeNode)}</div>
          </div>
        </div>
      )}
    </section>
  );
};

export default LivingFormulaPanel;