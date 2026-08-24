/**
 * Financial handover to the buyer — the sell side.
 *
 * Ported from docs/sop_financial_handover_buyer.html and
 * docs/am_financial_handover_checklist.html.
 *
 * Worth being precise about the direction, because the wiki now holds two
 * things called a handover and they point opposite ways: this is the 30 days we
 * *manage a store for a buyer after selling it*, ending with financial control
 * moving to them. [Post-handover knowledge transfer](#/d/post-handover-knowledge)
 * is the 30 days of *seller support we get after buying* a store. Same word,
 * same duration, opposite parties.
 *
 * Four widgets:
 *
 *   - HandoverBuyerReady:   what the buyer must have in place, in the order the
 *     dependencies actually run.
 *   - HandoverPayoutCutover: how payouts separate, branching on which payment
 *     setup the buyer runs.
 *   - HandoverFinancialSteps: the six execution steps.
 *   - HandoverFinancialChecklist: the AM-side working checklist, phase-gated so
 *     the handover cannot be scheduled before the buyer is actually ready.
 */
import { Rich, stripMarkup } from './Rich';
import { IconAlert, IconBan, IconCheck, IconInfo } from '../ui/icons';
import { Steps, type StepData } from './primitives';
import { useResetDoc, useScopedProgress } from '../lib/useProgress';

/* ── 01 · What the buyer must have ready ─────────────────────────────────── */

interface ReadyBlock {
  n: string;
  title: string;
  body: string;
  items: string[];
}

const READY: ReadyBlock[] = [
  {
    n: '1',
    title: 'Entity',
    body: 'Register the operating entity. Which partner depends on the jurisdiction:',
    items: ['**US** — Doola', '**Hong Kong** — Sleek', '**UAE** — any freezone'],
  },
  {
    n: '2',
    title: 'Bank account',
    body: 'Opened only *after* the entity documents are issued — for the US, after the EIN:',
    items: [
      '**Doola US** → Mercury or Revolut',
      '**Sleek HK** → Airwallex or Payoneer',
      '**UAE freezone** → Wio Bank or Mashreq Neo',
    ],
  },
  {
    n: '3',
    title: 'Card & cash buffer',
    body: 'Both, not either:',
    items: [
      'A **business credit or debit card**, for Shopify, ads and app billing',
      'Enough cash to run the first **7–14 days** post-handover, while the first payouts are still in flight',
    ],
  },
  {
    n: '4',
    title: 'Payment processors',
    body: 'Whichever the store actually needs:',
    items: [
      '**PayPal** → an external PayPal account (see [PayPal Business account setup](#/d/paypal-business))',
      '**Stripe** → a Stripe account',
      '**Airwallex** → an Airwallex account for processing',
    ],
  },
];

