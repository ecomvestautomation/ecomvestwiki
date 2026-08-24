/**
 * Stripe transaction screenshots — evidence capture for a Shopify Payments
 * appeal. Ported from ECOMVEST_Stripe_Screenshots-SOP.pdf.
 *
 * The two example screenshots in the PDF are not reproduced here: they showed a
 * real customer list (names and email addresses). The captions describing what
 * a correct screenshot contains carry the instruction without the PII.
 */
import { DoDont, Steps, type StepData } from './primitives';
import { stripMarkup } from './Rich';

const STEPS: StepData[] = [
  {
    h: 'Open your Stripe Transactions',
    p: ['Log in to Stripe → **Transactions** in the left menu, on the **Payments** tab.'],
  },
  {
    h: 'Filter to Succeeded, and keep the date range wide',
    p: [
      'Click the **Succeeded** tile so only completed payments show. Leave the history spanning a **long period** — the longer the visible timeline, the better it works for the appeal. **Do not narrow the date filter.**',
      'A correct screenshot shows: the **Succeeded** tile selected, each row showing amount, customer and date, and the **"Showing 1–20 of N items"** count visible at the bottom.',
    ],
  },
  {
    h: 'Screenshot these four pages',
    p: [
      'Using **Previous** / **Next** at the bottom, take a **full-screen** screenshot of each:',
    ],
    ol: [
      '**First page** — most recent transactions.',
      '**Second page** — click Next once.',
      '**Second-to-last page** — near the end.',
      '**Last page** — oldest transactions.',
    ],
    note: 'First and last pages together prove the span; the two interior pages prove it is continuous rather than two bursts.',
  },
  {
    h: 'Also export the full CSV',
    p: [
      'Click **Export** (top right). In the dialog, set **Date range** to **All**, keep the default columns, then click **Export** to download.',
      'Keep the **Succeeded** filter applied and keep the default 23 columns. This gives the complete history in one file.',
    ],
  },
  {
    h: 'Send everything to Ecomvest',
    p: [
      'Share the **four screenshots** and the **exported CSV** with the Ecomvest team so we can prepare and submit the appeal on your behalf.',
    ],
  },
];

const DODONT = [
  { ok: true, text: 'Show the **Succeeded** filter active and the **dates** clearly in each screenshot.' },
  { ok: true, text: 'Capture the **full screen** including amounts and the "Showing X of Y items" count.' },
  { ok: false, text: "**Don't crop out the dates or status filter** — those are the key proof points." },
  { ok: false, text: "**Don't narrow the date range** or hide older transactions." },
];

export function StripeSteps() {
  return (
    <div>
      <Steps steps={STEPS} />
      <h3 id="do-and-don-t" style={{ margin: 'var(--ev-sp-10) 0 var(--ev-sp-3)' }}>
        Do &amp; don't
      </h3>
      <DoDont items={DODONT} />
    </div>
  );
}

export const stripeStepsSearchText = [
  'Stripe transaction screenshots CSV export Shopify Payments appeal evidence succeeded filter',
  ...STEPS.flatMap((s) => [stripMarkup(s.h), ...s.p.map(stripMarkup), ...(s.ol ?? []).map(stripMarkup)]),
  ...DODONT.map((d) => stripMarkup(d.text)),
].join(' ');
