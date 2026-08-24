/**
 * Guided alert triage — the refund/order-opened decision trees, walked one
 * question at a time.
 *
 * The diagram is still there and still the default: it's the orientation view,
 * and it's what prints. But a flowchart is a poor instrument at the moment an
 * alert actually fires — you're on a phone, mid-shift, and you need the next
 * action, not a map of all possible actions. So the same tree is also walkable:
 * one question, the options, and a terminal action with what to do.
 *
 * Both modes read from the same TREES constant, so they cannot drift apart.
 */
import { useState } from 'react';
import { Rich, stripMarkup } from './Rich';
import { TONE_ICON } from './primitives';
import type { RuleTone } from './primitives';
import { IconChevronRight } from '../ui/icons';

interface Outcome {
  kind: 'action';
  tone: RuleTone;
  title: string;
  detail: string;
}

interface Question {
  kind: 'question';
  ask: string;
  /** Why this question is the one being asked. Optional. */
  hint?: string;
  options: { label: string; sub?: string; next: Node }[];
}

type Node = Question | Outcome;

export interface Tree {
  id: string;
  name: string;
  root: Node;
}

export const TREES: Tree[] = [
  {
    id: 'order-opened',
    name: '"Order opened" alert',
    root: {
      kind: 'question',
      ask: 'Open the order in Service Points. What is actually wrong?',
      hint: 'Investigate before acting. Understand what the order shows, what most likely caused it, and how you would resolve it.',
      options: [
        {
          label: 'The variant is out of stock',
          sub: 'Nothing to ship as ordered',
          next: {
            kind: 'action',
            tone: 'go',
            title: 'Contact the supplier',
            detail:
              'Ask whether they can supply the variant or requote. If no quote comes back within **4–5 hours**, ask CS to offer the customer an alternative or a coupon refund. See [Open order triage](#order-triage) step 4.',
          },
        },
        {
          label: 'The address is wrong or incomplete',
          sub: 'Cannot be delivered as entered',
          next: {
            kind: 'question',
            ask: 'Can you fix the address yourself?',
            hint: 'A house number on the wrong line or an obvious typo you can correct.',
            options: [
              {
                label: 'Yes, it is an obvious fix',
                next: {
                  kind: 'action',
                  tone: 'go',
                  title: 'Correct it on the Shopify order',
                  detail:
                    'Fix the address, then carry on with the status check. No need to involve CS.',
                },
              },
              {
                label: 'No, I need the real address',
                next: {
                  kind: 'action',
                  tone: 'act',
                  title: 'Escalate to CS for the correct address',
                  detail:
                    'Global Support on WhatsApp, Inbox Unity on Slack. **Add a comment on the Shopify order once it is done** — without it the next person repeats the whole escalation. If the order has been open more than 3 days, wait 1 more day for the customer, then refund and close.',
                },
              },
            ],
          },
        },
        {
          label: 'Paid and processing, but no tracking',
          sub: '3–4 days with nothing moving',
          next: {
            kind: 'action',
            tone: 'act',
            title: 'Chase the shipment',
            detail:
              'Confirm the order is paid for on Service Points. If it is, message the supplier directly on Slack and ask why it has not shipped and why there is no tracking number.',
          },
        },
        {
          label: 'It cannot be fixed at all',
          sub: 'No supply, no valid address, no answer',
          next: {
            kind: 'action',
            tone: 'stop',
            title: 'Refund the order',
            detail:
              'Refund and close. Check the deadline for this payment method first — PayPal, Klarna and IDEAL must be closed within **36 hours**, cards within **48**.',
          },
        },
      ],
    },
  },
  {
    id: 'refund-alert',
    name: '"Refund" alert',
    root: {
      kind: 'question',
      ask: 'Read the instruction line on the alert. What does it ask for?',
      hint: 'The alert tells you which path to take. When it is ambiguous, treat it as "investigate".',
      options: [
        {
          label: 'It says "investigate"',
          next: {
            kind: 'question',
            ask: 'Run the three checks. What did they show?',
            hint: 'Are all variants available? Is the product acceptable? Why did the refund happen?',
            options: [
              {
                label: 'The product is fine and available',
                next: {
                  kind: 'action',
                  tone: 'go',
                  title: 'Leave it live, record what you found',
                  detail:
                    'The refund was a one-off rather than a product problem. Note the cause on the order so a pattern is visible if it recurs.',
                },
              },
              {
                label: 'Variants missing, or the product is not acceptable',
                next: {
                  kind: 'action',
                  tone: 'stop',
                  title: 'Set the product to draft',
                  detail:
                    'Take it off the feed so it stops selling. If the issue is only a variant, remove that variant rather than the whole product.',
                },
              },
            ],
          },
        },
        {
          label: 'It says "kill"',
          sub: 'The decision was already made upstream',
          next: {
            kind: 'action',
            tone: 'stop',
            title: 'Set the product to draft — just do it',
            detail:
              'No investigation needed. "Kill" is only ever sent when the call has already been made.',
          },
        },
        {
          label: 'It is not clear which',
          next: {
            kind: 'action',
            tone: 'chk',
            title: 'Default to investigate',
            detail:
              'Investigating costs minutes. A wrong refund costs money and a wrongly killed product costs a product line. Run the three checks.',
          },
        },
      ],
    },
  },
];

