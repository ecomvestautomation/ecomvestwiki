/**
 * Foundation — the four pieces of standing infrastructure, as trackable cards,
 * plus the payment-profile exact-match checker.
 *
 * The cards are checkable because "is Clarity actually connected on this store"
 * is a question people re-ask every launch. State is per user, in Firestore.
 */
import { useState } from 'react';
import { Rich, stripMarkup } from './Rich';
import { useScopedProgress } from '../lib/useProgress';
import { IconAlert, IconCheck } from '../ui/icons';

const FOUNDATION = [
  {
    id: 'gy-app',
    name: 'Google & YouTube app',
    why: 'The clean link path',
    desc: 'Create the GMC account **via the Google & YouTube app** on Shopify — never standalone. This keeps the store→GMC link clean and is what starts the Gate 1 clock.',
  },
  {
    id: 'clarity',
    name: 'Microsoft Clarity',
    why: 'See what the reviewer sees',
    desc: "Session recordings and heatmaps to diagnose store-side funnel problems — and to **watch Google's own reviewer visit**. Reviewer sessions almost always come from India, the Philippines, Malaysia, Portugal, Spain or Brazil; filter for those geographies to spot the review.",
  },
  {
    id: 'gsc',
    name: 'Google Search Console',
    why: 'Catch crawl issues first',
    desc: 'Connect and verify it to catch anything a crawl could read as misrepresentation **before the reviewer does**. Check **Links → Crawl report** to see what the AdsBot crawler is actually fetching, and fix every 404 / bad redirect. Also the tool you use to **request a recrawl** after fixing a recurring misrep.',
  },
  {
    id: 'payprofile',
    name: 'Payment-profile exact match',
    why: 'One typo breaks it',
    desc: 'The paying entity and address must be **character-for-character identical** across the website, GMC business info, and the Google Ads payer. Verify with the checker below.',
  },
];

export function GmcFoundation() {
  const p = useScopedProgress('gmc-foundation', 'infra');
  const ids = FOUNDATION.map((f) => f.id);
  const done = p.countChecked(ids);

  return (
    <div>
      <div className="wk-progress wk-print-hide">
        <div className="wk-progress__bar">
          <div className="wk-progress__fill" style={{ width: `${(done / ids.length) * 100}%` }} />
        </div>
        <div className="wk-progress__txt">
          {done} / {ids.length} live
        </div>
      </div>

      <div className="wk-cardgrid">
        {FOUNDATION.map((f) => {
          const on = p.isChecked(f.id);
          return (
            <button
              type="button"
              key={f.id}
              className={`wk-card wk-card--btn ${on ? 'wk-card--on' : ''}`}
              onClick={() => p.toggle(f.id)}
              aria-pressed={on}
            >
              <div className="wk-card__top">
                <span className="wk-card__ic">
                  {on ? <IconCheck size={15} /> : <IconAlert size={15} />}
                </span>
                <span className="wk-card__name">{f.name}</span>
                <span className={`ev-badge ${on ? 'ev-badge--success' : 'ev-badge--warning'}`}>
                  {on ? 'live' : 'set up'}
                </span>
              </div>
              <div className="wk-card__desc">
                <Rich text={f.desc} />
              </div>
              <div className="wk-card__why">Why: {f.why}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const gmcFoundationSearchText = [
  'GMC foundation Google YouTube app Microsoft Clarity Search Console payment profile',
  ...FOUNDATION.map((f) => `${f.name} ${f.why} ${stripMarkup(f.desc)}`),
].join(' ');

/* ══════════════════════════════════════════════════════════════════════════
   Payment-profile exact-match checker
   ══════════════════════════════════════════════════════════════════════════ */

/**
 * Google cross-checks the paying entity and address across three places. If
 * they don't match character-for-character a Misrepresentation review can fire,
 * and reviewers are literal: "Block B Office" vs "Block B", or a stray postal
 * code on one side, is enough.
 *
 * Normalisation is deliberately minimal — case and outer/repeated whitespace
 * only. Punctuation, abbreviations, ordering and postal codes must all be
 * identical, so the checker must not forgive them.
 */
function norm(s: string): string {
  return s.trim().replace(/\s+/g, ' ').toLowerCase();
}

const SOURCES = [
  { id: 'site', n: '1', label: 'Website — legal entity + address (footer / legal notice)', ph: 'ACME TRADING LTD, 12 Example St, City 00000, Country' },
  { id: 'gmc', n: '2', label: 'GMC business information', ph: 'paste exactly as shown in Merchant Center' },
  { id: 'ads', n: '3', label: 'Google Ads payment profile (payer)', ph: 'paste exactly as shown in Google Ads billing' },
];

export function PaymentMatcher() {
  const [vals, setVals] = useState<Record<string, string>>({ site: '', gmc: '', ads: '' });
  const filled = SOURCES.every((s) => vals[s.id].trim().length > 0);

  const pairs: [string, string, boolean][] = [
    ['Website', 'GMC', norm(vals.site) === norm(vals.gmc)],
    ['GMC', 'Ads payer', norm(vals.gmc) === norm(vals.ads)],
    ['Website', 'Ads payer', norm(vals.site) === norm(vals.ads)],
  ];
  const bad = pairs.filter(([, , same]) => !same);

  return (
    <div className="wk-panel">
      <p className="wk-panel__lead">
        Google cross-checks the paying entity and address across three places. If they don't match{' '}
        <strong>character-for-character</strong>, a Misrepresentation review can fire — and reviewers
        are literal, so "Block B Office" vs "Block B", or a stray postal code on one side, is enough.
        Paste all three; this flags any mismatch before Google does.
      </p>

      {SOURCES.map((s) => (
        <div className="wk-field" key={s.id}>
          <label className="wk-field__label" htmlFor={`pm-${s.id}`}>
            {s.n} · {s.label}
          </label>
          <input
            id={`pm-${s.id}`}
            className="ev-input"
            placeholder={s.ph}
            value={vals[s.id]}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) => setVals((v) => ({ ...v, [s.id]: e.target.value }))}
          />
        </div>
      ))}

      {!filled ? (
        <div className="wk-verdict">Fill all three fields to compare.</div>
      ) : bad.length === 0 ? (
        <div className="wk-verdict wk-verdict--ok">
          <div className="wk-verdict__head">
            <IconCheck size={16} /> All three match
          </div>
          <div className="wk-verdict__note">
            Entity and address are consistent across the website, GMC and the Google Ads payer.
            Screenshot the GMC business info and the Ads payer now — those are exhibits 3 and 4 of
            the appeal letter.
          </div>
        </div>
      ) : (
        <div className="wk-verdict wk-verdict--bad">
          <div className="wk-verdict__head">
            <IconAlert size={16} /> Mismatch — fix before it triggers a review
          </div>
          <div className="wk-verdict__rows">
            {bad.map(([a, b]) => (
              <div className="wk-verdict__row" key={`${a}-${b}`}>
                • {a} ≠ {b}
              </div>
            ))}
          </div>
          <div className="wk-verdict__note">
            Make the strings identical — punctuation, abbreviations, word order and postal codes all
            count.
          </div>
        </div>
      )}

      <p className="wk-note">
        Comparison ignores letter case and outer spacing only. Also confirm the customer-service
        email in GMC is the exact same address you publish on the site — a <code>.de</code> vs{' '}
        <code>.com</code> mismatch has broken an appeal before.
      </p>
    </div>
  );
}

export const paymentMatcherSearchText =
  'payment profile exact match checker entity address website GMC business information Google Ads payer mismatch misrepresentation character for character';
