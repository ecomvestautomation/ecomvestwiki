/**
 * Dispute management — the decision engine.
 *
 * Ported from docs/sop_dispute_management.html. Five widgets, one per decision
 * the SOP makes:
 *
 *   - DisputeDefinitions: the two axes. Every dispute is one stage × one
 *     reason, and those two tags are what every decision below reads.
 *   - DisputeKillLines:   the product kill lines, gated on store type.
 *   - DisputeResponse:    stage × reason → what CS does about it. A picker
 *     rather than a 4-row table, because the reader arrives holding exactly one
 *     case and needs exactly one row.
 *   - DisputeProcessor:   the per-processor ceiling that protects the account.
 *   - DisputePrevention:  the standing measures, filtered by category.
 *
 * Thresholds come from disputeThresholds.ts, shared with the store health
 * checklist — see the note there for why they are not written out twice.
 */
import { useState } from 'react';
import { Rich, stripMarkup } from './Rich';
import { IconAlert, IconBan, IconCheck, IconInfo, IconShield } from '../ui/icons';
import { Segmented } from './primitives';
import { PRODUCT_LINES, PROCESSOR_CEILING, UNIT_FLOOR } from './disputeThresholds';

/* ── 00 · Definitions ────────────────────────────────────────────────────── */

export type Stage = 'inquiry' | 'chargeback';
export type Reason = 'inr' | 'snad';

interface AxisDef {
  id: string;
  name: string;
  tag: string;
  tone: 'act' | 'stop';
  body: string;
  exampleKey: string;
  examples: string;
}

const STAGES: (AxisDef & { id: Stage })[] = [
  {
    id: 'inquiry',
    name: 'Inquiry / RFI',
    tag: 'soft',
    tone: 'act',
    body:
      "The customer or processor is asking a question — **no money has moved**, and it does **not** count against the processor's dispute ratio. Resolvable if you act fast.",
    exampleKey: 'Looks like',
    examples: 'PayPal "inquiry", Klarna "RFI" (request for information), pre-chargeback notice.',
  },
  {
    id: 'chargeback',
    name: 'Chargeback / claim',
    tag: 'hard',
    tone: 'stop',
    body:
      "The payment has been **forcibly reversed** (or escalated to a claim). Money and fee are both lost, and it **counts against the processor's dispute ratio**. This is the one that threatens the account.",
    exampleKey: 'Looks like',
    examples: 'PayPal "claim", Klarna / card "chargeback".',
  },
];

const REASONS: (AxisDef & { id: Reason; full: string })[] = [
  {
    id: 'inr',
    name: 'INR',
    full: 'Item Not Received',
    tag: 'winnable',
    tone: 'act',
    body:
      'The order never arrived, arrived too late, or is stuck in transit. A **delivery** problem, not a product problem. **Winnable** — carrier tracking showing delivery is objective proof.',
    exampleKey: 'Customer says',
    examples: '"Where is my order", "never got it", "too slow".',
  },
  {
    id: 'snad',
    name: 'SNAD',
    full: 'Significantly Not As Described',
    tag: 'rarely wins',
    tone: 'stop',
    body:
      'The item arrived but is wrong, faulty or not as pictured. A **product / quality** problem. **Rarely winnable** — processors side with the buyer, and the supplier is at fault.',
    exampleKey: 'Customer says',
    examples: '"Cheap", "broken", "not what I ordered", "looks nothing like the photos".',
  },
];

