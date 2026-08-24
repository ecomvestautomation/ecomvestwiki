/**
 * Product evaluation & deactivation — the live spend-threshold calculator plus
 * the secondary indicators and the keep/remove decision.
 *
 * Ported from product-evaluation-sop_updated.html. That file had a live defect:
 * the "Key principle" block carried a stray `</div>` and never applied its
 * `.principle` class, so the text rendered unstyled and closed the page wrapper
 * early (PLAN §2.1 item 1). Here that content is a proper callout in the
 * closing markdown, and the dead CSS is gone.
 */
import { useState } from 'react';
import { Collapsible, Segmented } from './primitives';
import { Rich, stripMarkup } from './Rich';
import { IconCheck, IconBan } from '../ui/icons';

type Tier = '2' | '1' | '0.5';

const TIERS: { value: Tier; label: string; desc: string }[] = [
  { value: '2', label: '< 3,000 SKUs', desc: 'Less than 3,000 SKUs' },
  { value: '1', label: '3,000–15,000 SKUs', desc: '3,000–15,000 SKUs' },
  { value: '0.5', label: '> 15,000 SKUs', desc: 'More than 15,000 SKUs' },
];

export function SpendThreshold() {
  const [tier, setTier] = useState<Tier | null>(null);
  const [price, setPrice] = useState('');

  const chosen = TIERS.find((t) => t.value === tier);
  const mult = tier ? Number(tier) : null;
  const p = Number.parseFloat(price);
  const validPrice = Number.isFinite(p) && p > 0;
  const allowance = mult !== null && validPrice ? Math.round(mult * p * 100) / 100 : null;

  return (
    <div className="wk-panel">
      <p className="wk-panel__lead">
        The preferred signal for removal is <strong>ad spend</strong>. These thresholds are the spend
        to allow <em>before</em> expecting a first sale, shared by Marketing Storm c/ Daniel.
      </p>

      <div style={{ marginBottom: 'var(--ev-sp-4)' }}>
        <Segmented
          label="Store size, by SKU count"
          options={TIERS.map((t) => ({ value: t.value, label: t.label }))}
          value={tier}
          onChange={setTier}
        />
      </div>

      <div className="wk-field" style={{ maxWidth: 260 }}>
        <label className="wk-field__label" htmlFor="pe-price">
          Optional — product selling price
        </label>
        <input
          id="pe-price"
          className="ev-input"
          type="number"
          min="0"
          step="1"
          inputMode="decimal"
          placeholder="e.g. 40"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </div>

      {chosen && mult !== null ? (
        <div className="wk-verdict wk-verdict--ok">
          <div className="wk-verdict__big">{mult}× the product's selling price</div>
          <div className="wk-verdict__note">
            {chosen.desc} — allow up to this spend before expecting the first sale.
          </div>
          {allowance !== null && (
            <div className="wk-verdict__rows">
              <div className="wk-verdict__row">
                At a selling price of {p}, allow up to <strong>{allowance}</strong> in ad spend before
                removal becomes a candidate — with no sales.
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="wk-verdict">Pick a store size to see its spend threshold.</div>
      )}

      <p className="wk-note">
        If a product reaches its spend threshold with <strong>no sales</strong>, it becomes a
        candidate for removal. The reporting tool shows product-level sessions from Google or Meta —
        not spend directly, but an indication the product was advertised and got paid traffic.
      </p>
    </div>
  );
}

export const spendThresholdSearchText =
  'spend threshold checker calculator SKU count multiplier 2x 1x 0.5x selling price ad spend before first sale Marketing Storm Daniel high volume store removal candidate';

/* ── Secondary indicators ────────────────────────────────────────────────── */

const CRITERIA = [
  {
    title: 'Add-to-carts (ATCs)',
    tagline: 'Benchmark: ~5 ATCs ≈ 1 sale',
    body: `A general benchmark is roughly **5 add-to-carts ≈ 1 sale**.

**No ATCs and no sales** — the product likely has weak customer demand, and is a candidate for removal.

**Multiple ATCs but no sales** — the product is attracting interest. Investigate pricing, checkout experience, shipping costs, trust signals, or other conversion barriers **before** removing it.`,
  },
  {
    title: 'Paid traffic signal',
    tagline: 'Reporting tool — sessions from Google / Meta',
    body: `Product-level metrics in the reporting tool show **only sessions originating from Google or Meta**. This is not a direct measure of spend, but it indicates the product has been advertised and has received paid traffic — useful when exact spend isn't to hand.`,
  },
  {
    title: 'Not time-based',
    tagline: 'Exposure matters, not age',
    body: `Removal is judged on **advertising performance**, not how long a product has been live. A product live for weeks with little paid exposure is not a removal candidate; a product that hit its spend threshold in days with no conversion is.`,
  },
];

export function EvaluationCriteria() {
  return (
    <div>
      {CRITERIA.map((c) => (
        <Collapsible
          key={c.title}
          className="wk-stage"
          headClassName="wk-stage__head"
          bodyClassName="wk-stage__body"
          head={
            <span className="wk-stage__meta">
              <span className="wk-stage__title">{c.title}</span>
              <span className="wk-stage__goal">{c.tagline}</span>
            </span>
          }
        >
          <div className="wk-bacard__body" style={{ padding: 'var(--ev-sp-3) 0 0' }}>
            {c.body.split(/\n{2,}/).map((para, i) => (
              <p key={i} style={{ marginBottom: 'var(--ev-sp-3)' }}>
                <Rich text={para} />
              </p>
            ))}
          </div>
        </Collapsible>
      ))}
    </div>
  );
}

export const evaluationCriteriaSearchText = [
  'secondary indicators add to carts ATC benchmark paid traffic signal sessions not time based exposure',
  ...CRITERIA.map((c) => `${c.title} ${c.tagline} ${stripMarkup(c.body)}`),
].join(' ');

/* ── Keep vs remove ──────────────────────────────────────────────────────── */

const KEEP = [
  'It has generated sales',
  "It hasn't yet had enough ad exposure",
  'It has meaningful engagement — ATCs or initiated checkouts — despite no sales',
];

const REMOVE = [
  'It has generated no sales',
  'It has had sufficient ad exposure per the spend thresholds',
  'It shows little to no customer engagement',
];

export function KeepRemove() {
  return (
    <div className="wk-dodont">
      <div className="wk-dd wk-dd--do" style={{ flexDirection: 'column', gap: 'var(--ev-sp-3)' }}>
        <div style={{ display: 'flex', gap: 'var(--ev-sp-2)', alignItems: 'center' }}>
          <span className="wk-dd__ic">
            <IconCheck size={15} />
          </span>
          <strong>Keep the product if</strong>
        </div>
        <ul style={{ paddingLeft: '1.2em', margin: 0 }}>
          {KEEP.map((k) => (
            <li key={k} style={{ marginBottom: 4 }}>
              {k}
            </li>
          ))}
        </ul>
      </div>
      <div className="wk-dd wk-dd--dont" style={{ flexDirection: 'column', gap: 'var(--ev-sp-3)' }}>
        <div style={{ display: 'flex', gap: 'var(--ev-sp-2)', alignItems: 'center' }}>
          <span className="wk-dd__ic">
            <IconBan size={15} />
          </span>
          <strong>Consider removing if</strong>
        </div>
        <ul style={{ paddingLeft: '1.2em', margin: 0 }}>
          {REMOVE.map((r) => (
            <li key={r} style={{ marginBottom: 4 }}>
              {r}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const keepRemoveSearchText = `keep or remove decision ${KEEP.join(' ')} ${REMOVE.join(' ')}`;
