/**
 * ⌘K command palette — the fastest path to a document, and the one that keeps
 * working once there are fifty of them (DESIGN_SYSTEM.md §7).
 *
 * Uses the shared .ev-cmdk-* styles from components.css unchanged, so it looks
 * and behaves exactly like the dashboard's.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { search } from '../wiki/search';
import { useResolvedDocs } from '../lib/docEdits';
import { CATEGORIES } from '../wiki/types';
import { useNav } from '../wiki/nav';
import { IconFile, IconSearch } from './icons';

export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      // "/" is the other muscle-memory shortcut, but only when not typing.
      if (e.key === '/' && !open) {
        const el = document.activeElement;
        const typing =
          el instanceof HTMLInputElement ||
          el instanceof HTMLTextAreaElement ||
          (el instanceof HTMLElement && el.isContentEditable);
        if (!typing) {
          e.preventDefault();
          setOpen(true);
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return { open, setOpen };
}

const CATEGORY_NAME = new Map(CATEGORIES.map((c) => [c.id, c.name]));

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [closing, setClosing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const nav = useNav();
  const docs = useResolvedDocs();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Empty query lists everything, grouped — the palette doubles as the index.
  const results = useMemo(() => {
    if (q.trim().length < 2) {
      return docs.map((doc) => ({ doc, categoryName: CATEGORY_NAME.get(doc.category) ?? '' }));
    }
    return search(q, 20, docs).map((h) => ({ doc: h.doc, categoryName: h.categoryName }));
  }, [q, docs]);

  useEffect(() => setActive(0), [q]);

  // Keep the highlighted row inside the scroll viewport.
  useEffect(() => {
    const el = listRef.current?.querySelector('.ev-cmdk-item--active');
    el?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  function dismiss() {
    // Let the close animation play before unmounting, matching the dashboard.
    setClosing(true);
    setTimeout(onClose, 130);
  }

  function choose(index: number) {
    const hit = results[index];
    if (!hit) return;
    nav.goDoc(hit.doc.id);
    dismiss();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      dismiss();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(active);
    }
  }

  // Group consecutive results by category so the empty state reads as an index.
  const grouped: { name: string; items: { doc: (typeof results)[0]['doc']; index: number }[] }[] = [];
  results.forEach((r, index) => {
    const last = grouped[grouped.length - 1];
    if (last && last.name === r.categoryName) last.items.push({ doc: r.doc, index });
    else grouped.push({ name: r.categoryName, items: [{ doc: r.doc, index }] });
  });

  return (
    <div
      className={`ev-cmdk-overlay ${closing ? 'ev-cmdk-overlay--closing' : ''}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      role="presentation"
    >
      <div className="ev-cmdk" role="dialog" aria-modal="true" aria-label="Search SOPs">
        <div className="ev-cmdk-input-wrap">
          <IconSearch className="ev-cmdk-search-icon" size={18} />
          <input
            ref={inputRef}
            className="ev-cmdk-input"
            placeholder="Search procedures…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoComplete="off"
            aria-label="Search procedures"
          />
          <span className="ev-kbd ev-cmdk-esc">esc</span>
        </div>

        <div className="ev-cmdk-list" ref={listRef}>
          {results.length === 0 ? (
            <div className="ev-cmdk-empty">No procedure matches “{q}”.</div>
          ) : (
            grouped.map((g) => (
              <div className="ev-cmdk-group" key={g.name}>
                <div className="ev-cmdk-group-title">{g.name}</div>
                {g.items.map(({ doc, index }) => (
                  <div
                    key={doc.id}
                    className={`ev-cmdk-item ${index === active ? 'ev-cmdk-item--active' : ''}`}
                    onMouseEnter={() => setActive(index)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      choose(index);
                    }}
                    role="option"
                    aria-selected={index === active}
                  >
                    <span className="ev-cmdk-item-icon">
                      <IconFile size={16} />
                    </span>
                    <span className="ev-cmdk-item-label">{doc.title}</span>
                    <span className="ev-cmdk-item-hint">{doc.audience}</span>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="ev-cmdk-footer">
          <span className="ev-cmdk-hint">
            <span className="ev-kbd">↑</span>
            <span className="ev-kbd">↓</span> navigate
          </span>
          <span className="ev-cmdk-hint">
            <span className="ev-kbd">↵</span> open
          </span>
          <span className="ev-cmdk-hint">
            <span className="ev-kbd">esc</span> close
          </span>
        </div>
      </div>
    </div>
  );
}
