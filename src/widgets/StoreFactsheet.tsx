/**
 * Store fact-sheet — the Claude fill prompt, the lifecycle, and the fact-sheet
 * itself as a fillable form.
 *
 * Ported from docs/reference_factsheet.html and docs/factsheet_template.html.
 * The sheet is rendered in-app from the schema in factsheetTemplate.ts; the
 * same schema builds the standalone styled HTML for "open in new tab",
 * download and copy — so the form and the artifact can never drift apart.
 */
import { useEffect, useRef, useState } from 'react';
import { Segmented, Snippets, Steps, type SnippetData, type StepData } from './primitives';
import { stripMarkup } from './Rich';
import { IconCheck, IconCopy, IconExternal } from '../ui/icons';
import {
  buildFactsheetHtml,
  CHANNEL_KEY,
  FACTSHEET_GROUPS,
  type Channel,
} from './factsheetTemplate';

/* ── Fill it via Claude ──────────────────────────────────────────────────── */

const FILL_PROMPT: SnippetData[] = [
  {
    tag: 'prompt',
    title: 'Claude prompt — fill the fact-sheet for one store',
    desc:
      "Paste the blank template plus the store's raw details into Claude; use the prompt verbatim. **Check the output before sharing:** it must keep every field from the template, invent nothing, and list all unknowns under \"Open items\" — if it filled a value you didn't provide, remove it.",
    body: `You are filling an Ecomvest store fact-sheet.

Below is (1) the blank HTML fact-sheet template and (2) the raw
details for one store from its handover / acquisition.

Fill the template with the store's details and return the
COMPLETE filled HTML file, keeping the exact same structure,
styling and section order. Rules:
- Only use the details I provide. Do NOT invent or guess any value.
- For anything not provided, leave a clear blank ("—") and add it
  to the "Open items to close" section so it's tracked.
- Set the testing mandate by channel: Google store = product
  testing, Meta store = creative testing.
- Use status tags where relevant: green "Active/Done", amber
  "In progress/Pending", red "TO DO".
- Flag anything that needs attention (e.g. a low Trustpilot score)
  in "Open items".
- Keep the unified background so it exports cleanly to PDF.

=== HTML TEMPLATE ===
[paste the full contents of the master template here]

=== STORE DETAILS ===
[paste everything you have about the store: name, domain & host,
market, niche, channel, AOV, margin, net profit, net sales, P&L
link, marketing channel, GMC app, tracking, email app, social,
payment methods, dispute tool, Trustpilot, customer service,
supplier, first order, testing playbook, 1Password vault, asset
transfer sheet, call schedule & link, brand report link, and any
open items still in progress]`,
  },
];

export const FactsheetPrompt = () => <Snippets items={FILL_PROMPT} />;

/* ── When & how to use it ────────────────────────────────────────────────── */

const LIFECYCLE: StepData[] = [
  {
    h: 'Create at onboarding',
    p: [
      "As soon as a store is acquired, gather what's known from the acquisition — store, market, niche, economics from the Acquisition P&L, brand report link — and fill the fact-sheet via Claude using the prompt above.",
    ],
  },
  {
    h: 'Fill from the handover',
    p: [
      "Add everything gathered at handover — access location (1Password vault), asset transfer sheet, supplier, tracking, payments, the seller's testing playbook, and the support-call schedule.",
    ],
  },
  {
    h: 'Set the testing mandate',
    p: [
      'Mark the channel: **Google → product testing**, **Meta → creative testing**. This tells the team which engine to keep running from day one.',
    ],
  },
  {
    h: 'Share with all assigned owners',
    p: [
      'Send it to everyone on the store — marketing, product, supply chain, email, CS — and pin it where the team looks first. No one should have to ask "where\'s the vault / P&L / supplier?"',
    ],
  },
  {
    h: 'Keep it current',
    p: [
      'Update the status of open items as they close (payments live, CS set up, supplier taken over) and fill any economics that were pending. Clear the "Open items" list as you go.',
    ],
    note:
      '**Check (Asset Management):** the fact-sheet exists, is shared with all owners, the testing mandate is set, and access is confirmed reachable in the named vault. A missing field or stale status → fix it before it misleads the team.',
  },
];

export const FactsheetLifecycle = () => <Steps steps={LIFECYCLE} />;

/* ── The fact-sheet, fillable in-app ─────────────────────────────────────── */

interface Draft {
  channel: Channel;
  values: Record<string, string>;
}

const DRAFT_KEY = 'wk-factsheet-draft-v1';

function loadDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) {
      const d = JSON.parse(raw) as Draft;
      if (d && typeof d === 'object') return { channel: d.channel ?? '', values: d.values ?? {} };
    }
  } catch {
    /* corrupted or unavailable storage — start blank */
  }
  return { channel: '', values: {} };
}