export function HandoverBuyerReady() {
  return (
    <div>
      <p className="wk-panel__lead">
        Before the financial handover can complete, the buyer needs their own financial
        infrastructure standing up. Asset Management verifies each of these — the buyer supplies
        them.
      </p>

      <div className="wk-cardgrid">
        {READY.map((b) => (
          <div className="wk-card" key={b.n}>
            <div className="wk-card__top">
              <div className="wk-card__name">
                {b.n} · {b.title}
              </div>
            </div>
            <div className="wk-card__desc">
              <Rich text={b.body} />
              <ul className="wk-list" style={{ marginTop: 'var(--ev-sp-2)' }}>
                {b.items.map((i) => (
                  <li key={i}>
                    <Rich text={i} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="wk-callout wk-callout--warn" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconAlert size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Order matters — this is the thing that slips</strong>
          The bank account <strong>cannot</strong> be opened until the entity documents exist (US:
          until the EIN is issued), and the processors need the bank account. So the chain is serial,
          and the only variable the buyer controls is when they start it.{' '}
          <strong>Start the entity registration early</strong> or the day-30 handover is blocked by
          paperwork rather than by anything to do with the store.
        </div>
      </div>

      <div className="wk-callout wk-callout--info" style={{ marginTop: 'var(--ev-sp-3)' }}>
        <span className="wk-callout__icon">
          <IconInfo size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Which gateway, and which methods</strong>
          What the buyer needs depends on their country of incorporation and the markets the store
          sells into — a store selling into Poland or the Netherlands needs BLIK or iDEAL, and not
          every gateway offers them. Work it out with the{' '}
          <a href="#/d/payment-gateway-map">Payment gateway map</a> (what an entity can get) and the{' '}
          <a href="#/d/payment-coverage-planner">Payment coverage planner</a> (what the markets
          demand), rather than defaulting to whatever we happened to run.
        </div>
      </div>
    </div>
  );
}

export const handoverBuyerReadySearchText = [
  'financial handover buyer readiness entity bank account card cash buffer payment processors',
  'Doola US Sleek Hong Kong UAE freezone Mercury Revolut Airwallex Payoneer Wio Bank Mashreq Neo EIN',
  'PayPal Stripe business credit debit card 7-14 days first payout BLIK iDEAL incorporation',
  ...READY.flatMap((b) => [b.title, stripMarkup(b.body), ...b.items.map(stripMarkup)]),
].join(' ');

/* ── 02 · How payouts cut over ───────────────────────────────────────────── */

interface Setup {
  id: 'shopify' | 'external';
  label: string;
  text: string;
  tone: 'act' | 'go';
}

const SETUPS: Setup[] = [
  {
    id: 'shopify',
    label: 'Shopify Payments — as we ran it',
    tone: 'act',
    text:
      "We add the buyer's entity as a **separate entity** in Shopify. From the first order under their financial management, money flows to their bank account rather than ours. The first Shopify Payments payout usually takes **around 7 days** — which is exactly what the cash buffer is for.",
  },
  {
    id: 'external',
    label: 'Alternative processor — Stripe / Airwallex / other',
    tone: 'go',
    text:
      'We still record the first order number under their management, but the separation is cleaner by default: we were never linked to their external processor, so their payments flow to them from the start.',
  },
];

export function HandoverPayoutCutover() {
  return (
    <div>
      <p className="wk-panel__lead">
        During our 30 days we receive payouts on the buyer's behalf. The cut-over is not a date — it
        is <strong>the first order number under the buyer's ownership</strong>, set at the moment we
        change the entity. Everything up to that order is ours to reconcile; everything from it is
        theirs.
      </p>

      <div className="wk-secheading">Which payment setup does the buyer run?</div>
      <ul className="wk-rules">
        {SETUPS.map((s) => (
          <li className={`wk-rule wk-rule--${s.tone}`} key={s.id}>
            <span className="wk-rule__ic">
              {s.tone === 'go' ? <IconCheck size={13} /> : <IconAlert size={13} />}
            </span>
            <div className="wk-rule__body">
              <strong>{s.label}</strong>
              <div style={{ marginTop: 'var(--ev-sp-2)' }}>
                <Rich text={s.text} />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="wk-callout wk-callout--good" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconCheck size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Check · Finance</strong>
          The cut-over order number is recorded <strong>at execution</strong>, not reconstructed
          afterwards. Then everything before it is reconciled — customer payments, supplier
          payments, ad spend, misc fees — and the profits, invoices and details go to the buyer. An
          open reconciliation means the handover is not finished: settle it and send the final
          statement to close out.
        </div>
      </div>

      <p className="wk-note">
        The same field exists on the buy side: the store fact-sheet records{' '}
        <strong>First order (ours)</strong> for the store we acquired. It is the same mechanism read
        from the other end — see <a href="#/d/store-factsheet">Store fact-sheet</a>.
      </p>
    </div>
  );
}

export const handoverPayoutCutoverSearchText = [
  'payout cut-over first order number buyer ownership separate entity shopify payments 7 days',
  'reconcile customer payments supplier payments ad spend misc fees profits invoices final statement finance',
  ...SETUPS.map((s) => `${s.label} ${stripMarkup(s.text)}`),
].join(' ');

/* ── 03 · The execution steps ────────────────────────────────────────────── */

const HANDOVER_STEPS: StepData[] = [
  {
    h: 'Change the entity in Shopify',
    p: [
      "Swap our entity for the buyer's. This is what creates the clean payout separation, and it is the moment that sets the first-order cut-over. *Asset Management*",
    ],
  },
  {
    h: "Connect the buyer's payment provider",
    p: [
      'Shopify Payments, Stripe, Airwallex, PayPal or whatever else they set up in the readiness phase. *Asset Management*',
    ],
  },
  {
    h: 'Change the Shopify billing card',
    p: [
      "Move Shopify plan billing — **and every associated app** — to the buyer's card. Apps are the ones that get missed and quietly keep charging us. *Asset Management*",
    ],
  },
  {
    h: 'Change billing on the marketing platforms',
    p: [
      'Google Ads, Facebook Ads and the rest, including Klaviyo. **Advertiser verification may trigger here**, so have the buyer\'s incorporation document and ID ready before starting rather than after a campaign stalls. *Asset Management*',
    ],
  },
  {
    h: 'Set up supplier payment',
    p: [
      'Confirm how the buyer pays the supplier from now on, which depends on supplier type:\n\n- **CJ Dropshipping / Service Point** — in advance, by wire transfer or card\n- **DayOne** — in advance, by wire transfer\n- **Private agent** — payment terms apply (weekly, biweekly or monthly)',
    ],
  },
  {
    h: 'Change entity details in the website footer & policies',
    p: [
      "The buyer's company name, address, contact and legal details, **everywhere on the site** — footer, policy pages, contact page. Leaving our entity named on a store we no longer own is both a legal problem and the kind of thing a customer notices. *Asset Management*",
    ],
  },
];

export function HandoverFinancialSteps() {
  return (
    <div>
      <p className="wk-panel__lead">
        Once the buyer is ready and the reconciliation is done, these are the steps that actually
        move financial control. Run them in order — step 1 sets the cut-over that the rest depend
        on.
      </p>
      <Steps steps={HANDOVER_STEPS} />

      <div className="wk-callout wk-callout--good" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconCheck size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Check · Asset Management</strong>
          Entity swapped, payment provider live, all billing on the buyer's card, verification
          cleared. The buyer now has full financial control.{' '}
          <strong>Any billing still sitting on an Ecomvest card means the handover is not done</strong>{' '}
          — fix it before closing.
        </div>
      </div>
    </div>
  );
}

export const handoverFinancialStepsSearchText = [
  'financial handover steps change entity shopify connect payment provider billing card marketing platforms',
  'google ads facebook ads klaviyo advertiser verification incorporation document ID supplier payment',
  'CJ Dropshipping Service Point DayOne private agent wire transfer payment terms weekly biweekly monthly',
  'website footer policies contact page entity details legal',
  ...HANDOVER_STEPS.flatMap((s) => [s.h, ...s.p.map(stripMarkup)]),
].join(' ');

/* ── The AM checklist ────────────────────────────────────────────────────── */

const CHECKLIST_DOC = 'financial-handover-checklist';

interface ChkItem {
  t: string;
  n?: string;
  c: string;
}

interface ChkGroup {
  title: string;
  items: ChkItem[];
}

interface ChkPhase {
  phase: string;
  blurb: string;
  groups: ChkGroup[];
}

const PHASES: ChkPhase[] = [
  {
    phase: 'Phase 1 · Verify buyer readiness',
    blurb: 'All of this is the buyer\'s to deliver and ours to confirm. It gates the whole handover.',
    groups: [
      {
        title: 'Entity & bank',
        items: [
          {
            t: "Buyer's operating entity registered & confirmed",
            n: 'US → Doola · HK → Sleek · UAE → freezone',
            c: 'Entity type, jurisdiction, date registered, partner who onboarded',
          },
          {
            t: 'Entity documents / EIN received',
            n: 'the bank account cannot open before this',
            c: 'Date received, EIN / doc reference',
          },
          {
            t: 'Business bank account opened',
            n: 'Mercury / Revolut (US) · Airwallex / Payoneer (HK) · Wio / Mashreq Neo (UAE)',
            c: 'Bank name, date opened',
          },
          { t: 'Business credit / debit card ready', c: 'Card issuer / last 4 digits, date confirmed' },
          {
            t: 'Cash buffer confirmed for 7–14 days',
            n: 'covers the gap until the first payouts land',
            c: 'Amount available, currency',
          },
        ],
      },
      {
        title: 'Payment processors',
        items: [
          {
            t: 'Required payment methods identified for entity + markets',
            n: 'per the Payment gateway map / Payment coverage planner',
            c: 'Markets, methods needed (e.g. BLIK, iDEAL)',
          },
          { t: 'PayPal external account ready', n: 'if needed', c: 'N/A if not needed, else account status' },
          { t: 'Stripe account ready', n: 'if needed', c: 'N/A if not needed, else account status' },
          { t: 'Airwallex account ready', n: 'if needed', c: 'N/A if not needed, else account status' },
        ],
      },
      {
        title: 'Documents on hand',
        items: [
          {
            t: 'Buyer has the incorporation document ready',
            n: 'for advertiser verification',
            c: 'Confirmed received / on file',
          },
          { t: 'Buyer has ID ready', n: 'for advertiser verification', c: 'Confirmed received / on file' },
        ],
      },
    ],
  },
  {
    phase: 'Phase 2 · Execute the handover',
    blurb: 'Only once Phase 1 is fully green.',
    groups: [
      {
        title: 'Handover actions',
        items: [
          { t: 'Entity changed in Shopify', n: "buyer's entity added / swapped in", c: 'Date done, who executed' },
          {
            t: "Buyer's payment provider connected",
            n: 'Shopify Payments / Stripe / Airwallex / PayPal',
            c: 'Which provider, date connected',
          },
          {
            t: "Shopify plan billing moved to buyer's card",
            n: 'and the associated apps',
            c: 'Date, apps updated',
          },
          {
            t: "Marketing platform billing moved to buyer's card",
            n: 'Google Ads, Facebook Ads, Klaviyo, etc.',
            c: 'Platforms updated, date',
          },
          {
            t: 'Advertiser verification cleared',
            n: "if triggered — buyer's docs + ID",
            c: 'Platform, date cleared / N/A',
          },
          {
            t: 'Supplier payment set up',
            n: 'advance wire / card (CJ / Service Point / DayOne) or terms (private agent)',
            c: 'Supplier, payment method / terms',
          },
          {
            t: 'Entity details changed in website footer & policies',
            n: "buyer's company name, address, contact & legal details everywhere on the site",
            c: 'Date updated, pages checked (footer, policies, contact)',
          },
        ],
      },
    ],
  },
  {
    phase: 'Phase 3 · Reconcile after cut-over',
    blurb: 'Everything before the cut-over order is ours to settle and report.',
    groups: [
      {
        title: 'Finance reconciliation',
        items: [
          {
            t: "First order number under the buyer's ownership recorded",
            n: 'the cut-over line, set when the entity was changed',
            c: 'Order number, date/time of cut-over',
          },
          { t: 'Customer payments reconciled', c: 'Period covered, amount, notes' },
          { t: 'Supplier payments reconciled', c: 'Supplier(s), amount, notes' },
          { t: 'Ad spend reconciled', c: 'Platform(s), amount, notes' },
          { t: 'Other / misc fees reconciled', c: 'What fees, amount' },
          { t: 'Profit, invoices & details shared with the buyer', c: 'Date shared, where (email / doc link)' },
        ],
      },
    ],
  },
  {
    phase: 'Phase 4 · Confirm & close',
    blurb: 'The handover is not closed until each of these is true.',
    groups: [
      {
        title: 'Final confirmations',
        items: [
          {
            t: "First payout confirmed to route to the buyer's account",
            n: 'Shopify Payments first payout ~7 days',
            c: 'Expected payout date, amount',
          },
          { t: 'No billing left on any Ecomvest card', c: 'Confirmed across Shopify, ads, apps' },
          { t: 'Buyer confirmed to have full financial control', c: 'Date buyer confirmed' },
          { t: 'Handover documented & closed', c: 'Where documented, date closed' },
        ],
      },
    ],
  },
];

const chkId = (pi: number, gi: number, ii: number) => `p${pi}g${gi}i${ii}`;
const PHASE_IDS = PHASES.map((ph, pi) =>
  ph.groups.flatMap((g, gi) => g.items.map((_, ii) => chkId(pi, gi, ii))),
);
const ALL_CHK_IDS = PHASE_IDS.flat();

export function HandoverFinancialChecklist() {
  const p = useScopedProgress(CHECKLIST_DOC, 'handover');
  const reset = useResetDoc(CHECKLIST_DOC);

  const done = p.countChecked(ALL_CHK_IDS);
  const pct = Math.round((done / ALL_CHK_IDS.length) * 100);
  const phase1Done = p.countChecked(PHASE_IDS[0]) === PHASE_IDS[0].length;
  const allDone = done === ALL_CHK_IDS.length;

  return (
    <div>
      <p className="wk-panel__lead">
        Verify buyer readiness, then execute, reconcile and confirm. Phase 1 is a{' '}
        <strong>gate</strong>, not a to-do list: the handover is not scheduled until every item in
        it is green.
      </p>

      <div className="wk-toolbar">
        <div className="wk-field" style={{ minWidth: 200, flex: 1 }}>
          <label className="wk-field__label" htmlFor="fh-store">
            Store
          </label>
          <input
            id="fh-store"
            type="text"
            className="ev-input"
            placeholder="Store name"
            value={p.getNote('meta-store')}
            onChange={(e) => p.setNote('meta-store', e.target.value)}
          />
        </div>
        <div className="wk-field" style={{ minWidth: 200, flex: 1 }}>
          <label className="wk-field__label" htmlFor="fh-buyer">
            Buyer
          </label>
          <input
            id="fh-buyer"
            type="text"
            className="ev-input"
            placeholder="Buyer name"
            value={p.getNote('meta-buyer')}
            onChange={(e) => p.setNote('meta-buyer', e.target.value)}
          />
        </div>
      </div>

      <div className="wk-progress wk-print-hide">
        <div className="wk-progress__bar">
          <div className="wk-progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="wk-progress__txt">
          {done} / {ALL_CHK_IDS.length} · {pct}%
        </div>
        <button
          type="button"
          className="ev-btn ev-btn--sm ev-btn--danger"
          onClick={() => {
            if (window.confirm('Reset every tick and note on this checklist?')) reset();
          }}
        >
          Reset
        </button>
      </div>

      <div
        className={`wk-verdict ${phase1Done ? 'wk-verdict--ok' : 'wk-verdict--bad'}`}
        style={{ marginTop: 'var(--ev-sp-3)' }}
      >
        <div className="wk-verdict__head">
          {phase1Done ? <IconCheck size={16} /> : <IconBan size={16} />}
          {phase1Done ? 'Buyer ready' : 'Buyer not ready'}
        </div>
        <div className="wk-verdict__note">
          {phase1Done
            ? 'Every Phase 1 check is complete — schedule the financial handover.'
            : 'Complete all Phase 1 checks before scheduling the financial handover.'}
        </div>
      </div>

      {allDone && (
        <div className="wk-verdict wk-verdict--ok" style={{ marginTop: 'var(--ev-sp-3)' }}>
          <div className="wk-verdict__head">
            <IconCheck size={16} />
            Financial handover complete
          </div>
          <div className="wk-verdict__note">
            The buyer has full financial control. Record the close in the store's records — this
            checklist lives in one browser and is not the record.
          </div>
        </div>
      )}

      {PHASES.map((ph, pi) => {
        const n = p.countChecked(PHASE_IDS[pi]);
        return (
          <section key={ph.phase} style={{ marginTop: 'var(--ev-sp-5)' }}>
            <div className="wk-secheading">
              {ph.phase}
              <span style={{ color: 'var(--ev-text-muted)', fontWeight: 400 }}>
                {' '}
                {n}/{PHASE_IDS[pi].length}
              </span>
            </div>
            <p className="wk-note" style={{ marginTop: 0 }}>
              {ph.blurb}
            </p>
            {ph.groups.map((g, gi) => (
              <div key={g.title} style={{ marginTop: 'var(--ev-sp-3)' }}>
                <div className="wk-field__label">{g.title}</div>
                <ul className="wk-tasks">
                  {g.items.map((item, ii) => {
                    const id = chkId(pi, gi, ii);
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
                          <input
                            type="text"
                            className="ev-input wk-print-hide"
                            placeholder={item.c}
                            aria-label={`Note — ${stripMarkup(item.t)}`}
                            value={p.getNote(id)}
                            onChange={(e) => p.setNote(id, e.target.value)}
                            style={{
                              marginTop: 'var(--ev-sp-2)',
                              width: '100%',
                              fontSize: 'var(--ev-fs-12)',
                            }}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        );
      })}

      <div className="wk-callout wk-callout--warn" style={{ marginTop: 'var(--ev-sp-5)' }}>
        <span className="wk-callout__icon">
          <IconAlert size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">This is a working aid, not the record</strong>
          Ticks and notes are kept in <strong>this browser only</strong> — they do not follow you to
          another device, and clearing site data clears them. Dates, amounts and who executed what
          belong in the store's own records; put them there as you go rather than at the end.
        </div>
      </div>
    </div>
  );
}

export const handoverFinancialChecklistSearchText = [
  'AM financial handover checklist buyer readiness gate execute reconcile confirm close phases',
  'entity EIN bank account card cash buffer processors incorporation ID advertiser verification',
  'shopify billing marketing platform billing supplier payment website footer policies',
  'cut-over order number customer payments supplier payments ad spend misc fees profit invoices',
  'first payout no billing on Ecomvest card full financial control documented closed',
  ...PHASES.flatMap((ph) => [
    ph.phase,
    ph.blurb,
    ...ph.groups.flatMap((g) => [g.title, ...g.items.map((i) => `${stripMarkup(i.t)} ${i.n ?? ''} ${i.c}`)]),
  ]),
].join(' ');