function AxisList({ items }: { items: AxisDef[] }) {
  return (
    <ul className="wk-rules">
      {items.map((s) => (
        <li className={`wk-rule wk-rule--${s.tone}`} key={s.id}>
          <span className="wk-rule__ic">
            {s.tone === 'stop' ? <IconBan size={13} /> : <IconAlert size={13} />}
          </span>
          <div className="wk-rule__body">
            <strong>{s.name}</strong>{' '}
            <span className={`wk-minitag wk-minitag--${s.tone}`}>{s.tag}</span>
            <div style={{ marginTop: 'var(--ev-sp-2)' }}>
              <Rich text={s.body} />
            </div>
            <div className="wk-why">
              <span className="wk-why__k">{s.exampleKey}</span>
              {s.examples}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DisputeDefinitions() {
  return (
    <div>
      <p className="wk-panel__lead">
        Two axes. Every dispute is <strong>one stage × one reason</strong>, and those two tags drive
        every decision in this document — which kill line it counts toward, what CS does about it,
        and whether the supplier pays for it. Tag the case first; everything below reads the tags.
      </p>

      <div className="wk-secheading">Stage — how far it has escalated</div>
      <AxisList items={STAGES} />

      <div className="wk-secheading" style={{ marginTop: 'var(--ev-sp-5)' }}>
        Reason — why they disputed
      </div>
      <AxisList items={REASONS.map((r) => ({ ...r, name: `${r.name} — ${r.full}` }))} />
    </div>
  );
}

export const disputeDefinitionsSearchText = [
  'dispute definitions stage reason inquiry RFI request for information pre-chargeback notice claim',
  'INR item not received SNAD significantly not as described winnable rarely wins dispute ratio soft hard',
  ...STAGES.flatMap((s) => [s.name, s.tag, stripMarkup(s.body), s.examples]),
  ...REASONS.flatMap((r) => [r.name, r.full, r.tag, stripMarkup(r.body), r.examples]),
].join(' ');

/* ── 01 · Kill decision ──────────────────────────────────────────────────── */

type StoreType = 'google' | 'branded' | 'single';

const STORE_GATE: Record<StoreType, { label: string; text: string; tone: 'go' | 'act' | 'stop' }> = {
  google: {
    label: 'Google / SP store',
    text: '**Kill the product.** The catalog is wide enough that losing one SKU costs nothing.',
    tone: 'stop',
  },
  branded: {
    label: 'Branded store',
    text:
      '**Check the supplier first** — quality drift, a bad batch, slipping fulfilment. Kill only if the product itself is the cause.',
    tone: 'act',
  },
  single: {
    label: 'Single-product store',
    text:
      '**Never kill.** Source an alternative and escalate the store, not the SKU — the product *is* the store.',
    tone: 'go',
  },
};

export function DisputeKillLines() {
  const [type, setType] = useState<StoreType>('google');
  const gate = STORE_GATE[type];

  return (
    <div>
      <p className="wk-panel__lead">
        On every dispute or refund event HQ recomputes these rates per product and checks each line.
        <strong> Any one line firing fires the outcome</strong> — they are not scored together. A
        human then acts: HQ flags, the owner kills.
      </p>

      <div className="wk-callout wk-callout--warn">
        <span className="wk-callout__icon">
          <IconAlert size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Floor · no kill under {UNIT_FLOOR} units sold</strong>
          Below {UNIT_FLOOR} lifetime units a percentage is noise, so the worst available outcome is{' '}
          <strong>Investigate</strong>. Same floor, same reasoning, as the refund engine — see{' '}
          <a href="#/d/refund-monitoring-hq">Refund rate monitoring in HQ</a>.
        </div>
      </div>

      <div className="wk-tablewrap" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <table>
          <thead>
            <tr>
              <th>Trigger (per product)</th>
              <th>Line</th>
              <th>Outcome</th>
            </tr>
          </thead>
          <tbody>
            {PRODUCT_LINES.map((l) => (
              <tr key={l.id}>
                <td>
                  <strong>{l.label}</strong>
                  <div style={{ fontSize: 'var(--ev-fs-11)', color: 'var(--ev-text-muted)' }}>
                    {l.ratio}
                  </div>
                </td>
                <td style={{ fontFamily: 'var(--ev-font-mono)', whiteSpace: 'nowrap' }}>{l.line}</td>
                <td>
                  <strong>{l.outcome}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="wk-note">
        The refund line is the same number the refund engine kills on. It is listed here because the
        combined line needs it, but{' '}
        <a href="#/d/refund-monitoring-hq">Refund rate monitoring in HQ</a> owns it — change it
        there, not here.
      </p>

      <div className="wk-secheading" style={{ marginTop: 'var(--ev-sp-5)' }}>
        Then gate the kill on store type
      </div>
      <div className="wk-toolbar">
        <Segmented
          label="Store type"
          options={(Object.keys(STORE_GATE) as StoreType[]).map((k) => ({
            value: k,
            label: STORE_GATE[k].label,
          }))}
          value={type}
          onChange={setType}
        />
      </div>
      <div className={`wk-rule wk-rule--${gate.tone}`}>
        <div className="wk-rule__body">
          <span className={`wk-minitag wk-minitag--${gate.tone}`}>
            A kill line fired · {gate.label}
          </span>
          <div style={{ marginTop: 'var(--ev-sp-2)' }}>
            <Rich text={gate.text} />
          </div>
        </div>
      </div>
      <p className="wk-note">
        The same gate the refund engine uses, for the same reason. If a store's type is not recorded
        in HQ the alert cannot tell the team which branch to take — that is a prerequisite, not a
        detail.
      </p>
    </div>
  );
}

export const disputeKillLinesSearchText = [
  `dispute kill decision lines thresholds ${UNIT_FLOOR} unit floor investigate escalate store type gate`,
  'google SP store branded single-product kill the product source an alternative HQ flags owner kills',
  ...PRODUCT_LINES.map((l) => `${l.label} ${l.ratio} ${l.line} ${l.outcome}`),
  ...Object.values(STORE_GATE).map((g) => `${g.label} ${stripMarkup(g.text)}`),
].join(' ');

/* ── 02 · Response decision ──────────────────────────────────────────────── */

const RESPONSE: Record<
  `${Stage}-${Reason}`,
  { tone: 'go' | 'act' | 'stop'; head: string; text: string }
> = {
  'inquiry-inr': {
    tone: 'go',
    head: 'Winnable — and this is where we still have leverage',
    text:
      'Send **tracking and a realistic ETA**, and get the customer to close it. Do **not** refund reflexively — an INR inquiry with live tracking is the one case we reliably win. Resolve it here and it never touches the dispute ratio.',
  },
  'inquiry-snad': {
    tone: 'act',
    head: 'Resolve it directly, now',
    text:
      'Settle it before it escalates — **replace, partial refund, or full refund** — to get the inquiry withdrawn. A SNAD that reaches chargeback is money already gone, so paying here is the cheaper outcome.',
  },
  'chargeback-inr': {
    tone: 'act',
    head: 'The agency fights it — feed them evidence fast',
    text:
      'Supply **carrier tracking, delivery confirmation and the customer comms** promptly. This is the chargeback we can actually win, and only if the evidence arrives before the deadline.',
  },
  'chargeback-snad': {
    tone: 'stop',
    head: 'Assume lost',
    text:
      'The agency submits whatever exists, but plan on losing it. **Log it against the supplier** and count it toward the SNAD kill line — the value left in this case is the record it creates, not the outcome.',
  },
};

export function DisputeResponse() {
  const [stage, setStage] = useState<Stage>('inquiry');
  const [reason, setReason] = useState<Reason>('inr');
  const r = RESPONSE[`${stage}-${reason}`];

  return (
    <div>
      <p className="wk-panel__lead">
        Chargeback responses are run by our <strong>external CS agency</strong>, on their own
        process, and realistically <strong>we do not win most chargebacks</strong> — especially
        SNAD. Our job is to feed them evidence fast and, above all, to stop disputes reaching this
        stage at all. Tag the case and take the row.
      </p>

      <div className="wk-toolbar">
        <Segmented
          label="Stage"
          options={STAGES.map((s) => ({ value: s.id, label: s.name }))}
          value={stage}
          onChange={setStage}
        />
        <Segmented
          label="Reason"
          options={REASONS.map((x) => ({ value: x.id, label: x.name }))}
          value={reason}
          onChange={setReason}
        />
      </div>

      <div className={`wk-rule wk-rule--${r.tone}`}>
        <div className="wk-rule__body">
          <span className={`wk-minitag wk-minitag--${r.tone}`}>
            {STAGES.find((s) => s.id === stage)?.name} ·{' '}
            {REASONS.find((x) => x.id === reason)?.name}
          </span>
          <div style={{ fontWeight: 600, marginTop: 'var(--ev-sp-2)' }}>{r.head}</div>
          <div style={{ marginTop: 'var(--ev-sp-2)' }}>
            <Rich text={r.text} />
          </div>
        </div>
      </div>

      <div className="wk-callout wk-callout--danger" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconBan size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Always respond before the processor deadline</strong>
          No response is an <strong>automatic loss</strong> — it forfeits even the cases we would
          have won on tracking alone.
        </div>
      </div>

      <div className="wk-callout wk-callout--info" style={{ marginTop: 'var(--ev-sp-3)' }}>
        <span className="wk-callout__icon">
          <IconInfo size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">The winning move is upstream</strong>
          Because we rarely win a chargeback, the leverage sits in the row above it: resolve
          inquiries and RFIs before they escalate, and prevent the dispute from starting at all.
          Prevention is the highest-leverage part of this SOP, not an appendix to it.
        </div>
      </div>
    </div>
  );
}

export const disputeResponseSearchText = [
  'dispute response decision CS agency external chargeback response processor deadline automatic loss',
  'send tracking ETA replace partial refund carrier delivery confirmation assume lost log supplier withdrawn',
  ...Object.entries(RESPONSE).map(([k, v]) => `${k} ${v.head} ${stripMarkup(v.text)}`),
].join(' ');

/* ── 03 · Processor decision ─────────────────────────────────────────────── */

const PROC_BANDS: { band: string; status: string; tone: 'go' | 'act' | 'stop'; action: string }[] = [
  { band: '< 0.65%', status: 'Healthy', tone: 'go', action: 'Monitor only.' },
  {
    band: '0.65 – 1%',
    status: 'Warning',
    tone: 'act',
    action:
      'Investigate the top dispute-driving products, resolve inquiries faster, and pre-empt risky orders with refunds.',
  },
  {
    band: '≥ 1%',
    status: 'Act now',
    tone: 'stop',
    action:
      'Same day: kill or pause the worst products, and route new orders to the backup method. The account is at risk of a freeze.',
  },
];

export function DisputeProcessor() {
  return (
    <div>
      <p className="wk-panel__lead">
        Tracked per processor, per store: <strong>chargebacks ÷ transactions</strong>. Chargebacks
        only — a resolved inquiry never counted. Flat internal ceiling of{' '}
        <strong>{PROCESSOR_CEILING}%</strong>, deliberately below what the processor itself
        tolerates, because what this line protects is not a product but the ability to take money at
        all.
      </p>

      <ul className="wk-rules">
        {PROC_BANDS.map((b) => (
          <li className={`wk-rule wk-rule--${b.tone}`} key={b.band}>
            <span className="wk-rule__ic">
              {b.tone === 'go' ? (
                <IconCheck size={13} />
              ) : b.tone === 'act' ? (
                <IconAlert size={13} />
              ) : (
                <IconBan size={13} />
              )}
            </span>
            <div className="wk-rule__body">
              <span className={`wk-minitag wk-minitag--${b.tone}`}>{b.status}</span>{' '}
              <strong style={{ fontFamily: 'var(--ev-font-mono)' }}>{b.band}</strong>
              <div style={{ marginTop: 'var(--ev-sp-2)' }}>{b.action}</div>
            </div>
          </li>
        ))}
      </ul>

      <div className="wk-callout wk-callout--warn" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconShield size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Owner · Portfolio Manager</strong>
          This line protects the <strong>account</strong>, so it can override a product decision: a
          processor at the ceiling justifies pausing a product that has not tripped a single kill
          line of its own.
        </div>
      </div>
    </div>
  );
}

export const disputeProcessorSearchText = [
  `processor decision chargeback rate transactions per processor per store flat internal ceiling ${PROCESSOR_CEILING}% freeze backup payment method portfolio manager`,
  ...PROC_BANDS.map((b) => `${b.band} ${b.status} ${b.action}`),
].join(' ');

/* ── 05 · Prevention ─────────────────────────────────────────────────────── */

export type PrevGroup = 'all' | 'fashion' | 'lighting' | 'processor';

export interface Lever {
  lever: string;
  what: string;
  cuts: string;
}

export const PREVENTION: Record<PrevGroup, { title: string; lead: string; levers: Lever[] }> = {
  all: {
    title: 'Every store',
    lead:
      "Standing measures on every store. Most target INR — the biggest driver in dropshipping — and the rest cut SNAD and \"I don't recognise this charge\".",
    levers: [
      {
        lever: 'More tracking notifications',
        what:
          'Increase order tracking updates — shipped, in transit, out for delivery, delivered. A customer who can see the parcel moving does not dispute.',
        cuts: 'INR',
      },
      {
        lever: 'Fast fulfilment + QC',
        what:
          'Make the supplier fulfil fast and review quality before it ships — the root fix for both slow-delivery and faulty-item disputes.',
        cuts: 'INR + SNAD',
      },
      {
        lever: 'Clear delivery time in the confirmation email',
        what:
          'State a realistic delivery timeframe plainly in the order-confirmation email, so the wait is expected rather than a surprise.',
        cuts: 'INR',
      },
      {
        lever: '"Contact us before your bank" line',
        what:
          'A short line in the delivery and confirmation emails: if there is a problem, contact us first — it is always easier and faster than a chargeback. Redirects disputes into our inbox.',
        cuts: 'INR + SNAD',
      },
      {
        lever: 'Recognisable billing descriptor',
        what:
          'Set the card / statement descriptor to the store name so customers recognise the charge. "I don\'t recognise this" is a common and entirely avoidable dispute.',
        cuts: 'Fraud / unrecognised',
      },
      {
        lever: 'Visible, easy contact everywhere',
        what:
          'An obvious support email and contact route on the site and in every email. A reachable store gets an email; an unreachable one gets a chargeback.',
        cuts: 'INR + SNAD',
      },
      {
        lever: 'Accurate product pages',
        what:
          'Photos and description match what actually ships — no over-editing, correct sizing and material. Directly kills "not as described".',
        cuts: 'SNAD',
      },
      {
        lever: 'Delivery-expectation acknowledgement',
        what:
          'For long shipping times, a checkout note or checkbox the customer acknowledges. Sets the expectation and weakens a later "too slow" claim.',
        cuts: 'INR',
      },
      {
        lever: 'Proactive delay email',
        what:
          'If an order exceeds normal transit time, email the customer before they chase — apologise, give an updated ETA, offer options.',
        cuts: 'INR',
      },
      {
        lever: 'Post-delivery check-in',
        what:
          'After delivery, a short "everything ok?" plus a review request — catches problems in our inbox instead of at the bank.',
        cuts: 'SNAD',
      },
      {
        lever: 'Screen high-risk orders',
        what:
          'Flag or hold orders with fraud signals (address mismatch, risky BIN) before fulfilment. Stops fraud chargebacks, which can never be won.',
        cuts: 'Fraud',
      },
      {
        lever: 'Auto-send tracking to the processor',
        what:
          'Push tracking to PayPal and other processors automatically via the tracking app, so the evidence is already attached if a dispute opens.',
        cuts: 'INR',
      },
      {
        lever: 'Keep the prevention app active',
        what:
          'Disputifier (or equivalent) live, to deflect and alert early and auto-submit evidence where it can.',
        cuts: 'All',
      },
      {
        lever: 'Weekly dispute review',
        what:
          "A standing weekly ritual, not just event alerts: each store's dispute and chargeback rate, the top offending products and suppliers, and open inquiries about to escalate. Catches the trend before a threshold trips.",
        cuts: 'All',
      },
      {
        lever: 'Pre-emptive resolution on late orders',
        what:
          'For badly delayed orders, reach out first with an apology and an updated ETA, or a partial refund or small credit — before the customer disputes. Cheaper than a chargeback plus its fee.',
        cuts: 'INR',
      },
      {
        lever: 'Cap value / quantity on unproven SKUs',
        what:
          'Limit order value or quantity on brand-new, untested products until they have proven safe. Caps the exposure per dispute while a product is still risky.',
        cuts: 'Fraud + SNAD',
      },
      {
        lever: 'Hold-and-check risky fulfilment',
        what:
          'A short manual review window before fulfilling flagged orders — address mismatch, unusually large order, risky market. Stops bad orders shipping.',
        cuts: 'Fraud',
      },
      {
        lever: 'Portfolio repeat-disputer blocklist',
        what:
          'Track customers who dispute repeatedly across our stores and block or flag them. Serial chargeback abusers hit multiple stores, so the list only works portfolio-wide.',
        cuts: 'Fraud',
      },
      {
        lever: "Don't spend dispute-prone payouts instantly",
        what:
          'On high-dispute stores, treat a slice of the payout as an informal reserve. Chargebacks can claw back weeks later; do not leave the balance short.',
        cuts: 'Cash risk',
      },
      {
        lever: 'Test delivery-time wording',
        what:
          'A/B the delivery-expectation copy in emails and at checkout and keep what measurably lowers INR. Expectation-setting is the cheapest INR fix and worth optimising.',
        cuts: 'INR',
      },
    ],
  },
  fashion: {
    title: 'Fashion',
    lead:
      'Kill the sizing and "not as described" driver. Sizing mismatch is the single biggest fashion dispute.',
    levers: [
      {
        lever: 'Real size chart per product',
        what:
          "An accurate size chart in cm and the local standard (EU / US / UK), converted from the supplier's actual measurements — not the generic AliExpress one.",
        cuts: 'SNAD',
      },
      {
        lever: '"Runs small / large" note',
        what:
          'If the supplier\'s sizing runs off, say so on the page ("fits small, size up"). Managing the expectation prevents the "wrong size = not as described" claim.',
        cuts: 'SNAD',
      },
      {
        lever: 'Honest colour & material',
        what:
          'Real, unedited photos for colour; state the actual material, and note that colour may vary slightly on screen. Over-edited photos drive "looks nothing like it".',
        cuts: 'SNAD',
      },
      {
        lever: 'Model reference info',
        what:
          "State the model's height and measurements and the size worn, so fit expectations are set before purchase.",
        cuts: 'SNAD',
      },
      {
        lever: 'Clear returns / exchange path',
        what:
          'Make a size exchange easy and visible. A customer who can exchange does not dispute for fit — and the exchange is cheaper than a chargeback.',
        cuts: 'SNAD',
      },
    ],
  },
  lighting: {
    title: 'Lighting / electrical',
    lead:
      'Arrives-broken and wrong-spec are the two drivers, and both are supplier-fault costs worth recovering.',
    levers: [
      {
        lever: 'Correct voltage & plug per market',
        what:
          'Confirm the supplier ships the right voltage (230V EU / 110V US) and plug type for the destination, or includes an adapter. A lamp that will not power on is an instant, unwinnable SNAD.',
        cuts: 'SNAD',
      },
      {
        lever: 'Protective / breakage-safe packaging',
        what:
          'Require the supplier to pack fragile items properly, and QC that they actually do. "Arrived broken" is a top lighting dispute.',
        cuts: 'SNAD',
      },
      {
        lever: 'Accurate size & brightness',
        what:
          'State real dimensions and brightness (lumens / W) and include a scale reference in the photos. "Looked bigger / brighter" is common.',
        cuts: 'SNAD',
      },
      {
        lever: 'Spec & compliance on the page',
        what:
          'List bulb type, wattage, whether bulbs are included, and market certification (CE / UKCA). Uncertified electrical goods drive disputes and platform risk together.',
        cuts: 'SNAD + platform',
      },
      {
        lever: 'Assembly / usage instructions',
        what:
          'Include or link clear setup instructions, multilingual where the market needs it. "Can\'t get it to work" often means "didn\'t understand it".',
        cuts: 'SNAD',
      },
    ],
  },
  processor: {
    title: 'PayPal & Klarna',
    lead: 'Both give a resolvable pre-chargeback window, and both punish you for missing it.',
    levers: [
      {
        lever: 'Always upload tracking to PayPal',
        what:
          "Valid tracking on every PayPal transaction, automatically via the tracking app. PayPal auto-resolves many INR cases in the seller's favour when tracking shows delivery.",
        cuts: 'INR (PayPal)',
      },
      {
        lever: 'Answer PayPal inquiries before they become claims',
        what:
          'An inquiry is the pre-claim window — resolve it there and it never hits the dispute ratio. Staff the agency to answer same-day.',
        cuts: 'All (PayPal)',
      },
      {
        lever: 'Klarna: tighter on longer-delivery items',
        what:
          'Klarna pay-later buyers dispute more (no cash parted with) and Klarna favours the buyer. Be stricter on delivery-time messaging and faster on shipping for Klarna-heavy stores.',
        cuts: 'INR + SNAD (Klarna)',
      },
      {
        lever: 'Respond to Klarna RFIs fast with proof',
        what:
          "The RFI is Klarna's resolvable window — supply order, tracking and delivery proof quickly, before it becomes a chargeback.",
        cuts: 'All (Klarna)',
      },
      {
        lever: 'Consider limiting BNPL on high-dispute SKUs',
        what:
          'If a specific product drives Klarna disputes, restrict pay-later on it while keeping the other methods. Protects the Klarna ratio without killing the product.',
        cuts: 'SNAD (Klarna)',
      },
    ],
  },
};

export const PREV_ORDER: PrevGroup[] = ['all', 'fashion', 'lighting', 'processor'];

export function DisputePrevention() {
  const [group, setGroup] = useState<PrevGroup>('all');
  const g = PREVENTION[group];

  return (
    <div>
      <p className="wk-panel__lead">
        Since chargebacks are externally managed and rarely won,{' '}
        <strong>preventing them is where we actually win</strong>. This is the highest-leverage
        section of the SOP — everything above it is damage control.
      </p>

      <div className="wk-toolbar">
        <Segmented
          label="Applies to"
          options={PREV_ORDER.map((k) => ({ value: k, label: PREVENTION[k].title }))}
          value={group}
          onChange={setGroup}
        />
      </div>

      <p className="wk-note" style={{ marginTop: 0 }}>
        {g.lead}
      </p>

      <div className="wk-tablewrap">
        <table>
          <thead>
            <tr>
              <th>Lever</th>
              <th>What to do</th>
              <th>Cuts</th>
            </tr>
          </thead>
          <tbody>
            {g.levers.map((l) => (
              <tr key={l.lever}>
                <td>
                  <strong>{l.lever}</strong>
                </td>
                <td>{l.what}</td>
                <td
                  style={{
                    whiteSpace: 'nowrap',
                    fontSize: 'var(--ev-fs-11)',
                    color: 'var(--ev-text-muted)',
                  }}
                >
                  {l.cuts}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="wk-note">
        To check one store against these rather than read them, use{' '}
        <a href="#/d/dispute-health-check">Store dispute health</a> — the same levers as a
        checklist, with the thresholds attached.
      </p>
    </div>
  );
}

export const disputePreventionSearchText = [
  'dispute prevention levers tracking notifications billing descriptor Disputifier weekly dispute review reserve blocklist',
  'fashion size chart runs small colour material model height exchange lighting voltage plug packaging lumens CE UKCA',
  'paypal klarna BNPL pay later RFI inquiry pre-claim window fraud screening',
  ...PREV_ORDER.flatMap((k) => [
    PREVENTION[k].title,
    PREVENTION[k].lead,
    ...PREVENTION[k].levers.map((l) => `${l.lever} ${l.what} ${l.cuts}`),
  ]),
].join(' ');
