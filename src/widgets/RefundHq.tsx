/**
 * Refund rate monitoring in Ecomvest HQ.
 *
 * Ported from docs/refund_sop.html — the Shopify-Flow-era alert system adapted
 * to run inside HQ on webhooks, Slack alerts unchanged. Two widgets:
 *
 *   - RefundHqPipeline: the four automatic steps from webhook to Slack.
 *   - RefundHqResponse: what the team does when an alert fires. The action
 *     always depends on store type — same alert, different response — so the
 *     store type is a picker, and both alert severities update together.
 */
import { useState } from 'react';
import { Rich, stripMarkup } from './Rich';
import { IconAlert, IconCheck } from '../ui/icons';
import { Segmented, Steps, type StepData } from './primitives';

/* ── Pipeline ────────────────────────────────────────────────────────────── */

const PIPELINE: StepData[] = [
  {
    h: 'Order created → increment the order counter',
    p: [
      'On the `orders/create` webhook, HQ reads every line item and adds the quantity sold to that product\'s `orders_count`. Replaces the "Track product order counts" Flow. *HQ · automatic*',
    ],
  },
  {
    h: 'Refund created → increment the refund counter',
    p: [
      'On the `refunds/create` webhook, HQ adds the refunded quantity to that product\'s `refunds_count`. Replaces "Monitor product refund rate and alert Slack". *HQ · automatic*',
    ],
  },
  {
    h: 'Calculate the lifetime refund rate',
    p: [
      '`refund rate = refunds_count ÷ orders_count` — lifetime, per product, per store. Evaluated only on refund events, not on every order. *HQ · automatic*',
    ],
  },
  {
    h: 'Route through the threshold tree → Slack',
    p: [
      'The decision tree below decides whether an alert fires and which one. Every alert carries store, product, refund rate, refund count and order count. *HQ · automatic*',
    ],
  },
];

export function RefundHqPipeline() {
  return (
    <div>
      <p className="wk-panel__lead">
        Two counters per product per store, fed by webhooks, evaluated on every refund.
      </p>
      <Steps steps={PIPELINE} />
      <div className="wk-callout wk-callout--warn" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconAlert size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Check · Dev</strong>
          Webhooks must be <strong>idempotent</strong> — a retried or duplicated webhook cannot
          double-count; deduplicate on the Shopify event ID. Refunds must map back to the{' '}
          <strong>same product ID</strong> used on the order side (variant → parent product), or the
          two counters describe different things. A failed webhook goes to a retry queue and
          surfaces in the health checks — a silently dropped event is the one failure mode that
          corrupts every future alert for that product.
        </div>
      </div>
    </div>
  );
}

export const refundHqPipelineSearchText = [
  'refund rate monitoring HQ webhooks orders create refunds create counters lifetime rate slack idempotent event id retry queue',
  ...PIPELINE.flatMap((s) => [s.h, ...s.p.map(stripMarkup)]),
].join(' ');

/* ── Response by store type ──────────────────────────────────────────────── */

type StoreType = 'google' | 'branded' | 'single';

interface Response {
  investigate: string;
  kill: string;
  killTone: 'go' | 'act' | 'stop';
}

const RESPONSES: Record<StoreType, Response> = {
  google: {
    investigate:
      'Work through the four usual causes before assuming a product problem:\n1. No quote from the supplier?\n2. Out of stock?\n3. Genuine quality issue?\n4. No fulfilment / fulfilment never happened?',
    kill: '**Kill the product.**',
    killTone: 'stop',
  },
  branded: {
    investigate:
      'Go to the supplier: any recent issues on their side, quality drift, delayed fulfilment. Flag the buyer/supplier if quality is suspected.',
    kill:
      '**Check with the supplier first** — recent issues, quality, delayed fulfilment. Kill only if the cause is the product itself.',
    killTone: 'act',
  },
  single: {
    investigate:
      '**Do not kill the product.** Investigate with the supplier and look for an alternative — the product *is* the store.',
    kill:
      '**Do not kill.** Investigate with the supplier and source an alternative. Killing the product kills the store. If a kill is the only option on the table, escalate the store, not the SKU.',
    killTone: 'go',
  },
};

export function RefundHqResponse() {
  const [type, setType] = useState<StoreType>('google');
  const r = RESPONSES[type];

  return (
    <div>
      <p className="wk-panel__lead">
        First, the standard diagnostic — same for every store: check the product page for recent
        reviews and complaints, read the refund reasons in Shopify (Orders → Refunds), and decide
        whether it's <strong>isolated</strong> (one bad batch, sizing, shipping damage) or{' '}
        <strong>systemic</strong>. Then the response branches on store type.
      </p>

      <div className="wk-toolbar">
        <Segmented
          label="Store type"
          options={[
            { value: 'google' as StoreType, label: 'Google / SP store' },
            { value: 'branded' as StoreType, label: 'Branded store' },
            { value: 'single' as StoreType, label: 'Single-product store' },
          ]}
          value={type}
          onChange={setType}
        />
      </div>

      <div className="wk-rule wk-rule--act">
        <div className="wk-rule__body">
          <span className="wk-minitag wk-minitag--act">"To Investigate" fired · Portfolio Manager</span>
          <div style={{ fontSize: 'var(--ev-fs-13)', color: 'var(--ev-text-2)', marginTop: 'var(--ev-sp-2)' }}>
            <Rich text={r.investigate} />
          </div>
          <div style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)', marginTop: 'var(--ev-sp-2)' }}>
            Then monitor for 7–14 days for further alerts before concluding. Don't close a
            fulfilment or stock problem as if it were a product-quality problem — the fix is
            operational, and killing the product hides the real issue.
          </div>
        </div>
      </div>

      <div className={`wk-rule wk-rule--${r.killTone}`} style={{ marginTop: 'var(--ev-sp-3)' }}>
        <div className="wk-rule__body">
          <span className="wk-minitag wk-minitag--stop">"Kill product" fired · Store Owner decides</span>
          <div style={{ fontSize: 'var(--ev-fs-13)', color: 'var(--ev-text-2)', marginTop: 'var(--ev-sp-2)' }}>
            <Rich text={r.kill} />
          </div>
          <div style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)', marginTop: 'var(--ev-sp-2)' }}>
            In every case: escalate immediately to the store owner, pause Google Shopping ads for
            the product if running, and consider hiding it from the storefront pending
            investigation.
          </div>
        </div>
      </div>

      <div className="wk-callout wk-callout--good" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconCheck size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">Check · Store Owner</strong>
          The delist decision is made by the <strong>store owner</strong>, never by HQ and never by
          the alert. Cause identified as isolated or systemic, refund reasons actually read — not
          inferred from the rate — and the supplier reviewed where applicable.
        </div>
      </div>
    </div>
  );
}

export const refundHqResponseSearchText = [
  'response decision tree to investigate kill product portfolio manager store owner reviews complaints refund reasons isolated systemic',
  'pause google shopping ads hide storefront escalate 7-14 days',
  ...Object.entries(RESPONSES).flatMap(([k, r]) => [k, stripMarkup(r.investigate), stripMarkup(r.kill)]),
].join(' ');
