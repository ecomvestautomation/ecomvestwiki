/**
 * Markdown renderer.
 *
 * react-markdown renders to React elements, so there is no
 * `dangerouslySetInnerHTML`, no sanitizer to keep current, and no CSP exception
 * (PLAN §5.1). remark-gfm adds the tables and strikethrough the SOP prose uses.
 *
 * Two component overrides do real work:
 *   - `table` is wrapped so a wide table scrolls inside its own container
 *     instead of making the page scroll sideways on a phone.
 *   - `blockquote` becomes a styled callout, and picks its tone from a leading
 *     bold label ("Note:", "Open item:", "Untested:", "Why this matters.").
 */
import { useMemo, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { slug } from './nav';
import { IconAlert, IconBan, IconCheck, IconInfo } from '../ui/icons';

type Tone = 'info' | 'warn' | 'danger' | 'good';

/**
 * Picks the callout tone from the blockquote's opening words. Keeps the tone
 * decision in the prose where the author is, rather than in a directive syntax
 * they'd have to learn.
 */
function toneFor(text: string): Tone {
  const head = text.slice(0, 90).toLowerCase();
  if (/\b(never|do not|don't|danger|must not|breaks?|risk)\b/.test(head)) return 'danger';
  if (/\b(open item|untested|caution|warning|careful|not yet|scope)\b/.test(head)) return 'warn';
  if (/\b(in short|key principle|worked|the unlock)\b/.test(head)) return 'good';
  return 'info';
}

const TONE_ICON: Record<Tone, ReactNode> = {
  info: <IconInfo size={16} />,
  warn: <IconAlert size={16} />,
  danger: <IconBan size={16} />,
  good: <IconCheck size={16} />,
};

/** Flattens a React child tree to plain text, for tone detection and slugs. */
function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (typeof node === 'object' && 'props' in node) {
    return textOf((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return '';
}

const COMPONENTS: Components = {
  // Documents supply their own <h1> via the doc header, so markdown headings
  // start at h2. An h1 inside prose is demoted rather than duplicating it.
  h1: ({ children }) => <h2 id={slug(textOf(children))}>{children}</h2>,
  h2: ({ children }) => <h2 id={slug(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={slug(textOf(children))}>{children}</h3>,

  table: ({ children }) => (
    <div className="wk-tablewrap">
      <table>{children}</table>
    </div>
  ),

  blockquote: ({ children }) => {
    const raw = textOf(children);
    const tone = toneFor(raw);
    return (
      <div className={`wk-callout wk-callout--${tone}`}>
        <span className="wk-callout__icon">{TONE_ICON[tone]}</span>
        <div className="wk-callout__body">{children}</div>
      </div>
    );
  },

  // External links open in a new tab; in-wiki hash links stay in place.
  a: ({ href, children }) => {
    const isExternal = !!href && /^https?:/i.test(href);
    return (
      <a href={href} {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    );
  },
};

export function Markdown({ src }: { src: string }) {
  // Memoised per source string: the prose never changes at runtime, so parsing
  // it again on every re-render (a checkbox tick, a theme flip) is pure waste.
  return useMemo(
    () => (
      <div className="wk-prose">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
          {src}
        </ReactMarkdown>
      </div>
    ),
    [src],
  );
}
