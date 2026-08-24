/**
 * Home, per-role listing, and search results.
 *
 * Organised by role rather than by document type: each person should land on
 * their own set, not a global list (PLAN §3).
 *
 * Home carries two things the rail can't. The role grid says what each area
 * *covers*, and the index table shows every document with its audience and
 * freshness date, sorted however you like. An earlier pass had the cards
 * repeating the rail's document titles, truncated to "+1 more" — duplication
 * that also left the cards at uneven heights.
 */
import { useMemo, useState } from 'react';
import { useNav } from './nav';
import { useResolvedDocs } from '../lib/docEdits';
import { search, type SearchHit } from './search';
import {
  CATEGORIES,
  STATUS_LABEL,
  STATUS_VARIANT,
  formatDate,
  type CategoryId,
  type WikiDoc,
} from './types';
import {
  IconBox,
  IconFile,
  IconGlobe,
  IconHeadset,
  IconList,
  IconTrend,
  IconTruck,
  IconWallet,
} from '../ui/icons';

const CATEGORY_ICON: Record<CategoryId, typeof IconBox> = {
  product: IconBox,
  supply: IconTruck,
  cs: IconHeadset,
  growth: IconTrend,
  investor: IconWallet,
  assets: IconFile,
  payments: IconGlobe,
  meta: IconList,
};

const CATEGORY_NAME = new Map(CATEGORIES.map((c) => [c.id, c.name]));

function DocRow({ doc, hit }: { doc: WikiDoc; hit?: SearchHit }) {
  const nav = useNav();
  return (
    <button type="button" className="wk-listitem" onClick={() => nav.goDoc(doc.id)}>
      <span className="wk-listitem__body">
        <span className="wk-listitem__top">
          <span className="wk-listitem__title">{doc.title}</span>
          <span className={`ev-badge ${STATUS_VARIANT[doc.status]}`}>{STATUS_LABEL[doc.status]}</span>
        </span>
        <span className="wk-listitem__sum">{doc.summary}</span>
        {hit?.snippet && (
          <span className="wk-listitem__hit">
            {hit.snippet.text.slice(0, hit.snippet.markAt[0])}
            <mark>{hit.snippet.text.slice(hit.snippet.markAt[0], hit.snippet.markAt[1])}</mark>
            {hit.snippet.text.slice(hit.snippet.markAt[1])}
          </span>
        )}
        <span className="wk-listitem__meta">
          {/* In search results the area is the orientation you need, and it is
              usually a near-copy of the audience ("Supply Chain / Ops" vs
              "Supply Chain & Ops") — showing both read as filler. Inside an
              area the heading already says it, so audience is the useful half. */}
          <span>{hit ? hit.categoryName : doc.audience}</span>
          <span>Updated {formatDate(doc.updated)}</span>
        </span>
      </span>
    </button>
  );
}

