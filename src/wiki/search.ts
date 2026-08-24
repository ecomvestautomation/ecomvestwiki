/**
 * Client-side search.
 *
 * Everything is already in the bundle, so there is no index to fetch and no
 * server to query — the whole corpus is searched on every keystroke. That holds
 * comfortably at this size and well beyond it: the index below is a few hundred
 * kilobytes of plain text.
 *
 * The wiki is search-first by design (PLAN §3). The separate domain solves
 * *dashboard* clutter; it does nothing about *wiki* volume, and volume is what
 * decides whether anyone uses it.
 */
import { WIDGETS } from '../widgets';
import { DOCS } from './registry';
import { CATEGORIES, type WikiDoc } from './types';

const CATEGORY_NAME = new Map(CATEGORIES.map((c) => [c.id, c.name]));

/** Strips markdown syntax so a query matches words, not asterisks. */
function plain(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[>#\-*|]+/gm, ' ')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface IndexEntry {
  doc: WikiDoc;
  categoryName: string;
  /** Everything searchable, lower-cased. */
  haystack: string;
  /** Readable body text, original case, for building snippets. */
  body: string;
}

function buildIndex(docs: WikiDoc[]): IndexEntry[] {
  return docs.map((doc) => {
    const prose = doc.blocks
      .filter((b): b is Extract<typeof b, { kind: 'md' }> => b.kind === 'md')
      .map((b) => plain(b.src))
      .join(' ');

    const widgetText = doc.blocks
      .filter((b): b is Extract<typeof b, { kind: 'widget' }> => b.kind === 'widget')
      .map((b) => WIDGETS[b.id].search)
      .join(' ');

    const sections = doc.blocks
      .map((b) => b.section?.title ?? '')
      .filter(Boolean)
      .join(' ');

    const categoryName = CATEGORY_NAME.get(doc.category) ?? '';
    const body = `${prose} ${widgetText}`;

    return {
      doc,
      categoryName,
      body,
      haystack: [
        doc.title,
        doc.summary,
        doc.audience,
        doc.owner,
        categoryName,
        (doc.keywords ?? []).join(' '),
        sections,
        body,
      ]
        .join('  ')
        .toLowerCase(),
    };
  });
}

/**
 * The index is built once per distinct document array and cached by identity.
 *
 * The corpus is no longer fixed at build time: prose can be edited in the
 * browser (lib/docEdits.ts), and an author who saves a paragraph must be able to
 * find it a second later. `useResolvedDocs()` hands back a memoised array that
 * changes only when an edit lands, so caching on identity rebuilds exactly then
 * and never on a keystroke.
 */
let cached: { docs: WikiDoc[]; index: IndexEntry[] } | null = null;

function indexFor(docs: WikiDoc[]): IndexEntry[] {
  if (cached && cached.docs === docs) return cached.index;
  cached = { docs, index: buildIndex(docs) };
  return cached.index;
}

export interface SearchHit {
  doc: WikiDoc;
  categoryName: string;
  score: number;
  /** Highlighted excerpt around the first body match, or null. */
  snippet: { text: string; markAt: [number, number] } | null;
}

/**
 * Scores by where a term matches, not just whether it does: a title hit
 * outranks a body hit, and matching every term outranks matching one.
 */
export function search(rawQuery: string, limit = 30, docs: WikiDoc[] = DOCS): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (q.length < 2) return [];

  const terms = q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];

  for (const entry of indexFor(docs)) {
    const title = entry.doc.title.toLowerCase();
    const summary = entry.doc.summary.toLowerCase();
    const keywords = (entry.doc.keywords ?? []).join(' ').toLowerCase();

    let score = 0;
    let matchedAll = true;

    for (const t of terms) {
      let termScore = 0;
      if (title.startsWith(t)) termScore += 60;
      else if (title.includes(t)) termScore += 40;
      if (keywords.includes(t)) termScore += 22;
      if (summary.includes(t)) termScore += 14;
      if (entry.categoryName.toLowerCase().includes(t)) termScore += 8;
      if (termScore === 0 && entry.haystack.includes(t)) termScore += 5;
      if (termScore === 0) matchedAll = false;
      score += termScore;
    }

    // Requiring every term keeps two-word queries precise; without it,
    // "stripe appeal" returns every document mentioning "appeal".
    if (!matchedAll || score === 0) continue;

    hits.push({
      doc: entry.doc,
      categoryName: entry.categoryName,
      score,
      snippet: buildSnippet(entry.body, terms),
    });
  }

  return hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title)).slice(0, limit);
}

function buildSnippet(body: string, terms: string[]) {
  const lower = body.toLowerCase();
  let at = -1;
  let hitTerm = '';
  for (const t of terms) {
    const i = lower.indexOf(t);
    if (i !== -1 && (at === -1 || i < at)) {
      at = i;
      hitTerm = t;
    }
  }
  if (at === -1) return null;

  const before = 70;
  const after = 130;
  let start = Math.max(0, at - before);
  let end = Math.min(body.length, at + hitTerm.length + after);

  // Snap to word boundaries so the excerpt doesn't start mid-word.
  if (start > 0) {
    const sp = body.indexOf(' ', start);
    if (sp !== -1 && sp < at) start = sp + 1;
  }
  if (end < body.length) {
    const sp = body.lastIndexOf(' ', end);
    if (sp > at + hitTerm.length) end = sp;
  }

  const prefix = start > 0 ? '…' : '';
  const suffix = end < body.length ? '…' : '';
  const text = `${prefix}${body.slice(start, end)}${suffix}`;
  const markStart = at - start + prefix.length;

  return { text, markAt: [markStart, markStart + hitTerm.length] as [number, number] };
}
