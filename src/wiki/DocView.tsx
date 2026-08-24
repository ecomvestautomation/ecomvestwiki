/**
 * One document: header, meta strip, then the ordered blocks.
 *
 * Read-only. There is no in-page editing since the wiki stopped having accounts
 * — the wording of a procedure is changed in `src/content/*.md` and deployed
 * (see lib/docEdits.ts). What renders here is the bundled markdown with any
 * stored override laid over it.
 */
import { useEffect, useState } from 'react';
import { Markdown } from './Markdown';
import { WIDGETS } from '../widgets';
import { useNav } from './nav';
import { docsInCategory } from './registry';
import { useProgressData } from '../lib/useProgress';
import { shortName, useDocEdit } from '../lib/docEdits';
import {
  CATEGORIES,
  STATUS_LABEL,
  STATUS_VARIANT,
  formatDate,
  isStale,
  type WikiDoc,
} from './types';
import { IconAlert, IconCheck, IconLink, IconPrint } from '../ui/icons';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const CATEGORY_NAME = new Map(CATEGORIES.map((c) => [c.id, c.name]));

export function DocView({ doc, anchor }: { doc: WikiDoc; anchor?: string }) {
  const nav = useNav();
  const { status } = useProgressData();
  const edit = useDocEdit(doc.id);

  // Scroll to the top on document change, or to the requested anchor. The
  // anchor path is what makes a Slack alert able to land on the right section.
  useEffect(() => {
    if (anchor) {
      // Wait a frame so the section has been laid out.
      const id = requestAnimationFrame(() => {
        document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
      });
      return () => cancelAnimationFrame(id);
    }
    window.scrollTo({ top: 0 });
    return undefined;
  }, [doc.id, anchor]);

  const stale = isStale(doc.updated);
  const sections = doc.blocks.filter((b) => b.section);

  // Prev/next within the same area, so a long procedure ends with a way onward
  // instead of a dead stop.
  const siblings = docsInCategory(doc.category);
  const at = siblings.findIndex((d) => d.id === doc.id);
  const prev = at > 0 ? siblings[at - 1] : null;
  const next = at >= 0 && at < siblings.length - 1 ? siblings[at + 1] : null;

  return (
    <article className={`wk-doc ${doc.wide ? 'wk-doc--wide' : ''}`} data-cat={doc.category}>
      <nav className="wk-crumb wk-print-hide">
        <button type="button" onClick={() => nav.goHome()}>
          All areas
        </button>
        <span className="wk-crumb__sep">/</span>
        <button type="button" onClick={() => nav.goCategory(doc.category)}>
          {CATEGORY_NAME.get(doc.category)}
        </button>
      </nav>

      {/* No category eyebrow here — the breadcrumb above already names it, and
          saying it twice in two type styles is noise, not hierarchy. */}
      <header className="wk-dochead">
        <h1 className="wk-doctitle">{doc.title}</h1>
        <p className="wk-docsum">{doc.summary}</p>

        <div className="wk-meta">
          <div className="wk-meta__cell">
            <div className="wk-meta__k">Audience</div>
            <div className="wk-meta__v">{doc.audience}</div>
          </div>
          <div className="wk-meta__cell">
            <div className="wk-meta__k">Owner</div>
            <div className="wk-meta__v">{doc.owner}</div>
          </div>
          <div className="wk-meta__cell">
            <div className="wk-meta__k">Last updated</div>
            <div className="wk-meta__v">{formatDate(doc.updated)}</div>
          </div>
          <div className="wk-meta__cell">
            <div className="wk-meta__k">Status</div>
            <div className="wk-meta__v">
              <span className={`ev-badge ${STATUS_VARIANT[doc.status]}`}>
                {STATUS_LABEL[doc.status]}
              </span>
            </div>
          </div>
        </div>

        {stale && (
          <p className="wk-stale">
            <IconAlert size={13} />
            Last updated more than four months ago — worth a review before relying on it.
          </p>
        )}
      </header>

      {sections.length > 2 && (
        <nav className="wk-toc wk-print-hide" aria-label="On this page">
          <div className="wk-toc__title">On this page</div>
          <div className="wk-toc__list">
            {sections.map((b) => {
              const id = sectionId(b.section!.title);
              return (
                <a
                  className="wk-toc__link"
                  key={id}
                  href={`#/d/${doc.id}#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    nav.goDoc(doc.id, id);
                  }}
                >
                  {b.section!.n && <span className="wk-toc__n">{b.section!.n}</span>}
                  <span>{b.section!.title}</span>
                </a>
              );
            })}
          </div>
        </nav>
      )}

      {doc.blocks.map((block, i) => {
        // Bound to a local so the narrowing survives into the key expression.
        const mdKey = block.kind === 'md' ? block.key : null;
        const heading = block.section;
        return (
          <section className="wk-block" key={mdKey ?? `w-${block.kind === 'widget' ? block.id : i}`}>
            {heading && (
              <div className="wk-secheading">
                {heading.n && <span className="wk-secheading__n">{heading.n}</span>}
                <h2 className="wk-secheading__t" id={sectionId(heading.title)}>
                  {heading.title}
                </h2>
                <CopyAnchor docId={doc.id} anchor={sectionId(heading.title)} />
                {heading.hint && <span className="wk-secheading__hint">{heading.hint}</span>}
              </div>
            )}
            {block.kind === 'md' ? (
              <Markdown src={block.src} />
            ) : (
              <WidgetBlock id={block.id} label={block.section?.title} />
            )}
          </section>
        );
      })}

      {(prev || next) && (
        <nav className="wk-pager wk-print-hide" aria-label="Other procedures in this area">
          {prev && (
            <button type="button" className="wk-pager__link" onClick={() => nav.goDoc(prev.id)}>
              <span className="wk-pager__dir">← Previous</span>
              <span className="wk-pager__title">{prev.title}</span>
            </button>
          )}
          {next && (
            <button
              type="button"
              className="wk-pager__link wk-pager__link--next"
              onClick={() => nav.goDoc(next.id)}
            >
              <span className="wk-pager__dir">Next →</span>
              <span className="wk-pager__title">{next.title}</span>
            </button>
          )}
        </nav>
      )}

      <footer className="wk-docfoot">
        <button
          type="button"
          className="ev-btn ev-btn--sm ev-btn--secondary"
          onClick={() => window.print()}
        >
          <IconPrint size={14} />
          Print / save as PDF
        </button>
        <span className="wk-toolbar__spacer" />
        {status === 'saving' && <span className="wk-savestate">saving…</span>}
        {status === 'saved' && <span className="wk-savestate">progress saved</span>}
        {status === 'error' && <span className="wk-savestate">offline — progress buffered</span>}
        {edit?.updatedAt && (
          <span className="wk-savestate">
            edited here by {shortName(edit.updatedBy)} ·{' '}
            {edit.updatedAt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </span>
        )}
        {doc.source && <span className="wk-savestate">ported from {doc.source}</span>}
      </footer>

    </article>
  );
}

/**
 * Copies a deep link to this section. Serves the documented Slack workflow: the
 * alert should carry a link to the exact flow the person on duty needs, and that
 * only happens if getting the link takes one click.
 */
function CopyAnchor({ docId, anchor }: { docId: string; anchor: string }) {
  const [ok, setOk] = useState(false);

  async function copy() {
    const url = `${window.location.origin}${window.location.pathname}#/d/${docId}#${anchor}`;
    try {
      await navigator.clipboard.writeText(url);
      setOk(true);
      setTimeout(() => setOk(false), 1600);
    } catch {
      // Clipboard blocked (insecure context, permission). Put the link in the
      // address bar so it can still be copied by hand.
      window.location.hash = `/d/${docId}#${anchor}`;
    }
  }

  return (
    <button
      type="button"
      className={`wk-anchor wk-print-hide ${ok ? 'wk-anchor--ok' : ''}`}
      onClick={copy}
      title="Copy link to this section"
      aria-label="Copy link to this section"
    >
      {ok ? <IconCheck size={13} /> : <IconLink size={13} />}
    </button>
  );
}

/**
 * Each widget is isolated: the interactive parts talk to Firestore, the prose
 * doesn't, so a database problem must not cost the reader the procedure text
 * sitting either side of it.
 */
function WidgetBlock({ id, label }: { id: keyof typeof WIDGETS; label?: string }) {
  const { Component } = WIDGETS[id];
  return (
    <ErrorBoundary label={label ?? 'This section'}>
      <Component />
    </ErrorBoundary>
  );
}

/** Anchor id for a section heading. Kept in one place so the TOC and the
 *  heading can never disagree. */
export function sectionId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
