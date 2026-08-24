/**
 * The three pricing SOPs — new product assessment, backlog cleaning, and
 * added-to-cart-but-not-sold.
 *
 * Ported from docs/sop_new_product.html, sop_backlog.html and
 * sop_atc_not_sold.html. All three share one shape: an optional report or flow,
 * then a three-way routing decision, then a check line. That shape is factored
 * here once so each SOP reads as data.
 *
 * The margin target is a RANGE SET PER STORE (e.g. 65–70%), never a fixed
 * number — the copy below says "the store's range" on purpose.
 */
import { Rich, stripMarkup } from './Rich';
import { IconCheck } from '../ui/icons';
import { TONE_ICON, type RuleTone } from './primitives';

/* ── Shared shapes ───────────────────────────────────────────────────────── */

interface FlowStep {
  label: string;
  owner: string;
  tone: RuleTone;
}

interface BranchData {
  tone: RuleTone;
  cond: string;
  act: string;
  owner?: string;
}

interface DecisionData {
  tag: string;
  q: string;
  branches: BranchData[];
}

interface ReportData {
  title: string;
  items: string[];
}

function FlowNode({ label, sub, tone }: { label: string; sub?: string; tone: RuleTone }) {
  const Icon = TONE_ICON[tone];
  return (
    <div className={`wk-rule wk-rule--${tone}`}>
      <span className="wk-rule__ic">
        <Icon size={13} />
      </span>
      <div className="wk-rule__body">
        <div style={{ fontWeight: 600, color: 'var(--ev-text)' }}>
          <Rich text={label} />
        </div>
        {sub && (
          <div style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)', marginTop: 2 }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

function Spine({ steps }: { steps: FlowStep[] }) {
  return (
    <div className="wk-flow">
      {steps.map((s, i) => (
        <div
          key={i}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
        >
          <div className="wk-flow__node">
            <FlowNode label={s.label} sub={s.owner} tone={s.tone} />
          </div>
          {i < steps.length - 1 && <div className="wk-flow__arrow" />}
        </div>
      ))}
    </div>
  );
}

function Report({ report }: { report: ReportData }) {
  return (
    <div
      style={{
        padding: 'var(--ev-sp-3) var(--ev-sp-4)',
        background: 'var(--ev-bg)',
        border: '1px solid var(--ev-border)',
        borderRadius: 'var(--ev-r-md)',
        marginBottom: 'var(--ev-sp-4)',
      }}
    >
      <div className="wk-kv__k">{report.title}</div>
      <ul style={{ paddingLeft: '1.15em', fontSize: 'var(--ev-fs-13)', color: 'var(--ev-text-2)', margin: 0 }}>
        {report.items.map((it) => (
          <li key={it} style={{ marginTop: 3 }}>
            <Rich text={it} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Decision({ d }: { d: DecisionData }) {
  return (
    <div>
      <div style={{ textAlign: 'center', margin: 'var(--ev-sp-4) 0 var(--ev-sp-3)' }}>
        <div className="wk-kv__k">{d.tag}</div>
        <div style={{ fontWeight: 600, fontSize: 'var(--ev-fs-14)' }}>{d.q}</div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: 'var(--ev-sp-3)',
        }}
      >
        {d.branches.map((b, i) => (
          <div key={i} className={`wk-rule wk-rule--${b.tone}`} style={{ alignItems: 'flex-start' }}>
            <div className="wk-rule__body">
              <span className={`wk-minitag wk-minitag--${b.tone}`}>{b.cond}</span>
              <div style={{ fontSize: 'var(--ev-fs-13)', color: 'var(--ev-text-2)', marginTop: 'var(--ev-sp-2)' }}>
                <Rich text={b.act} />
              </div>
              {b.owner && (
                <div style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)', marginTop: 'var(--ev-sp-2)' }}>
                  {b.owner}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Check({ who, text }: { who: string; text: string }) {
  return (
    <div className="wk-callout wk-callout--good" style={{ marginTop: 'var(--ev-sp-4)' }}>
      <span className="wk-callout__icon">
        <IconCheck size={16} />
      </span>
      <div className="wk-callout__body">
        <strong className="wk-callout__title">Check · {who}</strong>
        <Rich text={text} />
      </div>
    </div>
  );
}

/* ── SOP 1 · New product price assessment ────────────────────────────────── */

const NEW_FLOW: FlowStep[] = [
  {
    label: 'List at the competitor selling price, set **Out of Stock**',
    owner: 'Product Management',
    tone: 'chk',
  },
  { label: 'Get the supplier quote (COGS)', owner: 'Supply Chain', tone: 'act' },
  {
    label: "Reassess the selling price from COGS to land inside the store's margin range",
    owner: 'Product Management',
    tone: 'go',
  },
];

export function PriceNewFlow() {
  return (
    <div>
      <p className="wk-panel__lead">
        A new product is listed at the competitor's selling price and set Out of Stock, so it can't
        sell before it's properly priced.
      </p>
      <Spine steps={NEW_FLOW} />
    </div>
  );
}

export const priceNewFlowSearchText = [
  'new product price assessment list at competitor selling price out of stock supplier quote COGS reassess margin range',
  ...NEW_FLOW.map((s) => `${stripMarkup(s.label)} ${s.owner}`),
].join(' ');

const VS_COMPETITOR: DecisionData = {
  tag: 'Decision · max 5% gap to competitor',
  q: 'Where does our margin-based price sit vs the competitor?',
  branches: [
    {
      tone: 'act',
      cond: "We're above competitor",
      act: "**Reduce** the selling price toward the competitor — as long as it stays inside the store's margin range.",
    },
    {
      tone: 'go',
      cond: 'At / near competitor',
      act: '**Keep** the price. Within 5% and inside the margin range — good to go live.',
    },
    {
      tone: 'chk',
      cond: "We're below competitor",
      act: "**Hold or raise** toward the margin target — don't leave margin on the table when we're already cheaper.",
    },
  ],
};

export function PriceVsCompetitor() {
  return (
    <div>
      <p className="wk-panel__lead">
        Compare our margin-based price to the competitor's, keeping the gap to a maximum of 5%.
      </p>
      <Decision d={VS_COMPETITOR} />
      <Check
        who="Product Management"
        text="Final price is **inside the store's range** AND **within 5% of the competitor** → push live and advertise. Otherwise re-quote or re-price before going live."
      />
    </div>
  );
}

export const priceVsCompetitorSearchText = [
  'decision our price vs competitor 5% gap reduce keep hold raise push live advertise re-quote re-price',
  ...VS_COMPETITOR.branches.map((b) => `${b.cond} ${stripMarkup(b.act)}`),
].join(' ');

/* ── SOP 2 · Backlog cleaning & price revision ───────────────────────────── */

const DAILY_REPORT: ReportData = {
  title: 'Daily report — one row per product with sessions in the last 60 days',
  items: [
    '`product name`',
    '`live price`',
    '`COGS`',
    "`margin check` — where it falls vs the store's margin range",
  ],
};

const DAILY_DECISION: DecisionData = {
  tag: "Decision · margin vs the store's range",
  q: 'Where does the current margin fall?',
  branches: [
    {
      tone: 'stop',
      cond: 'Below range',
      act: "Change the price — **reassess from COGS** to bring the margin back into the store's range.",
    },
    {
      tone: 'go',
      cond: 'Within range',
      act: '**Lower the price within the range** to be more competitive and trigger sales. Re-quote first if COGS gives more room.',
    },
    {
      tone: 'act',
      cond: 'Above range',
      act: 'Change the price — **reassess from COGS**; the extra margin is headroom to price down and convert.',
    },
  ],
};

export function BacklogDaily() {
  return (
    <div>
      <p className="wk-panel__lead">
        A daily report lists <strong>every product with sessions in the last 60 days</strong>.
        Competitor price is deliberately not part of this — route each product by where its margin
        sits against the range.
      </p>
      <Report report={DAILY_REPORT} />
      <Decision d={DAILY_DECISION} />
      <Check
        who="Product Management"
        text="After the change, margin is **inside the store's range** and priced to convert → keep monitoring. If it still hasn't converted by the next cycle → **re-quote COGS** and reassess lower."
      />
    </div>
  );
}

export const backlogDailySearchText = [
  'daily backlog sessions 60 day report live price COGS margin check below within above range re-quote',
  ...DAILY_DECISION.branches.map((b) => `${b.cond} ${stripMarkup(b.act)}`),
].join(' ');

const WEEKLY_REPORT: ReportData = {
  title: 'Monday report — products live between day −15 and day −5, one row per product',
  items: [
    '`units sold` in the window',
    "`target margin` we hold (the store's range)",
    '`competitor price`',
    'action **button**: **change price** (with a recommended price) if it has not sold, or **add to other store** if it has',
  ],
};

const WEEKLY_DECISION: DecisionData = {
  tag: 'Decision · did it sell in the window?',
  q: 'Units sold in the −15 → −5 day window?',
  branches: [
    {
      tone: 'go',
      cond: 'Sold',
      act: '**Add to other stores** — proven potential, roll it out wider. (Button: "add to other store".)',
    },
    {
      tone: 'stop',
      cond: 'Not sold',
      act: '**Change to the recommended price** to make it convert. (Button: "change price".) If still flat next week → re-quote and reassess.',
    },
  ],
};

export function BacklogWeekly() {
  return (
    <div>
      <p className="wk-panel__lead">
        Every Monday, a report of all products that went live in the window{' '}
        <strong>day −15 to day −5</strong> (a ~10-day maturity window), so Chen can assess potential
        and decide on price revision or optimization.
      </p>
      <Report report={WEEKLY_REPORT} />
      <Decision d={WEEKLY_DECISION} />
      <Check
        who="Chen"
        text="Recommended price stays **inside the store's range**; sold products only roll out where the same margin holds. If the recommended price breaks the range → re-quote first."
      />
    </div>
  );
}

export const backlogWeeklySearchText = [
  'weekly review recently live products Monday report Chen maturity window units sold add to other store change price recommended',
  ...WEEKLY_DECISION.branches.map((b) => `${b.cond} ${stripMarkup(b.act)}`),
].join(' ');

/* ── SOP 3 · Added to cart but not sold ──────────────────────────────────── */

const ATC_DECISION: DecisionData = {
  tag: "Decision · margin vs the store's range",
  q: 'Where does the current margin fall?',
  branches: [
    {
      tone: 'go',
      cond: 'Within range — but not selling',
      act: '**Renegotiate COGS** with the supplier. A lower cost creates room to drop the price while staying in range — then lower the selling price to convert.',
      owner: 'Supply Chain → Product Management',
    },
    {
      tone: 'act',
      cond: 'Above range',
      act: '**Lower the price.** The extra margin is headroom — bring the price down toward the range to trigger the sale.',
      owner: 'Product Management',
    },
    {
      tone: 'stop',
      cond: 'Below range',
      act: "**Reassess the price.** Re-price from COGS to bring the margin back into the store's range before doing anything else.",
      owner: 'Product Management',
    },
  ],
};

export function AtcDecision() {
  return (
    <div>
      <p className="wk-panel__lead">
        The product has demand, so unlock the sale by acting on margin. Route by where the current
        margin sits against the store's range.
      </p>
      <Decision d={ATC_DECISION} />
      <Check
        who="Product Management"
        text="After the change, margin is **inside the store's range** and the price is lower / more competitive. If it still has add-to-carts and no sales next cycle → **renegotiate COGS again** and reassess the price lower."
      />
    </div>
  );
}

export const atcDecisionSearchText = [
  'added to cart not sold ATC demand proven renegotiate COGS supplier lower price reassess margin range',
  ...ATC_DECISION.branches.map((b) => `${b.cond} ${stripMarkup(b.act)} ${b.owner ?? ''}`),
].join(' ');
