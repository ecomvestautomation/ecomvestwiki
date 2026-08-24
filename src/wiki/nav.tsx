/**
 * Navigation context. The wiki is a single page with hash routing — no router
 * dependency, and every section stays deep-linkable so a Slack alert can point
 * at the exact flow the person on duty needs (PLAN §7 phase 5).
 *
 * Routes:
 *   #/                     home
 *   #/c/<categoryId>       one role's document set
 *   #/d/<docId>            a document
 *   #/d/<docId>#<anchor>   a document, scrolled to a section
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Route =
  | { view: 'home' }
  | { view: 'category'; category: string }
  | { view: 'doc'; docId: string; anchor?: string };

function parse(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '');
  if (!raw) return { view: 'home' };
  const [path, anchor] = raw.split('#');
  const parts = path.split('/').filter(Boolean);
  if (parts[0] === 'c' && parts[1]) return { view: 'category', category: parts[1] };
  if (parts[0] === 'd' && parts[1]) return { view: 'doc', docId: parts[1], anchor };
  return { view: 'home' };
}

function serialize(route: Route): string {
  switch (route.view) {
    case 'home':
      return '#/';
    case 'category':
      return `#/c/${route.category}`;
    case 'doc':
      return route.anchor ? `#/d/${route.docId}#${route.anchor}` : `#/d/${route.docId}`;
  }
}

interface Nav {
  route: Route;
  goHome(): void;
  goCategory(id: string): void;
  goDoc(id: string, anchor?: string): void;
}

const Ctx = createContext<Nav | null>(null);

export function NavProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    const onHash = () => setRoute(parse(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const push = useCallback((next: Route) => {
    const target = serialize(next);
    if (window.location.hash === target) {
      setRoute(next); // same hash, no event fires — set directly
    } else {
      window.location.hash = target;
    }
  }, []);

  const value = useMemo<Nav>(
    () => ({
      route,
      goHome: () => push({ view: 'home' }),
      goCategory: (category) => push({ view: 'category', category }),
      goDoc: (docId, anchor) => push({ view: 'doc', docId, anchor }),
    }),
    [route, push],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNav(): Nav {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useNav must be used inside <NavProvider>');
  return ctx;
}

/** Stable slug for a section heading, so anchors survive copy edits reasonably. */
export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
