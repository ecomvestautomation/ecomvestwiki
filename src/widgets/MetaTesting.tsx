/**
 * Product testing on Meta — the agreed day-based testing timeline.
 *
 * Ported from docs/sop_product_testing_meta.html. Five stages, each with a
 * working-day window, named owners and an exit check; stage 3 carries the
 * per-product go/hold gate. Days count from kickoff (Day 1), not fixed dates.
 */
import { Rich, stripMarkup } from './Rich';
import type { RuleTone } from './primitives';

interface Stage {
  days: string;
  span: string;
  title: string;
  body: string;
  owners: { tone: RuleTone; label: string }[];
  /** Exit check for the stage — pass before the next stage starts. */
  check?: string;
  /** Per-product gate (stage 3). */
  gate?: { q: string; go: string; hold: string };
}

const STAGES: Stage[] = [
  {
    days: 'Day 1–5',
    span: 'Research week',
    title: 'Competitor research & product selection',
    body: 'Find competitors and analyze their creative libraries. Based on findings, select **2 winning products per store**.',
    owners: [{ tone: 'chk', label: 'Chen · Product' }],
    check:
      '**Check:** exactly 2 candidates per store, each backed by competitor + creative evidence. Thin evidence → keep researching.',
  },
  {
    days: 'Day 6',
    span: 'Handoff',
    title: 'Product list finalization',
    body: 'Finalize the shortlisted product list and share it with Sarah for supplier evaluation and quotation requests.',
    owners: [{ tone: 'chk', label: 'Chen · Product' }],
    check:
      '**Check:** list locked and shared with Sarah before sourcing starts. Gaps → resolve before handoff.',
  },
  {
    days: 'Day 7–10',
    span: 'Sourcing',
    title: 'Supplier sourcing & quotations',
    body: 'Coordinate with suppliers to source the selected products. Suppliers provide availability and quotations during this window.',
    owners: [{ tone: 'go', label: 'Sarah · Supply Chain' }],
    gate: {
      q: 'Decision, per product — available & quoted?',
      go: '**Available + quote in** → proceed to upload.',
      hold: "**Unavailable / no quote** → drop or swap for the store's next candidate.",
    },
  },
  {
    days: 'Day 10',
    span: 'Build',
    title: 'Product upload & optimization',
    body: 'Assuming all required info is available, upload the products to the respective stores, then optimize the product pages and produce product images & creative assets.',
    owners: [
      { tone: 'chk', label: 'Chen · upload' },
      { tone: 'chk', label: 'Aaiydh · page optimization' },
      { tone: 'act', label: 'Renee · images & creative' },
    ],
    check:
      '**Check:** page optimized + creative assets ready before launch. Incomplete → not cleared for campaign.',
  },
  {
    days: 'Day 11+',
    span: 'Launch week',
    title: 'Campaign launch',
    body: 'Once page optimization and creative assets are complete, the Marketing Team sets up and launches the Meta campaigns.',
    owners: [{ tone: 'act', label: 'Marketing Team' }],
    check:
      '**Check:** launch only when the checks of stages 1–4 all pass. Then evaluate results over the coming weeks and refine the workflow from performance + team feedback.',
  },
];

export function MetaTestingTimeline() {
  return (
    <div className="wk-steps">
      {STAGES.map((s, i) => (
        <div className="wk-step" key={i}>
          <div className="wk-step__n">{i + 1}</div>
          <div className="wk-step__body">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'baseline',
                gap: 'var(--ev-sp-2)',
                marginBottom: 'var(--ev-sp-2)',
              }}
            >
              <h4 className="wk-step__h" style={{ marginBottom: 0 }}>
                {s.title}
              </h4>
              <span className="wk-minitag wk-minitag--chk">{s.days}</span>
              <span style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)' }}>
                {s.span}
              </span>
            </div>
            <p className="wk-step__p">
              <Rich text={s.body} />
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ev-sp-2)', marginTop: 'var(--ev-sp-3)' }}>
              {s.owners.map((o) => (
                <span key={o.label} className={`wk-minitag wk-minitag--${o.tone}`}>
                  {o.label}
                </span>
              ))}
            </div>
            {s.gate && (
              <div style={{ marginTop: 'var(--ev-sp-3)' }}>
                <div className="wk-kv__k">{s.gate.q}</div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: 'var(--ev-sp-3)',
                    marginTop: 'var(--ev-sp-2)',
                  }}
                >
                  <div className="wk-rule wk-rule--go">
                    <div className="wk-rule__body" style={{ fontSize: 'var(--ev-fs-13)' }}>
                      <Rich text={s.gate.go} />
                    </div>
                  </div>
                  <div className="wk-rule wk-rule--stop">
                    <div className="wk-rule__body" style={{ fontSize: 'var(--ev-fs-13)' }}>
                      <Rich text={s.gate.hold} />
                    </div>
                  </div>
                </div>
              </div>
            )}
            {s.check && (
              <p className="wk-note">
                <Rich text={s.check} />
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export const metaTestingSearchText = [
  'product testing meta timeline working days kickoff research week competitor creative library winning products',
  'list finalization Sarah supplier sourcing quotation upload optimization creative assets campaign launch marketing',
  ...STAGES.flatMap((s) => [
    `${s.days} ${s.span} ${s.title} ${stripMarkup(s.body)}`,
    ...s.owners.map((o) => o.label),
    s.check ? stripMarkup(s.check) : '',
    s.gate ? `${s.gate.q} ${stripMarkup(s.gate.go)} ${stripMarkup(s.gate.hold)}` : '',
  ]),
].join(' ');
