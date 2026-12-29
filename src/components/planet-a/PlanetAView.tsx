import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Library, X } from 'lucide-react';
import type { HistoricalFigure, KnowledgeAtom } from '../../types/lagrange';
import { ATOMS, DOMAIN_LANES, EVENTS, getAtomById, getFigureById, resolveWormholeTarget } from '../../data';
import { getLabComponent } from '../labs/registry';
import { renderLivingLatex } from '../../lib/katexLiving';
import BinaryCompass from '../shared/BinaryCompass';
import LabStageHost from '../shared/LabStageHost';
import FigurePortrait from '../shared/FigurePortrait';
import EventPhoto from '../shared/EventPhoto';
import ThemeCustomizer from '../shared/ThemeCustomizer';
import { surfaceForAtmosphere, type ThemeConfig } from '../../lib/theme';
import LimitingCaseCard from './LimitingCaseCard';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

function defaultsOf(atom: KnowledgeAtom | undefined): Record<string, number> {
  return Object.fromEntries((atom?.params ?? []).map((p) => [p.key, p.defaultValue]));
}

function paragraphs(text: string): string[] {
  return text.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean);
}

/* ────────────────────────────────────────────────
 * FigurePortrait 边注卡：锚定触发人名，窄屏退化为底部卡片
 * ──────────────────────────────────────────────── */
interface NoteState {
  figure: HistoricalFigure;
  rect: DOMRect;
  trigger: HTMLElement;
}

const FigureNoteCard: React.FC<{
  note: NoteState;
  onClose: () => void;
  onGo: (hash: string) => void;
}> = ({ note, onClose, onGo }) => {
  const { figure, rect } = note;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [sheet, setSheet] = useState(false);

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const narrow = window.innerWidth < 768;
    setSheet(narrow);
    if (narrow) {
      setPos(null);
      return;
    }
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    let left = rect.right + 12;
    if (left + w > window.innerWidth - 12) left = rect.left - w - 12;
    if (left < 12) left = Math.min(Math.max(12, rect.left), Math.max(12, window.innerWidth - w - 12));
    const top = Math.min(Math.max(12, rect.top - 24), Math.max(12, window.innerHeight - h - 12));
    setPos({ left, top });
  }, [figure, rect]);

  useEffect(() => {
    closeRef.current?.focus();
  }, [figure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const nodes = cardRef.current?.querySelectorAll<HTMLElement>('button, [href], input, [tabindex]:not([tabindex="-1"])');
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

  const related = figure.relatedAtomIds
    .map((id) => ATOMS.find((a) => a.id === id))
    .filter(Boolean) as KnowledgeAtom[];

  return (
    <>
      <div className="fixed inset-0 z-40" aria-hidden="true" onClick={onClose} />
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${figure.name} 边注卡`}
        onKeyDown={trapTab}
        className={
          sheet
            ? 'fixed inset-x-3 bottom-3 z-50 max-h-[72vh] overflow-y-auto rounded-2xl p-5'
            : 'fixed z-50 max-h-[80vh] w-[320px] overflow-y-auto rounded-2xl p-5'
        }
        style={{
          left: pos?.left,
          top: pos?.top,
          backgroundColor: 'var(--a-surface)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px var(--hairline), 0 16px 48px -16px rgba(8,12,21,0.5)',
          opacity: sheet || pos ? 1 : 0,
          transition: `opacity 140ms ${EASE_OUT}`
        }}
      >
        <div className="flex items-start gap-3.5">
          <FigurePortrait figureId={figure.id} seed={figure.portraitSeed} monogram={figure.monogram} size={68} shape="rect" title={figure.name} />
          <div className="min-w-0 flex-1">
            <h3 className="font-song m-0 text-[20px] font-semibold leading-7">{figure.name}</h3>
            <p className="m-0 mt-0.5 text-[15px] leading-snug" style={{ color: 'var(--a-muted)' }}>
              {figure.enName} · <span className="font-mono-num">{figure.years}</span>
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="关闭边注卡"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
            style={{ color: 'var(--a-muted)', transitionTimingFunction: EASE_OUT }}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        <p className="m-0 mt-3 text-[15px] leading-[1.7]">{figure.oneLiner}</p>
        <blockquote
          className="font-song m-0 mt-3 pl-3 text-[15px] italic leading-[1.7]"
          style={{ borderLeft: '2px solid var(--brand-border)', color: 'var(--a-muted)' }}
        >
          {figure.quote.includes('「') ? figure.quote : `「${figure.quote}」`}
        </blockquote>
        <p className="m-0 mt-3 whitespace-pre-line text-[15px] leading-[1.75]" style={{ color: 'var(--a-muted)' }}>
          {figure.biography}
        </p>

        {related.length > 0 && (
          <div className="mt-4 space-y-1">
            {related.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onGo(`#/a/${a.id}`)}
                className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[15px] transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
                style={{ transitionTimingFunction: EASE_OUT }}
              >
                <span className="font-song truncate">{a.title}</span>
                <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" style={{ color: 'var(--a-muted)' }} />
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => onGo(`#/a/atlas?figure=${figure.id}`)}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[15px] transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
          style={{ color: 'var(--a-muted)', transitionTimingFunction: EASE_OUT }}
        >
          <Compass size={14} strokeWidth={1.8} aria-hidden="true" />
          在 3D 星海中定位
        </button>
      </div>
    </>
  );
};

