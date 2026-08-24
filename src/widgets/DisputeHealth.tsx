/**
 * Store dispute health checklist.
 *
 * Ported from docs/store_dispute_health_checklist.html. The engine
 * ([Dispute management](#/d/dispute-management)) fires on events; this is the
 * scheduled counterpart — you sit down with one store, type its current rates
 * in, and find out which side of each line it is on before an alert decides for
 * you. Two widgets:
 *
 *   - DisputeHealthRates:   the threshold check. Grades each rate against the
 *     shared warn/kill lines and rolls them into one verdict for the store.
 *   - DisputeHealthActions: the action checklists — preventive, per-category,
 *     processor-specific, and the corrective set that applies once a line is
 *     red.
 *
 * The thresholds are imported, never restated: the source HTML carried its own
 * copy of the table and a copy is how the checklist and the engine end up
 * disagreeing about what 1% means.
 */
import { Rich, stripMarkup } from './Rich';
import { IconAlert, IconBan, IconCheck } from '../ui/icons';
import { useResetDoc, useScopedProgress } from '../lib/useProgress';
import {
  DISPUTE_LINES,
  UNIT_FLOOR,
  evaluateLine,
  type LineState,
} from './disputeThresholds';

const DOC_ID = 'dispute-health-check';

/* ── 01 · Threshold check ────────────────────────────────────────────────── */

const STATE_LABEL: Record<LineState, string> = {
  healthy: 'Healthy',
  warn: 'Warning',
  trip: 'Kill / act',
};

const STATE_TONE: Record<LineState, 'go' | 'act' | 'stop'> = {
  healthy: 'go',
  warn: 'act',
  trip: 'stop',
};

/** Worst state across the entered rates. An investigate-only line can never
 *  push the store to `trip` — it escalates to `warn`, which is what
 *  "investigate + prep to kill" actually means. */
function rollUp(entries: { state: LineState; investigateOnly?: boolean }[]): LineState {
  let worst: LineState = 'healthy';
  for (const e of entries) {
    const s: LineState = e.state === 'trip' && e.investigateOnly ? 'warn' : e.state;
    if (s === 'trip') return 'trip';
    if (s === 'warn') worst = 'warn';
  }
  return worst;
}

