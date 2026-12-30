import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, ArrowDownToLine, Check, ChevronDown, LayoutGrid, Maximize2, Minimize2, X } from 'lucide-react';
import type { KnowledgeAtom, TextbookVersionId, VariantProblem } from '../../types/lagrange';
import { TEXTBOOK_VERSION_MAP, getAtomById, getPlanetBAtoms } from '../../data';
import { renderLivingLatex } from '../../lib/katexLiving';
import { getLabComponent } from '../labs/registry';
import BinaryCompass from '../shared/BinaryCompass';
import LabStageHost from '../shared/LabStageHost';
import LivingFormula, { type SymbolTrend } from '../shared/LivingFormula';
import ThemeCustomizer from '../shared/ThemeCustomizer';
import { surfaceForAtmosphere, type ThemeConfig } from '../../lib/theme';
import LivingFormulaPanel from './LivingFormulaPanel';
import TextbookVersionPicker, {
  VersionCoverageBanner,
  VersionDiffTag,
  readStoredTextbookVersion
} from './TextbookVersionPicker';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

function defaultsOf(atom: KnowledgeAtom | undefined): Record<string, number> {
  return Object.fromEntries((atom?.params ?? []).map((p) => [p.key, p.defaultValue]));
}

type TabId = 'methods' | 'derivation' | 'pitfalls' | 'variants';
const TABS: { id: TabId; label: string }[] = [
  { id: 'methods', label: '破题通法' },
  { id: 'derivation', label: '公式变形' },
  { id: 'pitfalls', label: '易错雷区' },
  { id: 'variants', label: '实战变式' }
];

/* ────────────────────────────────────────────────
 * 应试模型与课本必做实验目录抽屉：支持全部 / 经典模型 / 课本实验切换，显当前教材收录状态点
 * ──────────────────────────────────────────────── */
const B_MODELS = getPlanetBAtoms();
type CatalogFilter = 'all' | 'models' | 'experiments';

