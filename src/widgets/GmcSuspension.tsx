/**
 * Suspension recovery: diagnose the trigger, then run the matching appeal path.
 *
 * The four diagnosis cases are real recoveries, each of which turned on a
 * different concrete trigger — which is exactly why the SOP starts with
 * diagnosis instead of a single generic runbook.
 */
import { useState } from 'react';
import { Segmented } from './primitives';
import { Rich, stripMarkup } from './Rich';
import { useScopedProgress } from '../lib/useProgress';
import { IconCheck } from '../ui/icons';

interface DiagCase {
  id: string;
  type: string;
  sym: string;
  tell: string;
  trigger: string;
  fixes: string[];
  unlock: string;
}

const CASES: DiagCase[] = [
  {
    id: 'general',
    type: 'General store',
    sym: 'Off-site redirect, broken links, or stray symbols in URLs',
    tell: 'Reviewer flags site behaviour, not products. An announcement bar or link redirecting to an external unrelated site; broken links; a ™ or ® baked into product URLs.',
    trigger: 'Site-behaviour misrepresentation',
    fixes: [
      '**Remove any off-site redirect** — banners or links that send visitors to an external or unrelated domain. All navigation must stay on your own domain. This is the heaviest item: off-site redirects from ad traffic sit close to the core of Misrepresentation.',
      '**Fix every broken link** so each resolves to a working page.',
      '**Clean the product URLs** — strip ™ / ® and other symbols so URLs are plain and consistent.',
      '**Resync the catalogue** so the feed carries only clean URLs, each resolving to a matching page.',
      'Clear catalogue-level hygiene too — see [Catalog audit](#gmc-catalog): no active zero/negative-inventory items, no promo text in titles, exclude add-on SKUs.',
    ],
    unlock:
      'Removing the external redirect plus a resync, with identity kept verified and consistent. Keep the redirect fix present but as one of several — don\'t overplay it as THE cause.',
  },
  {
    id: 'leather',
    type: 'Leather-goods store',
    sym: 'Identity fine on-site, but the Ads payer ≠ GMC business info',
    tell: 'Store looks legitimate and policies are present — but the paying entity or address on the Google Ads payment profile differs from the Merchant Center business info.',
    trigger: 'Payment-profile mismatch',
    fixes: [
      '**Align the Google Ads payment profile with the GMC business info** — same legal entity, same address. This was the single lever that unlocked reinstatement.',
      '**Make the match exact, not close** — identical strings, same formatting. [Use the Foundation checker](#gmc-foundation) to catch any drift.',
      'Pre-appeal, clean the feed: add missing images, remove unverifiable material claims (e.g. "leather" or "waterproof" where untrue), replace generic titles, add missing gender and size, fix any price outlier.',
    ],
    unlock:
      'The payment-profile alignment was the concrete, reviewer-verifiable fix. When it matched, reinstatement went through. Document the match with screenshots of both the GMC business info and the Ads payer.',
  },
  {
    id: 'fashion',
    type: 'Fashion store',
    sym: 'Weak trust — hard-to-find contact, missing local legal page, policy gaps',
    tell: "Reviewer can't easily reach the business; missing Impressum (DE) or equivalent; policies inconsistent with GMC; a contact email that can't be selected, or a different email in GMC than the one you point to.",
    trigger: 'Trust & transparency gap',
    fixes: [
      '**Add the local mandatory legal page** (Impressum or equivalent), visible in the footer.',
      '**Put full contact details prominently in the footer** and on socials: address, phone, email, contact form. Make the email selectable and clickable.',
      '**Make every policy visible and consistent** with GMC settings and local consumer law.',
      '**Fix email consistency:** the email in GMC business info must be the exact address you point the reviewer to — no `.de` vs `.com` mismatch.',
      'Rebuild to a cleaner mobile-optimised design; link socials; set up live inventory sync; confirm SSL and complete the GMC business info.',
    ],
    unlock:
      'A rebuild making contact, local legal and policy consistency obvious. Caution — a non-selectable email is a real fix but rarely the sole trigger, so keep catalogue cleanup and identity consistency prominent too.',
  },
  {
    id: 'travel',
    type: 'Travel / accessories store',
    sym: 'Broad misrep with an already-verified entity — remediation appeal',
    tell: 'Suspension is broad; identity already verified and claimed. The path is a good-faith remediation appeal listing concrete fixes plus a resync, without over-claiming a cause Google never confirmed.',
    trigger: 'Broad misrepresentation → remediation appeal',
    fixes: [
      '**List the concrete fixes** — broken links, off-site redirect, URL hygiene, policy and contact clarity — and the catalogue **resync**.',
      'Phrase it as **"corrected the issues we identified"**, not "the suspension was caused by X".',
      'Keep the **identity line short and factual**: paying entity, verified advertiser identity, Verified and Claimed.',
      'Attach the evidence package with screenshots.',
    ],
    unlock:
      'A tight ~1000-character remediation message leading with the fixes, identity as a one-line closer, never over-claiming the cause.',
  },
];

