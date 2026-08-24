/**
 * The GMC build runway: 10 stages, ~35 tasks, a timeline, and two date-driven
 * waiting gates.
 *
 * Progress lives in Firestore per user (see lib/progress.ts) rather than the
 * localStorage the source HTML used — two people working one launch could not
 * previously see their own state, and clearing the cache wiped it.
 */
import { useMemo } from 'react';
import { Collapsible } from './primitives';
import { Rich, stripMarkup } from './Rich';
import { useResetDoc, useScopedProgress } from '../lib/useProgress';
import { IconCheck } from '../ui/icons';

interface Task {
  t: string;
  note?: string;
}

interface Stage {
  n: string;
  title: string;
  when: string;
  gate: boolean;
  goal: string;
  tasks: Task[];
}

export const STAGES: Stage[] = [
  {
    n: '0',
    title: 'Foundations',
    when: '≈ 3 months out',
    gate: false,
    goal: 'The four things every later stage assumes.',
    tasks: [
      { t: '**Register and park the domain now.** Must be 3+ months old at launch — a fresh domain is the single strongest suspension trigger.' },
      { t: '**Lock the legal entity.** Store identity vs brand/IP entity, disclosed identically on About, Contact, footer and every policy page — the reviewer cross-checks all of them.' },
      { t: '**Prepare the fulfilment proof.** Have the 3PL/warehouse agreement ready as a PDF. Strongest single piece of appeal evidence — it proves a real operation, not dropshipping.' },
      { t: '**Turn on SSL.** HTTPS live across the whole site.' },
    ],
  },
  {
    n: '1',
    title: 'Build the store',
    when: 'While domain ages',
    gate: false,
    goal: 'Every legal and trust page live, in both locations, localized.',
    tasks: [
      {
        t: 'Build all required pages: Payment, Legal Notice, Shipping, Returns & Refunds, Terms, Contact, Privacy, Warranty, FAQ, Withdrawal form.',
        note: 'Localize each to target-country law (e.g. Poland: RODO, rękojmia, UODO/UOKiK).',
      },
      { t: 'Publish each page in **BOTH** locations: a rich localized **/pages/** version (nav + footer) AND the native **/policies/** entry (checkout-linked).' },
      { t: 'Header: support email as a clickable `mailto:` on every page. Footer: payment icons matching real methods, clickable address → Maps, Trustpilot + at least 2 socials.' },
      { t: 'Reassurance bar links each claim to its policy (Delivery→Shipping, etc). Every legal page: clickable company details + `tel:` + `mailto:` + m.me live chat.' },
      {
        t: '**No trailing "." after the legal entity line, emails, or phone numbers.** A full stop stuck to the end stops the crawler parsing the value cleanly — leave these with no punctuation after them.',
        note: 'Applies wherever the legal detail is crawlable: footer, legal notice, contact page.',
      },
      { t: 'Newsletter form: add the exact monthly-contact + unsubscribe consent line directly under it.' },
      {
        t: '**About Us** — pure storytelling from the TRUE founding story (invent nothing), founder-anonymous, with an entity + manufacturing-origin ops section as misrepresentation insurance.',
        note: 'Template and prompt in Appeal templates.',
      },
    ],
  },
  {
    n: '2',
    title: 'Build the catalog',
    when: 'While domain ages',
    gate: false,
    goal: 'A complete, honest catalog with unique imagery and correct feed data.',
    tasks: [
      { t: '**At least 5 products per category**, every category in the menu. No thin or orphan collections.' },
      {
        t: '**Style descriptors in titles** (e.g. "japandi", "bauhaus", "wabi sabi") so the query matches — missing style words means impressions but zero clicks.',
        note: 'Full title-hygiene rules are in Catalog audit.',
      },
      {
        t: '**Every product image must be unique, and hosted on your own store.** A reverse-image match on the same *product* is normal for sourced goods — but the same image *file* must not appear on another live store, and no image may be hotlinked from an external source.',
        note: 'Rename each file to a descriptive slug and set natural ALT text.',
      },
      { t: 'Display **"In Stock"**; **no scarcity or urgency** anywhere; shipping times at checkout consistent with policy; payment methods exactly as stated.' },
      { t: 'Set Google metafields: Condition (auto "new"), Age/Gender (apparel only), Color & Material (home goods), GTIN/MPN/identifier_exists, variant-level metafields.' },
      { t: '**Run the [Catalog audit](#gmc-catalog) before syncing** — clear every Critical and High finding.' },
    ],
  },
  {
    n: '3',
    title: 'Trust & analytics',
    when: 'Finish before Day 0',
    gate: false,
    goal: 'External trust signals live; the two monitoring tools verified.',
    tasks: [
      { t: 'Trustpilot logo in footer (clickable), 2–3 reviews live. **Stop at ~3 seeded reviews** — clusters trip detection and gift mentions signal incentivisation — then switch to Shopify\'s automatic post-purchase invitation flow.' },
      { t: 'At least 2 social pages (Facebook + Instagram), each with 500+ followers and 6+ posts, linked in the footer. ScamAdviser verified with a positive score.' },
      { t: 'Confirm the two [Foundation](#gmc-foundation) tools are live and verified: Microsoft Clarity + Google Search Console.' },
    ],
  },
  {
    n: '4',
    title: 'Create GMC, then STOP',
    when: 'Day 0',
    gate: false,
    goal: 'An account that exists and is cleanly linked — nothing more.',
    tasks: [
      { t: 'Connect the Google & YouTube app; create the GMC account **via that app**, not standalone.' },
      {
        t: '**STOP.** Do NOT push products. Do NOT finish setup. This starts the Gate 1 clock.',
        note: 'Set your Gate 1 date in the Waiting gates section above.',
      },
    ],
  },
  {
    n: '5',
    title: 'Configure & verify',
    when: 'Days 0–10 · GATE 1',
    gate: true,
    goal: 'Everything configurable without a live feed is done, and the crawl is clean.',
    tasks: [
      { t: 'Set the GMC **Shipping** and **Returns** policies — mirror the on-site policy pages exactly (times, cut-off, DDP, costs).' },
      { t: 'Check Search Console daily — fix every 404 and redirect; review the AdsBot crawl for misrepresentation flags.' },
      { t: 'Connect Google Ads to GMC and **verify the Google Ads profile** (business/identity verification).' },
      { t: '**Confirm the payment-profile exact match** across website / GMC / Google Ads payer — one typo breaks it. [Use the checker](#gmc-foundation).' },
      {
        t: '**Deactivate Free Listings.** Products reach "Approved" for Shopping Ads noticeably faster. Re-enable only later (after 7–14 clean days) or temporarily during a misrep appeal.',
        note: 'The GMC Request Review button stays clickable — at the first misrep you press it at the same moment you submit the appeal form.',
      },
      { t: '**Wait the full window.** Don\'t shortcut the 5–10 days — let the account settle and the crawl come back clean before any products exist to be judged.' },
    ],
  },
  {
    n: '6',
    title: 'Sync products',
    when: '≈ Day 10',
    gate: false,
    goal: 'Products in the feed and approved for Shopping.',
    tasks: [
      { t: 'Start syncing; set the Gate 2 date once fully synced.', note: 'Set your Gate 2 date in the Waiting gates section above.' },
      { t: 'Clear feed-level disapprovals as they surface (missing GTIN/MPN, image, price, and so on).' },
      { t: '**If a Misrepresentation suspension hits** — expected the first time. Go to [Suspension recovery](#gmc-suspension).' },
    ],
  },
  {
    n: '7',
    title: 'Final clean',
    when: 'Days 10–15 · GATE 2',
    gate: true,
    goal: 'A spotless store. DO NOT run ads yet.',
    tasks: [
      { t: 'Re-check Search Console — inspect the AdsBot crawler again; fix any remaining 404s.' },
      { t: 'Remove every template placeholder; confirm all content is unique (AI-generated is fine, boilerplate never is).' },
      { t: 'Keep monitoring Clarity + Search Console daily.' },
    ],
  },
  {
    n: '8',
    title: 'Launch',
    when: '≈ Day 15',
    gate: false,
    goal: 'Ads live on conservative settings; the first misrep cleared.',
    tasks: [
      { t: 'Launch **Standard Shopping** (not Performance Max): Maximize Clicks + $0.45 max-CPC cap.' },
      {
        t: '**Budget: $5–$20/day, no more.** $20 is already high — Google can overspend against the daily cap, and spend that runs too high on a fresh account triggers a reviewer to come and inspect the store. Starting at $5/day is the safest profile.',
        note: 'Keep it low deliberately; this is the data-gathering phase, not scaling.',
      },
      { t: '**Expect the first Misrepresentation review — 100% of the time.** Run the [suspension flow](#gmc-suspension); watch the reviewer in Clarity.' },
    ],
  },
  {
    n: '9',
    title: 'No-touch, then controlled scaling',
    when: 'Day 15 onward',
    gate: false,
    goal: 'Build trust and gather data first, then grow slowly.',
    tasks: [
      { t: '**Keep the budget low, as it is.** From $5/day, a 10–20% increase every 3 days is possible — but only after 7 days with no issues. The account is under heightened age-based scrutiny for its first 30–60 days.' },
      { t: '**Change nothing else for at least 30 days** — no bid changes beyond the slow budget step, no new keywords, no creative swaps. Every "fix" resets learning and destroys the low-CPC advantage.' },
      { t: 'After 30 days, read the data: low CTR = an image problem; impressions with no clicks = a title problem; CPC drifting below cap with rising clicks = healthy.' },
      { t: '**After 30 days — adding products:** add them the right way, exactly as you built the original catalog (unique own-hosted images, clean titles, correct metafields, In Stock, no scarcity).' },
      {
        t: '**After 30 days — one change at a time.** Don\'t stack big changes together (e.g. adding 1,000 products AND adding scarcity at once). Budget can rise, but pace it.',
        note: 'Google reads a sudden burst of activity as risk.',
      },
      { t: '**Product-add cadence:** only ~10 products/week for the first 3–4 weeks, then step up — ~20 the next week, ~30 the week after.' },
      {
        t: '**Scarcity / urgency:** some sources say it can be added after 4–6 weeks — **we have not tested this ourselves.** If you add it, track the Google reviewer in Clarity closely once it is live.',
        note: 'Until then the store stays scarcity-free (Stage 2 rule).',
      },
    ],
  },
];

