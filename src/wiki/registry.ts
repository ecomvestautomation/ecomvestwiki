/**
 * The registry — every document in the wiki, in one typed index.
 *
 * Markdown prose is imported with Vite's `?raw`, so it ships in the bundle and
 * needs no fetch, no loading state and no Firestore round-trip to read. Git
 * gives it diffs, review and history: these SOPs already have versioning baked
 * into their content (supply-chain-overview is literally a before/after of a
 * process change), so diffs are a requirement rather than a nicety (PLAN §5.1).
 *
 * What is here is the BASELINE, and since the wiki lost its sign-in it is also
 * how procedures are edited: change the markdown, deploy. Overrides stored in
 * Firestore are still layered over this at read time (lib/docEdits.ts), but only
 * the console or the Admin SDK can write one now. Two consequences worth
 * knowing:
 *
 *   - Every md block carries a `key`, and it must stay stable forever — it is
 *     the address an override is filed under. Renaming one orphans the override.
 *   - Editing the markdown file below does NOT change what an overridden block
 *     shows; the Firestore override wins until it is deleted. If a document
 *     ignores your edit, look for a `doc_edits/{docId}` document holding that
 *     block's key.
 */
import type { WikiDoc } from './types';

import mdPaypal from '../content/paypal-business.md?raw';
import mdPaypalClose from '../content/paypal-business-close.md?raw';
import mdStripe from '../content/stripe-screenshots.md?raw';
import mdStripeClose from '../content/stripe-screenshots-close.md?raw';
import mdGmcFoundation from '../content/gmc-foundation.md?raw';
import mdGmcFoundationClose from '../content/gmc-foundation-close.md?raw';
import mdGmcBuild from '../content/gmc-build.md?raw';
import mdGmcBuildClose from '../content/gmc-build-close.md?raw';
import mdGmcCatalog from '../content/gmc-catalog.md?raw';
import mdGmcCatalogImages from '../content/gmc-catalog-images.md?raw';
import mdGmcSuspension from '../content/gmc-suspension.md?raw';
import mdGmcSuspensionClose from '../content/gmc-suspension-close.md?raw';
import mdGmcTemplates from '../content/gmc-templates.md?raw';
import mdListing from '../content/listing-process.md?raw';
import mdListingClose from '../content/listing-process-close.md?raw';
import mdEvaluation from '../content/product-evaluation.md?raw';
import mdEvaluationClose from '../content/product-evaluation-close.md?raw';
import mdPriceNew from '../content/price-new-product.md?raw';
import mdPriceNewClose from '../content/price-new-product-close.md?raw';
import mdPriceBacklog from '../content/price-backlog.md?raw';
import mdPriceBacklogClose from '../content/price-backlog-close.md?raw';
import mdPriceAtc from '../content/price-atc.md?raw';
import mdPriceAtcClose from '../content/price-atc-close.md?raw';
import mdMetaTesting from '../content/product-testing-meta.md?raw';
import mdMetaTestingClose from '../content/product-testing-meta-close.md?raw';
import mdRefundHq from '../content/refund-hq.md?raw';
import mdRefundHqThresholds from '../content/refund-hq-thresholds.md?raw';
import mdRefundHqSetup from '../content/refund-hq-setup.md?raw';
import mdRefundHqChecks from '../content/refund-hq-checks.md?raw';
import mdRefundHqClose from '../content/refund-hq-close.md?raw';
import mdOrderTriage from '../content/order-triage.md?raw';
import mdOrderTriageClose from '../content/order-triage-close.md?raw';
import mdSupplyChain from '../content/supply-chain.md?raw';
import mdSupplyChainClose from '../content/supply-chain-close.md?raw';
import mdRefund from '../content/refund-alerts.md?raw';
import mdRefundClose from '../content/refund-alerts-close.md?raw';
import mdReference from '../content/reference.md?raw';
import mdReferenceClose from '../content/reference-close.md?raw';
import mdSopRequests from '../content/sop-requests.md?raw';
import mdGatewayMap from '../content/payment-gateway-map.md?raw';
import mdGatewayMapClose from '../content/payment-gateway-map-close.md?raw';
import mdMethodsGlobe from '../content/payment-methods-globe.md?raw';
import mdMethodsGlobeClose from '../content/payment-methods-globe-close.md?raw';
import mdCoveragePlanner from '../content/payment-coverage-planner.md?raw';
import mdCoveragePlannerClose from '../content/payment-coverage-planner-close.md?raw';
import mdFactsheet from '../content/store-factsheet.md?raw';
import mdFactsheetFields from '../content/store-factsheet-fields.md?raw';
import mdFactsheetClose from '../content/store-factsheet-close.md?raw';
import mdFactsheetTemplate from '../content/store-factsheet-template.md?raw';
import mdFactsheetTemplateClose from '../content/store-factsheet-template-close.md?raw';
import mdHandover from '../content/post-handover-knowledge.md?raw';
import mdHandoverClose from '../content/post-handover-knowledge-close.md?raw';
import mdDispute from '../content/dispute-management.md?raw';
import mdDisputeSupplier from '../content/dispute-management-supplier.md?raw';
import mdDisputeHq from '../content/dispute-management-hq.md?raw';
import mdDisputeClose from '../content/dispute-management-close.md?raw';
import mdDisputeHealth from '../content/dispute-health-check.md?raw';
import mdDisputeHealthClose from '../content/dispute-health-check-close.md?raw';
import mdFinHandover from '../content/financial-handover-buyer.md?raw';
import mdFinHandoverClose from '../content/financial-handover-buyer-close.md?raw';
import mdFinHandoverChk from '../content/financial-handover-checklist.md?raw';
import mdFinHandoverChkClose from '../content/financial-handover-checklist-close.md?raw';

