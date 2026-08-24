/**
 * Dispute thresholds — the single definition of every line the dispute engine
 * fires on.
 *
 * Two documents act on these numbers: the decision engine
 * ([Dispute management](#/d/dispute-management)) which explains what each line
 * means and what happens when it trips, and the per-store health checklist
 * ([Store dispute health](#/d/dispute-health-check)) which takes a store's
 * current rates and says which side of each line it is on. The source HTML
 * carried the table twice, which is exactly how the two halves drift apart —
 * one file lowers SNAD to 0.8% and the other keeps saying 1%. They import it
 * from here instead.
 *
 * `warn` has no counterpart in the engine's own table: the engine only fires at
 * `kill`. It exists so the checklist can say "approaching" before a line is
 * crossed, which is the whole point of checking a store's health on a schedule
 * rather than waiting for an alert.
 */

/** No kill decision below this many lifetime units sold — worst case is
 *  Investigate. Same floor, same reason, as the refund engine: under 15 units a
 *  percentage is noise. See [Refund rate monitoring](#/d/refund-monitoring-hq). */
export const UNIT_FLOOR = 15;

export interface DisputeLine {
  id: string;
  /** As the checklist labels the input. */
  label: string;
  /** The ratio, spelled out — a rate with an unstated denominator is unusable. */
  ratio: string;
  /** Where the line sits, for the engine's table. */
  line: string;
  /** Approaching-the-line value, checklist only. */
  warn: number;
  /** The line itself. Crossing it fires `outcome`. */
  kill: number;
  /** What happens when `kill` is crossed. */
  outcome: string;
  /**
   * `product` lines are counted per product per store and gate a kill decision.
   * The `processor` line is counted per processor per store and gates the
   * account, not the SKU — a different owner and a different denominator, which
   * is why it is tagged rather than mixed in.
   */
  scope: 'product' | 'processor';
  /** Trips to INVESTIGATE, never to KILL. */
  investigateOnly?: boolean;
}

export const DISPUTE_LINES: DisputeLine[] = [
  {
    id: 'snad',
    label: 'SNAD chargeback rate',
    ratio: 'SNAD chargebacks ÷ orders',
    line: '> 1%',
    warn: 0.7,
    kill: 1,
    outcome: 'KILL — now',
    scope: 'product',
  },
  {
    id: 'inr',
    label: 'INR chargeback rate',
    ratio: 'INR chargebacks ÷ orders',
    line: '> 2.5%',
    warn: 1.8,
    kill: 2.5,
    outcome: 'KILL — after fighting with tracking',
    scope: 'product',
  },
  {
    id: 'refund',
    label: 'Refund rate',
    ratio: 'refunds ÷ orders',
    line: '> 3%',
    warn: 2,
    kill: 3,
    outcome: 'KILL',
    scope: 'product',
  },
  {
    id: 'combined',
    label: 'Combined disputes + refunds',
    ratio: '(disputes + refunds) ÷ orders',
    line: '> 5%',
    warn: 3.5,
    kill: 5,
    outcome: 'KILL',
    scope: 'product',
  },
  {
    id: 'inq',
    label: 'Inquiry / RFI rate',
    ratio: 'inquiries ÷ orders',
    line: '> 2%',
    warn: 1.4,
    kill: 2,
    outcome: 'INVESTIGATE + prep to kill',
    scope: 'product',
    investigateOnly: true,
  },
  {
    id: 'proc',
    label: 'Processor chargeback rate (worst processor)',
    ratio: 'chargebacks ÷ transactions, per processor per store',
    line: '≥ 1%',
    warn: 0.65,
    kill: 1,
    outcome: 'ACT NOW — account at risk of freeze',
    scope: 'processor',
  },
];

export const PRODUCT_LINES = DISPUTE_LINES.filter((l) => l.scope === 'product');

/** The flat internal ceiling on a processor's chargeback rate. */
export const PROCESSOR_CEILING =
  DISPUTE_LINES.find((l) => l.id === 'proc')?.kill ?? 1;

export type LineState = 'healthy' | 'warn' | 'trip';

/** Which side of its lines a measured rate falls on. */
export function evaluateLine(line: DisputeLine, value: number): LineState {
  if (value >= line.kill) return 'trip';
  if (value >= line.warn) return 'warn';
  return 'healthy';
}

export const disputeThresholdsSearchText = [
  `dispute thresholds unit floor ${UNIT_FLOOR} units processor ceiling ${PROCESSOR_CEILING}%`,
  ...DISPUTE_LINES.map((l) => `${l.label} ${l.ratio} ${l.line} ${l.outcome}`),
].join(' ');
