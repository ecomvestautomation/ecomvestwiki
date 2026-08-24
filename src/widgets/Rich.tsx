/**
 * A minimal inline-markup renderer for widget copy.
 *
 * The source HTML SOPs carried `<b>`, `<span class="hl">` and anchors inside
 * their data arrays. Porting those as raw HTML would mean
 * `dangerouslySetInnerHTML` plus a sanitizer plus a CSP exception — three
 * things we get to not have. Instead the data uses a tiny markdown subset and
 * this parses it into React elements. Nothing can inject markup.
 *
 * Supported, deliberately nothing more:
 *   **bold**            → <strong>
 *   *italic*            → <em>
 *   `code`              → <code>
 *   ==highlight==       → <mark class="wk-hl">     (the before/after diff mark)
 *   [label](https://…)  → <a target=_blank>
 *   [label](#doc-id)    → internal doc link, handled by the caller's onNavigate
 *   \n                  → <br>
 */
import type { ReactNode } from 'react';
import { useNav } from '../wiki/nav';

type Token =
  | { t: 'text'; v: string }
  | { t: 'strong'; v: string }
  | { t: 'em'; v: string }
  | { t: 'code'; v: string }
  | { t: 'hl'; v: string }
  | { t: 'br' }
  | { t: 'link'; v: string; href: string };

// One pass, longest-delimiter-first so ** wins over *.
//
// The ** and == bodies are written as "any run of chars that isn't the closing
// delimiter" rather than "any char except * / =". A naive [^=]+ silently fails
// on real content — `==the target was set wrong: COGS = 70%==` contains an '='
// and would render its own delimiters as literal text.
const PATTERN = new RegExp(
  [
    '(\\*\\*(?:(?!\\*\\*)[^\\n])+\\*\\*)', // **bold**
    '(==(?:(?!==)[^\\n])+==)', //             ==highlight==
    '(`[^`\\n]+`)', //                        `code`
    '(\\[[^\\]]+\\]\\([^)]+\\))', //          [label](href)
    '(\\*[^*\\n]+\\*)', //                    *italic*
    '(\\n)',
  ].join('|'),
  'g',
);

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const m of src.matchAll(PATTERN)) {
    const at = m.index ?? 0;
    if (at > last) out.push({ t: 'text', v: src.slice(last, at) });
    const raw = m[0];
    if (raw === '\n') {
      out.push({ t: 'br' });
    } else if (raw.startsWith('**')) {
      out.push({ t: 'strong', v: raw.slice(2, -2) });
    } else if (raw.startsWith('==')) {
      out.push({ t: 'hl', v: raw.slice(2, -2) });
    } else if (raw.startsWith('`')) {
      out.push({ t: 'code', v: raw.slice(1, -1) });
    } else if (raw.startsWith('[')) {
      const split = raw.indexOf('](');
      out.push({ t: 'link', v: raw.slice(1, split), href: raw.slice(split + 2, -1) });
    } else {
      out.push({ t: 'em', v: raw.slice(1, -1) });
    }
    last = at + raw.length;
  }
  if (last < src.length) out.push({ t: 'text', v: src.slice(last) });
  return out;
}

/** Renders one string of inline markup. */
export function Rich({ text }: { text: string }): ReactNode {
  const nav = useNav();
  return tokenize(text).map((tok, i) => {
    switch (tok.t) {
      case 'strong':
        return <strong key={i}>{tok.v}</strong>;
      case 'em':
        return <em key={i}>{tok.v}</em>;
      case 'code':
        return <code key={i}>{tok.v}</code>;
      case 'hl':
        return (
          <mark key={i} className="wk-hl">
            {tok.v}
          </mark>
        );
      case 'br':
        return <br key={i} />;
      case 'link': {
        // '#doc-id' is an in-wiki jump; anything else opens externally.
        if (tok.href.startsWith('#')) {
          return (
            <button
              key={i}
              type="button"
              className="wk-task__link"
              onClick={() => nav.goDoc(tok.href.slice(1))}
            >
              {tok.v}
            </button>
          );
        }
        return (
          <a key={i} href={tok.href} target="_blank" rel="noopener noreferrer">
            {tok.v}
          </a>
        );
      }
      default:
        return <span key={i}>{tok.v}</span>;
    }
  });
}

/** Splits on blank lines and renders each as its own paragraph. */
export function RichBlocks({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i} className={className}>
          <Rich text={para} />
        </p>
      ))}
    </>
  );
}

/** Plain-text projection of widget copy, for the search index. */
export function stripMarkup(src: string): string {
  return src
    .replace(/\*\*|==|`|\*/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
