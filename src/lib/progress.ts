/**
 * SOP progress — checkbox state and gate dates, per browser.
 *
 * This used to live in Firestore at `sop_progress/{uid}`. With the sign-in gone
 * there is no uid to key it to, and a single shared document would be worse than
 * no sync at all: your half-finished checklist would appear in everyone else's
 * copy of the same procedure. So progress is local again, in localStorage.
 *
 * The cost is the one Firestore was there to fix, and it is worth stating
 * plainly: progress does not follow you between devices, and clearing site data
 * clears it. A checklist is a working aid for one person doing one job, not a
 * record — anything that must survive belongs in the store factsheet or the
 * handover sheet, both of which live outside this app.
 *
 * Writes are synchronous, so there is no debounce and no optimistic layer left:
 * the tick is the save.
 */
export interface ProgressData {
  /** Checkbox / card state, keyed `docId:widgetId:itemId`. */
  checks: Record<string, boolean>;
  /** Date inputs (gate timers), keyed the same way. ISO yyyy-mm-dd. */
  dates: Record<string, string>;
  /**
   * Free-text fields, keyed the same way — the store / buyer name on a
   * checklist, and the per-step note logging who did a thing and when.
   *
   * Same caveat as everything else in here, and it matters more for prose than
   * for a tick: this is one browser's scratch space, not the record. The
   * handover record is the fact-sheet.
   */
  notes: Record<string, string>;
}

export const EMPTY_PROGRESS: ProgressData = { checks: {}, dates: {}, notes: {} };

const KEY = 'ecomvestwiki:progress';

function read(): ProgressData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { checks: {}, dates: {}, notes: {} };
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    // `notes` postdates the first stored buffers, so absent is normal, not corrupt.
    return { checks: parsed.checks ?? {}, dates: parsed.dates ?? {}, notes: parsed.notes ?? {} };
  } catch {
    // Corrupt JSON or private mode. An unreadable buffer means "no progress
    // yet", never a broken page.
    return { checks: {}, dates: {}, notes: {} };
  }
}

/**
 * `error` is what a full quota or a locked-down private window looks like — the
 * tick is on screen but will not survive a reload, and the footer says so.
 */
export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/**
 * Owns the progress state for this browser. Deliberately framework-free so it
 * can be unit-tested without a renderer.
 */
export class ProgressStore {
  private data: ProgressData;
  private listeners = new Set<() => void>();

  status: SaveStatus = 'idle';
  /** Nothing to wait for: the first read is synchronous. */
  readonly hydrated = true;

  constructor() {
    this.data = read();
  }

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getSnapshot = (): ProgressData => this.data;

  isChecked(key: string): boolean {
    return this.data.checks[key] === true;
  }

  getDate(key: string): string {
    return this.data.dates[key] ?? '';
  }

  getNote(key: string): string {
    return this.data.notes[key] ?? '';
  }

  setChecked(key: string, value: boolean): void {
    this.data = { ...this.data, checks: { ...this.data.checks, [key]: value } };
    this.persist();
  }

  toggle(key: string): void {
    this.setChecked(key, !this.isChecked(key));
  }

  setDate(key: string, value: string): void {
    this.data = { ...this.data, dates: { ...this.data.dates, [key]: value } };
    this.persist();
  }

  setNote(key: string, value: string): void {
    this.data = { ...this.data, notes: { ...this.data.notes, [key]: value } };
    this.persist();
  }

  /** Clears every key that begins with `docId:` — a per-document reset. */
  resetDoc(docId: string): void {
    const prefix = `${docId}:`;
    const checks = { ...this.data.checks };
    const dates = { ...this.data.dates };
    const notes = { ...this.data.notes };
    for (const k of Object.keys(checks)) {
      if (k.startsWith(prefix)) delete checks[k];
    }
    for (const k of Object.keys(dates)) {
      if (k.startsWith(prefix)) delete dates[k];
    }
    for (const k of Object.keys(notes)) {
      if (k.startsWith(prefix)) delete notes[k];
    }
    this.data = { checks, dates, notes };
    this.persist();
  }

  private persist(): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
      this.status = 'saved';
    } catch {
      this.status = 'error';
    }
    this.emit();
  }

  private emit(): void {
    for (const fn of this.listeners) fn();
  }
}

/**
 * One store for the whole app. Shared rather than per-provider so two mounted
 * providers (or React's StrictMode double-mount) can't disagree about what is
 * ticked.
 */
let shared: ProgressStore | null = null;

export function progressStore(): ProgressStore {
  if (!shared) shared = new ProgressStore();
  return shared;
}
