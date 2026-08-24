/**
 * Post-handover knowledge transfer — the 4 seller-support meetings run inside
 * the 30-day contractual window.
 *
 * Ported from docs/post_handover_knowledge.html. The meeting timeline follows
 * the MetaTesting layout (numbered steps with a period tag and an exit check);
 * the knowledge doc ships as a copyable skeleton rather than a static table so
 * the Asset Manager can paste it straight into the shared doc.
 */
import { Rich, stripMarkup } from './Rich';
import {
  InfoCards,
  Rules,
  Snippets,
  Steps,
  type RuleData,
  type RuleTone,
  type SnippetData,
  type StepData,
} from './primitives';

/* ── Setup — before the meetings ─────────────────────────────────────────── */

const SETUP: StepData[] = [
  {
    h: 'Schedule all four meetings across the 30-day window',
    p: [
      "**Asset Manager, immediately after handover.** Book all four up front, inside the support window and on the seller's calendar before Week 1 — an unbooked meeting is support time being lost.",
    ],
  },
  {
    h: 'Confirm attendees and share the agenda in advance',
    p: [
      "Confirm who joins from our side and the seller's availability, and send each week's agenda ahead of the call so both sides arrive prepared.",
    ],
  },
  {
    h: 'Open a shared knowledge doc',
    p: [
      'One doc per store, capturing answers, logins, assets and decisions from every call — the skeleton to paste is at the bottom of this page.',
    ],
    note:
      '**Check (AM):** all four meetings booked inside the 30-day support window and on the seller\'s calendar before Week 1. Not booked → escalate; support time is being lost.',
  },
];

export const HandoverSetup = () => <Steps steps={SETUP} />;

/* ── Who attends & how they prepare ──────────────────────────────────────── */

const ROLES: { name: string; desc: string }[] = [
  {
    name: 'Asset Manager',
    desc: '**Owns the process.** Schedules all four meetings, chairs each call, shares the agenda in advance, keeps the shared knowledge doc and drives the carry-forward list. Prepares the running question list, the access/handover checklist and open risks from the previous week.',
  },
  {
    name: 'Portfolio Manager',
    desc: '**Owns store health & priorities.** Prepares the baseline KPI review (revenue, margin, CVR, ad spend, returns), the store\'s biggest risks and opportunities, and where it sits vs the rest of the portfolio. Brings the "what must not break" list.',
  },
  {
    name: 'Email Marketer',
    desc: '**Owns retention.** Prepares an audit of existing flows (welcome, abandoned cart, post-purchase, win-back), list size & segments, the ESP/app in use, and historical open/click/revenue per flow. Asks what offers and sequences drove repeat purchase.',
  },
  {
    name: 'Product Manager',
    desc: "**Owns the catalogue — and product testing on Google stores.** Prepares a SKU-level review (margins, COGS, suppliers), hero vs long-tail, and listings to keep, fix or retire. For Google stores: the seller's product-testing method, winners & kill criteria, and planned-but-unlaunched products.",
  },
  {
    name: 'Supply Chain',
    desc: '**Owns sourcing & fulfilment.** Prepares supplier contacts & terms, lead times, current stock & restock risks, the fulfilment/3PL setup, and COGS renegotiation levers. Asks about backup suppliers and MOQs.',
  },
  {
    name: 'Note-taker (Google Meet)',
    desc: '**Mandatory on every call.** Google Meet / Gemini notes plus a recording (with consent) capture everything said. Notes are reviewed for accuracy and written into the shared knowledge doc the same day, so nothing depends on memory.',
  },
];

const ROLES_CHECK =
  "**Check (AM):** every function has submitted its questions before the call, and the note-taker is confirmed on the invite. Missing prep → that area's questions roll forward; seller time isn't wasted.";

export const HandoverRoles = () => (
  <div>
    <InfoCards cards={ROLES} />
    <p className="wk-note">
      <Rich text={ROLES_CHECK} />
    </p>
  </div>
);

/* ── The 4 meetings ──────────────────────────────────────────────────────── */

interface Meeting {
  week: string;
  span: string;
  title: string;
  body: string;
  items: string[];
  /** Week 2's channel-dependent deep-dive. */
  channel?: { google: string; meta: string };
  owners: { tone: RuleTone; label: string }[];
  check: string;
}

