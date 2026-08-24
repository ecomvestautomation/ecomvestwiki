/**
 * The document model.
 *
 * A document is an ordered list of blocks, each either a markdown file or a
 * named widget. This avoids inventing a custom markdown directive syntax while
 * still allowing a live calculator to sit mid-page (PLAN §5.1).
 *
 * Metadata lives here in TypeScript rather than in markdown frontmatter, so
 * there is no `gray-matter`, no `js-yaml`, and the compiler catches a malformed
 * entry at build time instead of the reader finding it at runtime.
 */

export type CategoryId =
  | 'product'
  | 'supply'
  | 'cs'
  | 'growth'
  | 'investor'
  | 'assets'
  | 'payments'
  | 'meta';

export interface Category {
  id: CategoryId;
  /** Role name, as the team says it out loud. */
  name: string;
  blurb: string;
}

/** Ordered — this is the rail order and the home-page order. */
export const CATEGORIES: Category[] = [
  { id: 'product', name: 'Product Management', blurb: 'Research, uploading, listing and product evaluation.' },
  { id: 'supply', name: 'Supply Chain & Ops', blurb: 'Quotes, fulfilment, open orders and the Service Points flow.' },
  { id: 'cs', name: 'Customer Service', blurb: 'Alert handling, refunds, and disputes — from a first inquiry to a chargeback.' },
  { id: 'growth', name: 'Growth & GMC', blurb: 'Merchant Center launch, catalog policy and suspension recovery.' },
  { id: 'investor', name: 'Investor Onboarding', blurb: 'Payment accounts and evidence packs for investor entities.' },
  { id: 'assets', name: 'Asset Management', blurb: 'Store fact-sheets, the knowledge transfer we take from a seller on the way in, and the financial handover we give a buyer on the way out.' },
  { id: 'payments', name: 'Payments Playbook', blurb: 'Gateway availability by entity, shopper payment methods by market, and the planner that joins the two.' },
  { id: 'meta', name: 'Reference', blurb: 'Shared operating numbers, and the board for requesting new SOPs.' },
];

export type DocStatus = 'live' | 'review' | 'draft';

export type Block =
  /**
   * `key` is the stable identity of a prose block: it is what an in-wiki edit is
   * filed under in Firestore (`doc_edits/{docId}.blocks[key]`). It must never be
   * the array index — reordering or inserting a block would silently re-point
   * every saved edit at the wrong prose. Convention is the content filename
   * without its extension, which is already unique.
   *
   * Keys beginning `x:` are reserved for sections added from the editor at
   * runtime; see EXTRA_PREFIX in lib/docEdits.ts.
   */
  | { kind: 'md'; key: string; src: string; section?: Section }
  | { kind: 'widget'; id: WidgetId; section?: Section };

export interface Section {
  /** Short ordinal shown before the title, e.g. "01". Optional. */
  n?: string;
  title: string;
  /** Right-aligned affordance hint, e.g. "tap to filter". */
  hint?: string;
}

export interface WikiDoc {
  id: string;
  title: string;
  /** One or two sentences. Shown on the doc, in search results, and in ⌘K. */
  summary: string;
  category: CategoryId;
  audience: string;
  owner: string;
  /** ISO yyyy-mm-dd. Rendered prominently — an SOP with no visible freshness
   *  date gets silently distrusted (PLAN §3). */
  updated: string;
  status: DocStatus;
  /** Extra search terms that don't appear in the prose (synonyms, tool names). */
  keywords?: string[];
  /** Opt out of the 820px reading column for wide comparison widgets. */
  wide?: boolean;
  /** Provenance: the file in docs/sops/_source/ this was ported from. */
  source?: string;
  blocks: Block[];
}

/**
 * Every interactive widget preserved from the source HTML, plus the two new
 * registers. Adding a widget means adding to this union AND to the map in
 * widgets/index.tsx — the compiler enforces both.
 */
export type WidgetId =
  // Investor onboarding
  | 'paypal-setup'
  | 'stripe-steps'
  // Growth & GMC
  | 'gmc-foundation'
  | 'payment-matcher'
  | 'gmc-timeline'
  | 'gate-timers'
  | 'gmc-stages'
  | 'risk-register'
  | 'catalog-audit-prompt'
  | 'gmc-diagnosis'
  | 'gmc-appeal-paths'
  | 'gmc-evidence'
  | 'tpl-appeal'
  | 'tpl-message'
  | 'tpl-generators'
  | 'tpl-pages'
  // Product management
  | 'listing-flow'
  | 'spend-threshold'
  | 'evaluation-criteria'
  | 'keep-remove'
  | 'price-new-flow'
  | 'price-vs-competitor'
  | 'backlog-daily'
  | 'backlog-weekly'
  | 'atc-decision'
  | 'meta-testing-timeline'
  // Supply chain
  | 'order-deadline'
  | 'order-triage-steps'
  | 'before-after'
  | 'refund-hq-pipeline'
  | 'refund-hq-response'
  // Customer service
  | 'refund-alert-flows'
  | 'dispute-definitions'
  | 'dispute-kill-lines'
  | 'dispute-response'
  | 'dispute-processor'
  | 'dispute-prevention'
  | 'dispute-health-rates'
  | 'dispute-health-actions'
  // Asset management
  | 'factsheet-prompt'
  | 'factsheet-lifecycle'
  | 'factsheet-sheet'
  | 'handover-setup'
  | 'handover-roles'
  | 'handover-meetings'
  | 'handover-rules'
  | 'handover-topics'
  | 'handover-knowledge-doc'
  | 'handover-buyer-ready'
  | 'handover-payout-cutover'
  | 'handover-financial-steps'
  | 'handover-financial-checklist'
  // Payments playbook
  | 'payment-gateway-map'
  | 'payment-methods-globe'
  | 'payment-coverage-planner'
  // Reference
  | 'reference-facts'
  | 'sop-requests';

/** Days a document may age before the reader is warned it needs a review. */
export const STALE_AFTER_DAYS = 120;

export function isStale(updated: string, today = new Date()): boolean {
  const then = new Date(`${updated}T00:00:00`);
  if (Number.isNaN(then.getTime())) return false;
  const days = (today.getTime() - then.getTime()) / 86_400_000;
  return days > STALE_AFTER_DAYS;
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const STATUS_LABEL: Record<DocStatus, string> = {
  live: 'Live',
  review: 'Needs review',
  draft: 'Draft',
};

export const STATUS_VARIANT: Record<DocStatus, string> = {
  live: 'ev-badge--success',
  review: 'ev-badge--warning',
  draft: 'ev-badge--neutral',
};