export function GmcDiagnosis() {
  const [active, setActive] = useState<string | null>(null);
  const chosen = CASES.find((c) => c.id === active);

  return (
    <div>
      <div className="wk-symgrid">
        {CASES.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`wk-sym ${active === c.id ? 'wk-sym--on' : ''}`}
            onClick={() => setActive(active === c.id ? null : c.id)}
            aria-pressed={active === c.id}
          >
            <div className="wk-sym__type">{c.type}</div>
            <div className="wk-sym__h">{c.sym}</div>
            <div className="wk-sym__tell">{c.tell}</div>
          </button>
        ))}
      </div>

      {chosen && (
        <div className="wk-diag">
          <div className="wk-diag__trig">Likely trigger · {chosen.trigger}</div>
          <h4 className="wk-diag__h">{chosen.type} — what actually fixed it</h4>
          <ul className="wk-fixlist">
            {chosen.fixes.map((f, i) => (
              <li key={i}>
                <Rich text={f} />
              </li>
            ))}
          </ul>
          <div className="wk-unlock">
            <strong>The unlock.</strong> <Rich text={chosen.unlock} />
          </div>
        </div>
      )}

      {!active && (
        <p className="wk-note wk-print-hide">
          Pick the symptom that matches what you are actually seeing. Each of these was a real
          recovery with a different trigger — assuming the last store's cause is how an appeal
          attempt gets burned.
        </p>
      )}
    </div>
  );
}

export const gmcDiagnosisSearchText = [
  'suspension diagnosis trigger misrepresentation general leather fashion travel store',
  ...CASES.map(
    (c) =>
      `${c.type} ${c.sym} ${c.tell} ${c.trigger} ${c.fixes.map(stripMarkup).join(' ')} ${c.unlock}`,
  ),
].join(' ');

/* ── Appeal paths ────────────────────────────────────────────────────────── */

type PathId = 'first' | 'recur';

const PATHS: Record<PathId, { label: string; note: { title: string; body: string }; steps: { h: string; p: string }[] }> = {
  first: {
    label: 'First misrep — quick submit',
    note: {
      title: 'The timing IS the method — form and GMC button fire together',
      body: 'Generate the full proof letter, submit the appeal form under "still Under Review", and **at the exact same moment, click the Request Review button in Merchant Center.** Together, not one then the other.',
    },
    steps: [
      {
        h: 'Ads go live — the misrep fires automatically.',
        p: "The **very first** Misrepresentation review triggers on its own the moment ads start. It is pure identity verification — expected on every account, not a real problem. Don't change anything reactively.",
      },
      {
        h: 'Generate the full appeal letter with all proofs.',
        p: 'Build the formatted evidence document (templates below) with the five exhibit screenshots — Trustpilot, ScamAdviser, Google Ads payment profile, GMC business info, and a website page showing the legal detail — plus the identity-consistency table, framed as good-faith remediation.',
      },
      {
        h: 'Open the appeal link and attach the doc + message.',
        p: 'Go to the appeal form, attach the evidence document, paste the ~1000-character appeal message, and select the reason: **"I have requested review recently and my Merchant Center account is still Under Review."**',
      },
      {
        h: 'Submit the form and click the GMC appeal button at the SAME moment.',
        p: "**At the exact moment you submit the form, click Request Review inside Merchant Center.** The two fire together. Then watch the reviewer's visit in Clarity — filter for India / Philippines / Malaysia / Portugal / Spain / Brazil sessions.",
      },
    ],
  },
  recur: {
    label: 'Recurring misrep — the studied path',
    note: {
      title: 'Do NOT quick-submit a recurring misrep',
      body: "A second or later misrep means Google found something real. Appealing before you have studied, fixed and let the recrawl complete just burns the attempt and risks a longer cool-down. Work the six steps in order.",
    },
    steps: [
      {
        h: 'Study what the reviewer flagged.',
        p: 'Watch the Clarity reviewing sessions — filter for **India, Philippines, Malaysia, Portugal, Spain, Brazil**. A circled or highlighted element is likely what they flagged; a hover is just a presence check. Cross-check with **Search Console → Links → Crawl report** to see what AdsBot actually fetched.',
      },
      {
        h: 'Fix the real issue.',
        p: 'Remediate whatever the session and crawl report point to — the actual on-site or feed problem, not a guess. Confirm the fix is live on the crawlable page.',
      },
      {
        h: 'Submit the site to recrawl in Search Console.',
        p: 'Request indexing / recrawl of the fixed URLs so Google refetches the corrected pages.',
      },
      {
        h: 'Wait 48–72h for the crawl to complete.',
        p: 'Give the recrawl time to finish before doing anything else. Appealing on a stale crawl means the reviewer still sees the old, broken version.',
      },
      {
        h: 'Appeal via the link first — request manual support.',
        p: 'Use the appeal link to open a manual support request rather than firing the in-account button blind. This gets a human lane and confirms the case is being handled manually.',
      },
      {
        h: 'Once confirmed, submit manually.',
        p: 'Only after manual support confirms — then submit the appeal (letter + message + the five screenshots). By now the recrawl shows the fixed site, so the evidence and the live crawl agree.',
      },
    ],
  },
};