const MEETINGS: Meeting[] = [
  {
    week: 'Week 1',
    span: 'Performance',
    title: 'Performance & overview',
    body: "Review the store's current performance and get the lay of the land.",
    items: [
      'Revenue, margin, traffic sources, best/worst products, seasonality',
      'Key accounts & tools (ad accounts, email, apps, suppliers)',
      "What's working, what's broken, and any fires to watch",
    ],
    owners: [
      { tone: 'chk', label: 'Asset Manager' },
      { tone: 'go', label: 'Product' },
      { tone: 'act', label: 'Marketing' },
    ],
    check: '**Check:** baseline metrics captured in the shared doc; open risks logged. Gaps → carry into Week 2.',
  },
  {
    week: 'Week 2',
    span: 'Strategy',
    title: 'Strategy & testing playbook',
    body: "Understand the strategy the previous owner ran, then go deep on the testing engine **for this store's channel**.",
    items: [
      'Acquisition strategy, winning angles, audiences & scaling approach',
      'Pricing & margin logic, supplier terms, fulfilment setup',
      'Retention: email/SMS flows, offers, what drove repeat purchase',
    ],
    channel: {
      google:
        '**Google store → product-testing strategy.** How they sourced & shortlisted products, listing/Merchant Center setup, what signalled a winner, kill criteria, and the cadence of new-product tests.',
      meta:
        '**Meta store → creative-testing strategy.** Winning angles & hooks, UGC sources, audience targeting (age/gender/interests), the small-campaign test cycle, and how validated ads move into a scaling campaign.',
    },
    owners: [
      { tone: 'chk', label: 'Asset Manager' },
      { tone: 'act', label: 'Marketing' },
      { tone: 'go', label: 'Product' },
    ],
    check:
      '**Check:** the testing engine is documented well enough to replicate for this channel. Vague answers → follow-up list for Week 3.',
  },
  {
    week: 'Week 3',
    span: 'Products',
    title: 'Product & catalogue review',
    body: 'Review the products listed and the catalogue.',
    items: [
      'Hero vs long-tail, margins, COGS & supplier per SKU',
      'Listings to keep, fix, or retire; upcoming restocks or issues',
      "Roadmap the seller had planned but didn't execute",
    ],
    owners: [
      { tone: 'go', label: 'Product' },
      { tone: 'chk', label: 'Asset Manager' },
    ],
    check: '**Check:** catalogue actions assigned with owners (keep / fix / retire). Unresolved SKUs → Week 4.',
  },
  {
    week: 'Week 4',
    span: 'Creatives + close',
    title: 'Creatives & final handover',
    body: 'Review creatives if needed, and close out the transfer while support is still live.',
    items: [
      'Winning creatives/angles, raw assets, brand kit, UGC sources',
      'Verify handed-over access is complete & working; chase anything still missing',
      'Clear the outstanding-questions list from Weeks 1–3',
    ],
    owners: [
      { tone: 'act', label: 'Creative' },
      { tone: 'act', label: 'Marketing' },
      { tone: 'chk', label: 'Asset Manager' },
    ],
    check:
      '**Check:** all access verified working and the question list closed **before the 30-day window ends**. Anything open → resolve before support lapses.',
  },
];

