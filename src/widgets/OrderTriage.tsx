/**
 * Open order → processing flow. Five steps, each a rule set rather than a
 * single instruction, because every step branches on what you find.
 *
 * Ported from "order-triage-flow (1).html". That file loaded Inter and IBM Plex
 * Mono from fonts.googleapis.com, which a `font-src 'self'` CSP blocks
 * (PLAN §2.1 item 2). All type here is self-hosted.
 */
import { Collapsible, Rules, type RuleData } from './primitives';
import { stripMarkup } from './Rich';

interface Step {
  n: number;
  title: string;
  phase: string;
  when: string;
  lede: string;
  rules: RuleData[];
}

const STEPS: Step[] = [
  {
    n: 1,
    title: 'Check timing & payment method',
    phase: 'Timing',
    when: 'Picking up any open order',
    lede: "Check the order date against the payment method to know how long it can stay open. Measure from the order's creation date.",
    rules: [
      {
        tone: 'chk',
        text: '**If PayPal, Klarna or IDEAL** — close within **36 hours** max.',
        subs: [
          { tone: 'chk', tag: 'follow up', text: 'Send an initial follow-up after 24 hours.' },
          { tone: 'stop', tag: 'close', text: 'No answer? Follow up again 12 hours later, then close it.' },
        ],
        why: {
          k: 'Why so short',
          text: 'These methods mostly side with the customer, so a chargeback here could create a real risk of account suspension.',
        },
      },
      {
        tone: 'chk',
        text: '**If any other payment method (cards)** — **48 hours** max.',
        subs: [
          { tone: 'chk', tag: 'follow up', text: 'Send an initial follow-up after 24 hours.' },
          { tone: 'stop', tag: 'close', text: 'No answer after another 24 hours — close it.' },
        ],
        why: {
          k: 'Why longer',
          text: 'Cards give us more room, and Disputifier is there to protect us if a dispute happens.',
        },
      },
    ],
  },
  {
    n: 2,
    title: "Confirm it's a Service Point store",
    phase: 'Scope',
    when: 'Before working the order',
    lede: "Check whether the order belongs to a store that's on Service Points. This decides how it's supplied.",
    rules: [
      { tone: 'go', text: "**If it's a Service Point store** — continue to the quote check (step 3)." },
      {
        tone: 'act',
        text: "**If it isn't** — the order is supplied by an **individual supplier**:",
        subs: [
          {
            tone: 'act',
            tag: 'contact supplier',
            text: "Go to the supplier's Discord channel directly and message them asking for an update on the order.",
          },
        ],
      },
    ],
  },
  {
    n: 3,
    title: 'Quote & status check',
    phase: 'Quote',
    when: 'Order is in scope',
    lede: "Open the order and check the product's quote.",
    rules: [
      {
        tone: 'go',
        text: '**If the quote is already accepted** — check for an address issue (step 5). If the address is clean and status shows **Processing**, the order is good — nothing to do.',
      },
      {
        tone: 'act',
        text: '**If it\'s Processing but has no tracking ID after 3–4 days** — chase the shipment:',
        subs: [
          { tone: 'act', tag: 'check payment', text: 'Confirm whether the order is paid for on Service Points.' },
          {
            tone: 'act',
            tag: 'message supplier',
            text: "If it's paid — message the supplier directly on Slack and ask why it hasn't been shipped out and why there's no tracking number.",
          },
        ],
      },
      {
        tone: 'act',
        text: "**If a quote exists but isn't accepted** — check the selling price and margin **before** accepting:",
        subs: [
          { tone: 'go', tag: 'accept', text: 'Healthy margin — accept the quote.' },
          {
            tone: 'act',
            tag: 'accept anyway',
            text: 'Lower margin but still not a loss — accept it and ship the order out. Better than losing the whole order over a reduced margin.',
          },
          {
            tone: 'stop',
            tag: 'check first',
            text: "A complete loss — don't proceed alone. Cross-check with **Sarah or Mehdi** and get confirmation before proceeding, or not.",
          },
        ],
        why: {
          k: 'Why we change the price in Shopify',
          text: 'To protect against losses or reduced margins on future orders — not just this one.',
        },
      },
      {
        tone: 'chk',
        text: "**If the status isn't Processing** — re-check the quote: if there's one to accept, run the margin check above; if there's no quote or the variant is OOS, go to step 4.",
      },
    ],
  },
  {
    n: 4,
    title: 'No quote or variant OOS — requote',
    phase: 'Sourcing',
    when: 'No quote, or a quote exists but the variant is out of stock',
    lede: 'Send the product name and store name to all suppliers. Reference the placed order and ask if they can requote it — urgently.',
    rules: [
      { tone: 'go', text: '**If a quote comes back** — accept it.' },
      {
        tone: 'act',
        text: "**If no quote within 4–5 hours, or suppliers can't quote** — ask CS to check with the customer:",
        subs: [
          {
            tone: 'go',
            tag: 'offer',
            text: 'Will the customer accept an alternative product, or a refund via coupon code?',
          },
          {
            tone: 'stop',
            tag: 'refund',
            text: 'No customer response within 24 hours — refund the customer directly.',
          },
        ],
      },
    ],
  },
  {
    n: 5,
    title: 'Address issues',
    phase: 'Address',
    when: 'The order has an address problem',
    lede: "Check the address errors and see whether it's something you can fix — e.g. a house number on a different line, or an obvious typo.",
    rules: [
      {
        tone: 'go',
        text: '**If you can fix it** — correct the address on the Shopify order and carry on with the status check.',
      },
      {
        tone: 'act',
        text: "**If it can't be fixed by us** — flag CS immediately and get the correct address:",
        subs: [
          {
            tone: 'act',
            tag: 'escalate',
            text: 'Global Support on WhatsApp, Inbox Unity on Slack. Ask them to get the right address, then add a comment on the Shopify order that it is done.',
          },
          {
            tone: 'stop',
            tag: 'refund & close',
            text: "If the order has been open more than 3 days — wait 1 day for a customer response — if still nothing, refund and close.",
          },
        ],
      },
    ],
  },
];

