/**
 * Catalog risk register — severity-filtered findings from the GMC / Shopping
 * policy audit framework.
 */
import { useState } from 'react';
import { Collapsible, Snippets, type SnippetData } from './primitives';
import { Rich, stripMarkup } from './Rich';

type Sev = 'crit' | 'high' | 'med' | 'low';

interface Finding {
  sev: Sev;
  title: string;
  policy: string;
  desc: string;
  eg: string;
  fix: string;
}

const SEV_META: Record<Sev, { label: string; badge: string }> = {
  crit: { label: 'Critical', badge: 'ev-badge--danger' },
  high: { label: 'High', badge: 'ev-badge--warning' },
  med: { label: 'Medium', badge: 'ev-badge--info' },
  low: { label: 'Low', badge: 'ev-badge--success' },
};

const ORDER: Sev[] = ['crit', 'high', 'med', 'low'];

const FINDINGS: Finding[] = [
  {
    sev: 'crit',
    title: 'Active products showing zero or negative inventory',
    policy: 'Inaccurate availability',
    desc: 'Almost every active product is served as in-stock while inventory is zero or negative. This is an **account-level suspension risk**, not an item disapproval — a classic "inaccurate availability" / Misrepresentation trigger.',
    eg: 'Products marked active + in-stock with an on-hand quantity of 0 or below.',
    fix: 'Sync live inventory between Shopify and Merchant Center. Only serve items with real, positive stock; set out-of-stock items to unavailable rather than leaving them active.',
  },
  {
    sev: 'crit',
    title: 'Promotional text baked into product titles',
    policy: 'Promotional text in title',
    desc: 'Discount and offer language is embedded directly in most product titles. Google disapproves promo text in the title field across the catalogue — another broad Misrepresentation driver.',
    eg: '"50% OFF …", "1+1 Free", "[Last day discount]", "BUY 1 GET 1 FREE" inside the title.',
    fix: "Strip all promotional language from titles. Put the product's real descriptive name plus a style descriptor in the title; move any offer to a promotion or sale-price field, never the title.",
  },
  {
    sev: 'high',
    title: 'Animated-GIF or text-overlaid primary images',
    policy: 'Image quality / promotional overlay',
    desc: 'Primary images use animated GIFs or carry text and graphic overlays (badges, price stickers). Shopping wants a clean primary product image with no promotional overlay.',
    eg: 'Primary image is a looping GIF, or has a "SALE" burst or price badge burned in.',
    fix: 'Set a clean, static, overlay-free primary image for every product. Keep lifestyle and animated variants as secondary images only.',
  },
  {
    sev: 'high',
    title: 'Permanent scarcity / urgency wording',
    policy: 'Misrepresentation — false urgency',
    desc: 'Persistent "only X left" or countdown pressure that never resolves reads as manufactured urgency — a trust and misrepresentation negative we deliberately avoid.',
    eg: '"Only 2 left!" shown permanently regardless of real stock; always-on countdown timers.',
    fix: 'Remove countdown timers and fixed scarcity claims. If stock is genuinely low, let real inventory drive the message — never a static claim.',
  },
  {
    sev: 'med',
    title: 'Mixed-language feed content',
    policy: 'Feed localization',
    desc: 'The feed mixes languages inconsistently, which confuses the target-market match and reads as a poorly localized store.',
    eg: 'Some titles and descriptions in German, others in Dutch, within one target market.',
    fix: 'Pick one language per target market and make titles, descriptions and the feed consistent with it and with the storefront.',
  },
  {
    sev: 'med',
    title: 'Missing SKUs / GTINs and blank product types',
    policy: 'Feed data quality',
    desc: 'Identifiers and product-type / category fields are missing on many items, weakening the feed and risking item disapprovals and poor matching.',
    eg: 'Blank GTIN/MPN, empty product_type, no google_product_category.',
    fix: 'Populate GTIN/MPN (or set identifier_exists correctly), and fill product type and Google product category on every item.',
  },
  {
    sev: 'med',
    title: 'Unsubstantiated health / beauty claims',
    policy: 'Misrepresentation — unverified claims',
    desc: "Some listings make health or beauty claims that can't be substantiated — a Misrepresentation risk in regulated categories.",
    eg: '"cures", "clinically proven", or medical-benefit language without evidence.',
    fix: 'Remove or soften unverifiable claims; keep only factual, defensible product statements.',
  },
  {
    sev: 'low',
    title: "Non-product 'insurance' SKU with 100 price variants",
    policy: 'Feed hygiene / non-product listings',
    desc: "A generic add-on 'insurance' item exists with ~100 arbitrary price variants and large negative inventory. Service and add-on SKUs aren't valid retail products for Shopping and shouldn't be in the feed.",
    eg: '"Premium insurance" — 100 variants, prices like *3.95, inventory −3470.',
    fix: 'Exclude add-on / insurance / service SKUs from the Merchant Center feed via an excluded_destination rule or a custom-label filter.',
  },
];