export function HandoverMeetings() {
  return (
    <div className="wk-steps">
      {MEETINGS.map((m, i) => (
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
                {m.title}
              </h4>
              <span className="wk-minitag wk-minitag--chk">{m.week}</span>
              <span style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)' }}>{m.span}</span>
            </div>
            <p className="wk-step__p">
              <Rich text={m.body} />
            </p>
            <div className="wk-step__p">
              <ul>
                {m.items.map((it, j) => (
                  <li key={j}>
                    <Rich text={it} />
                  </li>
                ))}
              </ul>
            </div>
            {m.channel && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 'var(--ev-sp-3)',
                  marginTop: 'var(--ev-sp-3)',
                }}
              >
                <div className="wk-rule wk-rule--go">
                  <div className="wk-rule__body" style={{ fontSize: 'var(--ev-fs-13)' }}>
                    <Rich text={m.channel.google} />
                  </div>
                </div>
                <div className="wk-rule wk-rule--act">
                  <div className="wk-rule__body" style={{ fontSize: 'var(--ev-fs-13)' }}>
                    <Rich text={m.channel.meta} />
                  </div>
                </div>
              </div>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ev-sp-2)', marginTop: 'var(--ev-sp-3)' }}>
              {m.owners.map((o) => (
                <span key={o.label} className={`wk-minitag wk-minitag--${o.tone}`}>
                  {o.label}
                </span>
              ))}
            </div>
            <p className="wk-note">
              <Rich text={m.check} />
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Rules for every meeting ─────────────────────────────────────────────── */

const RULES: RuleData[] = [
  {
    tone: 'go',
    text: '**Come prepared.** Each function brings written questions in advance. No unprepared sessions — seller time is limited.',
  },
  {
    tone: 'chk',
    text: '**Record & document.** Record the call (with consent) and write answers into the shared knowledge doc the same day.',
  },
  {
    tone: 'act',
    text: "**Carry-forward list.** Any unanswered question rolls into the next meeting's agenda so nothing is dropped.",
  },
  {
    tone: 'chk',
    text: '**Respect the hour.** Each call is only ~1h. Lead with the highest-priority questions for this store, timebox topics, and park anything non-critical to the carry-forward list rather than overrunning.',
  },
  {
    tone: 'go',
    text: '**Verify access & knowledge.** Access is retrieved at handover — in these calls, confirm logins and assets actually work, and capture the know-how behind them (the *why*, not just the *what*).',
  },
  {
    tone: 'go',
    text: '**Keep the relationship warm.** Sellers are usually proud of the store and genuinely helpful — many still answer the odd question **after the 30 days** if the relationship stays friendly. Be appreciative, never adversarial.',
  },
  {
    tone: 'act',
    text: "**Redirect acquisition questions.** If the seller raises anything about the acquisition itself (earn-out, remaining payments, contract terms, invoices), don't handle it on these calls — redirect them to the **Acquisition Team**.",
  },
  {
    tone: 'stop',
    text: '**Watch the clock.** All four meetings and every access transfer must complete **within the 30-day contractual support window**. Front-load anything critical — once support lapses, the seller is under no obligation to respond.',
  },
];

export const HandoverRules = () => <Rules rules={RULES} />;

/* ── Topics to cover ─────────────────────────────────────────────────────── */

const TOPICS: { name: string; desc: string }[] = [
  {
    name: 'Growth & channel',
    desc: '· Which **geographies** over/under-perform and why (e.g. one market quietly outperforming another)\n· The exact **test → validate → scale** workflow (small campaigns first, then scaling winners)\n· Ad formats that work (single image vs video vs UGC) — and the ones that flopped\n· Audience segments: current core vs untapped (age/gender/interests) and expansion ideas',
  },
  {
    name: 'Product & margin',
    desc: '· Hero SKUs, real **COGS & supplier** per product, MOQs and lead times\n· Seasonality & stock risks; anything about to go out of stock\n· Planned products/angles the seller never launched',
  },
  {
    name: 'Accounts & assets — verify (already retrieved at handover)',
    desc: '· Confirm the handed-over access **actually works**: ad accounts, pixel/CAPI, domains, email/ESP, apps & subscriptions all log in and are under our billing\n· Spot-check that raw **creative files & brand kit** are complete and usable (not just links that will expire)\n· Confirm ownership of reviews/UGC and flag any influencer/affiliate deals still tied to the seller',
  },
  {
    name: 'Ops & the "quiet" stuff',
    desc: '· Customer-service norms, common tickets, returns/refund patterns\n· Anything fragile that "only the seller knows" — surface it deliberately',
  },
];

const TOPICS_INTRO =
  'A running checklist across the four meetings — but **go deep where it matters for this specific store**: prioritise the issues the team is actually experiencing, not a generic sweep. Several prompts come from past handovers where the obvious got covered but operational detail slipped through.';

const TOPICS_CHECK =
  '**Check (AM):** by the end of Week 4, every topic here is either captured in the knowledge doc or on a short list the seller has agreed to help with. Open items → chase while goodwill is highest.';

export const HandoverTopics = () => (
  <div>
    <p className="wk-step__p" style={{ marginBottom: 'var(--ev-sp-3)' }}>
      <Rich text={TOPICS_INTRO} />
    </p>
    <InfoCards cards={TOPICS} />
    <p className="wk-note">
      <Rich text={TOPICS_CHECK} />
    </p>
  </div>
);

/* ── Knowledge doc skeleton ──────────────────────────────────────────────── */

const KNOWLEDGE_DOC: SnippetData[] = [
  {
    tag: 'code',
    title: 'Knowledge doc — blank skeleton',
    desc: 'Paste this into the shared doc opened at setup and fill it as the meetings run — one source of truth for the store\'s handover. Blank fields are prompts, not limits.',
    body: `STORE HANDOVER — KNOWLEDGE DOC
==============================
Store name:
Channel:                [ ] Google   [ ] Meta / Facebook   [ ] Other: ________
Seller name & contact:
Handover date:
30-day support ends:
Asset Manager (lead):

MEETINGS
--------
M1 · Performance & overview
    Date:            Attendees:
    Notes link:
    Key takeaways:

M2 · Strategy & testing playbook
    Date:            Attendees:
    Notes link:
    Key takeaways:

M3 · Product & catalogue review
    Date:            Attendees:
    Notes link:
    Key takeaways:

M4 · Creatives & final handover
    Date:            Attendees:
    Notes link:
    Key takeaways:

KNOWLEDGE CAPTURED
------------------
Performance baseline
  (revenue · margin · CVR · traffic sources · best/worst products · seasonality)

Growth & channel strategy
  (geo performance · test→validate→scale workflow · ad formats · audiences)

Testing engine
  (Google: product-testing method / Meta: creative-testing method · winners · kill criteria)

Product & margin
  (hero SKUs · COGS & supplier per product · MOQs · lead times · unlaunched plans)

Retention / email
  (flows · segments · ESP · what drove repeat purchase)

Ops & "quiet" stuff
  (CS norms · common tickets · returns/refund patterns · anything only the seller knows)

Access verified
  (ad accounts · pixel/CAPI · domains · ESP · apps · creative files/brand kit — confirmed working)

CARRY-FORWARD & ACTIONS
-----------------------
Open item                         | Owner      | Due        | Status
--------------------------------- | ---------- | ---------- | --------
                                  |            |            |
                                  |            |            |
                                  |            |            |`,
  },
];

export const HandoverKnowledgeDoc = () => <Snippets items={KNOWLEDGE_DOC} />;

/* ── Search projections ──────────────────────────────────────────────────── */

export const handoverSetupSearchText = SETUP.map(
  (s) => `${s.h} ${s.p.map(stripMarkup).join(' ')} ${s.note ? stripMarkup(s.note) : ''}`,
).join(' ');

export const handoverRolesSearchText = [
  'who attends preparation written questions',
  ...ROLES.map((r) => `${r.name} ${stripMarkup(r.desc)}`),
  stripMarkup(ROLES_CHECK),
].join(' ');

export const handoverMeetingsSearchText = MEETINGS.map((m) =>
  [
    `${m.week} ${m.span} ${m.title} ${stripMarkup(m.body)}`,
    ...m.items.map(stripMarkup),
    m.channel ? `${stripMarkup(m.channel.google)} ${stripMarkup(m.channel.meta)}` : '',
    ...m.owners.map((o) => o.label),
    stripMarkup(m.check),
  ].join(' '),
).join(' ');

export const handoverRulesSearchText = RULES.map((r) => stripMarkup(r.text)).join(' ');

export const handoverTopicsSearchText = [
  stripMarkup(TOPICS_INTRO),
  ...TOPICS.map((t) => `${t.name} ${stripMarkup(t.desc)}`),
  stripMarkup(TOPICS_CHECK),
].join(' ');

export const handoverKnowledgeDocSearchText =
  'knowledge doc skeleton shared doc store handover meetings takeaways notes link performance baseline growth channel strategy testing engine product margin retention email ops access verified carry-forward actions open item owner due status';
