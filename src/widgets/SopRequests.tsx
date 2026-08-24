/**
 * SOP requests — a board for procedures that don't exist yet.
 *
 * Anyone reading the wiki can ask for an SOP to be written. The point is that
 * the gap gets recorded the moment someone notices it, rather than being
 * re-discovered by the next person who needed the same thing and couldn't find
 * it. Nothing is seeded: an empty board is the honest starting state.
 *
 * Deliberately small. Three statuses, no assignees, no due dates — a request
 * board that asks for project-management metadata stops being used.
 *
 * Requests are anonymous now that the wiki has no sign-in. This is the only
 * place a browser may still write to Firestore, so the rules keep it narrow: a
 * new row must match the shape below, an existing row's text is fixed at
 * creation, and only its status can move (see firestore.rules). The board is a
 * suggestion box — the procedures themselves are not client-writable at all.
 */
import { useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useSharedSnapshot } from '../lib/useSharedSnapshot';
import { Segmented } from './primitives';
import { CATEGORIES } from '../wiki/types';
import { IconCheck, IconClock, IconList, IconX } from '../ui/icons';

type Status = 'requested' | 'writing' | 'published';

const STATUS: Record<Status, { label: string; badge: string; icon: typeof IconCheck }> = {
  requested: { label: 'Requested', badge: 'ev-badge--warning', icon: IconList },
  writing: { label: 'Being written', badge: 'ev-badge--info', icon: IconClock },
  published: { label: 'Published', badge: 'ev-badge--success', icon: IconCheck },
};

const ORDER: Status[] = ['requested', 'writing', 'published'];

interface Request {
  id: string;
  title: string;
  detail: string;
  /** Category id, or '' if the requester didn't pick one. */
  area: string;
  status: Status;
  createdAt: Date | null;
}

// Keyed by plain string, not CategoryId: `area` comes back from Firestore and a
// stale document could carry a category that no longer exists.
const AREA_NAME = new Map<string, string>(CATEGORIES.map((c) => [c.id, c.name]));

/** Module-level so the shared registry reuses one listener across mounts. */
function startRequestsListener(emit: (data: Request[]) => void, fail: () => void) {
  const q = query(collection(db, 'sop_requests'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) =>
      emit(
        snap.docs.map((d) => {
          const v = d.data() as Record<string, unknown>;
          const ts = v.createdAt as { toDate?: () => Date } | undefined;
          const status = v.status as string;
          return {
            id: d.id,
            title: (v.title as string) ?? '(untitled)',
            detail: (v.detail as string) ?? '',
            area: (v.area as string) ?? '',
            status: ORDER.includes(status as Status) ? (status as Status) : 'requested',
            // `requestedBy` on rows raised before sign-in was removed is
            // deliberately not read: those are staff email addresses, and the
            // board is now readable by anyone with the URL.
            createdAt: ts?.toDate ? ts.toDate() : null,
          };
        }),
      ),
    fail,
  );
}

