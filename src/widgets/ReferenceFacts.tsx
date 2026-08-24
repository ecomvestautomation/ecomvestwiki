/**
 * Shared operating numbers — the single source for values that several SOPs
 * used to restate independently.
 *
 * Values render from FALLBACK until the daily sync from `openclawagentv1` writes
 * `reference_facts/current` (PLAN §6). When a synced value is present it wins
 * and is labelled as live, so a reader can always tell which numbers are
 * maintained by hand and which come from the dashboard.
 */
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useSharedSnapshot } from '../lib/useSharedSnapshot';
import { Rich } from './Rich';

interface Fact {
  key: string;
  label: string;
  fallback: string;
  unit?: string;
  /** Where the number is set, for the provenance column. */
  source: string;
  /** True if the daily sync is expected to overwrite this. */
  synced: boolean;
  note?: string;
}

const FACTS: Fact[] = [
  {
    key: 'gpTarget',
    label: 'Target gross profit margin',
    fallback: 'Per store — see Performance Overview Sheet, "Operation Input" tab',
    source: 'Performance Overview Sheet',
    synced: true,
    note: 'Not a flat 65% across the board. It is set per store, and pricing decisions in the listing and evaluation SOPs both follow it.',
  },
  {
    key: 'cogsAutoApprove',
    label: 'COGS auto-approve threshold',
    fallback: '≤ 30%',
    source: 'Service Points quotation settings',
    synced: false,
    note: 'Corrected end of April 2026 from an incorrect 70%. Anything above the threshold goes to manual approval.',
  },
  {
    key: 'openOrderPaypal',
    label: 'Open order window — PayPal / Klarna / IDEAL',
    fallback: '36 hours',
    source: 'Order triage SOP',
    synced: false,
    note: 'Follow up at 24h, again at 36h, then close.',
  },
  {
    key: 'openOrderCards',
    label: 'Open order window — cards',
    fallback: '48 hours',
    source: 'Order triage SOP',
    synced: false,
    note: 'Follow up at 24h, close at 48h. Disputifier provides cover here.',
  },
  {
    key: 'cancellationRule',
    label: 'Cancellation rule — critical stores',
    fallback: '48 hours MAX',
    source: 'Supply chain SOP',
    synced: false,
    note: 'Applies to Vivo and Opulent on PayPal / Klarna. No customer answer means refund within 48h.',
  },
  {
    key: 'atcBenchmark',
    label: 'Add-to-cart benchmark',
    fallback: '~5 ATCs ≈ 1 sale',
    source: 'Product evaluation SOP',
    synced: false,
  },
  {
    key: 'spendMultipliers',
    label: 'Spend threshold multipliers',
    fallback: '2× under 3k SKUs · 1× for 3k–15k · 0.5× above 15k',
    source: 'Marketing Storm c/ Daniel',
    synced: false,
    note: 'Multiplied by the product selling price. Use the calculator in Product evaluation.',
  },
  {
    key: 'gmcGate1',
    label: 'GMC Gate 1 — before syncing products',
    fallback: '5–10 days after account creation',
    source: 'GMC build stages',
    synced: false,
  },
  {
    key: 'gmcGate2',
    label: 'GMC Gate 2 — before launching ads',
    fallback: '5 days after feed sync',
    source: 'GMC build stages',
    synced: false,
  },
  {
    key: 'gmcBudget',
    label: 'GMC launch daily budget',
    fallback: '$5–$20/day · $0.45 max CPC',
    source: 'GMC build stages',
    synced: false,
    note: '$5/day is the safest starting profile. Higher spend on a fresh account invites a reviewer.',
  },
  {
    key: 'domainAge',
    label: 'Minimum domain age at launch',
    fallback: '3 months',
    source: 'GMC build stages',
    synced: false,
  },
  {
    key: 'quoteTurnaround',
    label: 'Service Points quote turnaround',
    fallback: '2–3 days typical',
    source: 'Listing process SOP',
    synced: false,
  },
];

interface SyncedFacts {
  values: Record<string, string>;
  syncedAt: string | null;
}

/** Module-level so the shared registry reuses one listener across mounts. */
function startFactsListener(
  emit: (data: SyncedFacts) => void,
  fail: () => void,
) {
  // Read-only for clients; written by the scheduled job's service account.
  return onSnapshot(
    doc(db, 'reference_facts', 'current'),
    (snap) => {
      const data = snap.data();
      if (!data) {
        emit({ values: {}, syncedAt: null });
        return;
      }
      const { updatedAt, ...rest } = data as Record<string, unknown>;
      const ts = updatedAt as { toDate?: () => Date } | undefined;
      emit({
        values: Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, String(v)])),
        syncedAt: ts?.toDate ? ts.toDate().toLocaleString('en-GB') : null,
      });
    },
    fail,
  );
}

export function ReferenceFacts() {
  const snap = useSharedSnapshot<SyncedFacts>('reference_facts/current', startFactsListener);
  const live = snap.status === 'ready' ? snap.data.values : null;
  const syncedAt = snap.status === 'ready' ? snap.data.syncedAt : null;

  const anyLive = FACTS.some((f) => live?.[f.key]);

  return (
    <div>
      <div className="wk-toolbar wk-print-hide">
        <span className={`ev-badge ${anyLive ? 'ev-badge--success' : 'ev-badge--neutral'}`}>
          {anyLive ? 'Live sync active' : 'Manual values'}
        </span>
        <span className="wk-savestate">
          {anyLive
            ? `last synced ${syncedAt ?? 'recently'}`
            : 'daily sync from the dashboard project not yet enabled'}
        </span>
      </div>

      <div className="wk-tablewrap">
        <table>
          <thead>
            <tr>
              <th>Number</th>
              <th>Value</th>
              <th>Set in</th>
            </tr>
          </thead>
          <tbody>
            {FACTS.map((f) => {
              const value = live?.[f.key];
              return (
                <tr key={f.key}>
                  <td>
                    <strong>{f.label}</strong>
                    {f.note && (
                      <div style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)', marginTop: 3 }}>
                        {f.note}
                      </div>
                    )}
                  </td>
                  <td>
                    <span style={{ fontFamily: 'var(--ev-font-mono)', fontSize: 'var(--ev-fs-12)' }}>
                      {value ?? f.fallback}
                    </span>
                    {value ? (
                      <span className="ev-badge ev-badge--success" style={{ marginLeft: 8 }}>
                        synced
                      </span>
                    ) : f.synced ? (
                      <span className="ev-badge ev-badge--neutral" style={{ marginLeft: 8 }}>
                        awaiting sync
                      </span>
                    ) : null}
                  </td>
                  <td className="ev-td--muted">{f.source}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="wk-note">
        <Rich text="Rows marked **synced** are written once daily by a scheduled job in the dashboard project. Everything else is maintained here by hand — if one of those is wrong, fix it in `src/widgets/ReferenceFacts.tsx`, not in the SOP that cites it." />
      </p>
    </div>
  );
}

export const referenceFactsSearchText = [
  'reference shared operating numbers single source target gross profit margin COGS auto approve threshold open order window cancellation rule ATC benchmark spend multipliers gates budget domain age quote turnaround',
  ...FACTS.map((f) => `${f.label} ${f.fallback} ${f.source} ${f.note ?? ''}`),
].join(' ');
