/**
 * Refund flow — alert handling. Two decision trees driven off Slack alerts.
 *
 * Ported from "refund_alert_sop (1).pdf", which was a pair of flowchart images.
 * Rendered here as accessible node trees rather than a picture: an image of a
 * flowchart isn't searchable, isn't linkable at the node, and doesn't reflow on
 * the phone where these are actually read.
 */
import { useState } from 'react';
import { Rich, stripMarkup } from './Rich';
import { IconInfo } from '../ui/icons';
import { Segmented, TONE_ICON } from './primitives';
import type { RuleTone } from './primitives';
import { AlertWalker, TREES, treeText } from './AlertWalker';

type Tone = 'alert' | 'check' | 'fix' | 'kill';

interface FlowNode {
  label: string;
  sub?: string;
  tone: Tone;
}

interface Flow {
  id: string;
  n: string;
  title: string;
  lede: string;
  /** Linear spine, then a fan-out of terminal branches. */
  spine: FlowNode[];
  branches: FlowNode[];
  /** Optional checks attached under the first branch. */
  checksUnder?: { branchIndex: number; title: string; items: string[] };
}

const TONE_CLASS: Record<Tone, string> = {
  alert: 'wk-rule--act',
  check: 'wk-rule--chk',
  fix: 'wk-rule--go',
  kill: 'wk-rule--stop',
};

const FLOWS: Flow[] = [
  {
    id: 'order-opened-alert',
    n: '1',
    title: '"Order opened" alert',
    lede: 'An order needs a look. Investigate the cause, then act on it.',
    spine: [
      { label: 'Order opened alert', sub: 'Slack channel', tone: 'alert' },
      { label: 'Open Service Points', sub: 'Find that specific order', tone: 'check' },
      { label: 'Diagnose the order', sub: 'What is actually wrong?', tone: 'check' },
    ],
    branches: [
      { label: 'Contact supplier', sub: 'If variant is OOS', tone: 'fix' },
      { label: 'Fix the address', sub: 'Loop in customer / CS', tone: 'fix' },
      { label: 'Refund the order', sub: "If it can't be fixed", tone: 'kill' },
    ],
  },
  {
    id: 'refund-alert',
    n: '2',
    title: '"Refund" alert',
    lede: 'Read the instruction line. It tells you which path to take.',
    spine: [
      { label: 'Refund alert', sub: 'Slack channel', tone: 'alert' },
      { label: 'Read what it asks', sub: 'Investigate or kill?', tone: 'check' },
    ],
    branches: [
      { label: 'Investigate first', sub: 'Says "investigate"', tone: 'check' },
      { label: 'Set product to draft', sub: 'Says "kill" — just do it', tone: 'kill' },
    ],
    checksUnder: {
      branchIndex: 0,
      title: 'Run these checks',
      items: [
        'Are all variants available?',
        'Is the product acceptable?',
        'Why did the refund happen?',
      ],
    },
  },
];

const TONE_RULE: Record<Tone, RuleTone> = {
  alert: 'act',
  check: 'chk',
  fix: 'go',
  kill: 'stop',
};

function Node({ node }: { node: FlowNode }) {
  const Icon = TONE_ICON[TONE_RULE[node.tone]];
  return (
    <div className={`wk-rule ${TONE_CLASS[node.tone]}`}>
      <span className="wk-rule__ic">
        <Icon size={13} />
      </span>
      <div className="wk-rule__body">
        <div style={{ fontWeight: 600, color: 'var(--ev-text)' }}>
          <Rich text={node.label} />
        </div>
        {node.sub && (
          <div style={{ fontSize: 'var(--ev-fs-12)', color: 'var(--ev-text-muted)', marginTop: 2 }}>
            {node.sub}
          </div>
        )}
      </div>
    </div>
  );
}

type Mode = 'guided' | 'diagram';

