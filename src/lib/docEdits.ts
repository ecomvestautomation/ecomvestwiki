/**
 * SOP overrides: the layer between the markdown in the bundle and the page.
 *
 * The markdown in `src/content/` is the baseline — it ships in the bundle, it
 * has git history, and it is what renders when Firestore is unreachable.
 * `doc_edits/{docId}` holds overrides written outside the browser, and
 * `resolveDoc()` lays them over the baseline at read time.
 *
 * READ-ONLY from the client, and that is a consequence of removing sign-in: an
 * override records *who* changed a procedure, and with no accounts there is
 * nobody to record. The in-wiki editor is gone with it. The two remaining ways
 * to change an SOP:
 *
 *   1. Edit `src/content/*.md` and deploy. Reviewable, diffable, the default.
 *   2. Write `doc_edits/{docId}` from the Firebase console or the Admin SDK,
 *      which bypasses the rules. For a wording fix that cannot wait for a
 *      deploy.
 *
 * Overrides written either way still render here, so nothing already saved was
 * lost when the editor went.
 *
 * Shape of `doc_edits/{docId}`:
 *
 *   blocks:  { [blockKey]: markdown }        overrides for registry prose blocks
 *   extra:   { [id]: { id, title, md, order } }   appended sections
 *   meta:    { title?, summary?, audience?, owner?, status?, updated?, keywords? }
 *   stamps:  { [blockKey]: { by, at } }      who last touched each block
 *   updatedBy / updatedAt                     the document as a whole
 *
 * `doc_edits/{docId}/revisions` keeps the history of past wordings. It is also
 * read-only from here now; the editor was what appended to it.
 */
import { useMemo } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { useSharedSnapshot } from './useSharedSnapshot';
import { DOCS, DOC_BY_ID } from '../wiki/registry';
import type { Block, DocStatus, WikiDoc } from '../wiki/types';

/** Marks a block key as an appended section rather than a registry one. */
export const EXTRA_PREFIX = 'x:';

export interface EditStamp {
  by: string;
  at: Date | null;
}

export interface ExtraSection {
  id: string;
  title: string;
  md: string;
  /** Sort position. Creation time in millis — appended sections stay appended. */
  order: number;
}

/** The subset of document metadata an override may replace. */
export interface DocMetaPatch {
  title?: string;
  summary?: string;
  audience?: string;
  owner?: string;
  status?: DocStatus;
  updated?: string;
  keywords?: string[];
}

export interface DocEdit {
  docId: string;
  blocks: Record<string, string>;
  extra: Record<string, ExtraSection>;
  meta: DocMetaPatch;
  stamps: Record<string, EditStamp>;
  updatedBy: string;
  updatedAt: Date | null;
}

export type DocEditMap = Record<string, DocEdit>;

const NO_EDITS: DocEditMap = {};

/* ── Reading ─────────────────────────────────────────────────────────────── */

function asDate(v: unknown): Date | null {
  const ts = v as { toDate?: () => Date } | undefined;
  return ts?.toDate ? ts.toDate() : null;
}

function asString(v: unknown): string | undefined {
  return typeof v === 'string' && v.length > 0 ? v : undefined;
}

const STATUSES: DocStatus[] = ['live', 'review', 'draft'];

/**
 * Every field is re-validated on the way in. This document is hand-written from
 * the console or by a script, so "something odd got saved" is a real case, and a
 * malformed field must degrade to the baseline rather than break the page.
 */
