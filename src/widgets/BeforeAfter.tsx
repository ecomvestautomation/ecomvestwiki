/**
 * Supply chain before / after. Nine paired rows, four of which changed.
 *
 * The paired boxes open together on purpose: the value of this document is the
 * comparison, so reading one side without the other is never what you want.
 */
import { useState } from 'react';
import { Rich, stripMarkup } from './Rich';
import { IconChevronRight } from '../ui/icons';

interface Row {
  n: number;
  title: string;
  changed: boolean;
  before: string;
  after: string;
}

const ROWS: Row[] = [
  {
    n: 1,
    title: 'Order comes in',
    changed: false,
    before: 'A customer places an order on a Service Points store — the trigger for fulfillment.',
    after: 'A customer places an order on a Service Points store — the trigger for fulfillment.',
  },
  {
    n: 2,
    title: 'Synced to Service Points',
    changed: false,
    before: 'The order syncs automatically from Shopify into the Service Points platform.',
    after: 'The order syncs automatically from Shopify into the Service Points platform.',
  },
  {
    n: 3,
    title: 'Quotation approval (COGS target)',
    changed: true,
    before:
      "Auto-approval ran on a COGS target — but ==the target was set wrong: COGS = 70%==, because we mistook COGS for the store's gross-profit-margin target.\n\nSo almost everything auto-approved, including products far outside our real margin. In practice we ended up approving **mostly manually**.",
    after:
      '==Fixed end of April.== Auto-approval target is now ==set correctly — e.g. COGS ≤ 30%== auto-approves; anything above goes to manual approval.\n\nAuto-approval now protects margin instead of undermining it. This COGS fix landed before the wider end-of-June overhaul.',
  },
  {
    n: 4,
    title: 'When quotes were approved',
    changed: true,
    before:
      'Because of the wrong target, quotes were approved manually and ==only once an order was placed== — done to avoid the huge workload from heavy product testing.\n\nResult: constant back-and-forth with Romy, suppliers, and the Ops team, and a large backlog.',
    after:
      "New products go to bidding and are ==quoted up front==, before they're buyable. Products without a valid quote stay Out Of Stock.\n\nResult: customers can't order ahead of the quote; far less firefighting.",
  },
  {
    n: 5,
    title: 'Processing & sourcing',
    changed: false,
    before:
      'Once approved, the order moves to **Processing**. Agents source from the manufacturer and prepare shipping within the quoted processing time; a tracking number is added and synced to Shopify.\n\nWhen approving manually you compare suppliers on fulfilment time, shipping time, and dispute rate — and can use the supplier chatbox for pictures and size guides.',
    after:
      'Once approved, the order moves to **Processing**. Agents source from the manufacturer and prepare shipping within the quoted processing time; a tracking number is added and synced to Shopify.\n\nWhen approving manually you compare suppliers on fulfilment time, shipping time, and dispute rate — and can use the supplier chatbox for pictures and size guides.',
  },
  {
    n: 6,
    title: 'Shipped & in transit',
    changed: false,
    before:
      'Package ships and is on the move. The customer is notified at every step via the **17TRACK** plugin, each an email: information received, in transit, arrived in your country, out for delivery, delivered, and any issue.\n\n**CNY period:** an automated apology flow at 24h / 48h / 72h with a coupon code for the delay. Customers can always track via the confirmation email or the website.',
    after:
      'Package ships and is on the move. The customer is notified at every step via the **17TRACK** plugin, each an email: information received, in transit, arrived in your country, out for delivery, delivered, and any issue.\n\n**CNY period:** an automated apology flow at 24h / 48h / 72h with a coupon code for the delay. Customers can always track via the confirmation email or the website.',
  },
  {
    n: 7,
    title: 'Delivered & returns policy',
    changed: false,
    before:
      "Order delivered; customer gets the final notification.\n\n**Once shipped, orders can't be cancelled** (website policy). Customers can still return for a refund but must ship back to China. Since that's expensive, CS avoids full returns via discount codes, store credit, or partial refunds where the customer keeps the product — we absorb a small cost and avoid a full refund plus return shipping.",
    after:
      "Order delivered; customer gets the final notification.\n\n**Once shipped, orders can't be cancelled** (website policy). Customers can still return for a refund but must ship back to China. Since that's expensive, CS avoids full returns via discount codes, store credit, or partial refunds where the customer keeps the product — we absorb a small cost and avoid a full refund plus return shipping.",
  },
  {
    n: 8,
    title: 'Cancellations (PayPal / Klarna)',
    changed: true,
    before:
      '==No 48h cancellation rule.== Unfulfillable orders were left sitting open. CS handled them, but usually no agreement was reached, so the order was simply **closed after 180 days** per the open-orders closing flow.',
    after:
      "A ==48h cancellation rule== applies to critical stores and methods (Vivo, Opulent — PayPal / Klarna): if there's no customer answer, refund within **48h MAX**.",
  },
  {
    n: 9,
    title: 'Chargeback / return refunds from suppliers',
    changed: true,
    before: 'Supplier refunds on chargebacks and returns were pursued ==only when CS requested it==.',
    after:
      'Still triggered by CS, **plus** the Supply Chain / Ops team now ==proactively requests these refunds== from suppliers on SP.',
  },
];

