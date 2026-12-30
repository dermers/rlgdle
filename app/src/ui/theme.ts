import { useSyncExternalStore } from 'react';

export type Theme = 'system' | 'light' | 'dark';

/** Also read by the small script in index.html, which applies the theme before first paint. */
export const THEME_KEY = 'rlgdle.theme';
const BACKGROUND = { light: '#dfe7e3', dark: '#0c1719' };

const listeners = new Set<() => void>();
let unsaved: Theme | undefined;

export function readTheme(): Theme {
  if (unsaved) return unsaved;
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function saveTheme(theme: Theme): void {
  try {
    if (theme === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
    unsaved = undefined;
  } catch {
    unsaved = theme;
  }
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

export function applyTheme(theme: Theme): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = theme === 'system' ? 'light dark' : theme;
  for (const scheme of ['light', 'dark'] as const) {
    const color = document.querySelector<HTMLMetaElement>(`meta[name="theme-color"][media*="${scheme}"]`);
    if (color) color.content = BACKGROUND[theme === 'system' ? scheme : theme];
  }
}

function subscribe(onChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_KEY && event.key !== null) return;
    applyTheme(readTheme());
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, readTheme);
}