function formatWhen(d: Date | null): string {
  if (!d) return 'just now';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function SopRequests() {
  const snap = useSharedSnapshot<Request[]>('sop_requests', startRequestsListener);
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [writeFailed, setWriteFailed] = useState(false);

  // Always an array, never null. An errored snapshot means "nothing to show
  // plus a warning", not a different shape — the earlier version left this
  // nullable and then dereferenced it below, which crashed the whole widget
  // the moment Firestore was unreachable.
  const items: Request[] = snap.status === 'ready' ? snap.data : [];
  const offline = snap.status === 'error' || writeFailed;

  const counts = useMemo(() => {
    const base: Record<Status, number> = { requested: 0, writing: 0, published: 0 };
    for (const r of items) base[r.status]++;
    return base;
  }, [items]);

  const shown = useMemo(
    () => items.filter((r) => filter === 'all' || r.status === filter),
    [items, filter],
  );

  async function setStatus(item: Request, next: Status) {
    try {
      await updateDoc(doc(db, 'sop_requests', item.id), { status: next });
    } catch {
      setWriteFailed(true);
    }
  }

  async function remove(item: Request) {
    if (!window.confirm(`Delete the request “${item.title}”?`)) return;
    try {
      await deleteDoc(doc(db, 'sop_requests', item.id));
    } catch {
      setWriteFailed(true);
    }
  }

  if (snap.status === 'loading') {
    return (
      <div className="wk-panel">
        <div className="wk-spinner" />
      </div>
    );
  }

  return (
    <div>
      {offline && (
        <div className="wk-callout wk-callout--warn" style={{ marginBottom: 'var(--ev-sp-4)' }}>
          <span className="wk-callout__icon">
            <IconClock size={16} />
          </span>
          <div className="wk-callout__body">
            <strong className="wk-callout__title">Can't reach the request board</strong>
            Adding and editing is disabled until the connection is back. Reloading usually clears it.
          </div>
        </div>
      )}

      {!offline && <AddRequest onFail={() => setWriteFailed(true)} />}

      {items.length > 0 && (
        <div className="wk-toolbar" style={{ marginTop: 'var(--ev-sp-5)' }}>
          <Segmented
            options={[
              { value: 'all' as const, label: `All ${items.length}` },
              ...ORDER.filter((s) => counts[s] > 0).map((s) => ({
                value: s,
                label: `${STATUS[s].label} ${counts[s]}`,
              })),
            ]}
            value={filter}
            onChange={setFilter}
          />
        </div>
      )}

      {items.length === 0 ? (
        <div className="ev-empty">
          <div className="ev-empty__title">No requests yet</div>
          <div className="ev-empty__hint">
            {/* Don't point at an "Add" button that the offline branch has hidden. */}
            {offline
              ? 'The board will load once the connection is back.'
              : 'Add the first one above. Anything you had to ask a colleague about, or work out twice, is a good candidate.'}
          </div>
        </div>
      ) : (
        shown.map((r) => {
          const Icon = STATUS[r.status].icon;
          return (
            <div className={`wk-oi ${r.status === 'published' ? 'wk-oi--closed' : ''}`} key={r.id}>
              <span className="wk-rule__ic wk-req__ic" data-status={r.status}>
                <Icon size={13} />
              </span>
              <div className="wk-oi__body">
                <div className="wk-oi__title">{r.title}</div>
                {r.detail && <div className="wk-oi__detail">{r.detail}</div>}
                <div className="wk-oi__foot">
                  {r.area && <span>{AREA_NAME.get(r.area) ?? r.area}</span>}
                  <span>{formatWhen(r.createdAt)}</span>
                  <span className={`ev-badge ${STATUS[r.status].badge}`}>
                    {STATUS[r.status].label}
                  </span>
                </div>

                {!offline && (
                  <div className="wk-req__actions wk-print-hide">
                    {ORDER.filter((s) => s !== r.status).map((s) => (
                      <button
                        key={s}
                        type="button"
                        className="ev-btn ev-btn--sm ev-btn--ghost"
                        onClick={() => setStatus(r, s)}
                      >
                        Mark {STATUS[s].label.toLowerCase()}
                      </button>
                    ))}
                    {/* Anyone can remove a request, because there is no longer
                        an author to check it against. Cleaning up a duplicate
                        matters more here than protecting a one-line ask. */}
                    <button
                      type="button"
                      className="ev-btn ev-btn--sm ev-btn--danger"
                      onClick={() => remove(r)}
                      title="Delete this request"
                    >
                      <IconX size={12} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

/* ── Add form ────────────────────────────────────────────────────────────── */

function AddRequest({ onFail }: { onFail: () => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [area, setArea] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function reset() {
    setTitle('');
    setDetail('');
    setArea('');
    setErr(null);
    setOpen(false);
  }

  async function submit() {
    if (!title.trim()) {
      setErr('Give it a title — what should the SOP cover?');
      return;
    }
    setBusy(true);
    setErr(null);
    try {
      await addDoc(collection(db, 'sop_requests'), {
        title: title.trim(),
        detail: detail.trim(),
        area,
        status: 'requested',
        // These five fields and no others: the rules reject any extra key, so
        // adding one here without adding it there fails the whole write.
        createdAt: serverTimestamp(),
      });
      reset();
    } catch {
      setErr("Couldn't save. Check your connection and try again.");
      onFail();
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        className="ev-btn ev-btn--md ev-btn--primary wk-print-hide"
        onClick={() => setOpen(true)}
      >
        Request an SOP
      </button>
    );
  }

  return (
    <div className="wk-panel wk-print-hide">
      <div className="wk-field">
        <label className="wk-field__label" htmlFor="rq-title">
          What should the SOP cover?
        </label>
        <input
          id="rq-title"
          className="ev-input"
          value={title}
          autoFocus
          placeholder="e.g. Handling a Klarna chargeback end to end"
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void submit();
            if (e.key === 'Escape') reset();
          }}
        />
      </div>

      <div className="wk-field">
        <label className="wk-field__label" htmlFor="rq-detail">
          Why it's needed — optional, but it's what makes the SOP useful
        </label>
        <input
          id="rq-detail"
          className="ev-input"
          value={detail}
          placeholder="What went wrong without it, or who keeps having to ask"
          onChange={(e) => setDetail(e.target.value)}
        />
      </div>

      <div className="wk-field">
        <div className="wk-field__label">Area — optional</div>
        <div className="wk-seg" role="group">
          {CATEGORIES.filter((c) => c.id !== 'meta').map((c) => (
            <button
              key={c.id}
              type="button"
              className={`wk-seg__btn ${area === c.id ? 'wk-seg__btn--active' : ''}`}
              onClick={() => setArea(area === c.id ? '' : c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {err && <p className="wk-formerr">{err}</p>}

      <div className="wk-toolbar" style={{ marginTop: 'var(--ev-sp-4)', marginBottom: 0 }}>
        <button
          type="button"
          className="ev-btn ev-btn--md ev-btn--primary"
          onClick={submit}
          disabled={busy}
        >
          {busy ? 'Adding…' : 'Add request'}
        </button>
        <button type="button" className="ev-btn ev-btn--md ev-btn--ghost" onClick={reset}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export const sopRequestsSearchText =
  'SOP requests request a procedure board backlog missing documentation gap ask for an SOP requested being written published';
