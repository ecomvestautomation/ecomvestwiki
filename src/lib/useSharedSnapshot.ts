/**
 * A shared, refcounted Firestore subscription.
 *
 * Same reasoning as the ProgressStore registry: one live listener per query key
 * no matter how many components want it, and teardown deferred a tick so a
 * remount reuses the existing subscription instead of replacing it.
 *
 * Tearing a Firestore listener down and immediately re-establishing it on the
 * same target can trip an internal SDK assertion, which surfaces
 * asynchronously — outside the `onSnapshot` error callback, where no local
 * try/catch can reach it. React's development StrictMode double-mount produces
 * exactly that pattern. Sharing the subscription removes the churn rather than
 * papering over the symptom.
 */
import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type SnapshotState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error' };

type Unsubscribe = () => void;

/** Starts the underlying listener. Must be referentially stable per key. */
export type Starter<T> = (emit: (data: T) => void, fail: () => void) => Unsubscribe;

interface Entry<T> {
  refs: number;
  teardown: ReturnType<typeof setTimeout> | null;
  unsub: Unsubscribe | null;
  state: SnapshotState<T>;
  subscribers: Set<() => void>;
}

const REGISTRY = new Map<string, Entry<unknown>>();

const LOADING: SnapshotState<never> = { status: 'loading' };
const FAILED: SnapshotState<never> = { status: 'error' };

function entryFor<T>(key: string, start: Starter<T>): Entry<T> {
  const existing = REGISTRY.get(key) as Entry<T> | undefined;
  if (existing) return existing;

  const entry: Entry<T> = {
    refs: 0,
    teardown: null,
    unsub: null,
    state: LOADING,
    subscribers: new Set(),
  };
  REGISTRY.set(key, entry as Entry<unknown>);

  const publish = (next: SnapshotState<T>) => {
    entry.state = next;
    for (const fn of entry.subscribers) fn();
  };

  entry.unsub = start(
    (data) => publish({ status: 'ready', data }),
    () => publish(FAILED),
  );

  return entry;
}

function release(key: string): void {
  const entry = REGISTRY.get(key);
  if (!entry) return;
  entry.refs--;
  if (entry.refs > 0) return;

  entry.teardown = setTimeout(() => {
    const current = REGISTRY.get(key);
    if (!current || current.refs > 0) return;
    current.unsub?.();
    REGISTRY.delete(key);
  }, 0);
}

/**
 * `start` is read only when a subscription is first created for `key`, so it
 * does not need to be memoised — but it must not close over changing values,
 * because a later caller with the same key will reuse the first one's listener.
 */
export function useSharedSnapshot<T>(key: string, start: Starter<T>): SnapshotState<T> {
  useEffect(() => {
    const entry = entryFor(key, start);
    if (entry.teardown) {
      clearTimeout(entry.teardown);
      entry.teardown = null;
    }
    entry.refs++;
    return () => release(key);
    // `start` is intentionally not a dependency — see the doc comment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const subscribe = useCallback(
    (onChange: () => void) => {
      const entry = entryFor(key, start);
      entry.subscribers.add(onChange);
      return () => entry.subscribers.delete(onChange);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [key],
  );

  const getSnapshot = useCallback(
    () => (REGISTRY.get(key)?.state ?? LOADING) as SnapshotState<T>,
    [key],
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => LOADING as SnapshotState<T>);
}
