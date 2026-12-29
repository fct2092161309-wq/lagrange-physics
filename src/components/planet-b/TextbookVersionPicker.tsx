import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown } from 'lucide-react';
import type { KnowledgeAtom, TextbookMapping, TextbookVersionId } from '../../types/lagrange';
import { TEXTBOOK_VERSIONS, TEXTBOOK_VERSION_MAP } from '../../data';

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
const VERSION_KEY = 'lagrange:textbook-version';

export function readStoredTextbookVersion(): TextbookVersionId {
  try {
    const v = localStorage.getItem(VERSION_KEY);
    if (v && v in TEXTBOOK_VERSION_MAP) return v as TextbookVersionId;
  } catch {
    /* 隐私模式忽略 */
  }
  return 'all';
}

function writeStoredVersion(v: TextbookVersionId) {
  try {
    localStorage.setItem(VERSION_KEY, v);
  } catch {
    /* 忽略 */
  }
}

const REQUIREMENT_LABEL: Record<NonNullable<TextbookMapping['requirement']>, string> = {
  core: '核心要求',
  elective: '选考要求',
  extension: '拓展内容',
  omitted: '不作要求'
};

export interface TextbookVersionPickerProps {
  value: TextbookVersionId;
  onChange: (v: TextbookVersionId) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className?: string;
}

/**
 * 顶栏持久化「我的教材」：全版本并集 + 初中 6 版 + 高中 5 版。
 * listbox 语义 + 方向键漫游；选择即写入 localStorage。
 */
