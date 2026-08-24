/**
 * React bindings for ProgressStore. Kept apart from the store itself so the
 * store stays testable without a renderer.
 */
import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  EMPTY_PROGRESS,
  progressStore,
  type ProgressData,
  type ProgressStore,
  type SaveStatus,
} from './progress';

const Ctx = createContext<ProgressStore | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={progressStore()}>{children}</Ctx.Provider>;
}

function useStore(): ProgressStore | null {
  return useContext(Ctx);
}

/** Subscribes to the whole progress document. */
export function useProgressData(): { data: ProgressData; status: SaveStatus; hydrated: boolean } {
  const store = useStore();
  const data = useSyncExternalStore(
    store ? store.subscribe : NOOP_SUBSCRIBE,
    store ? store.getSnapshot : GET_EMPTY,
    GET_EMPTY,
  );
  return {
    data,
    status: store?.status ?? 'idle',
    hydrated: store?.hydrated ?? false,
  };
}

const NOOP_SUBSCRIBE = () => () => undefined;
const GET_EMPTY = () => EMPTY_PROGRESS;

/**
 * Scopes progress keys to one document + widget, so `stage-0-task-2` in the GMC
 * SOP can never collide with the same id in another SOP.
 */
export function useScopedProgress(docId: string, widgetId: string) {
  const store = useStore();
  const { data, status, hydrated } = useProgressData();

  return useMemo(() => {
    const k = (id: string) => `${docId}:${widgetId}:${id}`;
    return {
      status,
      hydrated,
      isChecked: (id: string) => data.checks[k(id)] === true,
      toggle: (id: string) => store?.toggle(k(id)),
      setChecked: (id: string, v: boolean) => store?.setChecked(k(id), v),
      getDate: (id: string) => data.dates[k(id)] ?? '',
      setDate: (id: string, v: string) => store?.setDate(k(id), v),
      getNote: (id: string) => data.notes[k(id)] ?? '',
      setNote: (id: string, v: string) => store?.setNote(k(id), v),
      /** Count of checked ids from a known list — for progress bars. */
      countChecked: (ids: string[]) => ids.reduce((n, id) => (data.checks[k(id)] ? n + 1 : n), 0),
    };
  }, [store, data, status, hydrated, docId, widgetId]);
}

export function useResetDoc(docId: string): () => void {
  const store = useStore();
  return () => store?.resetDoc(docId);
}