const ModelCatalogDrawer: React.FC<{
  open: boolean;
  currentId: string | null;
  version: TextbookVersionId;
  onClose: () => void;
  onGo: (hash: string) => void;
}> = ({ open, currentId, version, onClose, onGo }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [catFilter, setCatFilter] = useState<CatalogFilter>('all');
  const versionLabel = version === 'all' ? '全版本并集' : TEXTBOOK_VERSION_MAP[version].shortLabel;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])');
    if (!nodes || nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const allGroups: { key: string; label: string; items: KnowledgeAtom[]; isExp: boolean }[] = [
    {
      key: 'junior-exp',
      label: '初中课本必做实验',
      items: B_MODELS.filter((a) => a.planetB?.stage === 'junior' && a.planetB?.isExperiment),
      isExp: true
    },
    {
      key: 'senior-exp',
      label: '高中课本必做实验',
      items: B_MODELS.filter((a) => a.planetB?.stage === 'senior' && a.planetB?.isExperiment),
      isExp: true
    },
    {
      key: 'junior-model',
      label: '初中经典模型',
      items: B_MODELS.filter((a) => a.planetB?.stage === 'junior' && !a.planetB?.isExperiment),
      isExp: false
    },
    {
      key: 'senior-model',
      label: '高中压轴模型',
      items: B_MODELS.filter((a) => a.planetB?.stage === 'senior' && !a.planetB?.isExperiment),
      isExp: false
    }
  ];
  const visibleGroups = allGroups.filter((g) => {
    if (g.items.length === 0) return false;
    if (catFilter === 'experiments') return g.isExp;
    if (catFilter === 'models') return !g.isExp;
    return true;
  });
  const expTotal = B_MODELS.filter((a) => a.planetB?.isExperiment).length;
  const modelTotal = B_MODELS.length - expTotal;

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{ backgroundColor: 'rgba(0,0,0,0.48)', opacity: open ? 1 : 0, transitionTimingFunction: EASE_OUT }}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`模型与课本实验目录：共 ${B_MODELS.length} 项`}
        onKeyDown={trapTab}
        className="absolute right-0 top-0 flex h-full w-[340px] max-w-[88vw] flex-col border-l"
        style={{
          backgroundColor: 'var(--b-surface)',
          borderColor: 'var(--b-hairline)',
          boxShadow: '-14px 0 36px rgba(24,24,27,0.12)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          visibility: open ? 'visible' : 'hidden',
          transition: `transform 260ms ${EASE_OUT}, visibility 0s linear ${open ? '0s' : '260ms'}`
        }}
      >
        <div className="flex shrink-0 items-center gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--b-hairline)' }}>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[16px] font-semibold leading-6">模型与课本实验</h2>
            <p className="m-0 mt-0.5 text-[13px]" style={{ color: 'var(--b-muted)' }}>
              {modelTotal} 模型 · {expTotal} 实验 · {versionLabel}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="关闭目录"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-md transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
            style={{ color: 'var(--b-muted)', transitionTimingFunction: EASE_OUT }}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* 快速筛选：全部 / 课本实验 / 经典模型 */}
        <div className="shrink-0 border-b px-4 py-2" style={{ borderColor: 'var(--b-hairline)' }}>
          <div
            role="radiogroup"
            aria-label="目录分类筛选"
            className="grid grid-cols-3 gap-1 rounded-[5px] border p-0.5"
            style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--bg)' }}
          >
            {(
              [
                { id: 'all', label: `全部 (${B_MODELS.length})` },
                { id: 'experiments', label: `课本实验 (${expTotal})` },
                { id: 'models', label: `经典模型 (${modelTotal})` }
              ] as const
            ).map((opt) => {
              const active = catFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setCatFilter(opt.id)}
                  className="rounded-[3px] px-1.5 py-1 text-[12px] leading-4 transition-colors duration-150"
                  style={{
                    backgroundColor: active ? 'var(--brand-soft)' : 'transparent',
                    color: active ? 'var(--brand)' : 'var(--muted)',
                    fontWeight: active ? 600 : 500,
                    boxShadow: active ? 'inset 0 0 0 1px var(--brand-border)' : 'none'
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pb-3">
          {visibleGroups.map((g) => (
            <section key={g.key} aria-label={g.label}>
              <h3
                className="sticky top-0 m-0 flex items-center justify-between border-b px-4 pb-1.5 pt-3 text-[13.5px] font-semibold"
                style={{ backgroundColor: 'var(--b-surface)', borderColor: 'var(--b-hairline)', color: g.isExp ? 'var(--brand)' : 'var(--b-muted)' }}
              >
                <span>{g.label}</span>
                <span className="font-mono-num text-[12px] font-normal" style={{ color: 'var(--b-muted)' }}>
                  {g.items.length}
                </span>
              </h3>
              {g.items.map((a) => {
                const current = a.id === currentId;
                const included = version === 'all' ? true : Boolean(a.planetB?.versionMatrix[version]?.included);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => onGo(`#/b/${a.id}`)}
                    aria-current={current ? 'page' : undefined}
                    aria-label={`${a.title}，${versionLabel}${included ? '收录' : '未收录'}`}
                    title={included ? `${versionLabel}：收录` : `${versionLabel}：未收录，按全版本并集展示`}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors duration-100 hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)] focus-visible:outline-none"
                    style={{ backgroundColor: current ? 'var(--brand-soft)' : undefined }}
                  >
                    <span
                      aria-hidden="true"
                      className="h-[7px] w-[7px] shrink-0 rounded-full"
                      style={{
                        backgroundColor: included ? 'var(--b-ink)' : 'transparent',
                        border: included ? 'none' : '1.5px solid var(--muted)'
                      }}
                    />
                    <span className="min-w-0 flex-1 truncate text-[14.5px]" style={{ fontWeight: current ? 600 : 400 }}>
                      {a.title}
                    </span>
                    {g.isExp && (
                      <span
                        className="shrink-0 rounded-[3px] border px-1.5 py-px text-[11px] leading-4"
                        style={{ borderColor: 'var(--brand-border)', color: 'var(--brand)' }}
                      >
                        实验
                      </span>
                    )}
                  </button>
                );
              })}
            </section>
          ))}
        </div>
        <p
          className="m-0 flex shrink-0 items-center gap-3 border-t px-4 py-2 text-[14px]"
          style={{ borderColor: 'var(--b-hairline)', color: 'var(--b-muted)' }}
        >
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full" style={{ backgroundColor: 'var(--b-ink)' }} />
            收录
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="h-[7px] w-[7px] rounded-full" style={{ border: '1.5px solid var(--muted)' }} />
            未收录
          </span>
        </p>
      </div>
    </div>
  );
};