export function RiskRegister() {
  const [filter, setFilter] = useState<Sev | null>(null);
  const counts = ORDER.reduce<Record<Sev, number>>(
    (acc, s) => ({ ...acc, [s]: FINDINGS.filter((f) => f.sev === s).length }),
    { crit: 0, high: 0, med: 0, low: 0 },
  );
  const shown = filter ? FINDINGS.filter((f) => f.sev === filter) : FINDINGS;

  return (
    <div>
      <div className="wk-sevgrid">
        {ORDER.map((s) => (
          <button
            type="button"
            key={s}
            className={`wk-sevtile wk-sev--${s} ${filter === s ? 'wk-sevtile--on' : ''}`}
            onClick={() => setFilter(filter === s ? null : s)}
            aria-pressed={filter === s}
          >
            <div className="wk-sevtile__n">{counts[s]}</div>
            <div className="wk-sevtile__l">{SEV_META[s].label}</div>
          </button>
        ))}
      </div>

      {filter && (
        <p className="wk-note wk-print-hide" style={{ marginTop: 0, marginBottom: 'var(--ev-sp-3)' }}>
          Showing {shown.length} {SEV_META[filter].label.toLowerCase()} finding
          {shown.length === 1 ? '' : 's'} —{' '}
          <button type="button" className="wk-task__link" onClick={() => setFilter(null)}>
            show all {FINDINGS.length}
          </button>
        </p>
      )}

      {shown.map((f) => (
        <Collapsible
          key={f.title}
          className="wk-finding"
          headClassName="wk-finding__head"
          bodyClassName="wk-finding__body"
          head={
            <>
              <span className={`ev-badge ${SEV_META[f.sev].badge}`}>{SEV_META[f.sev].label}</span>
              <span className="wk-finding__title">{f.title}</span>
              <span className="wk-finding__policy">{f.policy}</span>
            </>
          }
        >
          <div className="wk-kv">
            <div className="wk-kv__k">What it is</div>
            <div className="wk-kv__v">
              <Rich text={f.desc} />
            </div>
          </div>
          <div className="wk-kv">
            <div className="wk-kv__k">Example</div>
            <div className="wk-mono-block">{f.eg}</div>
          </div>
          <div className="wk-kv">
            <div className="wk-kv__k">Fix</div>
            <div className="wk-kv__v">
              <Rich text={f.fix} />
            </div>
          </div>
        </Collapsible>
      ))}
    </div>
  );
}

export const riskRegisterSearchText = [
  'catalog audit risk register severity critical high medium low GMC shopping policy',
  ...FINDINGS.map((f) => `${SEV_META[f.sev].label} ${f.title} ${f.policy} ${stripMarkup(f.desc)} ${f.eg} ${f.fix}`),
].join(' ');

/* ── The generator prompt ────────────────────────────────────────────────── */

const AUDIT_PROMPT: SnippetData[] = [
  {
    tag: 'prompt',
    title: 'Claude prompt — run a fresh catalog audit on a live store',
    desc: 'Connect the Shopify store first, then run this. Produces the same risk-scored register you see above, as a DOCX.',
    body: `Connect to [STORE] on Shopify and pull the ACTIVE products only
(paginate fully, or sample 250+ if violations are uniform across pages).
For each product check: title, images, price, description, inventory,
identifiers (GTIN/MPN), product type, availability.

Audit against Google Merchant Center / Shopping policy and produce a DOCX
risk register, sorted by severity, with an executive summary up top.

Score each finding Critical / High / Medium / Low. Flag especially:
- CRITICAL: active products with zero/negative inventory served in-stock
  (inaccurate availability); promotional text baked into titles.
- HIGH: animated-GIF or text-overlaid primary images; permanent scarcity
  wording.
- MEDIUM: mixed-language feed; missing SKU/GTIN or blank product type;
  unsubstantiated health/beauty claims.
- LOW: non-product add-on/'insurance' SKUs that shouldn't be in the feed.
- IMAGES: every product image must be unique, and NO image may be hotlinked
  from an external source — flag any image URL not hosted on the store's own
  domain/CDN (a reverse-image match to another live store is a misrep risk).

For each: the policy it breaches, a one-line description, 1-2 concrete
examples from the catalogue, and the exact fix. Note that findings which
recur across essentially every product are systemic (account-suspension
risk), not isolated item disapprovals. End with a remediation checklist.`,
  },
];

export function CatalogAuditPrompt() {
  return <Snippets items={AUDIT_PROMPT} />;
}

export const catalogAuditPromptSearchText =
  'Claude prompt generate fresh catalog audit live Shopify store DOCX risk register remediation checklist';