function Card({ side, row, open, onToggle }: { side: 'before' | 'after'; row: Row; open: boolean; onToggle: () => void }) {
  const body = side === 'before' ? row.before : row.after;
  return (
    <div className={`wk-bacard wk-bacard--${side}`}>
      <button type="button" className="wk-bacard__head" onClick={onToggle} aria-expanded={open}>
        <span className="wk-bacard__n">{row.n}</span>
        <span className="wk-bacard__title">{row.title}</span>
        <span className={`ev-badge ${row.changed ? 'ev-badge--warning' : 'ev-badge--neutral'}`}>
          {row.changed ? 'Changed' : 'Same'}
        </span>
        <IconChevronRight className={`wk-chev ${open ? 'wk-chev--open' : ''}`} size={14} />
      </button>
      {open && (
        <div className="wk-bacard__body">
          {body.split(/\n{2,}/).map((para, i) => (
            <p key={i} style={{ marginBottom: 'var(--ev-sp-2)' }}>
              <Rich text={para} />
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export function BeforeAfter() {
  const [open, setOpen] = useState<Record<number, boolean>>({ 3: true, 4: true });
  const [diffOnly, setDiffOnly] = useState(false);

  const rows = diffOnly ? ROWS.filter((r) => r.changed) : ROWS;
  const allOpen = rows.every((r) => open[r.n]);

  function toggleRow(n: number) {
    setOpen((o) => ({ ...o, [n]: !o[n] }));
  }

  return (
    <div>
      <div className="wk-toolbar wk-print-hide">
        <button
          type="button"
          className="ev-btn ev-btn--sm ev-btn--secondary"
          onClick={() => {
            const next: Record<number, boolean> = {};
            for (const r of ROWS) next[r.n] = !allOpen;
            setOpen(next);
          }}
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
        <button
          type="button"
          className={`ev-btn ev-btn--sm ${diffOnly ? 'ev-btn--primary' : 'ev-btn--secondary'}`}
          onClick={() => setDiffOnly((v) => !v)}
        >
          {diffOnly ? 'Show all 9 steps' : 'Show changes only'}
        </button>
        <span className="wk-toolbar__spacer" />
        <span className="wk-savestate">
          {ROWS.filter((r) => r.changed).length} of {ROWS.length} steps changed
        </span>
      </div>

      <div className="wk-ba__heads">
        <div className="wk-ba__h wk-ba__h--before">
          Before<small>up to end of June</small>
        </div>
        <div className="wk-ba__h wk-ba__h--after">
          After<small>current SOP</small>
        </div>
      </div>

      <div className="wk-ba__rows">
        {rows.map((r) => (
          <div className="wk-ba__row" key={r.n}>
            {r.changed && (
              <span className="wk-ba__diffmark" aria-label="changed between versions">
                ≠
              </span>
            )}
            {/* The pair opens together — the comparison is the point. */}
            <Card side="before" row={r} open={!!open[r.n]} onToggle={() => toggleRow(r.n)} />
            <Card side="after" row={r} open={!!open[r.n]} onToggle={() => toggleRow(r.n)} />
          </div>
        ))}
      </div>
    </div>
  );
}

export const beforeAfterSearchText = [
  'supply chain before after Service Points order fulfillment COGS target quotation approval 48h cancellation chargeback supplier refunds 17TRACK CNY',
  ...ROWS.map((r) => `${r.n} ${r.title} ${r.changed ? 'changed' : 'same'} ${stripMarkup(r.before)} ${stripMarkup(r.after)}`),
].join(' ');
