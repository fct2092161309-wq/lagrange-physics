import React, { Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { getAtomById } from './data';
import {
  applyThemeToDocument,
  loadTheme,
  saveTheme,
  type ThemeConfig
} from './lib/theme';

/* ────────────────────────────────────────────────
 * Hash 深链路由：
 *   #/            双星门户
 *   #/a           3D 物理星海（探索入口直达）
 *   #/a/:id       星球 A · 知识原子展厅（左上角返回星海）
 *   #/a/atlas     3D 物理星海别名（?figure=ID 直达大师传记）
 *   #/b/:id       星球 B · 应试精研
 * ──────────────────────────────────────────────── */
type Route =
  | { name: 'portal' }
  | { name: 'planet-a'; atomId: string | null }
  | { name: 'atlas'; figureId: string | null }
  | { name: 'planet-b'; atomId: string | null };

function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const seg = path.split('/').filter(Boolean);
  if (seg[0] === 'a') {
    if (!seg[1] || seg[1] === 'atlas') {
      return { name: 'atlas', figureId: new URLSearchParams(query).get('figure') };
    }
    return { name: 'planet-a', atomId: seg[1] };
  }
  if (seg[0] === 'b') return { name: 'planet-b', atomId: seg[1] ?? null };
  return { name: 'portal' };
}

const importPortal = () => import('./components/portal/LagrangePortal3D');
const importPlanetA = () => import('./components/planet-a/PlanetAView');
const importAtlas = () => import('./components/planet-a/StarMapAtlas');
const importPlanetB = () => import('./components/planet-b/PlanetBView');

const LagrangePortal3D = React.lazy(importPortal);
const PlanetAView = React.lazy(importPlanetA);
const StarMapAtlas = React.lazy(importAtlas);
const PlanetBView = React.lazy(importPlanetB);

const LAST_KEY = { 'planet-a': 'lagrange:last-a', 'planet-b': 'lagrange:last-b' } as const;

function readLast(u: 'planet-a' | 'planet-b'): string | null {
  try {
    return localStorage.getItem(LAST_KEY[u]);
  } catch {
    return null;
  }
}
function writeLast(u: 'planet-a' | 'planet-b', id: string) {
  try {
    localStorage.setItem(LAST_KEY[u], id);
  } catch {
    /* ignore */
  }
}

const RouteFallback: React.FC<{ bg: string; ink: string; label: string }> = ({ bg, ink, label }) => (
  <div className="grid min-h-dvh place-items-center" style={{ backgroundColor: bg }} role="status" aria-label={label}>
    <span className="font-song text-[15px] tracking-[0.3em]" style={{ color: ink, opacity: 0.65 }}>
      拉格朗日
    </span>
  </div>
);

class RouteErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="grid min-h-dvh place-items-center px-6" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
          <div className="text-center">
            <p className="font-song m-0 text-[18px]">页面加载失败</p>
            <p className="m-0 mt-2 text-[14px]" style={{ color: 'var(--muted)' }}>
              资源未能载入，请重试。
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-md border px-4 py-2 text-[14px]"
              style={{ borderColor: 'var(--hairline)', color: 'var(--ink)' }}
            >
              重新加载
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  const [theme, setTheme] = useState<ThemeConfig>(loadTheme);
  const [visited, setVisited] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('lagrange:portal-intro-done') === '1';
    } catch {
      return false;
    }
  });

  /* 启动与变更时同步全站统一氛围与主色调 CSS 变量（useLayoutEffect + 同步句柄，避免子组件 useEffect 读到旧变量） */
  useLayoutEffect(() => {
    applyThemeToDocument(theme);
    saveTheme(theme);
  }, [theme]);

  const handleThemeChange = useCallback((next: ThemeConfig) => {
    applyThemeToDocument(next);
    saveTheme(next);
    setTheme(next);
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route.name === 'planet-a' && route.atomId) writeLast('planet-a', route.atomId);
    if (route.name === 'planet-b' && route.atomId) writeLast('planet-b', route.atomId);
    window.scrollTo(0, 0);
    const base = '拉格朗日 · LAGRANGE — 物理，看见世界的工具';
    if (route.name === 'portal') {
      document.title = base;
    } else if (route.name === 'atlas') {
      document.title = `物理时空星图 — 拉格朗日`;
    } else {
      const atom = getAtomById(route.atomId);
      document.title = atom
        ? `${atom.title} · ${route.name === 'planet-a' ? '星球 A' : '星球 B'} — 拉格朗日`
        : base;
    }
  }, [route]);

  const preload = useCallback((u: 'planet-a' | 'planet-b') => {
    if (u === 'planet-a') {
      importPlanetA().catch(() => undefined);
      importAtlas().catch(() => undefined);
    } else {
      importPlanetB().catch(() => undefined);
    }
  }, []);

  const enterUniverse = useCallback((t: 'planet-a' | 'planet-b') => {
    setVisited(true);
    if (t === 'planet-a') {
      window.location.hash = '#/a';
      return;
    }
    const last = readLast('planet-b');
    window.location.hash = last ? `#/b/${last}` : '#/b';
  }, []);

  let page: React.ReactNode;
  let fallback: React.ReactNode;
  switch (route.name) {
    case 'portal':
      page = <LagrangePortal3D skipIntro={visited} onEnterUniverse={enterUniverse} onPrefetch={preload} />;
      fallback = <RouteFallback bg="var(--portal-bg)" ink="#F4EFE4" label="正在载入双星门户" />;
      break;
    case 'planet-a':
      page = (
        <PlanetAView
          atomId={route.atomId ?? readLast('planet-a')}
          theme={theme}
          onThemeChange={handleThemeChange}
          preload={preload}
        />
      );
      fallback = <RouteFallback bg="var(--bg)" ink="var(--ink)" label="正在进入星球 A" />;
      break;
    case 'atlas':
      page = (
        <StarMapAtlas
          figureId={route.figureId}
          theme={theme}
          onThemeChange={handleThemeChange}
          preload={preload}
        />
      );
      fallback = <RouteFallback bg="var(--bg)" ink="var(--ink)" label="正在展开物理时空星图" />;
      break;
    case 'planet-b':
      page = (
        <PlanetBView
          atomId={route.atomId ?? readLast('planet-b')}
          theme={theme}
          onThemeChange={handleThemeChange}
          preload={preload}
        />
      );
      fallback = <RouteFallback bg="var(--bg)" ink="var(--ink)" label="正在进入星球 B" />;
      break;
  }

  return (
    <RouteErrorBoundary>
      <Suspense fallback={fallback}>{page}</Suspense>
    </RouteErrorBoundary>
  );
};

export default App;
