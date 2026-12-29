export type AtmosphereId = 'obsidian' | 'ivory' | 'midnight';

export interface ThemeConfig {
  atmosphere: AtmosphereId;
}

interface AtmosphereMeta {
  id: AtmosphereId;
  label: string;
  desc: string;
  isDark: boolean;
  brand: string;
  brandSoft: string;
  brandBorder: string;
  brandInk: string;
}

export const ATMOSPHERE_OPTIONS: AtmosphereMeta[] = [
  {
    id: 'obsidian',
    label: '冷曜石墨',
    desc: '炭黑铜金',
    isDark: true,
    brand: '#C8A86B',
    brandSoft: 'rgba(200, 168, 107, 0.12)',
    brandBorder: 'rgba(200, 168, 107, 0.34)',
    brandInk: '#0D0D0E'
  },
  {
    id: 'ivory',
    label: '策展素纸',
    desc: '暖白宣墨',
    isDark: false,
    brand: '#B83B2A',
    brandSoft: 'rgba(184, 59, 42, 0.09)',
    brandBorder: 'rgba(184, 59, 42, 0.30)',
    brandInk: '#FFFFFF'
  },
  {
    id: 'midnight',
    label: '暗绿石板',
    desc: '复古天文',
    isDark: true,
    brand: '#C2A875',
    brandSoft: 'rgba(194, 168, 117, 0.12)',
    brandBorder: 'rgba(194, 168, 117, 0.34)',
    brandInk: '#0E1311'
  }
];

export const CANVAS_FONT_SANS = '"Noto Sans SC", "Microsoft YaHei UI", "Segoe UI", sans-serif';
export const CANVAS_FONT_MONO = '"Cascadia Mono", Consolas, "Noto Sans SC", "Microsoft YaHei UI", monospace';

const STORAGE_KEY = 'lagrange.theme.v4';
const DEFAULT_THEME: ThemeConfig = { atmosphere: 'obsidian' };

export function loadTheme(): ThemeConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
    const atmosphere: AtmosphereId =
      parsed.atmosphere === 'obsidian' || parsed.atmosphere === 'midnight' || parsed.atmosphere === 'ivory'
        ? parsed.atmosphere
        : DEFAULT_THEME.atmosphere;
    return { atmosphere };
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveTheme(config: ThemeConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    /* ignore storage quota */
  }
}

export function isDarkAtmosphere(atmosphere: AtmosphereId): boolean {
  return atmosphere !== 'ivory';
}

export function surfaceForAtmosphere(atmosphere: AtmosphereId): 'dark-window' | 'light-board' {
  return isDarkAtmosphere(atmosphere) ? 'dark-window' : 'light-board';
}

/** 注入固定策划的博物馆级氛围色系（移除自由调色，保证每一套视觉克制统一） */
export function applyThemeToDocument(config: ThemeConfig): void {
  const root = document.documentElement;
  const meta = ATMOSPHERE_OPTIONS.find((o) => o.id === config.atmosphere) ?? ATMOSPHERE_OPTIONS[0];

  root.dataset.atmosphere = meta.id;
  root.dataset.colorScheme = meta.isDark ? 'dark' : 'light';
  root.style.setProperty('--brand', meta.brand);
  root.style.setProperty('--brand-soft', meta.brandSoft);
  root.style.setProperty('--brand-border', meta.brandBorder);
  root.style.setProperty('--brand-ink', meta.brandInk);
  root.style.setProperty('--a-brand', meta.brand);
}