export function OrderTriageSteps() {
  return (
    <div>
      <div className="wk-toolbar wk-print-hide" style={{ marginBottom: 'var(--ev-sp-3)' }}>
        <span className="wk-minitag wk-minitag--go">proceed</span>
        <span className="wk-minitag wk-minitag--act">action / escalate</span>
        <span className="wk-minitag wk-minitag--stop">refund</span>
        <span className="wk-minitag wk-minitag--chk">check</span>
      </div>

      {STEPS.map((s) => (
        <Collapsible
          key={s.n}
          className="wk-stage"
          headClassName="wk-stage__head"
          bodyClassName="wk-stage__body"
          defaultOpen
          head={
            <>
              <span className="wk-stage__n">{s.n}</span>
              <span className="wk-stage__meta">
                <span className="wk-stage__title">{s.title}</span>
                <span className="wk-stage__goal">When · {s.when}</span>
              </span>
              <span className="wk-stage__count">{s.phase}</span>
            </>
          }
        >
          <p style={{ padding: 'var(--ev-sp-3) 0', fontSize: 'var(--wk-fs-15)', color: 'var(--ev-text-2)', lineHeight: 1.65 }}>
            {s.lede}
          </p>
          <Rules rules={s.rules} />
        </Collapsible>
      ))}
    </div>
  );
}

export const orderTriageSearchText = [
  'open order processing flow triage timing payment method PayPal Klarna IDEAL 36 hours 48 hours Disputifier Service Points quote status requote address issues',
  ...STEPS.flatMap((s) => [
    `${s.n} ${s.title} ${s.phase} ${s.when} ${s.lede}`,
    ...s.rules.flatMap((r) => [
      stripMarkup(r.text),
      ...(r.subs ?? []).map((x) => `${x.tag} ${stripMarkup(x.text)}`),
      r.why ? `${r.why.k} ${stripMarkup(r.why.text)}` : '',
    ]),
  ]),
].join(' ');