export function RefundAlertFlows() {
  // Guided is the default: this page is opened when an alert has just fired, and
  // in that moment you want the next action, not a map of every action.
  const [mode, setMode] = useState<Mode>('guided');

  return (
    <div>
      <div className="wk-toolbar wk-print-hide">
        <Segmented
          options={[
            { value: 'guided' as Mode, label: 'Walk me through it' },
            { value: 'diagram' as Mode, label: 'Full diagram' },
          ]}
          value={mode}
          onChange={setMode}
        />
      </div>

      {mode === 'guided' && (
        <div className="wk-print-hide">
          {TREES.map((tree) => (
            <section key={tree.id} style={{ marginBottom: 'var(--ev-sp-8)' }}>
              <div className="wk-secheading">
                <h3 className="wk-secheading__t" id={tree.id}>
                  {tree.name}
                </h3>
              </div>
              <AlertWalker tree={tree} />
            </section>
          ))}
          <p className="wk-note">
            The full diagram of both trees is one tab across, and is what prints.
          </p>
        </div>
      )}

      {/* Always rendered for print; hidden on screen unless the diagram tab is
          chosen. A collapsed procedure on paper is a missing procedure. */}
      <div className={mode === 'diagram' ? '' : 'wk-screen-hide'}>
      <div className="wk-toolbar wk-print-hide">
        <span className="wk-minitag wk-minitag--act">alert comes in</span>
        <span className="wk-minitag wk-minitag--chk">investigate / read</span>
        <span className="wk-minitag wk-minitag--go">fix action</span>
        <span className="wk-minitag wk-minitag--stop">refund / remove</span>
      </div>

      {FLOWS.map((f) => (
        <section key={f.id} style={{ marginBottom: 'var(--ev-sp-10)' }}>
          <div className="wk-secheading">
            <span className="wk-secheading__n">{f.n}</span>
            <h3 className="wk-secheading__t" id={f.id}>
              {f.title}
            </h3>
          </div>
          <p className="wk-panel__lead">{f.lede}</p>

          <div className="wk-flow">
            {f.spine.map((node, i) => (
              <div
                key={i}
                style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <div className="wk-flow__node">
                  <Node node={node} />
                </div>
                <div className="wk-flow__arrow" />
              </div>
            ))}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))`,
                gap: 'var(--ev-sp-3)',
                width: '100%',
                maxWidth: 700,
              }}
            >
              {f.branches.map((b, i) => (
                <div key={i}>
                  <Node node={b} />
                  {f.checksUnder?.branchIndex === i && (
                    <div
                      style={{
                        marginTop: 'var(--ev-sp-2)',
                        padding: 'var(--ev-sp-3) var(--ev-sp-4)',
                        background: 'var(--ev-bg)',
                        border: '1px solid var(--ev-border)',
                        borderRadius: 'var(--ev-r-md)',
                      }}
                    >
                      <div className="wk-kv__k">{f.checksUnder.title}</div>
                      <ul style={{ paddingLeft: '1.15em', fontSize: 'var(--ev-fs-13)', color: 'var(--ev-text-2)' }}>
                        {f.checksUnder.items.map((it) => (
                          <li key={it} style={{ marginTop: 3 }}>
                            {it}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}

      </div>

      <div className="wk-callout wk-callout--info">
        <span className="wk-callout__icon">
          <IconInfo size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">When genuinely unsure</strong>
          Default to <strong>investigate</strong>. Investigating costs minutes; a wrong refund costs
          money and a wrongly killed product costs a product line.
        </div>
      </div>
    </div>
  );
}

export const refundAlertsSearchText = [
  'refund flow alert handling Slack channel order opened investigate kill set product to draft variants available',
  ...FLOWS.flatMap((f) => [
    `${f.n} ${f.title} ${f.lede}`,
    ...[...f.spine, ...f.branches].map((n) => `${stripMarkup(n.label)} ${n.sub ?? ''}`),
    ...(f.checksUnder ? [f.checksUnder.title, ...f.checksUnder.items] : []),
  ]),
  // Guided branches too, so a search for "kill" or "requote" finds this page
  // whichever mode the reader ends up using.
  ...TREES.map((t) => `${t.name} ${treeText(t.root)}`),
].join(' ');