function openInNewTab(html: string) {
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function download(html: string, filename: string) {
  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

const MANDATE_TEXT: Record<Channel, string> = {
  '': 'Set per channel — Google store → keep product testing running; Meta store → keep creative testing running — from day one.',
  google: 'Google store → keep product testing running — from day one.',
  meta: 'Meta store → keep creative testing running — from day one.',
};

export function FactsheetSheet() {
  const [draft, setDraft] = useState<Draft>(loadDraft);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number>();

  // Persist the draft locally so navigating away never loses typed work.
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      /* storage full or unavailable — the form still works, just unsaved */
    }
  }, [draft]);

  const setValue = (key: string, v: string) =>
    setDraft((d) => ({ ...d, values: { ...d.values, [key]: v } }));

  const html = () => buildFactsheetHtml(draft.values, draft.channel);
  const isBlank = draft.channel === '' && Object.values(draft.values).every((v) => !v.trim());

  async function copyHtml() {
    try {
      await navigator.clipboard.writeText(html());
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — download still available */
    }
  }

  function clear() {
    if (window.confirm('Clear the whole fact-sheet? This wipes the locally saved draft.')) {
      setDraft({ channel: '', values: {} });
    }
  }

  return (
    <div>
      <div
        className="wk-toolbar wk-print-hide"
        style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ev-sp-2)', marginBottom: 'var(--ev-sp-4)' }}
      >
        <button type="button" className="ev-btn ev-btn--md ev-btn--primary" onClick={() => openInNewTab(html())}>
          <IconExternal size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
          Open in new tab
        </button>
        <button
          type="button"
          className="ev-btn ev-btn--md ev-btn--secondary"
          onClick={() => download(html(), `fact-sheet-${slug(draft.values.storeName ?? '') || 'store'}.html`)}
        >
          Download HTML
        </button>
        <button type="button" className="ev-btn ev-btn--md ev-btn--secondary" onClick={copyHtml}>
          {copied ? (
            <>
              <IconCheck size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              Copied
            </>
          ) : (
            <>
              <IconCopy size={13} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              {isBlank ? 'Copy blank HTML' : 'Copy HTML'}
            </>
          )}
        </button>
        <button type="button" className="ev-btn ev-btn--md ev-btn--ghost" onClick={clear}>
          Clear
        </button>
      </div>

      {FACTSHEET_GROUPS.map((g) => (
        <div className="wk-panel" key={g.title} style={{ marginBottom: 'var(--ev-sp-4)' }}>
          <div className="wk-field__label" style={{ marginBottom: 'var(--ev-sp-3)' }}>
            {g.title}
          </div>
          {g.fields.map((f) =>
            f.key === CHANNEL_KEY ? (
              <div
                key={f.key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(130px, 190px) 1fr',
                  gap: 'var(--ev-sp-3)',
                  alignItems: 'center',
                  marginBottom: 'var(--ev-sp-2)',
                }}
              >
                <span style={{ fontSize: 'var(--ev-fs-13)', fontWeight: 600 }}>{f.label}</span>
                <div>
                  <Segmented<Exclude<Channel, ''>>
                    options={[
                      { value: 'google', label: 'Google — product testing' },
                      { value: 'meta', label: 'Meta — creative testing' },
                    ]}
                    value={draft.channel === '' ? null : draft.channel}
                    onChange={(c) => setDraft((d) => ({ ...d, channel: d.channel === c ? '' : c }))}
                  />
                  <p className="wk-note" style={{ marginTop: 'var(--ev-sp-2)' }}>
                    <strong>Testing mandate:</strong> {MANDATE_TEXT[draft.channel]}
                  </p>
                </div>
              </div>
            ) : (
              <div
                key={f.key}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(130px, 190px) 1fr',
                  gap: 'var(--ev-sp-3)',
                  alignItems: 'center',
                  marginBottom: 'var(--ev-sp-2)',
                }}
              >
                <label htmlFor={`fs-${f.key}`} style={{ fontSize: 'var(--ev-fs-13)', fontWeight: 600 }}>
                  {f.label}
                </label>
                <input
                  id={`fs-${f.key}`}
                  className="ev-input"
                  value={draft.values[f.key] ?? ''}
                  placeholder={f.hint ?? '—'}
                  onChange={(e) => setValue(f.key, e.target.value)}
                />
              </div>
            ),
          )}
        </div>
      ))}

      <p className="wk-note">
        The draft saves locally in this browser as you type. <strong>Open in new tab</strong> shows the sheet
        exactly as it will be shared — print it to PDF from there. <strong>Download / Copy HTML</strong> give
        you the same file to share or to paste into Claude with the fill prompt.
      </p>
    </div>
  );
}

/* ── Search projections ──────────────────────────────────────────────────── */

export const factsheetPromptSearchText =
  'Claude prompt fill fact-sheet template blank HTML store details do not invent open items to close testing mandate status tags PDF';

export const factsheetLifecycleSearchText = LIFECYCLE.map(
  (s) => `${s.h} ${s.p.map(stripMarkup).join(' ')} ${s.note ? stripMarkup(s.note) : ''}`,
).join(' ');

export const factsheetSheetSearchText = [
  'fill the fact-sheet form open in new tab download HTML copy blank print PDF draft testing mandate Google product testing Meta creative testing',
  ...FACTSHEET_GROUPS.flatMap((g) => [g.title, ...g.fields.map((f) => `${f.label} ${f.hint ?? ''}`)]),
].join(' ');