/* ────────────────────────────────────────────────
 * 知识目录抽屉：按 5 泳道分组，3D 徽章，一键切全部原子
 * ──────────────────────────────────────────────── */
const AtomCatalogDrawer: React.FC<{
  open: boolean;
  currentId: string;
  onClose: () => void;
  onGo: (hash: string) => void;
}> = ({ open, currentId, onClose, onGo }) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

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
        aria-label={`知识目录：${ATOMS.length} 个知识原子，按 5 泳道分组`}
        onKeyDown={trapTab}
        className="bg-archival-paper absolute right-0 top-0 flex h-full w-[340px] max-w-[86vw] flex-col border-l"
        style={{
          borderColor: 'var(--a-hairline)',
          boxShadow: '-14px 0 36px rgba(28,27,24,0.14)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          visibility: open ? 'visible' : 'hidden',
          transition: `transform 260ms ${EASE_OUT}, visibility 0s linear ${open ? '0s' : '260ms'}`
        }}
      >
        <div className="flex shrink-0 items-center gap-3 border-b px-4 py-3" style={{ borderColor: 'var(--a-hairline)' }}>
          <div className="min-w-0 flex-1">
            <h2 className="font-song m-0 text-[18px] font-semibold leading-6">知识目录</h2>
            <p className="m-0 mt-0.5 text-[15px]" style={{ color: 'var(--a-muted)' }}>
              {ATOMS.length} 原子 · 5 泳道
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="关闭知识目录"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-[var(--surface-2)] active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
            style={{ color: 'var(--a-muted)', transitionTimingFunction: EASE_OUT }}
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto pb-4">
          <button
            type="button"
            onClick={() => onGo('#/a')}
            className="flex w-full items-center gap-2.5 border-b px-4 py-2.5 text-left text-[15px] font-medium transition-colors duration-100 hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)] focus-visible:outline-none"
            style={{ borderColor: 'var(--a-hairline)', color: 'var(--a-brand)' }}
          >
            <Compass size={15} strokeWidth={1.7} aria-hidden="true" />
            3D 物理星海
            <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" className="ml-auto" style={{ color: 'var(--a-muted)' }} />
          </button>
          {DOMAIN_LANES.map((lane) => {
            const items = ATOMS.filter((a) => a.domain === lane.id);
            if (items.length === 0) return null;
            return (
              <section key={lane.id} aria-label={lane.title}>
                <h3
                  className="font-song sticky top-0 m-0 border-b px-4 pb-1.5 pt-3 text-[15px] font-semibold"
                  style={{ backgroundColor: 'var(--a-surface)', borderColor: 'var(--a-hairline)' }}
                >
                  {lane.title}
                  <span className="font-mono-num ml-2 font-normal" style={{ color: 'var(--a-muted)' }}>{items.length}</span>
                </h3>
                {items.map((a) => {
                  const current = a.id === currentId;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => onGo(`#/a/${a.id}`)}
                      aria-current={current ? 'page' : undefined}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left transition-colors duration-100 hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)] focus-visible:outline-none"
                      style={{ backgroundColor: current ? 'var(--brand-soft)' : undefined }}
                    >
                      <span className="font-mono-num w-[64px] shrink-0 text-[15px]" style={{ color: 'var(--a-muted)' }}>
                        {a.code.replace(/^LAG-/, '')}
                      </span>
                      <span className="font-song min-w-0 flex-1 truncate text-[15px]" style={{ fontWeight: current ? 600 : 400 }}>
                        {a.title}
                      </span>
                      {a.labKind === '3d' && (
                        <span
                          className="shrink-0 rounded-md px-1.5 text-[12px] font-semibold leading-5"
                          style={{ backgroundColor: 'var(--brand-soft)', color: 'var(--a-brand)', boxShadow: 'inset 0 0 0 1px var(--brand-border)' }}
                        >
                          3D
                        </span>
                      )}
                    </button>
                  );
                })}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ────────────────────────────────────────────────
 * 星球 A · 典籍天文台（策展海报 + 高定 Bento）
 * ──────────────────────────────────────────────── */
