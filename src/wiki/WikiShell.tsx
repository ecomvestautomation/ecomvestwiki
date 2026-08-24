/**
 * The shell: rail, mobile topbar, and the routed main column.
 *
 * The rail is grouped by role and shows every document, because at this size a
 * complete list beats a collapsed one. When volume grows past what fits, the
 * precedent to follow is the dashboard's: keep the rail short and let ⌘K carry
 * the long tail (DESIGN_SYSTEM.md §7).
 */
import { useEffect, useMemo, useState } from 'react';
import { CommandPalette, useCommandPalette } from '../ui/CommandPalette';
import { applyTheme, preferredTheme, type Theme } from '../ui/theme';
import { IconHome, IconMenu, IconMoon, IconSearch, IconSun, IconX } from '../ui/icons';
import { useResolvedDoc, useResolvedDocs } from '../lib/docEdits';
import { CategoryView, HomeView, SearchResults } from './HomeView';
import { DocView } from './DocView';
import { useNav } from './nav';
import { CATEGORIES } from './types';

// No user to carry: the wiki is open, so the shell knows nothing about who is
// reading it and has nothing to sign out of.
export function WikiShell() {
  const nav = useNav();
  const { open: paletteOpen, setOpen: setPaletteOpen } = useCommandPalette();
  const [theme, setTheme] = useState<Theme>(() => preferredTheme());
  const [railOpen, setRailOpen] = useState(false);
  const [query, setQuery] = useState('');

  const docs = useResolvedDocs();

  useEffect(() => applyTheme(theme), [theme]);

  // Any navigation ends the search and closes the mobile drawer.
  //
  // Clearing the query here rather than at each call site is what makes a search
  // result clickable at all: the results view is driven by `query`, so a result
  // that only changed the route left the list on screen and looked like a dead
  // click. Typing doesn't change the route, so the search itself is unaffected.
  useEffect(() => {
    setQuery('');
    setRailOpen(false);
  }, [nav.route]);

  // Bound to a local const so narrowing survives into callbacks below.
  const route = nav.route;
  const activeDocId = route.view === 'doc' ? route.docId : null;
  const activeDoc = useResolvedDoc(activeDocId);

  const groups = useMemo(
    () => CATEGORIES.map((cat) => ({ cat, docs: docs.filter((d) => d.category === cat.id) })),
    [docs],
  );

  const searching = query.trim().length >= 2;

  const title =
    route.view === 'doc'
      ? activeDoc?.title ?? 'Not found'
      : route.view === 'category'
        ? CATEGORIES.find((c) => c.id === route.category)?.name ?? 'Section'
        : 'Ecomvest SOP Wiki';

  return (
    <>
      <div className="wk-topbar">
        <button
          type="button"
          className="wk-iconbtn"
          onClick={() => setRailOpen(true)}
          aria-label="Open navigation"
        >
          <IconMenu />
        </button>
        <span className="wk-topbar__title">{title}</span>
        <button
          type="button"
          className="wk-iconbtn"
          onClick={() => setPaletteOpen(true)}
          aria-label="Search"
        >
          <IconSearch size={18} />
        </button>
      </div>

      {railOpen && (
        <button
          className="wk-scrim wk-scrim--on"
          onClick={() => setRailOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div className="wk-app">
        <aside className={`wk-rail ${railOpen ? 'wk-rail--open' : ''}`}>
          <button
            type="button"
            className="wk-rail__brand"
            onClick={() => nav.goHome()}
          >
            <span className="wk-mark">EV</span>
            <span>
              <span className="wk-rail__name">SOP Wiki</span>
              <span className="wk-rail__tag">Ecomvest · Internal</span>
            </span>
          </button>

          <div className="wk-rail__search">
            <div className="wk-railsearch">
              <IconSearch className="wk-railsearch__ic" size={14} />
              <input
                className="ev-input"
                placeholder="Search procedures"
                value={query}
                spellCheck={false}
                autoComplete="off"
                aria-label="Search procedures"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setQuery('');
                }}
              />
              {query ? (
                <button
                  type="button"
                  className="wk-railsearch__clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <IconX size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  className="wk-railsearch__kbd"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Open command palette"
                  title="Quick jump (⌘K)"
                >
                  <span className="ev-kbd">⌘K</span>
                </button>
              )}
            </div>
          </div>

          <nav className="wk-rail__scroll" aria-label="Procedures">
            <div className="wk-navgroup">
              <button
                type="button"
                className={`wk-navitem ${route.view === 'home' && !searching ? 'wk-navitem--active' : ''}`}
                onClick={() => nav.goHome()}
              >
                <IconHome size={15} />
                <span className="wk-navitem__label">Home</span>
              </button>
            </div>

            {groups.map(({ cat, docs }) => (
              <div className="wk-navgroup" key={cat.id}>
                <div className="wk-navgroup__head">
                  <span className="wk-navgroup__title">{cat.name}</span>
                  <span className="wk-navgroup__rule" />
                  <span className="wk-navgroup__count">{docs.length}</span>
                </div>
                {docs.map((doc) => (
                  <button
                    type="button"
                    key={doc.id}
                    className={`wk-navitem ${activeDocId === doc.id ? 'wk-navitem--active' : ''}`}
                    onClick={() => nav.goDoc(doc.id)}
                    aria-current={activeDocId === doc.id ? 'page' : undefined}
                  >
                    <span className="wk-navitem__label">{doc.title}</span>
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <div className="wk-rail__foot">
            <span className="wk-rail__footnote">{docs.length} procedures</span>
            <button
              type="button"
              className="wk-iconbtn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            >
              {theme === 'dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
            </button>
          </div>

          <button
            type="button"
            className="wk-iconbtn wk-rail__close wk-print-hide"
            onClick={() => setRailOpen(false)}
            aria-label="Close navigation"
          >
            <IconX size={16} />
          </button>
        </aside>

        <main className="wk-main">
          {searching ? (
            <SearchResults query={query} />
          ) : route.view === 'home' ? (
            <HomeView />
          ) : route.view === 'category' ? (
            <CategoryView categoryId={route.category} />
          ) : activeDoc ? (
            <DocView doc={activeDoc} anchor={route.anchor} />
          ) : (
            <div className="wk-doc">
              <div className="ev-empty">
                <div className="ev-empty__title">Procedure not found</div>
                <div className="ev-empty__hint">
                  <button type="button" className="wk-task__link" onClick={() => nav.goHome()}>
                    Back to home
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </>
  );
}
