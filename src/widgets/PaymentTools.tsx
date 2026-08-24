/**
 * The three payments-playbook tools, embedded whole.
 *
 * Each tool is a self-contained interactive HTML page (no external requests, no
 * storage) living in docs/tools/ — the canonical copy, not a port. Rebuilding a
 * draggable canvas globe as React widgets would be a rewrite with no payoff, so
 * the page is loaded lazily with a dynamic `?raw` import (its ~0.4–0.8 MB only
 * ships when the doc is opened) and rendered in a sandboxed iframe via srcDoc.
 *
 * The iframe is sized to its content: a small script appended to the document
 * reports its height to the parent over postMessage, so the wiki page scrolls
 * as one surface instead of nesting a second scrollbar.
 */
import { useEffect, useRef, useState } from 'react';
import resizeReporter from './toolResizeReporter.js?raw';

type ToolId = 'payment-gateway-map' | 'payment-methods-globe' | 'payment-coverage-planner';

// Dynamic imports so each tool becomes its own chunk, fetched on first view.
const TOOL_LOADERS: Record<ToolId, () => Promise<string>> = {
  'payment-gateway-map': () =>
    import('../../docs/tools/payment-gateway-map.html?raw').then((m) => m.default),
  'payment-methods-globe': () =>
    import('../../docs/tools/payment-methods-globe.html?raw').then((m) => m.default),
  'payment-coverage-planner': () =>
    import('../../docs/tools/payment-coverage-planner.html?raw').then((m) => m.default),
};

/**
 * Appended to the tool's HTML; browsers accept trailing content after </html>.
 * The script body lives in its own file because production CSP allows these
 * inline scripts by hash (scripts/sync-tool-csp.mjs) — the hash is computed
 * over that file's exact bytes, so the widget must inject those same bytes.
 */
const RESIZE_REPORTER = '<script>' + resizeReporter + '</' + 'script>';

function EmbeddedTool({ tool, title }: { tool: ToolId; title: string }) {
  const [html, setHtml] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [height, setHeight] = useState(720);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let alive = true;
    TOOL_LOADERS[tool]().then(
      (src) => alive && setHtml(src + RESIZE_REPORTER),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [tool]);

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.source !== frameRef.current?.contentWindow) return;
      const d = e.data as { type?: string; height?: number } | null;
      if (d?.type === 'ev-tool-height' && typeof d.height === 'number' && d.height > 0) {
        setHeight(Math.min(Math.max(Math.ceil(d.height), 480), 6000));
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (failed) {
    return <p className="wk-tool__fallback">This tool failed to load — refresh the page to retry.</p>;
  }
  if (html === null) {
    return <div className="wk-tool wk-tool--loading" aria-busy="true" />;
  }
  return (
    <iframe
      ref={frameRef}
      className="wk-tool"
      title={title}
      sandbox="allow-scripts"
      srcDoc={html}
      style={{ height }}
    />
  );
}

export const PaymentGatewayMap = () => (
  <EmbeddedTool tool="payment-gateway-map" title="Payment gateway map — by entity" />
);

export const PaymentMethodsGlobe = () => (
  <EmbeddedTool tool="payment-methods-globe" title="Payment methods by country — globe" />
);

export const PaymentCoveragePlanner = () => (
  <EmbeddedTool tool="payment-coverage-planner" title="Payment coverage planner — entity × markets" />
);

/* Search projections. The tools' full text lives inside the iframe where the
 * indexer can't see it, so the terms someone would actually type are listed
 * here by hand. */

export const paymentGatewayMapSearchText =
  'payment gateway entity jurisdiction United States US UAE Hong Kong HK United Kingdom UK European Union EU Canada ' +
  'Shopify Payments Stripe PayPal Airwallex OceanPayment Tap Mamo Pay Doola onboarding time payout time payout currency ' +
  'multicurrency multi-currency payment methods unlocked Visa Mastercard Amex Apple Pay Google Pay Klarna iDEAL Bancontact ' +
  'availability supply side what an entity can get asset management';

export const paymentMethodsGlobeSearchText =
  'payment methods globe world map country market share shoppers demand side checkout convert local methods ' +
  'cash on delivery COD wallets Apple Pay Google Pay PayPal Klarna iDEAL Bancontact mobile money cards Visa Mastercard ' +
  'Netherlands Germany France Belgium Poland Sweden Italy Spain Brazil Mexico India Japan Saudi Arabia Emirates ' +
  'what a store needs to offer in a market';

export const paymentCoveragePlannerSearchText =
  'payment coverage planner entity target market go no-go recommended setup primary gateway add-on ' +
  'Shopify Payments PayPal external checkout local methods gap uncovered demand flags ' +
  'US UAE Hong Kong UK EU Canada commercial asset management which gateway for which market store launch';
