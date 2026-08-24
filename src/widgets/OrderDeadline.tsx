/**
 * Open-order deadline calculator.
 *
 * Step 1 of the triage SOP is arithmetic: take the order's creation time, add
 * 24h for the follow-up, add 36h or 48h for the close depending on the payment
 * method. People were doing that in their head, mid-shift, on the clock where
 * getting it wrong risks a chargeback — which for PayPal/Klarna/IDEAL is the
 * thing the short window exists to avoid.
 *
 * So the rule becomes a tool: enter when the order came in, get the two
 * deadlines and how long is actually left.
 */
import { useEffect, useState } from 'react';
import { Segmented } from './primitives';
import { IconAlert, IconCheck, IconClock } from '../ui/icons';

type Method = 'fast' | 'card';

const METHODS: { value: Method; label: string; closeHours: number; why: string }[] = [
  {
    value: 'fast',
    label: 'PayPal · Klarna · IDEAL',
    closeHours: 36,
    why: 'These methods mostly side with the customer, so a chargeback here could create a real risk of account suspension.',
  },
  {
    value: 'card',
    label: 'Card / other',
    closeHours: 48,
    why: 'Cards give more room, and Disputifier is there to protect us if a dispute happens.',
  },
];

const FOLLOW_UP_HOURS = 24;

/** `datetime-local` wants a local-time string, not an ISO/UTC one. */
function toLocalInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatWhen(d: Date): string {
  return d.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/** "in 5h 20m" / "3h 10m ago" */
function relative(target: Date, now: Date): { text: string; overdue: boolean } {
  const ms = target.getTime() - now.getTime();
  const overdue = ms < 0;
  const mins = Math.floor(Math.abs(ms) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const span = h > 0 ? `${h}h ${m}m` : `${m}m`;
  return { text: overdue ? `${span} ago` : `in ${span}`, overdue };
}

interface Deadline {
  label: string;
  at: Date;
  note: string;
}

export function OrderDeadline() {
  const [method, setMethod] = useState<Method>('fast');
  const [placed, setPlaced] = useState('');
  // Ticks so "time left" stays honest on a tab left open during a shift.
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const chosen = METHODS.find((m) => m.value === method)!;
  const start = placed ? new Date(placed) : null;
  const valid = start && !Number.isNaN(start.getTime());

  const deadlines: Deadline[] = valid
    ? [
        {
          label: 'First follow-up',
          at: new Date(start.getTime() + FOLLOW_UP_HOURS * 3_600_000),
          note: 'Send the initial follow-up to the customer.',
        },
        {
          label: 'Close / refund by',
          at: new Date(start.getTime() + chosen.closeHours * 3_600_000),
          note:
            method === 'fast'
              ? 'No answer? Follow up again 12h after the first, then close it.'
              : 'No answer 24h after the follow-up — close it.',
        },
      ]
    : [];

  const hardDeadline = deadlines[1];
  const hardState = hardDeadline ? relative(hardDeadline.at, now) : null;

  return (
    <div className="wk-panel">
      <p className="wk-panel__lead">
        How long an order may stay open depends entirely on its payment method. Enter when it came
        in and this gives you both deadlines, measured from the order's creation time.
      </p>

      <div style={{ marginBottom: 'var(--ev-sp-4)' }}>
        <Segmented
          label="Payment method"
          options={METHODS.map((m) => ({ value: m.value, label: m.label }))}
          value={method}
          onChange={setMethod}
        />
      </div>

      <div className="wk-field" style={{ maxWidth: 280 }}>
        <label className="wk-field__label" htmlFor="od-placed">
          Order placed (date &amp; time)
        </label>
        <input
          id="od-placed"
          className="ev-input"
          type="datetime-local"
          value={placed}
          max={toLocalInput(now)}
          onChange={(e) => setPlaced(e.target.value)}
        />
        <button
          type="button"
          className="ev-btn ev-btn--sm ev-btn--ghost"
          style={{ marginTop: 6, paddingLeft: 0 }}
          onClick={() => setPlaced(toLocalInput(new Date()))}
        >
          Use now
        </button>
      </div>

      {!valid ? (
        <div className="wk-verdict">
          Set the order time to see the follow-up and close deadlines
          {' '}({chosen.closeHours}h window on {chosen.label}).
        </div>
      ) : (
        <div
          className={`wk-verdict ${hardState?.overdue ? 'wk-verdict--bad' : 'wk-verdict--ok'}`}
        >
          <div className="wk-verdict__head">
            {hardState?.overdue ? <IconAlert size={16} /> : <IconClock size={16} />}
            {hardState?.overdue
              ? `Past the ${chosen.closeHours}h limit — ${hardState.text}`
              : `Close by ${formatWhen(hardDeadline.at)} · ${hardState?.text}`}
          </div>

          <div className="wk-deadlines">
            {deadlines.map((d) => {
              const st = relative(d.at, now);
              return (
                <div className="wk-deadline" key={d.label}>
                  <span className="wk-deadline__ic">
                    {st.overdue ? <IconAlert size={13} /> : <IconCheck size={13} />}
                  </span>
                  <span className="wk-deadline__body">
                    <span className="wk-deadline__label">{d.label}</span>
                    <span className="wk-deadline__when">
                      {formatWhen(d.at)} · <strong>{st.text}</strong>
                    </span>
                    <span className="wk-deadline__note">{d.note}</span>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="wk-verdict__note">
            <strong>Why {chosen.closeHours}h:</strong> {chosen.why}
          </div>
        </div>
      )}
    </div>
  );
}

export const orderDeadlineSearchText = [
  'open order deadline calculator timing payment method 36 hours 48 hours follow up 24 hours close refund chargeback',
  ...METHODS.map((m) => `${m.label} ${m.closeHours} hours ${m.why}`),
].join(' ');