/* ── 变式题卡：选项试答 + 解析 + 装入画布 ── */
const VariantCard: React.FC<{
  problem: VariantProblem;
  onLoad: (preset: Record<string, number>, label: string) => void;
}> = ({ problem, onLoad }) => {
  const [chosen, setChosen] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  const load = () => {
    onLoad(problem.canvasPreset, problem.presetLabel);
    setLoaded(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setLoaded(false), 1600);
  };

  return (
    <article
      className="rounded-2xl p-5"
      style={{ backgroundColor: 'var(--b-surface)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px var(--hairline), 0 2px 10px -4px rgba(0,0,0,0.2)' }}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="rounded-md px-1.5 py-px text-[13px] leading-5" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--b-muted)' }}>
          {problem.sourceTag}
        </span>
        <h3 className="m-0 text-[15px] font-semibold leading-6">{problem.title}</h3>
      </div>
      <p className="m-0 mt-2 text-[14px] leading-[1.65]">{problem.prompt}</p>

      <div className="mt-2 space-y-1" role="group" aria-label="选项">
        {problem.options.map((opt, i) => {
          const isChosen = chosen === i;
          const isCorrect = revealed && i === problem.correctIndex;
          const isWrong = revealed && isChosen && i !== problem.correctIndex;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={isChosen}
              onClick={() => setChosen(i)}
              className="flex w-full items-start gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[14px] leading-[1.6] transition-[background-color,border-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
              style={{
                borderColor: isChosen || isCorrect ? 'var(--brand)' : 'var(--hairline)',
                backgroundColor: isCorrect ? 'var(--brand-soft)' : undefined,
                fontWeight: isCorrect ? 600 : 400,
                transitionTimingFunction: EASE_OUT
              }}
            >
              <span className="font-mono-num shrink-0" style={{ color: 'var(--b-muted)' }}>
                {String.fromCharCode(65 + i)}
              </span>
              <span className="min-w-0 flex-1">{opt}</span>
              {isCorrect && <Check size={14} strokeWidth={2} aria-label="正确选项" className="mt-0.5 shrink-0" />}
              {isWrong && <X size={14} strokeWidth={2} aria-label="误选项" className="mt-0.5 shrink-0" style={{ color: 'var(--b-muted)' }} />}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t pt-2.5" style={{ borderColor: 'var(--b-hairline)' }}>
        <button
          type="button"
          onClick={load}
          className="flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.97]"
          style={{ backgroundColor: 'var(--brand)', color: 'var(--brand-ink)', transitionTimingFunction: EASE_OUT }}
        >
          {loaded ? <Check size={14} strokeWidth={2} aria-hidden="true" /> : <ArrowDownToLine size={14} strokeWidth={1.8} aria-hidden="true" />}
          {loaded ? '已装入' : '装入画布'}
        </button>
        <span className="font-mono-num min-w-0 flex-1 truncate text-[14px]" style={{ color: 'var(--b-muted)' }} title={problem.presetLabel}>
          {problem.presetLabel}
        </span>
        <button
          type="button"
          aria-expanded={revealed}
          onClick={() => setRevealed((r) => !r)}
          className="flex shrink-0 items-center gap-1 rounded px-1.5 py-1 text-[14px] transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
          style={{ color: 'var(--b-muted)', transitionTimingFunction: EASE_OUT }}
        >
          解析
          <ChevronDown size={13} strokeWidth={1.8} aria-hidden="true" style={{ transform: revealed ? 'rotate(180deg)' : undefined, transition: `transform 150ms ${EASE_OUT}` }} />
        </button>
      </div>

      {revealed && (
        <div className="mt-2.5 rounded-lg p-3" style={{ backgroundColor: 'var(--surface-2)' }}>
          <p className="m-0 text-[14px] font-medium leading-6">
            答案：{String.fromCharCode(65 + problem.correctIndex)}
          </p>
          <p className="m-0 mt-1 whitespace-pre-line text-[14px] leading-[1.65]" style={{ color: 'var(--b-muted)' }}>
            {problem.solution}
          </p>
        </div>
      )}
    </article>
  );
};

/* ────────────────────────────────────────────────
 * 星球 B · 中国全版本应试精研（1280×800 黄金 58/42）
 * ──────────────────────────────────────────────── */
export interface PlanetBViewProps {
  atomId?: string | null;
  theme?: ThemeConfig;
  onThemeChange?: (next: ThemeConfig) => void;
  preload?: (universe: 'planet-a' | 'planet-b') => void;
}

export const PlanetBView: React.FC<PlanetBViewProps> = ({
  atomId = null,
  theme = { atmosphere: 'obsidian' },
  onThemeChange,
  preload
}) => {
  const surface = surfaceForAtmosphere(theme.atmosphere);
  const atom = getAtomById(atomId);
  const pb = atom?.planetB;
  const spec = pb?.livingFormula;

  const [version, setVersion] = useState<TextbookVersionId>(readStoredTextbookVersion);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [values, setValues] = useState<Record<string, number>>(() => defaultsOf(atom));
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [trends, setTrends] = useState<Record<string, SymbolTrend>>({});
  const [trendNonce, setTrendNonce] = useState(0);
  const [causalSummary, setCausalSummary] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>('methods');
  const [wideReading, setWideReading] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const catalogBtnRef = useRef<HTMLButtonElement | null>(null);
  const trendTimerRef = useRef<number | null>(null);
  const tablistRef = useRef<HTMLDivElement | null>(null);

  const go = useCallback((hash: string) => {
    setPickerOpen(false);
    setCatalogOpen(false);
    window.location.hash = hash;
  }, []);

  const closeCatalog = useCallback(() => {
    setCatalogOpen(false);
    catalogBtnRef.current?.focus();
  }, []);

  useEffect(() => {
    setPickerOpen(false);
    setCatalogOpen(false);
    setValues(defaultsOf(atom));
    setHighlighted(null);
    setSelectedSymbol(null);
    setTrends({});
    setCausalSummary(null);
    if (trendTimerRef.current !== null) window.clearTimeout(trendTimerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atom?.id]);

  useEffect(
    () => () => {
      if (trendTimerRef.current !== null) window.clearTimeout(trendTimerRef.current);
    },
    []
  );

  /* 拖参 → 因果规则 → 符号脉动 ↑/↓（随参数增减实时反转方向）+ 一句话因果 */
  const handleParamChange = useCallback(
    (key: string, value: number) => {
      const prev = values[key];
      setValues((v) => ({ ...v, [key]: value }));
      const rule = spec?.causalRules.find((r) => r.paramKey === key);
      if (rule && prev !== undefined && value !== prev) {
        const dir = value > prev ? 'up' : 'down';
        const directedEffects: Record<string, SymbolTrend> = {};
        for (const [symKey, eff] of Object.entries(rule.effects)) {
          directedEffects[symKey] =
            dir === 'down'
              ? eff === 'up'
                ? 'down'
                : eff === 'down'
                  ? 'up'
                  : 'invariant'
              : eff;
        }
        setTrends(directedEffects);
        setTrendNonce((n) => n + 1);
        setCausalSummary(rule.summary(dir));
        if (trendTimerRef.current !== null) window.clearTimeout(trendTimerRef.current);
        trendTimerRef.current = window.setTimeout(() => {
          setTrends({});
          setCausalSummary(null);
        }, 2400);
      }
    },
    [values, spec]
  );

  /* 变式题「装入画布」：题目条件自动填入参数 */
  const loadPreset = useCallback(
    (preset: Record<string, number>) => {
      setValues({ ...defaultsOf(atom), ...preset });
      setSelectedSymbol(null);
      if (window.matchMedia('(max-width: 899px)').matches) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
    },
    [atom]
  );

  const onTabKey = (e: React.KeyboardEvent) => {
    const idx = TABS.findIndex((t) => t.id === tab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next].id);
    tablistRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  const mapping = pb && version !== 'all' ? pb.versionMatrix[version as Exclude<TextbookVersionId, 'all'>] : undefined;

  const topbar = (
    <>
      <header
        className="flex h-[52px] shrink-0 items-center gap-2.5 border-b px-4 sm:gap-3"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
      >
        <span onMouseEnter={() => preload?.('planet-a')} className="inline-flex shrink-0">
          <BinaryCompass
            current="planet-b"
            atomId={atom?.id ?? null}
            onSwitch={(t, id) => go(t === 'planet-a' ? (id ? `#/a/${id}` : '#/a') : '#/b')}
            onReturnPortal={() => go('#/')}
          />
        </span>
        {atom && (
          <div className="flex min-w-0 items-baseline gap-2">
            <h1 className="m-0 truncate text-[15.5px] font-semibold">{atom.title}</h1>
            {pb && (
              <span className="hidden min-w-0 items-center gap-2 xl:flex">
                <VersionDiffTag mapping={mapping} />
              </span>
            )}
          </div>
        )}
        <span className="flex-1" />
        <button
          ref={catalogBtnRef}
          type="button"
          onClick={() => setCatalogOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={catalogOpen}
          aria-label={`打开模型与实验目录：共 ${B_MODELS.length} 项`}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-[background-color,color,transform] duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--ink)] active:scale-[0.97]"
          style={{ color: 'var(--muted)' }}
        >
          <LayoutGrid size={14} strokeWidth={1.8} aria-hidden="true" style={{ color: 'var(--brand)' }} />
          <span className="hidden sm:inline">模型与实验</span>
        </button>
        <TextbookVersionPicker value={version} onChange={setVersion} open={pickerOpen} onOpenChange={setPickerOpen} />
        {onThemeChange && <ThemeCustomizer theme={theme} onChange={onThemeChange} />}
      </header>
      <ModelCatalogDrawer open={catalogOpen} currentId={atom?.id ?? null} version={version} onClose={closeCatalog} onGo={go} />
    </>
  );

  /* ── 空态 ── */
  if (!atom || !pb || !spec) {
    return (
      <div className="flex min-h-dvh flex-col" style={{ backgroundColor: 'var(--b-bg)', color: 'var(--b-ink)' }}>
        {topbar}
        <div className="grid flex-1 place-items-center px-6 py-24">
          <div className="max-w-[420px] text-center">
            <p className="m-0 text-[20px] font-semibold leading-snug">
              {atom ? `「${atom.title}」暂无星球 B 应试面` : '中国全版本应试精研'}
            </p>
            <p className="m-0 mt-2.5 text-[14px] leading-[1.65]" style={{ color: 'var(--b-muted)' }}>
              {atom ? '该知识原子的应试精研内容尚未入库。' : '知识原子尚未入库，教材矩阵与活公式将在原子入库后自动点亮。'}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => go(atom ? `#/a/${atom.id}` : '#/a')}
                onMouseEnter={() => preload?.('planet-a')}
                className="rounded-md px-4 py-2 text-[14px] text-[var(--brand-ink)] transition-transform duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--b-ink)]"
                style={{ backgroundColor: 'var(--b-ink)', transitionTimingFunction: EASE_OUT }}
              >
                去星球 A 典籍视角
              </button>
              <button
                type="button"
                onClick={() => go('#/')}
                className="rounded-md px-4 py-2 text-[14px] transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
                style={{ color: 'var(--b-muted)' }}
              >
                回星门
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col min-[900px]:h-dvh min-[900px]:overflow-hidden" style={{ backgroundColor: 'var(--b-bg)', color: 'var(--b-ink)' }}>
      <style>{`
        .b-stage-fill { aspect-ratio: auto !important; height: 100%; width: 100%; }
        .b-dot-mat { background-color: var(--bg); background-image: radial-gradient(circle, color-mix(in srgb, var(--muted) 15%, transparent) 1px, transparent 1.4px); background-size: 22px 22px; }
      `}</style>

      {topbar}
      <VersionCoverageBanner atom={atom} version={version} onPick={() => setPickerOpen(true)} />

      <main className="flex flex-1 flex-col min-[900px]:min-h-0 min-[900px]:flex-row min-[900px]:overflow-hidden">
        {/* 左侧精炼实验台（默认 44%，宽屏阅读时缩至 32%；自带一键全屏） */}
        <section
          aria-label="互动模型画布"
          className={`b-dot-mat flex shrink-0 flex-col gap-2 p-2.5 transition-[width] duration-200 min-[900px]:h-auto min-[900px]:min-h-0 min-[900px]:p-3 ${
            wideReading ? 'min-[900px]:w-[32%]' : 'min-[900px]:w-[44%]'
          }`}
        >
          <div className="relative h-[38vh] shrink-0 min-[900px]:h-auto min-[900px]:min-h-0 min-[900px]:flex-1">
            <LabStageHost
              lab={getLabComponent(atom.labId)}
              labId={atom.labId}
              params={atom.params}
              values={values}
              onParamChange={handleParamChange}
              surface={surface}
              highlightedSymbol={highlighted}
              onHoverSymbol={setHighlighted}
              className="b-stage-fill"
            />
          </div>
          <p className="m-0 shrink-0 text-[12.5px] leading-[1.55]" style={{ color: 'var(--muted)' }}>
            {pb.plainSummary}
          </p>
        </section>

        {/* 右侧宽敞知识点精研主板块（默认 56%，一键宽屏阅读可达 68%） */}
        <section
          aria-label="活公式与知识点精研"
          className="flex flex-col border-t min-[900px]:min-h-0 min-[900px]:flex-1 min-[900px]:overflow-hidden min-[900px]:border-l min-[900px]:border-t-0"
          style={{ borderColor: 'var(--b-hairline)' }}
        >
          <LivingFormulaPanel
            spec={spec}
            activeSymbol={highlighted}
            onHoverSymbol={setHighlighted}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
            trends={trends}
            trendNonce={trendNonce}
            causalSummary={causalSummary}
          />

          <div
            className="mx-6 mt-2.5 flex shrink-0 items-end justify-between gap-3 border-b"
            style={{ borderColor: 'var(--hairline)' }}
          >
            <div
              ref={tablistRef}
              role="tablist"
              aria-label="破题通法、公式变形、易错雷区与实战变式"
              onKeyDown={onTabKey}
              className="relative grid flex-1 grid-cols-4"
            >
              {/* 无框下划线：主色细光条只动 transform */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px left-0 flex w-1/4 justify-center"
                style={{
                  transform: `translateX(${TABS.findIndex((t) => t.id === tab) * 100}%)`,
                  transition: `transform 220ms ${EASE_OUT}`
                }}
              >
                <span className="h-[2px] w-[44px]" style={{ backgroundColor: 'var(--brand)' }} />
              </span>
              {TABS.map((t) => {
                const active = t.id === tab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    id={`btab-${t.id}`}
                    aria-selected={active}
                    aria-controls={`bpanel-${t.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setTab(t.id)}
                    className="relative whitespace-nowrap px-2 pb-2.5 pt-2 text-[14.5px] transition-[color,transform] duration-150 hover:text-[var(--ink)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--b-ink)]"
                    style={{
                      color: active ? 'var(--ink)' : 'var(--muted)',
                      fontWeight: active ? 600 : 500,
                      transitionTimingFunction: EASE_OUT
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setWideReading((w) => !w)}
              aria-pressed={wideReading}
              title={wideReading ? '还原标准分栏' : '放大知识点阅读区'}
              className="mb-1.5 hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--ink)] min-[900px]:inline-flex"
              style={{
                color: wideReading ? 'var(--brand)' : 'var(--muted)',
                backgroundColor: wideReading ? 'var(--brand-soft)' : 'transparent'
              }}
            >
              {wideReading ? <Minimize2 size={12} strokeWidth={1.9} /> : <Maximize2 size={12} strokeWidth={1.9} />}
              {wideReading ? '还原分栏' : '宽屏阅读'}
            </button>
          </div>

          <div
            role="tabpanel"
            id={`bpanel-${tab}`}
            aria-labelledby={`btab-${tab}`}
            className="min-h-0 px-6 pb-8 pt-5 min-[900px]:flex-1 min-[900px]:overflow-y-auto"
          >
            {tab === 'methods' && (
              <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
                {pb.methods.map((m, i) => (
                  <div
                    key={i}
                    className="flex gap-4 py-4.5 first:pt-1"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <span
                      className="font-mono-num mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-[4px] border text-[12.5px] font-semibold"
                      style={{ borderColor: 'var(--brand-border)', color: 'var(--brand)' }}
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="m-0 text-[16px] font-semibold leading-6 tracking-[-0.005em]">
                        <span className="sr-only">第 {m.step} 步：</span>
                        {m.title}
                      </p>
                      <p className="m-0 mt-1.5 text-[14.5px] leading-[1.8]" style={{ color: 'var(--b-muted)' }}>
                        {m.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'derivation' && (
              <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
                {spec.derivationChain.map((st, idx) => (
                  <article
                    key={st.id}
                    className="py-5 first:pt-1"
                    style={{ borderColor: 'var(--hairline)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="font-mono-num grid h-6 w-6 shrink-0 place-items-center rounded-[4px] border text-[12px] font-semibold"
                          style={{ borderColor: 'var(--brand-border)', color: 'var(--brand)' }}
                        >
                          {idx + 1}
                        </span>
                        <h3 className="m-0 text-[15.5px] font-semibold leading-6">{st.title}</h3>
                      </div>
                      {st.cueWords.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {st.cueWords.map((w) => (
                            <span
                              key={w}
                              className="rounded-[3px] border px-2 py-px text-[12px]"
                              style={{ borderColor: 'var(--hairline)', color: 'var(--muted)' }}
                            >
                              {w}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div
                      className="mt-3 rounded-[4px] border px-4 py-2"
                      style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--hairline)' }}
                    >
                      <LivingFormula
                        latex={st.latex}
                        display
                        activeSymbol={highlighted}
                        onHoverSymbol={setHighlighted}
                        onSelectSymbol={(s) => setSelectedSymbol(s)}
                        className="text-[15.5px]"
                      />
                    </div>
                    <p className="m-0 mt-3 text-[13.5px] font-medium leading-5" style={{ color: 'var(--brand)' }}>
                      适用条件：{st.condition}
                    </p>
                    <p className="m-0 mt-1.5 text-[14.5px] leading-[1.78]" style={{ color: 'var(--b-muted)' }}>
                      {st.explanation}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {tab === 'pitfalls' && (
              <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
                {pb.pitfalls.map((p) => {
                  const sym = p.symbolKey ? spec.symbols.find((s) => s.key === p.symbolKey) : undefined;
                  return (
                    <div
                      key={p.id}
                      className="flex gap-3 py-4.5 first:pt-1"
                      style={{ borderColor: 'var(--hairline)' }}
                    >
                      <AlertTriangle size={16} strokeWidth={1.8} aria-hidden="true" className="mt-1 shrink-0" style={{ color: 'var(--eq-force)' }} />
                      <div className="min-w-0 flex-1">
                        <p className="m-0 text-[16px] font-semibold leading-6">
                          {p.title}
                          {sym && (
                            <button
                              type="button"
                              onClick={() => setSelectedSymbol(sym.key)}
                              aria-label={`查看符号 ${sym.name} 的解码与雷区`}
                              className="ml-2 inline-flex items-center rounded-[4px] border px-2 py-0.5 align-middle text-[14px] transition-colors duration-150 hover:bg-[var(--surface-2)]"
                              style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--surface)', color: `var(--eq-${sym.role})` }}
                            >
                              <span dangerouslySetInnerHTML={{ __html: renderLivingLatex(sym.latex, false) }} />
                            </button>
                          )}
                        </p>
                        <p className="m-0 mt-1.5 text-[14.5px] leading-[1.8]" style={{ color: 'var(--b-muted)' }}>{p.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'variants' && (
              <div className="space-y-4">
                {pb.variants.map((v) => (
                  <VariantCard key={v.id} problem={v} onLoad={loadPreset} />
                ))}
                {pb.variants.length === 0 && (
                  <p className="m-0 py-6 text-center text-[14.5px]" style={{ color: 'var(--b-muted)' }} role="status">
                    本原子暂无变式题
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default PlanetBView;