export const TextbookVersionPicker: React.FC<TextbookVersionPickerProps> = ({
  value,
  onChange,
  open,
  onOpenChange,
  className = ''
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listId = useId();
  const [activeIdx, setActiveIdx] = useState(() => Math.max(0, TEXTBOOK_VERSIONS.findIndex((v) => v.id === value)));

  const meta = TEXTBOOK_VERSION_MAP[value];

  useEffect(() => {
    if (!open) return;
    const idx = Math.max(0, TEXTBOOK_VERSIONS.findIndex((v) => v.id === value));
    setActiveIdx(idx);
    optionRefs.current[idx]?.focus();
  }, [open, value]);

  /* 面板外点击关闭 */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) onOpenChange(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, onOpenChange]);

  const select = useCallback(
    (v: TextbookVersionId) => {
      writeStoredVersion(v);
      onChange(v);
      onOpenChange(false);
      triggerRef.current?.focus();
    },
    [onChange, onOpenChange]
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    const n = TEXTBOOK_VERSIONS.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? (activeIdx + 1) % n : (activeIdx - 1 + n) % n;
      setActiveIdx(next);
      optionRefs.current[next]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIdx(0);
      optionRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIdx(n - 1);
      optionRefs.current[n - 1]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(TEXTBOOK_VERSIONS[activeIdx].id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onOpenChange(false);
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      onOpenChange(false);
    }
  };

  const groups: { label: string; stage: 'all' | 'junior' | 'senior' }[] = [
    { label: '全版本', stage: 'all' },
    { label: '初中 · 6 版', stage: 'junior' },
    { label: '高中 · 5 版', stage: 'senior' }
  ];

  return (
    <div ref={rootRef} className={`relative shrink-0 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`我的教材：${meta.label}，点击更换`}
        onClick={() => onOpenChange(!open)}
        className="flex h-8 items-center gap-1.5 rounded-[4px] border px-2.5 text-[13px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
        style={{
          borderColor: open ? 'var(--brand-border)' : 'var(--hairline)',
          backgroundColor: open ? 'var(--brand-soft)' : 'transparent',
          transitionTimingFunction: EASE_OUT
        }}
      >
        <BookOpen size={14} strokeWidth={1.8} aria-hidden="true" style={{ color: 'var(--b-muted)' }} />
        <span className="max-w-[132px] truncate">{meta.shortLabel}</span>
        <ChevronDown
          size={13}
          strokeWidth={1.8}
          aria-hidden="true"
          style={{ color: 'var(--b-muted)', transform: open ? 'rotate(180deg)' : undefined, transition: `transform 150ms ${EASE_OUT}` }}
        />
      </button>

      <div
        id={listId}
        role="listbox"
        aria-label="选择我的教材版本"
        onKeyDown={onKeyDown}
        className="absolute right-0 top-[calc(100%+6px)] z-40 flex w-[320px] max-h-[min(560px,70vh)] flex-col overflow-hidden rounded-[6px] border shadow-xl"
        style={{
          borderColor: 'var(--b-hairline)',
          backgroundColor: 'var(--b-surface)',
          opacity: open ? 1 : 0,
          visibility: open ? 'visible' : 'hidden',
          transform: open ? 'scale(1)' : 'scale(0.98)',
          transformOrigin: 'top right',
          transition: `opacity 150ms ${EASE_OUT}, transform 150ms ${EASE_OUT}, visibility 0s linear ${open ? '0s' : '150ms'}`
        }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto py-1.5">
          {groups.map((g) => (
            <div key={g.stage} role="group" aria-label={g.label}>
              <p className="m-0 px-3.5 pb-1 pt-2.5 text-[12px] font-medium tracking-wider" style={{ color: 'var(--b-muted)' }}>
                {g.label}
              </p>
              {TEXTBOOK_VERSIONS.filter((v) => v.stage === g.stage).map((v) => {
                const idx = TEXTBOOK_VERSIONS.findIndex((x) => x.id === v.id);
                const selected = v.id === value;
                return (
                  <button
                    key={v.id}
                    id={`${listId}-opt-${idx}`}
                    ref={(el) => {
                      optionRefs.current[idx] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    tabIndex={-1}
                    onClick={() => select(v.id)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-[13.5px] leading-5 transition-colors duration-100 hover:bg-[var(--surface-2)] focus-visible:bg-[var(--surface-2)] focus-visible:outline-none"
                    style={{
                      fontWeight: selected ? 600 : 400,
                      color: selected ? 'var(--brand)' : 'var(--b-ink)'
                    }}
                  >
                    <span className="grid w-4 shrink-0 place-items-center">
                      {selected && <Check size={14} strokeWidth={2.2} aria-hidden="true" style={{ color: 'var(--brand)' }} />}
                    </span>
                    <span className="truncate">{v.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="m-0 shrink-0 border-t px-3.5 py-2.5 text-[12.5px] leading-5" style={{ borderColor: 'var(--b-hairline)', color: 'var(--b-muted)' }}>
          {TEXTBOOK_VERSIONS[activeIdx]?.regionHint}
        </p>
      </div>
    </div>
  );
};

/** 有差异才显的中性灰小标（记号差异 / 版本注记 / 要求差异） */
export const VersionDiffTag: React.FC<{ mapping?: TextbookMapping }> = ({ mapping }) => {
  if (!mapping) return null;
  let label: string | null = null;
  let text: string | undefined;
  if (mapping.notationDiff) {
    label = '记号差异';
    text = mapping.notationDiff;
  } else if (mapping.note) {
    label = '版本注记';
    text = mapping.note;
  } else if (mapping.requirement && mapping.requirement !== 'core') {
    label = REQUIREMENT_LABEL[mapping.requirement];
  }
  if (!label) return null;
  return (
    <span
      title={text ? `${label}：${text}` : label}
      className="inline-flex items-center rounded px-1.5 py-px text-[13px] leading-5"
      style={{ backgroundColor: 'var(--surface-2)', color: 'var(--b-muted)' }}
    >
      <span>{label}</span>
    </span>
  );
};

/** 当前教材未收录本原子时的顶部细横幅 */
export const VersionCoverageBanner: React.FC<{
  atom: KnowledgeAtom | undefined;
  version: TextbookVersionId;
  onPick: () => void;
}> = ({ atom, version, onPick }) => {
  if (!atom?.planetB || version === 'all') return null;
  const mapping = atom.planetB.versionMatrix[version as Exclude<TextbookVersionId, 'all'>];
  if (mapping?.included) return null;
  const meta = TEXTBOOK_VERSION_MAP[version];
  return (
    <div
      role="status"
      className="flex shrink-0 items-center justify-between gap-3 px-4 py-1 text-[14px] leading-6"
      style={{ backgroundColor: 'var(--surface-2)', color: 'var(--b-muted)' }}
    >
      <span className="truncate">
        {meta.shortLabel} 未收录「{atom.title}」，已按全版本并集展示
      </span>
      <button
        type="button"
        onClick={onPick}
        className="shrink-0 underline underline-offset-2 transition-colors duration-150 hover:text-[var(--b-ink)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--b-ink)]"
      >
        更换教材
      </button>
    </div>
  );
};

export default TextbookVersionPicker;