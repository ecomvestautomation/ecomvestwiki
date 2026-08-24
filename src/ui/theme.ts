/**
 * Theme. Light-first, dark-optional, switched by `data-theme` on the root
 * element — exactly the mechanism tokens.css expects.
 *
 * Applied before React mounts (see main.tsx) so there is no flash of the wrong
 * theme on load.
 */
export type Theme = 'light' | 'dark';

const KEY = 'ecomvestwiki:theme';

export function preferredTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* private mode */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private mode */
  }
}