function parseEdit(docId: string, raw: Record<string, unknown>): DocEdit {
  const blocks: Record<string, string> = {};
  const rawBlocks = (raw.blocks ?? {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(rawBlocks)) {
    if (typeof v === 'string') blocks[k] = v;
  }

  const extra: Record<string, ExtraSection> = {};
  const rawExtra = (raw.extra ?? {}) as Record<string, unknown>;
  for (const [id, v] of Object.entries(rawExtra)) {
    const e = (v ?? {}) as Record<string, unknown>;
    if (typeof e.md !== 'string') continue;
    extra[id] = {
      id,
      title: asString(e.title) ?? 'Untitled section',
      md: e.md,
      order: typeof e.order === 'number' ? e.order : 0,
    };
  }

  const rawMeta = (raw.meta ?? {}) as Record<string, unknown>;
  const status = rawMeta.status;
  const keywords = rawMeta.keywords;
  const meta: DocMetaPatch = {
    title: asString(rawMeta.title),
    summary: asString(rawMeta.summary),
    audience: asString(rawMeta.audience),
    owner: asString(rawMeta.owner),
    status: STATUSES.includes(status as DocStatus) ? (status as DocStatus) : undefined,
    updated: asString(rawMeta.updated),
    keywords: Array.isArray(keywords)
      ? keywords.filter((k): k is string => typeof k === 'string')
      : undefined,
  };

  const stamps: Record<string, EditStamp> = {};
  const rawStamps = (raw.stamps ?? {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(rawStamps)) {
    const s = (v ?? {}) as Record<string, unknown>;
    stamps[k] = { by: asString(s.by) ?? '', at: asDate(s.at) };
  }

  return {
    docId,
    blocks,
    extra,
    meta,
    stamps,
    updatedBy: asString(raw.updatedBy) ?? '',
    updatedAt: asDate(raw.updatedAt),
  };
}

/** Module-level so the shared registry keeps one listener across remounts. */
function startDocEditsListener(emit: (data: DocEditMap) => void, fail: () => void) {
  return onSnapshot(
    collection(db, 'doc_edits'),
    (snap) => {
      const next: DocEditMap = {};
      for (const d of snap.docs) next[d.id] = parseEdit(d.id, d.data() as Record<string, unknown>);
      emit(next);
    },
    fail,
  );
}

/**
 * Live overrides for every document. One listener for the whole app — the
 * collection has one small document per SOP, so a collection-wide subscription
 * is cheaper than fourteen document ones and keeps the rail, home index, search
 * and ⌘K consistent with the page you are reading.
 */
export function useDocEdits(): { edits: DocEditMap; loading: boolean; offline: boolean } {
  const snap = useSharedSnapshot<DocEditMap>('doc_edits', startDocEditsListener);
  return {
    edits: snap.status === 'ready' ? snap.data : NO_EDITS,
    loading: snap.status === 'loading',
    offline: snap.status === 'error',
  };
}

/* ── Layering ────────────────────────────────────────────────────────────── */

function hasAnything(edit: DocEdit): boolean {
  return (
    Object.keys(edit.blocks).length > 0 ||
    Object.keys(edit.extra).length > 0 ||
    Object.values(edit.meta).some((v) => v !== undefined)
  );
}

/**
 * The baseline document with its overrides applied. Returns the input object
 * unchanged when there is nothing to apply, so identity checks stay cheap and
 * the search index is not rebuilt for nothing.
 */
export function resolveDoc(base: WikiDoc, edit: DocEdit | undefined | null): WikiDoc {
  if (!edit || !hasAnything(edit)) return base;

  const blocks: Block[] = base.blocks.map((b) => {
    if (b.kind !== 'md') return b;
    const override = edit.blocks[b.key];
    return override === undefined ? b : { ...b, src: override };
  });

  for (const x of Object.values(edit.extra).sort((a, b) => a.order - b.order)) {
    blocks.push({
      kind: 'md',
      key: EXTRA_PREFIX + x.id,
      src: x.md,
      section: { title: x.title },
    });
  }

  const m = edit.meta;
  return {
    ...base,
    title: m.title ?? base.title,
    summary: m.summary ?? base.summary,
    audience: m.audience ?? base.audience,
    owner: m.owner ?? base.owner,
    status: m.status ?? base.status,
    updated: m.updated ?? base.updated,
    keywords: m.keywords ?? base.keywords,
    blocks,
  };
}

/** Every document, overrides applied. Stable across renders until edits change. */
export function useResolvedDocs(): WikiDoc[] {
  const { edits } = useDocEdits();
  return useMemo(() => DOCS.map((d) => resolveDoc(d, edits[d.id])), [edits]);
}

export function useResolvedDoc(docId: string | null | undefined): WikiDoc | undefined {
  const { edits } = useDocEdits();
  return useMemo(() => {
    if (!docId) return undefined;
    const base = DOC_BY_ID.get(docId);
    return base ? resolveDoc(base, edits[docId]) : undefined;
  }, [docId, edits]);
}

export function useDocEdit(docId: string): DocEdit | undefined {
  const { edits } = useDocEdits();
  return edits[docId];
}

/**
 * Human-readable form of an author address, for the "last edited by" line on a
 * document that carries an override. Stamps predate the sign-in being removed,
 * so they still hold real addresses: `mehdi@ecomvest.io` renders as `mehdi`.
 */
export function shortName(email: string | null | undefined): string {
  if (!email) return 'someone';
  const at = email.lastIndexOf('@');
  return at < 1 ? email : email.slice(0, at);
}