export function GmcAppealPaths() {
  const [path, setPath] = useState<PathId>('first');
  const p = PATHS[path];

  return (
    <div>
      <div className="wk-toolbar wk-print-hide">
        <Segmented
          options={(Object.keys(PATHS) as PathId[]).map((k) => ({ value: k, label: PATHS[k].label }))}
          value={path}
          onChange={setPath}
        />
      </div>

      <div className="wk-callout wk-callout--danger" style={{ marginBottom: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconCheck size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">{p.note.title}</strong>
          <Rich text={p.note.body} />
        </div>
      </div>

      {p.steps.map((s, i) => (
        <div className="wk-rbstep" key={i}>
          <div className="wk-rbstep__n">Step {i + 1}</div>
          <div className="wk-rbstep__h">
            <Rich text={s.h} />
          </div>
          <div className="wk-rbstep__p">
            <Rich text={s.p} />
          </div>
        </div>
      ))}
    </div>
  );
}

export const gmcAppealPathsSearchText = [
  'appeal path first misrep quick submit recurring studied request review cool-down recrawl',
  ...Object.values(PATHS).flatMap((p) => [
    p.label,
    p.note.title,
    stripMarkup(p.note.body),
    ...p.steps.map((s) => `${stripMarkup(s.h)} ${stripMarkup(s.p)}`),
  ]),
].join(' ');

/* ── Evidence pack ───────────────────────────────────────────────────────── */

const EXHIBITS = [
  { id: 'e1', n: '1', name: 'Trustpilot', what: 'The review page or badge showing the score.' },
  { id: 'e2', n: '2', name: 'ScamAdviser', what: 'The positive trust score.' },
  { id: 'e3', n: '3', name: 'Google Ads payment profile', what: 'The payer entity + address.' },
  { id: 'e4', n: '4', name: 'GMC business information', what: 'The business details, showing Verified & Claimed.' },
  { id: 'e5', n: '5', name: 'Website legal detail', what: 'A page showing entity, address and contact on-page.' },
];

export function GmcEvidence() {
  const p = useScopedProgress('gmc-suspension', 'evidence');
  const done = p.countChecked(EXHIBITS.map((e) => e.id));

  return (
    <div>
      <div className="wk-progress wk-print-hide">
        <div className="wk-progress__bar">
          <div className="wk-progress__fill" style={{ width: `${(done / EXHIBITS.length) * 100}%` }} />
        </div>
        <div className="wk-progress__txt">{done} / 5 captured</div>
      </div>

      <ul className="wk-tasks">
        {EXHIBITS.map((e) => {
          const on = p.isChecked(e.id);
          return (
            <li className={`wk-task ${on ? 'wk-task--done' : ''}`} key={e.id}>
              <button
                type="button"
                className={`wk-cb ${on ? 'wk-cb--on' : ''}`}
                onClick={() => p.toggle(e.id)}
                aria-pressed={on}
                aria-label={`Exhibit ${e.n} captured`}
              >
                <IconCheck size={11} />
              </button>
              <span className="wk-task__txt">
                <strong>
                  Exhibit {e.n} — {e.name}
                </strong>
                <span className="wk-task__note">{e.what}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="wk-callout wk-callout--warn" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconCheck size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Exhibits 3 and 4 must agree, character-for-character</strong>
          The Google Ads payer and the GMC business info are the pair Google actually cross-checks.
          Run both strings through the checker in <em>Foundation</em> before you screenshot them — a
          letter that claims they match while the screenshots show otherwise is worse than no letter.
        </div>
      </div>
    </div>
  );
}

export const gmcEvidenceSearchText = [
  'evidence pack five screenshots exhibits Trustpilot ScamAdviser Google Ads payment profile GMC business information website legal detail',
  ...EXHIBITS.map((e) => `${e.name} ${e.what}`),
].join(' ');
