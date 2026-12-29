import React, { useEffect, useRef, useState } from 'react';
import { Palette } from 'lucide-react';
import {
  ATMOSPHERE_OPTIONS,
  type AtmosphereId,
  type ThemeConfig
} from '../../lib/theme';

export interface ThemeCustomizerProps {
  theme: ThemeConfig;
  onChange: (next: ThemeConfig) => void;
}

/**
 * 极简三氛围切换器（冷曜石墨 / 策展素纸 / 暗绿石板）：
 * 移除杂乱的主色调预设与色相滑块，每套氛围锁定唯一策划的博物馆级点缀色。
 */
export const ThemeCustomizer: React.FC<ThemeCustomizerProps> = ({ theme, onChange }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const setAtmosphere = (atmosphere: AtmosphereId) => {
    onChange({ atmosphere });
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="切换页面氛围"
        title="切换页面氛围"
        className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border px-2.5 text-[13px] font-medium transition-colors duration-150 hover:bg-[var(--surface-2)] active:scale-[0.97]"
        style={{
          color: 'var(--ink)',
          borderColor: open ? 'var(--brand-border)' : 'var(--hairline)',
          backgroundColor: open ? 'var(--brand-soft)' : 'transparent'
        }}
      >
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: 'var(--brand)' }}
        />
        <Palette size={14} strokeWidth={1.75} aria-hidden="true" style={{ color: 'var(--muted)' }} />
        <span className="hidden sm:inline">色调</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="页面氛围"
          className="absolute right-0 top-10 z-50 w-[236px] rounded-[6px] border p-2.5 shadow-xl"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--hairline)',
            color: 'var(--ink)'
          }}
        >
          <div className="space-y-1">
            {ATMOSPHERE_OPTIONS.map((opt) => {
              const active = theme.atmosphere === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAtmosphere(opt.id)}
                  aria-pressed={active}
                  className="flex w-full items-center justify-between rounded-[4px] border px-3 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-2)]"
                  style={{
                    borderColor: active ? 'var(--brand-border)' : 'transparent',
                    backgroundColor: active ? 'var(--brand-soft)' : 'transparent'
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: opt.brand }}
                    />
                    <span className="text-[13.5px] font-semibold leading-4">{opt.label}</span>
                  </span>
                  <span className="text-[11.5px] leading-4" style={{ color: 'var(--muted)' }}>
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeCustomizer;