const OWNER_OPS = 'Ecomvest Ops Department';

export const DOCS: WikiDoc[] = [
  /* ══════════════════ Investor onboarding ══════════════════ */
  {
    id: 'paypal-business',
    title: 'PayPal Business account setup',
    summary:
      'Personal account first, wait 24 hours, then upgrade in place — plus the 30-day location rules that keep the account out of review. One document, country-selectable.',
    category: 'investor',
    audience: 'Investors (Canada, UAE)',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['paypal', 'business account', 'canada', 'uae', 'vpn', 'mysterium', 'sin', 'trade licence', 'personal upgrade'],
    source: 'ECOMVEST_PayPal-Business-{Canada,UAE}-SOP.pdf',
    blocks: [
      { kind: 'md', key: 'paypal-business', src: mdPaypal },
      { kind: 'widget', id: 'paypal-setup' },
      { kind: 'md', key: 'paypal-business-close', src: mdPaypalClose },
    ],
  },
  {
    id: 'stripe-screenshots',
    title: 'Stripe transaction screenshots',
    summary:
      'Capturing proof of a business in good standing from Stripe — four screenshots and a full CSV export — to support a Shopify Payments suspension appeal.',
    category: 'investor',
    audience: 'Investors with a Stripe account',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['stripe', 'shopify payments', 'appeal', 'suspension', 'csv', 'screenshots', 'succeeded'],
    source: 'ECOMVEST_Stripe_Screenshots-SOP.pdf',
    blocks: [
      { kind: 'md', key: 'stripe-screenshots', src: mdStripe },
      { kind: 'widget', id: 'stripe-steps', section: { n: '01', title: 'How to capture the proof' } },
      { kind: 'md', key: 'stripe-screenshots-close', src: mdStripeClose },
    ],
  },

  /* ══════════════════ Growth & GMC ══════════════════ */
  {
    id: 'gmc-foundation',
    title: 'GMC foundation',
    summary:
      'The four pieces of standing infrastructure every store must keep live, and the payment-profile checker for the mismatch that fires most Misrepresentation reviews.',
    category: 'growth',
    audience: 'Growth / store build',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['gmc', 'merchant center', 'clarity', 'search console', 'payment profile', 'misrepresentation', 'entity'],
    source: 'gmc-sop.html',
    blocks: [
      { kind: 'md', key: 'gmc-foundation', src: mdGmcFoundation },
      { kind: 'widget', id: 'gmc-foundation', section: { n: '01', title: 'Required infrastructure' } },
      {
        kind: 'widget',
        id: 'payment-matcher',
        section: { n: '02', title: 'Payment-profile exact-match check', hint: 'paste all three' },
      },
      { kind: 'md', key: 'gmc-foundation-close', src: mdGmcFoundationClose },
    ],
  },
  {
    id: 'gmc-build',
    title: 'GMC build stages',
    summary:
      'The linear launch runway: ten stages from parking the domain to controlled scaling, with the two hard waiting gates that skipping causes most suspensions.',
    category: 'growth',
    audience: 'Growth / store build',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['gmc', 'launch', 'gates', 'timeline', 'shopping ads', 'budget', 'domain age', 'free listings'],
    source: 'gmc-sop.html',
    blocks: [
      { kind: 'md', key: 'gmc-build', src: mdGmcBuild },
      { kind: 'widget', id: 'gmc-timeline', section: { n: '01', title: 'Timeline' } },
      { kind: 'widget', id: 'gate-timers', section: { n: '02', title: 'Waiting gates', hint: 'set your dates' } },
      { kind: 'widget', id: 'gmc-stages', section: { n: '03', title: 'The stages' } },
      { kind: 'md', key: 'gmc-build-close', src: mdGmcBuildClose },
    ],
  },
  {
    id: 'gmc-catalog',
    title: 'Catalog audit',
    summary:
      'A severity-scored risk register for grading a live catalogue against Merchant Center policy. Clear every Critical and High before syncing.',
    category: 'growth',
    audience: 'Growth / product management',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['catalog', 'audit', 'feed', 'gtin', 'inventory', 'titles', 'images', 'scarcity', 'disapproval'],
    source: 'gmc-sop.html',
    blocks: [
      { kind: 'md', key: 'gmc-catalog', src: mdGmcCatalog },
      { kind: 'widget', id: 'risk-register', section: { n: '01', title: 'Risk register', hint: 'tap a tile to filter' } },
      { kind: 'md', key: 'gmc-catalog-images', src: mdGmcCatalogImages },
      { kind: 'widget', id: 'catalog-audit-prompt', section: { n: '02', title: 'Generate a fresh audit' } },
    ],
  },
  {
    id: 'gmc-suspension',
    title: 'Suspension recovery',
    summary:
      'Diagnose which trigger actually fired, then run the matching appeal path. The first Misrepresentation review is expected on every account; recurring ones are not.',
    category: 'growth',
    audience: 'Growth / store build',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['suspension', 'misrepresentation', 'appeal', 'reinstatement', 'cool-down', 'recrawl', 'request review'],
    source: 'gmc-sop.html',
    blocks: [
      { kind: 'md', key: 'gmc-suspension', src: mdGmcSuspension },
      { kind: 'widget', id: 'gmc-diagnosis', section: { n: '01', title: 'Diagnose the trigger', hint: 'pick a symptom' } },
      { kind: 'widget', id: 'gmc-appeal-paths', section: { n: '02', title: 'File the appeal — pick the path' } },
      { kind: 'widget', id: 'gmc-evidence', section: { n: '03', title: 'Evidence pack — the five screenshots' } },
      { kind: 'md', key: 'gmc-suspension-close', src: mdGmcSuspensionClose },
    ],
  },
  {
    id: 'gmc-templates',
    title: 'Appeal & page templates',
    summary:
      'The appeal letter with its five exhibit slots, the ~1000-character form message, the Claude prompts that draft both, and two complete Liquid store pages.',
    category: 'growth',
    audience: 'Growth / store build',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['template', 'appeal letter', 'liquid', 'about us', 'terms of service', 'prompt', 'exhibits', 'docx'],
    source: 'gmc-sop.html',
    blocks: [
      { kind: 'md', key: 'gmc-templates', src: mdGmcTemplates },
      { kind: 'widget', id: 'tpl-appeal', section: { n: '01', title: 'Appeal — letter' } },
      { kind: 'widget', id: 'tpl-message', section: { n: '02', title: 'Appeal — form message' } },
      { kind: 'widget', id: 'tpl-generators', section: { n: '03', title: 'Appeal — Claude generators' } },
      { kind: 'widget', id: 'tpl-pages', section: { n: '04', title: 'Store pages' } },
    ],
  },

  /* ══════════════════ Product management ══════════════════ */
  {
    id: 'listing-process',
    title: 'Product listing process',
    summary:
      'Research to live, in six stages. New products are forced Out Of Stock within six hours so nothing sells before it is quoted.',
    category: 'product',
    audience: 'Product Management',
    owner: 'Product Management',
    updated: '2026-07-29',
    status: 'live',
    keywords: ['listing', 'upload', 'research', 'out of stock', 'quotation', 'shopify flow', 'copyhero', 'brandsearch'],
    source: 'listing-process-flow_updated.html',
    blocks: [
      { kind: 'md', key: 'listing-process', src: mdListing },
      { kind: 'widget', id: 'listing-flow', section: { n: '01', title: 'The flow', hint: 'tap a stage to expand' } },
      { kind: 'md', key: 'listing-process-close', src: mdListingClose },
    ],
  },
  {
    id: 'product-evaluation',
    title: 'Product evaluation & deactivation',
    summary:
      'Identifying underperformers by ad spend rather than age, and removing them to keep the feed efficient. High-volume stores only.',
    category: 'product',
    audience: 'Product Management / Marketing',
    owner: 'Product Management',
    updated: '2026-07-29',
    status: 'live',
    keywords: ['evaluation', 'deactivation', 'spend threshold', 'atc', 'add to cart', 'removal', 'sku count'],
    source: 'product-evaluation-sop_updated.html',
    blocks: [
      { kind: 'md', key: 'product-evaluation', src: mdEvaluation },
      { kind: 'widget', id: 'spend-threshold', section: { n: '01', title: 'Spend threshold checker' } },
      { kind: 'widget', id: 'evaluation-criteria', section: { n: '02', title: 'Secondary indicators' } },
      { kind: 'widget', id: 'keep-remove', section: { n: '03', title: 'Decision' } },
      { kind: 'md', key: 'product-evaluation-close', src: mdEvaluationClose },
    ],
  },
  {
    id: 'price-new-product',
    title: 'New product — price assessment',
    summary:
      "Pricing a brand-new product: list at the competitor's price and Out of Stock, get the quote, reassess into the store's margin range, then close the gap to the competitor to at most 5% before going live.",
    category: 'product',
    audience: 'Product Management / Supply Chain',
    owner: 'Product Management',
    updated: '2026-07-31',
    status: 'live',
    keywords: ['price', 'pricing', 'new product', 'competitor', '5%', 'margin range', 'quote', 'cogs', 'out of stock', 'go live'],
    source: 'docs/sop_new_product.html',
    blocks: [
      { kind: 'md', key: 'price-new-product', src: mdPriceNew },
      { kind: 'widget', id: 'price-new-flow', section: { n: '01', title: 'The flow' } },
      { kind: 'widget', id: 'price-vs-competitor', section: { n: '02', title: 'Decision — our price vs competitor' } },
      { kind: 'md', key: 'price-new-product-close', src: mdPriceNewClose },
    ],
  },
  {
    id: 'price-backlog',
    title: 'Backlog cleaning & price revision',
    summary:
      "The daily margin review of live products getting sessions (last 60 days), plus Chen's Monday review of recently-live products. Margin-driven; the competitor price is not checked here.",
    category: 'product',
    audience: 'Product Management',
    owner: 'Product Management',
    updated: '2026-07-31',
    status: 'live',
    keywords: ['backlog', 'price revision', 'sessions', '60 days', 'daily report', 'weekly review', 'chen', 'margin range', 're-quote', 'cogs'],
    source: 'docs/sop_backlog.html',
    blocks: [
      { kind: 'md', key: 'price-backlog', src: mdPriceBacklog },
      { kind: 'widget', id: 'backlog-daily', section: { n: '01', title: 'Daily backlog — sessions in the last 60 days' } },
      { kind: 'widget', id: 'backlog-weekly', section: { n: '02', title: 'Weekly review — recently-live products' } },
      { kind: 'md', key: 'price-backlog-close', src: mdPriceBacklogClose },
    ],
  },
  {
    id: 'price-atc',
    title: 'Added to cart but not sold',
    summary:
      'When a product gets add-to-carts but no sales, demand is proven — act on price. Within the margin range → renegotiate COGS; above it → lower the price; below it → reassess from COGS.',
    category: 'product',
    audience: 'Product Management / Supply Chain',
    owner: 'Product Management',
    updated: '2026-07-31',
    status: 'live',
    keywords: ['add to cart', 'atc', 'not sold', 'abandoned', 'demand', 'renegotiate', 'cogs', 'margin range', 'lower price'],
    source: 'docs/sop_atc_not_sold.html',
    blocks: [
      { kind: 'md', key: 'price-atc', src: mdPriceAtc },
      { kind: 'widget', id: 'atc-decision', section: { n: '01', title: 'Decision — where is the margin?' } },
      { kind: 'md', key: 'price-atc-close', src: mdPriceAtcClose },
    ],
  },
  {
    id: 'product-testing-meta',
    title: 'Product testing on Meta',
    summary:
      'The agreed testing cycle as a working-day timeline: research week → list finalization → sourcing → upload & optimization → campaign launch, with owners and an exit check at every stage.',
    category: 'product',
    audience: 'Product / Supply Chain / Creative / Marketing',
    owner: 'Product Management',
    updated: '2026-07-31',
    status: 'live',
    keywords: ['meta', 'facebook', 'testing', 'campaign', 'timeline', 'branded stores', 'creative', 'sourcing', 'chen', 'sarah', 'renee', 'marketing'],
    source: 'docs/sop_product_testing_meta.html',
    blocks: [
      { kind: 'md', key: 'product-testing-meta', src: mdMetaTesting },
      { kind: 'widget', id: 'meta-testing-timeline', section: { n: '01', title: 'The timeline', hint: 'working days from kickoff' } },
      { kind: 'md', key: 'product-testing-meta-close', src: mdMetaTestingClose },
    ],
  },

  /* ══════════════════ Supply chain & ops ══════════════════ */
  {
    id: 'order-triage',
    title: 'Open order triage',
    summary:
      'Working an open order to resolution: the 36h/48h window by payment method, the quote and margin check, requoting, and address fixes.',
    category: 'supply',
    audience: 'Supply Chain / Ops',
    owner: 'Supply Chain / Ops',
    updated: '2026-07-29',
    status: 'live',
    keywords: ['open order', 'triage', 'paypal', 'klarna', 'ideal', 'chargeback', 'requote', 'address', 'disputifier'],
    source: 'order-triage-flow (1).html',
    blocks: [
      { kind: 'md', key: 'order-triage', src: mdOrderTriage },
      {
        kind: 'widget',
        id: 'order-deadline',
        section: { n: '01', title: 'Deadline calculator', hint: 'start here' },
      },
      { kind: 'widget', id: 'order-triage-steps', section: { n: '02', title: 'The five steps' } },
      { kind: 'md', key: 'order-triage-close', src: mdOrderTriageClose },
    ],
  },
  {
    id: 'supply-chain',
    title: 'Supply chain: before / after',
    summary:
      'The Service Points fulfilment flow side by side, showing exactly what changed at the end of June — and the COGS target that was wrong for months before that.',
    category: 'supply',
    audience: 'Supply Chain / Ops',
    owner: 'Supply Chain / Ops',
    updated: '2026-08-20',
    status: 'live',
    wide: true,
    keywords: ['supply chain', 'service points', 'cogs', 'quotation', 'cancellation', '17track', 'chargeback', 'romy'],
    source: 'supply-chain-overview.html',
    blocks: [
      { kind: 'md', key: 'supply-chain', src: mdSupplyChain },
      { kind: 'widget', id: 'before-after', section: { n: '01', title: 'Side by side' } },
      { kind: 'md', key: 'supply-chain-close', src: mdSupplyChainClose },
    ],
  },
  {
    id: 'refund-monitoring-hq',
    title: 'Refund rate monitoring in HQ',
    summary:
      'The refund alert system moved from Shopify Flow into Ecomvest HQ: webhook-fed counters per product per store, the same thresholds, Slack alerts unchanged — plus the setup, seeding and standing controls that keep the rates honest.',
    category: 'supply',
    audience: 'Supply Chain / Dev / Portfolio Managers',
    owner: 'Supply Chain / Ops',
    updated: '2026-08-20',
    status: 'review',
    keywords: ['refund rate', 'monitoring', 'hq', 'ecomvest hq', 'webhooks', 'shopify flow', 'kill product', 'to investigate', 'thresholds', 'seeding', 'metafields', 'slack', 'refund-alerts'],
    source: 'docs/refund_sop.html',
    blocks: [
      { kind: 'md', key: 'refund-hq', src: mdRefundHq },
      { kind: 'widget', id: 'refund-hq-pipeline', section: { n: '01', title: 'How it runs in Ecomvest HQ' } },
      { kind: 'md', key: 'refund-hq-thresholds', src: mdRefundHqThresholds, section: { n: '02', title: 'Alert decision tree' } },
      { kind: 'widget', id: 'refund-hq-response', section: { n: '03', title: 'Response — what the team does', hint: 'pick the store type' } },
      { kind: 'md', key: 'refund-hq-setup', src: mdRefundHqSetup, section: { n: '04', title: 'One-time setup — per store, before activation' } },
      { kind: 'md', key: 'refund-hq-checks', src: mdRefundHqChecks, section: { n: '05', title: 'Check & balance — keeping the system honest' } },
      { kind: 'md', key: 'refund-hq-close', src: mdRefundHqClose },
    ],
  },

  /* ══════════════════ Customer service ══════════════════ */
  {
    id: 'refund-alerts',
    title: 'Refund & order alerts',
    summary:
      'What to do when an alert lands in Slack. Two decision trees — "Order opened" and "Refund" — with one governing rule: investigate first.',
    category: 'cs',
    audience: 'Ops / Customer Service',
    owner: 'Customer Service',
    updated: '2026-08-20',
    status: 'live',
    keywords: ['refund', 'alert', 'slack', 'order opened', 'investigate', 'kill', 'draft', 'flowchart'],
    source: 'refund_alert_sop (1).pdf',
    blocks: [
      { kind: 'md', key: 'refund-alerts', src: mdRefund },
      { kind: 'widget', id: 'refund-alert-flows', section: { n: '01', title: 'The two flows' } },
      { kind: 'md', key: 'refund-alerts-close', src: mdRefundClose },
    ],
  },

  {
    id: 'dispute-management',
    title: 'Dispute management — decision engine',
    summary:
      'Every dispute is one stage × one reason. Those tags drive a rate per product, a kill line, what CS does about it, and who pays for it. Chargeback responses are outsourced and rarely won, so prevention carries the document.',
    category: 'cs',
    audience: 'CS Agency / Product / Supply Chain / Portfolio Managers / Dev',
    owner: 'Customer Service',
    updated: '2026-08-20',
    status: 'review',
    keywords: ['dispute', 'chargeback', 'claim', 'inquiry', 'RFI', 'INR', 'SNAD', 'item not received', 'not as described', 'paypal', 'klarna', 'disputifier', 'kill line', 'processor ratio', 'prevention', 'supplier recovery', 'decision engine', 'fraud'],
    source: 'docs/sop_dispute_management.html',
    blocks: [
      { kind: 'md', key: 'dispute-management', src: mdDispute },
      { kind: 'widget', id: 'dispute-definitions', section: { n: '00', title: 'Definitions — stage × reason' } },
      { kind: 'widget', id: 'dispute-kill-lines', section: { n: '01', title: 'Kill decision', hint: 'tap a store type' } },
      { kind: 'widget', id: 'dispute-response', section: { n: '02', title: 'Response decision', hint: 'tag the case' } },
      { kind: 'widget', id: 'dispute-processor', section: { n: '03', title: 'Processor decision' } },
      { kind: 'md', key: 'dispute-management-supplier', src: mdDisputeSupplier, section: { n: '04', title: 'Supplier recovery decision' } },
      { kind: 'widget', id: 'dispute-prevention', section: { n: '05', title: 'Prevention — the main goal', hint: 'tap to filter' } },
      { kind: 'md', key: 'dispute-management-hq', src: mdDisputeHq, section: { n: '06', title: 'How we implement it in HQ' } },
      { kind: 'md', key: 'dispute-management-close', src: mdDisputeClose },
    ],
  },
  {
    id: 'dispute-health-check',
    title: 'Store dispute health',
    summary:
      'One store at a time: enter its current rates, see which side of every line it sits on, then work the preventive actions. The instrument for the weekly dispute review.',
    category: 'cs',
    audience: 'Portfolio Managers / Product Ops / Customer Service',
    owner: 'Customer Service',
    updated: '2026-08-20',
    status: 'review',
    keywords: ['dispute health', 'checklist', 'thresholds', 'chargeback rate', 'refund rate', 'weekly review', 'preventive', 'corrective', 'fashion', 'lighting', 'paypal', 'klarna', 'store check'],
    source: 'docs/store_dispute_health_checklist.html',
    blocks: [
      { kind: 'md', key: 'dispute-health-check', src: mdDisputeHealth },
      { kind: 'widget', id: 'dispute-health-rates', section: { n: '01', title: 'Threshold check', hint: 'enter current rates' } },
      { kind: 'widget', id: 'dispute-health-actions', section: { n: '02', title: 'Actions' } },
      { kind: 'md', key: 'dispute-health-check-close', src: mdDisputeHealthClose },
    ],
  },

  /* ══════════════════ Asset management ══════════════════ */
  {
    id: 'store-factsheet',
    title: 'Store fact-sheet',
    summary:
      'Every store in the portfolio has exactly one fact-sheet — the single reference the whole team works from. What it is for, when to create one, how to fill it via Claude, and how to keep it current.',
    category: 'assets',
    audience: 'Asset Management / all store owners',
    owner: 'Asset Management',
    updated: '2026-08-04',
    status: 'live',
    keywords: ['fact-sheet', 'factsheet', 'store', 'onboarding', 'single source of truth', 'testing mandate', '1password', 'vault', 'open items', 'claude prompt', 'p&l', 'aov'],
    source: 'docs/reference_factsheet.html',
    blocks: [
      { kind: 'md', key: 'store-factsheet', src: mdFactsheet },
      { kind: 'widget', id: 'factsheet-prompt', section: { n: '01', title: 'Fill it via Claude' } },
      { kind: 'widget', id: 'factsheet-lifecycle', section: { n: '02', title: 'When & how to use it' } },
      { kind: 'md', key: 'store-factsheet-fields', src: mdFactsheetFields, section: { n: '03', title: 'What goes in each field' } },
      { kind: 'md', key: 'store-factsheet-close', src: mdFactsheetClose },
    ],
  },
  {
    id: 'store-factsheet-template',
    title: 'Store fact-sheet — template',
    summary:
      'The fact-sheet itself, fillable right here: type the store details in, open the finished sheet in a new tab, print it to PDF, or download/copy the HTML. One per store.',
    category: 'assets',
    audience: 'Asset Management',
    owner: 'Asset Management',
    updated: '2026-08-04',
    status: 'live',
    keywords: ['template', 'fact-sheet', 'factsheet', 'blank', 'master', 'fill', 'form', 'new tab', 'html', 'pdf', 'per store'],
    source: 'docs/factsheet_template.html',
    blocks: [
      { kind: 'md', key: 'store-factsheet-template', src: mdFactsheetTemplate },
      { kind: 'widget', id: 'factsheet-sheet', section: { n: '01', title: 'The fact-sheet', hint: 'saves as you type' } },
      { kind: 'md', key: 'store-factsheet-template-close', src: mdFactsheetTemplateClose },
    ],
  },
  {
    id: 'post-handover-knowledge',
    title: 'Post-handover knowledge transfer',
    summary:
      'The purchase contract gives us 30 days of seller support after acquiring a store. We spend it as four structured meetings across four weeks — performance, strategy & testing, products, creatives & close — capturing everything before the window shuts.',
    category: 'assets',
    audience: 'Asset Management / Portfolio / Product / Marketing / Supply Chain',
    owner: 'Asset Management',
    updated: '2026-08-20',
    status: 'live',
    keywords: ['handover', 'knowledge transfer', '30 days', 'seller support', 'meetings', 'acquisition', 'note-taker', 'carry-forward', 'testing playbook', 'access verification', 'knowledge doc'],
    source: 'docs/post_handover_knowledge.html',
    blocks: [
      { kind: 'md', key: 'post-handover-knowledge', src: mdHandover },
      { kind: 'widget', id: 'handover-setup', section: { n: '01', title: 'Setup — before the meetings' } },
      { kind: 'widget', id: 'handover-roles', section: { n: '02', title: 'Who attends & how they prepare' } },
      { kind: 'widget', id: 'handover-meetings', section: { n: '03', title: 'The four meetings', hint: 'one per week' } },
      { kind: 'widget', id: 'handover-rules', section: { n: '04', title: 'Rules for every meeting' } },
      { kind: 'widget', id: 'handover-topics', section: { n: '05', title: "Topics to cover — don't leave these on the table" } },
      { kind: 'widget', id: 'handover-knowledge-doc', section: { n: '06', title: 'Knowledge doc — fill during the meetings' } },
      { kind: 'md', key: 'post-handover-knowledge-close', src: mdHandoverClose },
    ],
  },

  {
    id: 'financial-handover-buyer',
    title: 'Financial handover to buyer',
    summary:
      'The sell side: we manage a sold store for 30 days, then hand financial control to the buyer. What they must have ready, how payouts cut over on a first-order line, and the six steps that move control across.',
    category: 'assets',
    audience: 'Asset Management / Finance / Buyers',
    owner: 'Asset Management',
    updated: '2026-08-20',
    status: 'review',
    keywords: ['financial handover', 'buyer', 'sell', 'exit', '30 days', 'cut-over', 'first order', 'payout', 'entity', 'doola', 'sleek', 'freezone', 'mercury', 'revolut', 'airwallex', 'payoneer', 'wio', 'mashreq', 'EIN', 'advertiser verification', 'reconciliation', 'supplier payment'],
    source: 'docs/sop_financial_handover_buyer.html',
    blocks: [
      { kind: 'md', key: 'financial-handover-buyer', src: mdFinHandover },
      { kind: 'widget', id: 'handover-buyer-ready', section: { n: '01', title: 'What the buyer must have ready' } },
      { kind: 'widget', id: 'handover-payout-cutover', section: { n: '02', title: 'How payouts cut over' } },
      { kind: 'widget', id: 'handover-financial-steps', section: { n: '03', title: 'What happens during the handover' } },
      { kind: 'md', key: 'financial-handover-buyer-close', src: mdFinHandoverClose },
    ],
  },
  {
    id: 'financial-handover-checklist',
    title: 'Financial handover — AM checklist',
    summary:
      'The Asset Management working checklist for a financial handover, in four phases. Phase 1 is a gate: until buyer readiness is fully green, there is nothing to schedule.',
    category: 'assets',
    audience: 'Asset Management / Finance',
    owner: 'Asset Management',
    updated: '2026-08-20',
    status: 'review',
    keywords: ['financial handover', 'checklist', 'buyer readiness', 'gate', 'reconcile', 'close', 'cut-over', 'billing', 'advertiser verification', 'payout', 'AM'],
    source: 'docs/am_financial_handover_checklist.html',
    blocks: [
      { kind: 'md', key: 'financial-handover-checklist', src: mdFinHandoverChk },
      { kind: 'widget', id: 'handover-financial-checklist', section: { n: '01', title: 'The checklist', hint: 'saves in this browser' } },
      { kind: 'md', key: 'financial-handover-checklist-close', src: mdFinHandoverChkClose },
    ],
  },

  /* ══════════════════ Payments playbook ══════════════════ */
  {
    id: 'payment-gateway-map',
    title: 'Payment gateway map',
    summary:
      'Entity-first: pick the jurisdiction an investor holds (US, UAE, HK, UK, EU, Canada) and see which gateways it can get, onboarding and payout times, payout currencies, and the exact methods each unlocks.',
    category: 'payments',
    audience: 'Asset Management',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    wide: true,
    keywords: ['gateway', 'entity', 'jurisdiction', 'shopify payments', 'stripe', 'paypal', 'airwallex', 'oceanpayment', 'tap', 'mamo', 'payout', 'onboarding', 'multicurrency', 'doola'],
    source: 'docs/tools/payment-gateway-map.html',
    blocks: [
      { kind: 'md', key: 'payment-gateway-map', src: mdGatewayMap },
      { kind: 'widget', id: 'payment-gateway-map', section: { n: '01', title: 'The map', hint: 'pick an entity' } },
      { kind: 'md', key: 'payment-gateway-map-close', src: mdGatewayMapClose },
    ],
  },
  {
    id: 'payment-methods-globe',
    title: 'Payment methods globe',
    summary:
      'An interactive world globe of the payment methods shoppers use in each country and their approximate market share, including cash on delivery — what a store must offer to convert in a given market.',
    category: 'payments',
    audience: 'Everyone',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    wide: true,
    keywords: ['globe', 'country', 'market share', 'payment methods', 'cod', 'cash on delivery', 'wallets', 'ideal', 'klarna', 'bancontact', 'demand', 'checkout', 'conversion'],
    source: 'docs/tools/payment-methods-globe.html',
    blocks: [
      { kind: 'md', key: 'payment-methods-globe', src: mdMethodsGlobe },
      { kind: 'widget', id: 'payment-methods-globe', section: { n: '01', title: 'The globe', hint: 'drag to spin · tap a country' } },
      { kind: 'md', key: 'payment-methods-globe-close', src: mdMethodsGlobeClose },
    ],
  },
  {
    id: 'payment-coverage-planner',
    title: 'Payment coverage planner',
    summary:
      'Pick an entity and one or more target markets: get the recommended setup — Shopify Payments primary, the best add-on for local methods, PayPal via External Checkout — with any uncovered demand flagged. The go/no-go answer per store.',
    category: 'payments',
    audience: 'Commercial / Asset Management',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    wide: true,
    keywords: ['coverage', 'planner', 'entity', 'market', 'go no-go', 'setup', 'primary', 'add-on', 'external checkout', 'uncovered demand', 'gap'],
    source: 'docs/tools/payment-coverage-planner.html',
    blocks: [
      { kind: 'md', key: 'payment-coverage-planner', src: mdCoveragePlanner },
      { kind: 'widget', id: 'payment-coverage-planner', section: { n: '01', title: 'The planner', hint: 'entity × markets' } },
      { kind: 'md', key: 'payment-coverage-planner-close', src: mdCoveragePlannerClose },
    ],
  },

  /* ══════════════════ Reference ══════════════════ */
  {
    id: 'reference',
    title: 'Reference — shared numbers',
    summary:
      'Every operating number that more than one SOP depends on, in one place. Other documents link here instead of restating a value.',
    category: 'meta',
    audience: 'Everyone',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    wide: true,
    keywords: ['reference', 'numbers', 'thresholds', 'margin', 'cogs', 'contacts', 'single source'],
    blocks: [
      { kind: 'md', key: 'reference', src: mdReference },
      { kind: 'widget', id: 'reference-facts', section: { n: '01', title: 'Operating numbers' } },
      { kind: 'md', key: 'reference-close', src: mdReferenceClose },
    ],
  },
  {
    id: 'sop-requests',
    title: 'Request an SOP',
    summary:
      "Couldn't find the procedure you needed? Add it here. A shared board of SOPs the team wants written, and what's already in progress.",
    category: 'meta',
    audience: 'Everyone',
    owner: OWNER_OPS,
    updated: '2026-07-29',
    status: 'live',
    keywords: ['request', 'missing', 'gap', 'backlog', 'suggest', 'todo', 'wanted', 'new sop'],
    blocks: [
      { kind: 'md', key: 'sop-requests', src: mdSopRequests },
      { kind: 'widget', id: 'sop-requests', section: { n: '01', title: 'The board' } },
    ],
  },
];

export const DOC_BY_ID = new Map(DOCS.map((d) => [d.id, d]));

export function docsInCategory(categoryId: string): WikiDoc[] {
  return DOCS.filter((d) => d.category === categoryId);
}
