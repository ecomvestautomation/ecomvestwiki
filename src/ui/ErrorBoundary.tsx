/**
 * Error boundaries.
 *
 * The SOP prose lives in the bundle, so a Firestore hiccup should never cost
 * anyone access to a procedure. Without a boundary it does: the Firestore SDK
 * can surface an internal assertion asynchronously, outside the `onSnapshot`
 * error callback, and React then unmounts the whole tree — a blank page instead
 * of a document someone needs mid-shift.
 *
 * Two granularities:
 *   <ErrorBoundary>       wraps the app, so a crash still shows something usable
 *   <WidgetBoundary>      wraps each widget, so one broken calculator doesn't
 *                         take the surrounding prose down with it
 */
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { IconAlert } from './icons';

interface Props {
  children: ReactNode;
  /** Rendered instead of the default card. */
  fallback?: (reset: () => void, error: Error) => ReactNode;
  /** Shown in the default card so the reader knows what failed. */
  label?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // No remote error reporting is wired up — this is an internal tool and
    // sending stack traces off-box would need its own decision. Console is the
    // channel, and it is where whoever is debugging will already be looking.
    console.error('[wiki] render error', this.props.label ?? '', error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(this.reset, error);

    return (
      <div className="wk-callout wk-callout--danger">
        <span className="wk-callout__icon">
          <IconAlert size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">
            {this.props.label ? `${this.props.label} couldn't load` : "Something didn't load"}
          </strong>
          The rest of this page is fine — the procedure text is served from the app itself, not from
          the database. Reloading usually clears it.
          <div style={{ marginTop: 'var(--ev-sp-3)', display: 'flex', gap: 'var(--ev-sp-2)' }}>
            <button type="button" className="ev-btn ev-btn--sm ev-btn--secondary" onClick={this.reset}>
              Try again
            </button>
            <button
              type="button"
              className="ev-btn ev-btn--sm ev-btn--ghost"
              onClick={() => window.location.reload()}
            >
              Reload the page
            </button>
          </div>
        </div>
      </div>
    );
  }
}

/** Whole-app fallback: a full-page card rather than an inline callout. */
export function AppBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={() => (
        <div className="wk-fullcard">
          <div className="wk-fullcard__card">
            <div className="wk-mark wk-fullcard__mark">EV</div>
            <h1 className="wk-fullcard__h">The wiki hit an error</h1>
            <p className="wk-fullcard__sub">
              Reloading almost always fixes it. If it keeps happening, the console has the details.
            </p>
            <button
              type="button"
              className="ev-btn ev-btn--lg ev-btn--primary wk-fullcard__btn"
              onClick={() => window.location.reload()}
            >
              Reload
            </button>
          </div>
        </div>
      )}
    >
      {children}
    </ErrorBoundary>
  );
}
