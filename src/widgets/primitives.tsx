/**
 * Presentational primitives shared by the doc widgets. Each doc widget is then
 * just data plus composition, which keeps the SOP content readable as content.
 */
import { useState, type ReactNode } from 'react';
import { Rich } from './Rich';
import {
  IconAlert,
  IconBan,
  IconCheck,
  IconChevronRight,
  IconClock,
  IconCopy,
  IconInfo,
} from '../ui/icons';

/* ── Numbered vertical step list ─────────────────────────────────────────── */

export interface StepData {
  h: string;
  /** Paragraphs of inline markup, rendered in order. */
  p: string[];
  /** Ordered sub-steps, e.g. PayPal's three upgrade clicks. */
  ol?: string[];
  /** Amber "wait 24 hours" pill. */
  wait?: string;
  /** Muted note under the body. */
  note?: string;
}

export function Steps({ steps }: { steps: StepData[] }) {
  return (
    <div className="wk-steps">
      {steps.map((s, i) => (
        <div className="wk-step" key={i}>
          <div className="wk-step__n">{i + 1}</div>
          <div className="wk-step__body">
            <h4 className="wk-step__h">
              <Rich text={s.h} />
            </h4>
            {s.p.map((para, j) => (
              <p className="wk-step__p" key={j}>
                <Rich text={para} />
              </p>
            ))}
            {s.ol && (
              <div className="wk-step__p">
                <ol>
                  {s.ol.map((li, j) => (
                    <li key={j}>
                      <Rich text={li} />
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {s.wait && (
              <div className="wk-wait">
                <IconClock size={13} />
                <Rich text={s.wait} />
              </div>
            )}
            {s.note && (
              <p className="wk-note">
                <Rich text={s.note} />
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Do / don't pairs ────────────────────────────────────────────────────── */

export interface DoDontData {
  ok: boolean;
  text: string;
}

export function DoDont({ items }: { items: DoDontData[] }) {
  return (
    <div className="wk-dodont">
      {items.map((it, i) => (
        <div className={`wk-dd ${it.ok ? 'wk-dd--do' : 'wk-dd--dont'}`} key={i}>
          <span className="wk-dd__ic">{it.ok ? <IconCheck size={15} /> : <IconBan size={15} />}</span>
          <span>
            <Rich text={it.text} />
          </span>
        </div>
      ))}
    </div>
  );
}

/* ── Collapsible panel with a header row ─────────────────────────────────── */

export function Collapsible({
  head,
  children,
  defaultOpen = false,
  className = '',
  headClassName = '',
  bodyClassName = '',
}: {
  head: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  headClassName?: string;
  bodyClassName?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={className}>
      <button
        type="button"
        className={headClassName}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {head}
        <IconChevronRight className={`wk-chev ${open ? 'wk-chev--open' : ''}`} size={15} />
      </button>
      {open && <div className={bodyClassName}>{children}</div>}
    </div>
  );
}

/* ── Segmented control ───────────────────────────────────────────────────── */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div>
      {label && <div className="wk-field__label">{label}</div>}
      <div className="wk-seg" role="tablist">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={value === o.value}
            className={`wk-seg__btn ${value === o.value ? 'wk-seg__btn--active' : ''}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Copyable code / template block ──────────────────────────────────────── */

export function CodeBlock({ body }: { body: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked (insecure context / permission). Select it instead so
      // the user can still copy by hand rather than getting silent nothing.
      const pre = document.getElementById(`code-${hash(body)}`);
      if (pre) {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  }

  return (
    <div className="wk-code">
      <button
        type="button"
        className={`wk-code__copy ${copied ? 'wk-code__copy--ok' : ''}`}
        onClick={copy}
      >
        {copied ? (
          <>
            <IconCheck size={10} style={{ verticalAlign: '-1px' }} /> Copied
          </>
        ) : (
          <>
            <IconCopy size={10} style={{ verticalAlign: '-1px' }} /> Copy
          </>
        )}
      </button>
      <pre id={`code-${hash(body)}`}>
        <code>{body}</code>
      </pre>
    </div>
  );
}

function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return Math.abs(h).toString(36);
}

/* ── Snippet list (title + description + copyable body) ──────────────────── */

export interface SnippetData {
  tag: 'prompt' | 'email' | 'code';
  title: string;
  desc?: string;
  body: string;
}

const TAG_VARIANT: Record<SnippetData['tag'], string> = {
  prompt: 'ev-badge--neutral',
  email: 'ev-badge--brand',
  code: 'ev-badge--info',
};

export function Snippets({ items }: { items: SnippetData[] }) {
  return (
    <div>
      {items.map((s, i) => (
        <Collapsible
          key={i}
          className="wk-snip"
          headClassName="wk-snip__head"
          bodyClassName="wk-snip__body"
          head={
            <>
              <span className={`ev-badge ${TAG_VARIANT[s.tag]}`}>{s.tag}</span>
              <span className="wk-snip__title">{s.title}</span>
            </>
          }
        >
          {s.desc && (
            <p className="wk-snip__desc">
              <Rich text={s.desc} />
            </p>
          )}
          <CodeBlock body={s.body} />
        </Collapsible>
      ))}
    </div>
  );
}

/* ── Rule rows (order triage) ────────────────────────────────────────────── */

export type RuleTone = 'go' | 'act' | 'stop' | 'chk';

export interface RuleData {
  tone: RuleTone;
  text: string;
  subs?: { tone: RuleTone; tag: string; text: string }[];
  why?: { k: string; text: string };
}

/** Glyph per tone. Carries the meaning where a coloured edge used to. */
export const TONE_ICON: Record<RuleTone, typeof IconCheck> = {
  go: IconCheck,
  act: IconAlert,
  stop: IconBan,
  chk: IconInfo,
};

export function Rules({ rules }: { rules: RuleData[] }) {
  return (
    <ul className="wk-rules">
      {rules.map((r, i) => {
        const Icon = TONE_ICON[r.tone];
        return (
        <li className={`wk-rule wk-rule--${r.tone}`} key={i}>
          <span className="wk-rule__ic">
            <Icon size={13} />
          </span>
          <div className="wk-rule__body">
            <Rich text={r.text} />
            {r.subs && (
              <ul className="wk-subrules">
                {r.subs.map((s, j) => (
                  <li key={j}>
                    <span className={`wk-minitag wk-minitag--${s.tone}`}>{s.tag}</span>
                    <Rich text={s.text} />
                  </li>
                ))}
              </ul>
            )}
            {r.why && (
              <div className="wk-why">
                <span className="wk-why__k">{r.why.k}</span>
                <Rich text={r.why.text} />
              </div>
            )}
          </div>
        </li>
        );
      })}
    </ul>
  );
}

/* ── Plain info card grid ────────────────────────────────────────────────── */

export function InfoCards({
  cards,
}: {
  cards: { name: string; desc: string; why?: string }[];
}) {
  return (
    <div className="wk-cardgrid">
      {cards.map((c, i) => (
        <div className="wk-card" key={i}>
          <div className="wk-card__top">
            <div className="wk-card__name">{c.name}</div>
          </div>
          <div className="wk-card__desc">
            <Rich text={c.desc} />
          </div>
          {c.why && <div className="wk-card__why">{c.why}</div>}
        </div>
      ))}
    </div>
  );
}