const taskId = (si: number, ti: number) => `s${si}t${ti}`;
const ALL_TASK_IDS = STAGES.flatMap((s, si) => s.tasks.map((_, ti) => taskId(si, ti)));

export function GmcStages() {
  const p = useScopedProgress('gmc-build', 'stages');
  const reset = useResetDoc('gmc-build');
  const done = p.countChecked(ALL_TASK_IDS);
  const pct = Math.round((done / ALL_TASK_IDS.length) * 100);

  return (
    <div>
      <div className="wk-progress wk-print-hide">
        <div className="wk-progress__bar">
          <div className="wk-progress__fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="wk-progress__txt">
          {done} / {ALL_TASK_IDS.length} · {pct}%
        </div>
        <button
          type="button"
          className="ev-btn ev-btn--sm ev-btn--danger"
          onClick={() => {
            if (window.confirm('Reset every task and gate date on this document?')) reset();
          }}
        >
          Reset
        </button>
      </div>

      {STAGES.map((st, si) => {
        const ids = st.tasks.map((_, ti) => taskId(si, ti));
        const n = p.countChecked(ids);
        const allDone = n === ids.length;
        return (
          <Collapsible
            key={st.n}
            className={`wk-stage ${allDone ? 'wk-stage--done' : ''}`}
            headClassName="wk-stage__head"
            bodyClassName="wk-stage__body"
            head={
              <>
                <span className={`wk-stage__n ${st.gate && !allDone ? 'wk-stage__n--gate' : ''}`}>
                  {allDone ? <IconCheck size={14} /> : st.n}
                </span>
                <span className="wk-stage__meta">
                  <span className="wk-stage__when">{st.when}</span>
                  <span className="wk-stage__title">{st.title}</span>
                  <span className="wk-stage__goal">{st.goal}</span>
                </span>
                <span className="wk-stage__count">
                  {n}/{ids.length}
                </span>
              </>
            }
          >
            <ul className="wk-tasks">
              {st.tasks.map((task, ti) => {
                const id = taskId(si, ti);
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
                      <Rich text={task.t} />
                      {task.note && <span className="wk-task__note">{task.note}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Collapsible>
        );
      })}
    </div>
  );
}

/* ── Timeline ────────────────────────────────────────────────────────────── */

export function GmcTimeline() {
  const p = useScopedProgress('gmc-build', 'stages');
  const nodes = useMemo(
    () =>
      STAGES.map((st, si) => {
        const ids = st.tasks.map((_, ti) => taskId(si, ti));
        const n = p.countChecked(ids);
        return { st, done: n === ids.length, active: n > 0 && n < ids.length };
      }),
    [p],
  );

  return (
    <div className="wk-timeline">
      {nodes.map(({ st, done, active }) => (
        <div className="wk-tlnode" key={st.n}>
          <div className={`wk-tldot ${done ? 'wk-tldot--done' : ''} ${active ? 'wk-tldot--active' : ''}`}>
            {done ? <IconCheck size={11} /> : st.n}
          </div>
          <div className="wk-tlnode__when">{st.when}</div>
          <div className="wk-tlnode__label">{st.title}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Gate timers ─────────────────────────────────────────────────────────── */

interface GateDef {
  id: string;
  title: string;
  desc: string;
  /** Minimum days to wait. */
  min: number;
  /** Upper bound of the recommended window, where there is one. */
  max?: number;
}

const GATES: GateDef[] = [
  {
    id: 'g1',
    title: 'Gate 1 — before syncing products',
    desc: 'GMC created → wait 5–10 days. Set the date you created the account (Stage 4).',
    min: 5,
    max: 10,
  },
  {
    id: 'g2',
    title: 'Gate 2 — before launching ads',
    desc: 'Products synced → wait 5 days. Set the date the feed finished syncing (Stage 6).',
    min: 5,
  },
];

function gateState(iso: string, min: number, max?: number) {
  if (!iso) return { variant: 'ev-badge--neutral', text: 'no date set' };
  const start = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(start.getTime())) return { variant: 'ev-badge--neutral', text: 'invalid date' };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (start.getTime() > today.getTime()) {
    return { variant: 'ev-badge--warning', text: 'date is in the future' };
  }

  const opens = new Date(start);
  opens.setDate(opens.getDate() + min);
  const daysLeft = Math.ceil((opens.getTime() - today.getTime()) / 86_400_000);

  if (daysLeft > 0) {
    return {
      variant: 'ev-badge--warning',
      text: `wait ${daysLeft} more day${daysLeft > 1 ? 's' : ''} · opens ${opens.toISOString().slice(0, 10)}`,
    };
  }

  // Past the minimum. If there's a recommended ceiling, say where we are in it.
  if (max) {
    const full = new Date(start);
    full.setDate(full.getDate() + max);
    const toFull = Math.ceil((full.getTime() - today.getTime()) / 86_400_000);
    if (toFull > 0) {
      return {
        variant: 'ev-badge--success',
        text: `gate open · ${-daysLeft || 0}d past minimum, ${toFull}d to the 10-day mark`,
      };
    }
  }
  return {
    variant: 'ev-badge--success',
    text: daysLeft === 0 ? 'gate open — cleared today' : `gate open — cleared ${-daysLeft}d ago`,
  };
}

export function GateTimers() {
  const p = useScopedProgress('gmc-build', 'gates');
  return (
    <div className="wk-gates">
      {GATES.map((g) => {
        const iso = p.getDate(g.id);
        const st = gateState(iso, g.min, g.max);
        return (
          <div className="wk-gate" key={g.id}>
            <div className="wk-gate__title">{g.title}</div>
            <div className="wk-gate__desc">{g.desc}</div>
            <div className="wk-gate__row">
              <input
                type="date"
                className="ev-input"
                value={iso}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => p.setDate(g.id, e.target.value)}
                aria-label={`${g.title} start date`}
              />
              <span className={`ev-badge ${st.variant}`}>{st.text}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const gmcStagesSearchText = [
  'GMC build stages timeline waiting gates launch runway domain age',
  ...STAGES.flatMap((s) => [
    `${s.n} ${s.title} ${s.when} ${s.goal}`,
    ...s.tasks.map((t) => `${stripMarkup(t.t)} ${t.note ?? ''}`),
  ]),
  ...GATES.map((g) => `${g.title} ${g.desc}`),
].join(' ');