export interface PlanetAViewProps {
  atomId?: string | null;
  theme?: ThemeConfig;
  onThemeChange?: (next: ThemeConfig) => void;
  preload?: (universe: 'planet-a' | 'planet-b') => void;
}

export const PlanetAView: React.FC<PlanetAViewProps> = ({
  atomId = null,
  theme = { atmosphere: 'obsidian' },
  onThemeChange,
  preload
}) => {
  const surface = surfaceForAtmosphere(theme.atmosphere);
  const atom = getAtomById(atomId);
  const [values, setValues] = useState<Record<string, number>>(() => defaultsOf(atom));
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [note, setNote] = useState<NoteState | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [heroGone, setHeroGone] = useState(false);
  const catalogBtnRef = useRef<HTMLButtonElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);

  const go = useCallback((hash: string) => {
    window.location.hash = hash;
  }, []);

  useEffect(() => {
    setCatalogOpen(false);
    setValues(defaultsOf(atom));
    setHighlighted(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atom?.id]);

  /* 大标题滚出视口后，顶栏浮现当前原子名（Apple 大标题折叠） */
  useEffect(() => {
    const el = heroTitleRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setHeroGone(!e.isIntersecting);
      },
      { rootMargin: '-56px 0px 0px 0px', threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [atom?.id]);

  const openNote = (figure: HistoricalFigure, e: React.MouseEvent<HTMLElement>) => {
    setNote({ figure, rect: e.currentTarget.getBoundingClientRect(), trigger: e.currentTarget });
  };
  const closeNote = useCallback(() => {
    note?.trigger.focus();
    setNote(null);
  }, [note]);

  const closeCatalog = useCallback(() => {
    setCatalogOpen(false);
    catalogBtnRef.current?.focus();
  }, []);

  const wormholeTarget = resolveWormholeTarget(atom, 'planet-b');
  const figures = (atom?.figureIds ?? []).map(getFigureById).filter(Boolean) as HistoricalFigure[];
  const events = atom ? EVENTS.filter((ev) => ev.atomId === atom.id) : [];
  const content = atom?.planetA;

  const onParamChange = useCallback((key: string, value: number) => {
    setValues((v) => ({ ...v, [key]: value }));
  }, []);

  /* Tufte 边注：瑞士建筑排印细线列表，告别 AI 圆角套娃卡片 */
  const sidenotes = content?.l2Sidenotes.map((sn) => {
    const f = sn.figureId ? getFigureById(sn.figureId) : undefined;
    return (
      <div key={sn.id} className="border-t pt-4 first:border-t-0 first:pt-0" style={{ borderColor: 'var(--a-hairline)' }}>
        {f && (
          <button
            type="button"
            onClick={(e) => openNote(f, e)}
            className="mb-2 flex items-center gap-2 rounded-[4px] py-0.5 pr-2 transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
            aria-label={`${f.name}，打开边注卡`}
          >
            <FigurePortrait figureId={f.id} seed={f.portraitSeed} monogram={f.monogram} size={26} title={f.name} />
            <span className="font-song text-[14.5px] font-medium">{f.name}</span>
          </button>
        )}
        <p className="m-0 text-[15px] font-semibold leading-6">{sn.title}</p>
        <p className="m-0 mt-1 text-[14px] leading-[1.75]" style={{ color: 'var(--a-muted)' }}>
          {sn.body}
        </p>
      </div>
    );
  });

  const wormhole = atom && (
    <footer className="border-t px-5 py-10" style={{ borderColor: 'var(--a-hairline)' }}>
      <button
        type="button"
        onClick={() => go(wormholeTarget ? `#/b/${wormholeTarget}` : '#/b')}
        onMouseEnter={() => preload?.('planet-b')}
        onFocus={() => preload?.('planet-b')}
        className="mx-auto flex w-full max-w-[560px] items-center justify-center gap-2.5 rounded-[4px] border px-5 py-3 text-[14.5px] transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--a-ink)]"
        style={{ backgroundColor: 'var(--a-surface)', borderColor: 'var(--a-hairline)' }}
      >
        <svg width="22" height="14" viewBox="0 0 24 14" aria-hidden="true">
          <line x1="8" y1="7" x2="16" y2="7" stroke="currentColor" strokeWidth="1" opacity="0.35" />
          <circle cx="6" cy="7" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="18" cy="7" r="3.4" fill="currentColor" />
        </svg>
        虫洞 · 去星球 B 看同一知识点的应试精研
        <ArrowRight size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </footer>
  );

  /* ── 空态：知识原子尚未入库 ── */
  if (!atom || !content) {
    return (
      <div className="bg-archival-paper flex min-h-dvh flex-col" style={{ color: 'var(--a-ink)' }}>
        <header className="flex h-[52px] items-center gap-3 border-b px-4" style={{ borderColor: 'var(--a-hairline)' }}>
          <button
            type="button"
            onClick={() => go('#/a')}
            className="inline-flex h-8 items-center gap-1.5 rounded-[4px] px-2.5 text-[13.5px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)]"
            style={{ color: 'var(--a-ink)' }}
          >
            <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
            星海
          </button>
          <span onMouseEnter={() => preload?.('planet-b')} className="inline-flex">
            <BinaryCompass current="planet-a" onSwitch={(t) => go(t === 'planet-b' ? '#/b' : '#/a')} onReturnPortal={() => go('#/')} />
          </span>
        </header>
        <div className="grid flex-1 place-items-center px-6 py-24">
          <div className="max-w-[420px] text-center">
            <p className="font-song m-0 text-[26px] font-semibold leading-snug">3D 物理星海</p>
            <p className="m-0 mt-3 text-[15px] leading-[1.7]" style={{ color: 'var(--a-muted)' }}>
              未找到对应知识原子，请返回星海重新择星。
            </p>
            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => go('#/a')}
                className="rounded-[4px] px-4 py-2 text-[14.5px] text-[var(--brand-ink)]"
                style={{ backgroundColor: 'var(--brand)' }}
              >
                返回 3D 物理星海
              </button>
              <button
                type="button"
                onClick={() => go('#/b')}
                onMouseEnter={() => preload?.('planet-b')}
                className="rounded-[4px] border px-4 py-2 text-[14.5px]"
                style={{ borderColor: 'var(--a-hairline)', color: 'var(--a-muted)' }}
              >
                去星球 B
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const lane = DOMAIN_LANES.find((l) => l.id === atom.domain);
  const l1Paras = paragraphs(content.l1Narrative);
  const l2Paras = paragraphs(content.l2University);
  const l3Paras = paragraphs(content.l3Frontier);

  /* 继续探索画廊：优先后继原子，再同泳道，再全站补位，共 4 张 */
  const gallery: KnowledgeAtom[] = [];
  const pushGallery = (a: KnowledgeAtom | undefined) => {
    if (a && a.id !== atom.id && gallery.length < 4 && !gallery.some((g) => g.id === a.id)) gallery.push(a);
  };
  (atom.leadsTo ?? []).forEach((id) => pushGallery(ATOMS.find((a) => a.id === id)));
  ATOMS.filter((a) => a.domain === atom.domain).forEach(pushGallery);
  ATOMS.forEach(pushGallery);

  return (
    <div className="bg-archival-paper flex min-h-dvh flex-col" style={{ color: 'var(--a-ink)' }}>
      <style>{`
        .pa-stage-fill { aspect-ratio: auto !important; height: 100%; width: 100%; }
        .pa-eq .katex-display { margin: 0.35em 0; }
        .pa-eq-hero .katex { font-size: 1.22em; }
        .pa-gallery-card { transition: border-color 180ms ${EASE_OUT}, background-color 180ms ${EASE_OUT}; }
        .pa-gallery-card:hover { border-color: var(--brand-border); background-color: var(--surface-2); }
        .pa-gallery-card:hover .pa-gallery-arrow { transform: translateX(3px); }
        .pa-gallery-arrow { transition: transform 180ms ${EASE_OUT}; }
        @media (hover: none) { .pa-gallery-card:hover { border-color: var(--hairline); } }
      `}</style>

      {/* 极简出版物顶栏：左上角直接「← 返回星海」+ 双星罗盘，零玻璃拟态、零多余星图按钮 */}
      <header
        className="sticky top-0 z-30 border-b"
        style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--hairline)' }}
      >
        <div className="mx-auto flex h-[52px] max-w-[1360px] items-center gap-2.5 px-4 sm:gap-3 sm:px-8">
          <button
            type="button"
            onClick={() => go('#/a')}
            aria-label="返回 3D 物理星海"
            title="返回 3D 物理星海"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-2 text-[13.5px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
            style={{ color: 'var(--ink)' }}
          >
            <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
            <span>星海</span>
          </button>
          <span aria-hidden="true" className="h-4 w-px shrink-0" style={{ backgroundColor: 'var(--hairline)' }} />
          <span onMouseEnter={() => preload?.('planet-b')} className="inline-flex shrink-0">
            <BinaryCompass
              current="planet-a"
              atomId={atom.id}
              onSwitch={(t) => {
                if (t === 'planet-a') return go('#/a');
                const target = resolveWormholeTarget(atom, 'planet-b');
                go(target ? `#/b/${target}` : '#/b');
              }}
              onReturnPortal={() => go('#/')}
            />
          </span>
          <span
            className="hidden min-w-0 flex-1 truncate text-[13.5px] font-medium md:block"
            aria-hidden={!heroGone}
            style={{ color: 'var(--muted)', opacity: heroGone ? 1 : 0, transition: `opacity 200ms ${EASE_OUT}` }}
          >
            {atom.title}
          </span>
          <span className="flex-1 md:hidden" />
          <button
            ref={catalogBtnRef}
            type="button"
            onClick={() => setCatalogOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={catalogOpen}
            aria-label={`打开知识目录：${ATOMS.length} 个知识原子`}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-2.5 text-[13px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--ink)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
            style={{ color: 'var(--muted)' }}
          >
            <Library size={14} strokeWidth={1.7} aria-hidden="true" style={{ color: 'var(--brand)' }} />
            <span className="hidden sm:inline">目录</span>
          </button>
          {onThemeChange && <ThemeCustomizer theme={theme} onChange={onThemeChange} />}
        </div>
      </header>

      <div className="flex-1">
        {/* ── 瑞士美术馆级首屏：大标题 + 净面大实验台 + 一句话直觉 ── */}
        <section className="mx-auto w-full max-w-[1280px] px-5 pt-10 sm:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b pb-6" style={{ borderColor: 'var(--hairline)' }}>
            <div>
              <h1
                ref={heroTitleRef}
                className="font-song m-0 text-[clamp(34px,4.2vw,48px)] font-bold leading-[1.12] tracking-[-0.02em]"
                style={{ textWrap: 'balance' }}
              >
                {atom.title}
              </h1>
              <p className="font-song m-0 mt-2 text-[clamp(16px,1.4vw,19px)] italic leading-snug" style={{ color: 'var(--a-muted)' }}>
                {atom.enTitle}
              </p>
            </div>
            <div className="font-mono-num flex items-center gap-3 text-[12.5px] tracking-[0.06em]" style={{ color: 'var(--a-muted)' }}>
              <span style={{ color: 'var(--a-brand)' }}>{atom.yearLabel}</span>
              <span>/</span>
              <span>{lane?.title}</span>
              <span>/</span>
              <span>{atom.code}</span>
            </div>
          </div>

          <div
            className="relative mt-7 h-[64vh] min-h-[440px] overflow-hidden rounded-[6px]"
            style={{ backgroundColor: 'var(--canvas-bg)' }}
          >
            <LabStageHost
              lab={getLabComponent(atom.labId)}
              labId={atom.labId}
              params={atom.params}
              values={values}
              onParamChange={onParamChange}
              surface={surface}
              highlightedSymbol={highlighted}
              onHoverSymbol={setHighlighted}
              className="pa-stage-fill"
            />
          </div>

          <div className="mx-auto max-w-[72ch] pt-8 text-center">
            <p className="font-song m-0 text-[19px] leading-[1.8]">{content.l0WonderCaption}</p>
            <p className="m-0 mt-2 text-[14px]" style={{ color: 'var(--a-muted)' }}>{content.l0PlayPrompt}</p>
          </div>
        </section>

        {/* ── 一页通览：纯正瑞士出版物排印（告别套娃圆角卡片，回归 1px 细线、大留白与版面秩序） ── */}
        <article className="mx-auto w-full max-w-[1280px] px-5 pb-6 pt-12 sm:px-8">
          {/* 叙事主栏 + 右侧人物与历史时间锚 */}
          <div className="grid gap-10 border-t pt-10 lg:grid-cols-12" style={{ borderColor: 'var(--hairline)' }}>
            <div className="min-w-0 lg:col-span-7 lg:border-r lg:pr-10" style={{ borderColor: 'var(--hairline)' }}>
              <h2 className="font-song m-0 text-[clamp(24px,2.4vw,30px)] font-semibold leading-[1.3] tracking-[-0.01em]">
                {content.l1StoryTitle}
              </h2>
              {l1Paras.map((p, i) => (
                <p
                  key={i}
                  className={`font-song m-0 max-w-[68ch] leading-[1.9] ${
                    i === 0 ? 'mt-5 text-[18.5px]' : 'mt-5 text-[16.5px]'
                  }`}
                  style={{ color: i === 0 ? 'var(--a-ink)' : 'color-mix(in srgb, var(--a-ink) 88%, var(--a-muted))' }}
                >
                  {p}
                </p>
              ))}
            </div>

            <aside className="min-w-0 space-y-8 lg:col-span-5">
              {figures.length > 0 && (
                <section aria-label="关键物理学家">
                  <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
                    {figures.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={(e) => openNote(f, e)}
                        aria-label={`${f.name}（${f.years}），打开边注卡`}
                        className="flex w-full items-center gap-3.5 py-3.5 text-left transition-colors duration-150 first:pt-0 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--a-ink)]"
                        style={{ borderColor: 'var(--hairline)' }}
                      >
                        <FigurePortrait figureId={f.id} seed={f.portraitSeed} monogram={f.monogram} size={48} shape="rect" title={f.name} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className="font-song text-[16px] font-semibold">{f.name}</span>
                            <span className="font-mono-num text-[12.5px]" style={{ color: 'var(--a-muted)' }}>{f.years}</span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-[13.5px] leading-[1.6]" style={{ color: 'var(--a-muted)' }}>
                            {f.oneLiner}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {events.length > 0 && (
                <section aria-label="历史里程碑" className="border-t pt-6" style={{ borderColor: 'var(--hairline)' }}>
                  <ol className="m-0 list-none space-y-6 p-0">
                    {events.map((ev) => (
                      <li key={ev.id} className="relative pl-4" style={{ borderLeft: '1px solid var(--hairline)' }}>
                        <EventPhoto eventId={ev.id} title={ev.title} className="mb-2.5" />
                        <p className="font-mono-num m-0 text-[12.5px]" style={{ color: 'var(--a-brand)' }}>{ev.yearLabel}</p>
                        <p className="font-song m-0 mt-0.5 text-[15.5px] font-semibold leading-6">{ev.title}</p>
                        <p className="m-0 mt-1 text-[13.5px] leading-[1.7]" style={{ color: 'var(--a-muted)' }}>{ev.summary}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
            </aside>
          </div>

          {/* 数学结构、边注、核心大方程与极限退化 */}
          <div className="mt-12 grid gap-10 border-t pt-10 lg:grid-cols-12" style={{ borderColor: 'var(--hairline)' }}>
            <div className="min-w-0 space-y-5 lg:col-span-7 lg:border-r lg:pr-10" style={{ borderColor: 'var(--hairline)' }}>
              {l2Paras.map((p, i) => (
                <p key={i} className="font-song m-0 max-w-[68ch] text-[16.5px] leading-[1.9]">
                  {p}
                </p>
              ))}
            </div>
            <aside className="min-w-0 space-y-5 lg:col-span-5">{sidenotes}</aside>
          </div>

          {content.l2Equations.length > 0 && (
            <div className="mx-auto mt-10 max-w-[920px] divide-y border-y" style={{ borderColor: 'var(--hairline)' }}>
              {content.l2Equations.map((eq, i) => (
                <section
                  key={i}
                  className="px-4 py-8 text-center sm:px-8"
                  style={{ borderColor: 'var(--hairline)', backgroundColor: 'color-mix(in srgb, var(--a-surface) 45%, transparent)' }}
                >
                  <p className="m-0 text-[13.5px]" style={{ color: 'var(--a-muted)' }}>{eq.label}</p>
                  <div
                    className="pa-eq pa-eq-hero mt-3 overflow-x-auto"
                    style={{ color: 'var(--a-ink)' }}
                    dangerouslySetInnerHTML={{ __html: renderLivingLatex(eq.latex, true) }}
                  />
                  <p className="m-0 mt-3 text-[14.5px] leading-[1.7]" style={{ color: 'var(--a-muted)' }}>{eq.note}</p>
                </section>
              ))}
            </div>
          )}

          {content.limitingCase && (
            <div className="mx-auto mt-10 max-w-[780px]">
              <LimitingCaseCard spec={content.limitingCase} />
            </div>
          )}

          {/* 作用量注记与现代文献 */}
          <div className="mt-12 grid gap-10 border-t pt-10 lg:grid-cols-12" style={{ borderColor: 'var(--hairline)' }}>
            <div className="min-w-0 space-y-5 lg:col-span-7 lg:border-r lg:pr-10" style={{ borderColor: 'var(--hairline)' }}>
              {l3Paras.map((p, i) => (
                <p key={i} className="font-song m-0 max-w-[68ch] text-[16.5px] leading-[1.9]">{p}</p>
              ))}
            </div>
            {content.l3References.length > 0 && (
              <aside className="min-w-0 lg:col-span-5" aria-label="延伸文献">
                <div className="divide-y" style={{ borderColor: 'var(--hairline)' }}>
                  {content.l3References.map((ref, i) => (
                    <div key={i} className="py-4 first:pt-0" style={{ borderColor: 'var(--hairline)' }}>
                      <p className="m-0 text-[14px] leading-[1.65]">
                        <span className="font-mono-num mr-2 text-[12.5px]" style={{ color: 'var(--a-brand)' }}>
                          {ref.year}
                        </span>
                        {ref.citation}
                      </p>
                      <p className="m-0 mt-1 text-[13.5px] leading-[1.7]" style={{ color: 'var(--a-muted)' }}>{ref.insight}</p>
                    </div>
                  ))}
                </div>
              </aside>
            )}
          </div>
        </article>

        {/* ── 继续探索：4 张建筑感横向画廊 ── */}
        <section className="mx-auto w-full max-w-[1280px] border-t px-5 pb-10 pt-10 sm:px-8" style={{ borderColor: 'var(--hairline)' }} aria-label="继续探索">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-song m-0 text-[20px] font-semibold tracking-[-0.01em]">继续探索</h2>
            <button
              type="button"
              onClick={() => setCatalogOpen(true)}
              className="flex items-center gap-1 rounded-[4px] px-2 py-1 text-[13px] transition-colors duration-150 hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
              style={{ color: 'var(--a-muted)' }}
            >
              全部 {ATOMS.length} 原子
              <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {gallery.map((a) => {
              const glane = DOMAIN_LANES.find((l) => l.id === a.domain);
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => go(`#/a/${a.id}`)}
                  className="pa-gallery-card flex flex-col rounded-[6px] border p-5 text-left active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--a-ink)]"
                  style={{ backgroundColor: 'var(--a-surface)', borderColor: 'var(--hairline)' }}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-[12px] tracking-[0.06em]" style={{ color: 'var(--a-muted)' }}>{a.code}</span>
                    {a.labKind === '3d' && (
                      <span
                        className="rounded-[3px] border px-1.5 py-px text-[11px] font-semibold leading-4"
                        style={{ color: 'var(--a-brand)', borderColor: 'var(--brand-border)' }}
                      >
                        3D
                      </span>
                    )}
                  </span>
                  <span className="font-song mt-3 text-[16.5px] font-semibold leading-snug">{a.title}</span>
                  <span className="font-song mt-1 truncate text-[13px] italic" style={{ color: 'var(--a-muted)' }}>{a.enTitle}</span>
                  <span className="mt-4 flex items-center justify-between gap-2 text-[12px]" style={{ color: 'var(--a-muted)' }}>
                    <span className="truncate">{a.yearLabel} · {glane?.title}</span>
                    <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" className="pa-gallery-arrow shrink-0" style={{ color: 'var(--brand)' }} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {wormhole}
      </div>

      {note && <FigureNoteCard note={note} onClose={closeNote} onGo={(h) => { closeNote(); go(h); }} />}
      <AtomCatalogDrawer open={catalogOpen} currentId={atom.id} onClose={closeCatalog} onGo={(h) => { closeCatalog(); go(h); }} />
    </div>
  );
};

export default PlanetAView;