export function AlertWalker({ tree }: { tree: Tree }) {
  // The path is the trail of chosen option labels; `node` is where we are now.
  const [path, setPath] = useState<{ label: string; node: Node }[]>([]);
  const node: Node = path.length ? path[path.length - 1].node : tree.root;

  function choose(label: string, next: Node) {
    setPath((p) => [...p, { label, node: next }]);
  }

  return (
    <div className="wk-walker">
      {path.length > 0 && (
        <div className="wk-walker__trail">
          <button type="button" className="wk-walker__crumb" onClick={() => setPath([])}>
            Start
          </button>
          {path.map((step, i) => (
            <span key={i} className="wk-walker__crumbwrap">
              <IconChevronRight size={11} className="wk-walker__caret" />
              <button
                type="button"
                className="wk-walker__crumb"
                onClick={() => setPath((p) => p.slice(0, i + 1))}
              >
                {step.label}
              </button>
            </span>
          ))}
        </div>
      )}

      {node.kind === 'question' ? (
        <>
          <p className="wk-walker__ask">{node.ask}</p>
          {node.hint && <p className="wk-walker__hint">{node.hint}</p>}
          <div className="wk-walker__opts">
            {node.options.map((o) => (
              <button
                type="button"
                className="wk-walker__opt"
                key={o.label}
                onClick={() => choose(o.label, o.next)}
              >
                <span className="wk-walker__optbody">
                  <span className="wk-walker__optlabel">{o.label}</span>
                  {o.sub && <span className="wk-walker__optsub">{o.sub}</span>}
                </span>
                <IconChevronRight size={14} className="wk-walker__optcaret" />
              </button>
            ))}
          </div>
        </>
      ) : (
        <Action node={node} onRestart={() => setPath([])} />
      )}
    </div>
  );
}

function Action({ node, onRestart }: { node: Outcome; onRestart: () => void }) {
  const Icon = TONE_ICON[node.tone];
  return (
    <div className={`wk-walker__action wk-rule--${node.tone}`}>
      <div className="wk-walker__actionhead">
        <span className="wk-rule__ic">
          <Icon size={14} />
        </span>
        <span className="wk-walker__actiontitle">{node.title}</span>
      </div>
      <p className="wk-walker__actiondetail">
        <Rich text={node.detail} />
      </p>
      <button type="button" className="ev-btn ev-btn--sm ev-btn--secondary" onClick={onRestart}>
        Start again
      </button>
    </div>
  );
}

/** Flattens a tree for the search index, so the guided branches are findable. */
export function treeText(node: Node): string {
  if (node.kind === 'action') return `${node.title} ${stripMarkup(node.detail)}`;
  return [
    node.ask,
    node.hint ?? '',
    ...node.options.map((o) => `${o.label} ${o.sub ?? ''} ${treeText(o.next)}`),
  ].join(' ');
}