export function DisputeHealthRates() {
  const p = useScopedProgress(DOC_ID, 'rates');
  const reset = useResetDoc(DOC_ID);

  const rows = DISPUTE_LINES.map((line) => {
    const raw = p.getNote(line.id).trim();
    const value = raw === '' ? Number.NaN : Number(raw);
    const entered = raw !== '' && Number.isFinite(value);
    return { line, raw, value, entered, state: entered ? evaluateLine(line, value) : null };
  });

  const entered = rows.filter((r) => r.entered);
  const verdict = entered.length
    ? rollUp(
        entered.map((r) => ({
          state: r.state as LineState,
          investigateOnly: r.line.investigateOnly,
        })),
      )
    : null;

  return (
    <div>
      <p className="wk-panel__lead">
        Enter the store's current rates as percentages. Each is graded against the same warn and
        kill lines the engine fires on, so this answers one question:{' '}
        <strong>is this store on the right side of every line?</strong> Leave a row blank if you
        don't have the number — it is excluded rather than assumed healthy.
      </p>

      <div className="wk-toolbar">
        <div className="wk-field" style={{ minWidth: 200, flex: 1 }}>
          <label className="wk-field__label" htmlFor="dh-store">
            Store
          </label>
          <input
            id="dh-store"
            type="text"
            className="ev-input"
            placeholder="Store name"
            value={p.getNote('meta-store')}
            onChange={(e) => p.setNote('meta-store', e.target.value)}
          />
        </div>
        <div className="wk-field" style={{ minWidth: 160, flex: 1 }}>
          <label className="wk-field__label" htmlFor="dh-cat">
            Category
          </label>
          <input
            id="dh-cat"
            type="text"
            className="ev-input"
            placeholder="e.g. fashion, lighting"
            value={p.getNote('meta-category')}
            onChange={(e) => p.setNote('meta-category', e.target.value)}
          />
        </div>
        <div className="wk-field" style={{ minWidth: 150 }}>
          <label className="wk-field__label" htmlFor="dh-date">
            Date checked
          </label>
          <input
            id="dh-date"
            type="date"
            className="ev-input"
            value={p.getDate('meta-date')}
            onChange={(e) => p.setDate('meta-date', e.target.value)}
          />
        </div>
      </div>

      <div className="wk-tablewrap">
        <table>
          <thead>
            <tr>
              <th>Rate</th>
              <th style={{ width: 110 }}>Current %</th>
              <th style={{ width: 130 }}>Verdict</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ line, raw, state }) => (
              <tr key={line.id}>
                <td>
                  <strong>{line.label}</strong>
                  <div style={{ fontSize: 'var(--ev-fs-11)', color: 'var(--ev-text-muted)' }}>
                    {line.investigateOnly ? 'investigate' : 'kill'} {line.line} · warn from{' '}
                    {line.warn}%
                  </div>
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="ev-input"
                    aria-label={`${line.label} — current percentage`}
                    placeholder="—"
                    value={raw}
                    onChange={(e) => p.setNote(line.id, e.target.value)}
                    style={{ width: '100%' }}
                  />
                </td>
                <td>
                  {state ? (
                    <span className={`wk-minitag wk-minitag--${STATE_TONE[state]}`}>
                      {state === 'trip' && line.investigateOnly ? 'Investigate' : STATE_LABEL[state]}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--ev-text-muted)' }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {verdict === null ? (
        <div className="wk-verdict">Enter at least one rate to get a verdict for the store.</div>
      ) : (
        <div
          className={`wk-verdict ${
            verdict === 'trip'
              ? 'wk-verdict--bad'
              : verdict === 'warn'
                ? 'wk-verdict--warn'
                : 'wk-verdict--ok'
          }`}
        >
          <div className="wk-verdict__head">
            {verdict === 'trip' ? (
              <IconBan size={16} />
            ) : verdict === 'warn' ? (
              <IconAlert size={16} />
            ) : (
              <IconCheck size={16} />
            )}
            {verdict === 'trip'
              ? 'Off track — a kill / act line is crossed'
              : verdict === 'warn'
                ? 'Watch — approaching a threshold'
                : 'On track — every entered rate is in the safe zone'}
          </div>
          <div className="wk-verdict__note">
            {verdict === 'trip'
              ? 'Run the corrective actions below now, and take the kill decision through the store-type gate in the engine — a single-product store is never killed on a rate.'
              : verdict === 'warn'
                ? 'Tighten prevention and clear the open inquiries before they escalate. Nothing has to be killed yet, which is the point of looking early.'
                : 'Keep the preventive actions running. A healthy rate is the output of those levers, not a reason to stop pulling them.'}
            {entered.length < DISPUTE_LINES.length && (
              <>
                {' '}
                {DISPUTE_LINES.length - entered.length} of {DISPUTE_LINES.length} rates left blank —
                this verdict only covers what was entered.
              </>
            )}
          </div>
        </div>
      )}

      <div className="wk-callout wk-callout--warn" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconAlert size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Check the denominator first</strong>
          A rate on a product under <strong>{UNIT_FLOOR} units sold</strong> cannot justify a kill —
          the floor applies here exactly as it does in the engine. And a rate computed on a broken
          order counter is worse than no rate at all: it inflates silently and every line looks
          crossed. Confirm the counters are moving before acting on anything here.
        </div>
      </div>

      <div className="wk-progress wk-print-hide" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <div className="wk-progress__txt">Rates and notes are stored in this browser only.</div>
        <button
          type="button"
          className="ev-btn ev-btn--sm ev-btn--danger"
          onClick={() => {
            if (window.confirm('Clear every rate, note and tick on this checklist?')) reset();
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export const disputeHealthRatesSearchText = [
  'store dispute health check threshold check current rates verdict on track watch off track healthy warning kill act',
  `denominator order counter ${UNIT_FLOOR} unit floor store category date checked`,
  ...DISPUTE_LINES.map((l) => `${l.label} ${l.ratio} warn ${l.warn}% ${l.line} ${l.outcome}`),
].join(' ');

/* ── 02 · Actions ────────────────────────────────────────────────────────── */

interface ActionItem {
  t: string;
  n?: string;
}

interface ActionGroup {
  key: string;
  title: string;
  lead?: string;
  corrective?: boolean;
  items: ActionItem[];
}

const ACTION_GROUPS: ActionGroup[] = [
  {
    key: 'prev',
    title: 'Preventive — always on',
    lead: 'These run whether or not a line is red. The reasoning for each sits in the engine.',
    items: [
      { t: 'Tracking notifications increased', n: 'shipped → in transit → out for delivery → delivered' },
      { t: 'Tracking auto-uploaded to PayPal on every order' },
      { t: 'Supplier fulfils fast, and quality is reviewed before shipping' },
      { t: 'Clear delivery timeframe in the order-confirmation email' },
      { t: '"Contact us before your bank" line in the delivery emails' },
      { t: 'Billing / statement descriptor set to the store name' },
      { t: 'Support contact visible on the site and in every email' },
      { t: 'Dispute-prevention app (Disputifier) active' },
      { t: 'Inquiries / RFIs answered same-day', n: 'before they become chargebacks' },
      { t: 'Weekly dispute review scheduled — and actually happening' },
    ],
  },
  {
    key: 'fashion',
    title: 'Category — fashion',
    lead: 'Skip this group unless the store sells apparel.',
    items: [
      { t: 'Accurate size chart per product', n: 'cm plus the local EU / US / UK standard' },
      { t: '"Runs small / large" note wherever the sizing is off' },
      { t: 'Honest colour and material; unedited colour photos' },
      { t: "Model height and size worn shown" },
      { t: 'Easy size-exchange path, visible on the page' },
    ],
  },
  {
    key: 'lighting',
    title: 'Category — lighting / electrical',
    lead: 'Skip this group unless the store sells lighting or powered goods.',
    items: [
      { t: 'Correct voltage and plug for the destination market', n: 'or an adapter included' },
      { t: 'Breakage-safe packaging confirmed with the supplier' },
      { t: 'Accurate size and brightness (lumens / W) with a scale reference' },
      { t: 'Spec and compliance on the page', n: 'bulb type, wattage, CE / UKCA' },
      { t: 'Assembly / usage instructions included' },
    ],
  },
  {
    key: 'processor',
    title: 'Processor-specific — PayPal & Klarna',
    items: [
      { t: 'PayPal: tracking on every transaction' },
      { t: 'PayPal: inquiries resolved inside the pre-claim window' },
      { t: 'Klarna: stricter delivery messaging and faster shipping' },
      { t: 'Klarna: RFIs answered fast, with proof' },
      { t: 'BNPL limited on any high-dispute SKU', n: 'where one is driving the disputes' },
    ],
  },
  {
    key: 'corrective',
    title: 'Corrective — only once a line is red',
    lead:
      'This group is the response to a crossed line, not routine maintenance. If the verdict above is on track, it should be empty.',
    corrective: true,
    items: [
      { t: 'Identified the products driving the disputes', n: 'by SKU and by reason' },
      {
        t: 'Killed or paused the worst products',
        n: 'through the store-type gate: Google / SP kill · branded check the supplier first · single-product never kill',
      },
      { t: 'Paused ads on the offending product to stop new orders' },
      { t: 'Routed new orders to a backup payment method to protect the processor' },
      { t: 'Logged supplier-fault disputes and raised the recovery claims' },
      { t: 'Renegotiated or switched supplier where one drives repeated SNAD' },
      { t: 'Pre-emptively resolved the open late orders', n: 'apology or partial refund, before they dispute' },
      { t: 'Held a slice of payouts as reserve while the store is dispute-prone' },
    ],
  },
];

const itemId = (gi: number, ii: number) => `g${gi}i${ii}`;
const ALL_ACTION_IDS = ACTION_GROUPS.flatMap((g, gi) => g.items.map((_, ii) => itemId(gi, ii)));

export function DisputeHealthActions() {
  const p = useScopedProgress(DOC_ID, 'actions');
  const done = p.countChecked(ALL_ACTION_IDS);
  const pct = Math.round((done / ALL_ACTION_IDS.length) * 100);

  return (
    <div>
      <p className="wk-panel__lead">
        Work down the groups that apply to this store. The preventive and processor groups apply to
        every store; the two category groups apply only to what the store sells; the corrective
        group applies only when the check above came back red.
      </p>

      <div className="wk-progress wk-print-hide">
        <div className="wk-progress__bar">
          <div className="wk-progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="wk-progress__txt">
          {done} / {ALL_ACTION_IDS.length} · {pct}%
        </div>
      </div>

      {ACTION_GROUPS.map((g, gi) => {
        const ids = g.items.map((_, ii) => itemId(gi, ii));
        const n = p.countChecked(ids);
        return (
          <section key={g.key} style={{ marginTop: 'var(--ev-sp-5)' }}>
            <div className="wk-secheading">
              {g.title}
              <span style={{ color: 'var(--ev-text-muted)', fontWeight: 400 }}>
                {' '}
                {n}/{ids.length}
              </span>
            </div>
            {g.lead && (
              <p className="wk-note" style={{ marginTop: 0 }}>
                {g.lead}
              </p>
            )}
            <ul className="wk-tasks">
              {g.items.map((item, ii) => {
                const id = itemId(gi, ii);
                const on = p.isChecked(id);
                return (
                  <li className={`wk-task ${on ? 'wk-task--done' : ''}`} key={id}>
                    <button
                      type="button"
                      className={`wk-cb ${on ? 'wk-cb--on' : ''}`}
                      onClick={() => p.toggle(id)}
                      aria-pressed={on}
                      aria-label={on ? 'Mark not done' : 'Mark done'}
                    >
                      <IconCheck size={11} />
                    </button>
                    <span className="wk-task__txt">
                      <Rich text={item.t} />
                      {item.n && <span className="wk-task__note">{item.n}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <p className="wk-note">
        Every item here is a lever from{' '}
        <a href="#/d/dispute-management">Dispute management</a> — that page carries what each one
        cuts and why. This page is for confirming they are actually in place on one named store.
      </p>
    </div>
  );
}

export const disputeHealthActionsSearchText = [
  'store dispute health actions preventive corrective category fashion lighting processor paypal klarna checklist',
  ...ACTION_GROUPS.flatMap((g) => [
    g.title,
    g.lead ?? '',
    ...g.items.map((i) => `${stripMarkup(i.t)} ${i.n ?? ''}`),
  ]),
].join(' ');