export function SearchResults({ query }: { query: string }) {
  // Search the documents as they read now, edits included — an author who just
  // saved a paragraph should be able to find it by its new wording.
  const docs = useResolvedDocs();
  const hits = search(query, 40, docs);
  return (
    <div className="wk-doc">
      <header className="wk-hero">
        <div className="wk-eyebrow">Search</div>
        <h1 className="wk-hero__title">
          {hits.length} result{hits.length === 1 ? '' : 's'} for “{query}”
        </h1>
        <p className="wk-hero__sub">
          Searching every procedure, including the calculators and checklists inside them.
        </p>
      </header>

      {hits.length === 0 ? (
        <div className="ev-empty">
          <div className="ev-empty__title">Nothing matched</div>
          <div className="ev-empty__hint">
            Try a single distinctive word — a tool name, a threshold, or a supplier.
          </div>
        </div>
      ) : (
        <div className="wk-list">
          {hits.map((h) => (
            <DocRow key={h.doc.id} doc={h.doc} hit={h} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CategoryView({ categoryId }: { categoryId: string }) {
  const nav = useNav();
  const cat = CATEGORIES.find((c) => c.id === categoryId);
  const all = useResolvedDocs();
  const docs = useMemo(() => all.filter((d) => d.category === categoryId), [all, categoryId]);

  if (!cat) {
    return (
      <div className="wk-doc">
        <div className="ev-empty">
          <div className="ev-empty__title">Unknown section</div>
          <div className="ev-empty__hint">That area doesn't exist in the wiki.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="wk-doc">
      <nav className="wk-crumb">
        <button type="button" onClick={() => nav.goHome()}>
          All areas
        </button>
        <span className="wk-crumb__sep">/</span>
        <span>{cat.name}</span>
      </nav>

      <header className="wk-hero">
        <div className="wk-eyebrow">
          {docs.length} document{docs.length === 1 ? '' : 's'}
        </div>
        <h1 className="wk-hero__title">{cat.name}</h1>
        <p className="wk-hero__sub">{cat.blurb}</p>
      </header>

      <div className="wk-list">
        {docs.map((d) => (
          <DocRow key={d.id} doc={d} />
        ))}
      </div>
    </div>
  );
}

/* ── Index table ─────────────────────────────────────────────────────────── */

type SortKey = 'n' | 'title' | 'area' | 'audience' | 'updated';

interface Column {
  key: SortKey;
  label: string;
  className?: string;
}

const COLUMNS: Column[] = [
  { key: 'n', label: '#' },
  { key: 'title', label: 'Procedure', className: 'wk-index__td-title' },
  { key: 'area', label: 'Area' },
  { key: 'audience', label: 'Audience' },
  { key: 'updated', label: 'Updated' },
];

function ProcedureIndex({ docs }: { docs: WikiDoc[] }) {
  const nav = useNav();
  // Registry order is the default: it already groups by area, which is how the
  // rail reads, so the first view of the table matches the navigation.
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'n', dir: 1 });

  const rows = useMemo(
    () =>
      docs.map((doc, i) => ({
        doc,
        n: i + 1,
        area: CATEGORY_NAME.get(doc.category) ?? '',
      })),
    [docs],
  );

  const sorted = useMemo(() => {
    const value = (r: (typeof rows)[number]) => {
      switch (sort.key) {
        case 'n':
          return r.n;
        case 'title':
          return r.doc.title.toLowerCase();
        case 'area':
          return r.area.toLowerCase();
        case 'audience':
          return r.doc.audience.toLowerCase();
        case 'updated':
          return r.doc.updated;
      }
    };
    return [...rows].sort((a, b) => {
      const av = value(a);
      const bv = value(b);
      if (av === bv) return a.n - b.n;
      return (av < bv ? -1 : 1) * sort.dir;
    });
  }, [rows, sort]);

  function toggle(key: SortKey) {
    setSort((s) => (s.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: 1 }));
  }

  return (
    <div className="wk-tablewrap">
      <table className="wk-index">
        <thead>
          <tr>
            {COLUMNS.map((c) => (
              <th
                key={c.key}
                onClick={() => toggle(c.key)}
                aria-sort={
                  sort.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined
                }
              >
                {c.label}
                {sort.key === c.key && (
                  <span className="wk-index__caret">{sort.dir === 1 ? '▲' : '▼'}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.doc.id} onClick={() => nav.goDoc(r.doc.id)}>
              <td className="wk-index__n">{r.n}</td>
              <td className="wk-index__td-title">
                <span className="wk-index__title">{r.doc.title}</span>
              </td>
              <td className="ev-td--muted">{r.area}</td>
              <td className="ev-td--muted">{r.doc.audience}</td>
              <td className="ev-td--muted">{formatDate(r.doc.updated)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Home ────────────────────────────────────────────────────────────────── */

export function HomeView() {
  const nav = useNav();
  const docs = useResolvedDocs();

  return (
    <div className="wk-doc wk-doc--wide">
      <header className="wk-hero">
        <div className="wk-eyebrow">Ecomvest · Internal</div>
        <h1 className="wk-hero__title">Standard operating procedures</h1>
        <p className="wk-hero__sub">
          {docs.length} procedures across {CATEGORIES.length} areas. Search reaches the calculators
          and checklists inside each one, not just the prose.
        </p>
      </header>

      <div className="wk-secheading">
        <h2 className="wk-secheading__t">By area</h2>
      </div>

      <div className="wk-rolegrid">
        {CATEGORIES.map((cat) => {
          const inArea = docs.filter((d) => d.category === cat.id);
          const Icon = CATEGORY_ICON[cat.id];
          return (
            <button
              type="button"
              className="wk-rolecard"
              data-cat={cat.id}
              key={cat.id}
              onClick={() => nav.goCategory(cat.id)}
            >
              <span className="wk-rolecard__top">
                <span className="wk-rolecard__ic">
                  <Icon size={16} />
                </span>
                <span className="wk-rolecard__name">{cat.name}</span>
                <span className="wk-rolecard__n">
                  {inArea.length}
                </span>
              </span>
              <span className="wk-rolecard__blurb">{cat.blurb}</span>
            </button>
          );
        })}
      </div>

      <div className="wk-secheading" style={{ marginTop: 'var(--ev-sp-10)' }}>
        <h2 className="wk-secheading__t">All procedures</h2>
        <span className="wk-secheading__hint">click a column to sort</span>
      </div>

      <ProcedureIndex docs={docs} />
    </div>
  );
}
