/**
 * Product listing process — six stages with one decision branch.
 * Ported from listing-process-flow_updated.html.
 */
import { Collapsible } from './primitives';
import { Rich, stripMarkup } from './Rich';

interface Node {
  n: number;
  title: string;
  owner: string;
  body: string;
  tags?: { tone: 'go' | 'act' | 'chk'; label: string }[];
}

const NODES: Node[] = [
  {
    n: 1,
    title: 'Research',
    owner: 'Product Management',
    body: `Set the weekly volume by store target (the product-testing portfolio): **home/living 20/week**, **fashion 60/week**, **general 60/week**. Branded stores run leaner at **1–2 every 10 days**.

Sources for trending products: competitor lists, the Ecomvest HQ scraping tool, and BrandSearch. Recently added — AliExpress and Amazon for current best-selling items.

**Upload is one batch per week** — kept as a single batch rather than split in two, to stay efficient for Chen and her team. Product testing has run since the beginning; it was paused in Q4 due to misrepresentation issues and restarted a few months later.

**Special customer requests** (e.g. asking about an out-of-stock product) are handled by Customer Service, who redirect to a similar product — this doesn't drive direct uploads.`,
  },
  {
    n: 2,
    title: 'Uploading',
    owner: 'Product Management',
    body: `Products are pushed to the stores; copy and description are revised in Ecomvest HQ. The HQ tool has a prompt set to cover Google Merchant Center requirements — description, keywords, and SEO fields. Images auto-push from competitors for the listing portfolio. CopyHero is used for products sourced from AliExpress and Amazon.

**Branded stores:** copy and description improved with Claude directly, images improved by the Creative Designer, and the landing page by the Website / CRO Lead.

**Open item —** there are currently **no automated checks on imported images** for copyright, resolution, format, or file size. Low-quality or oversized images hurt load speed and experience. Automation of these checks is being explored — Sid to advise on how the tool imports images to the stores.`,
    tags: [{ tone: 'act', label: 'open item' }],
  },
  {
    n: 3,
    title: 'Set to Out Of Stock (within 6 hrs)',
    owner: 'Product Management · Shopify Flow',
    body: `Runs via a Shopify Flow. New products are set to **Out Of Stock** within a maximum of 6 hours of upload.

**Why OOS and not "unlisted"?** An out-of-stock product can't be checked out, so customers can't order something we can't yet deliver — while the product still syncs and pushes to the Service Points platform so they can quote it. This is the correct mechanism.

**Why wait up to 6 hours?** The product must stay live briefly so it is pushed to Service Points; without that push, no quotation can be requested.

**Lesson learned —** leaving products live and active during this window, rather than OOS, caused orders we couldn't fulfil and chargebacks. This happened with **Vivo and Opulent**. The fix is OOS status, which keeps the product visible to the supplier but not purchasable by customers. Real-time OOS on upload was tested with Sarah and Chen.`,
    tags: [
      { tone: 'go', label: 'automated' },
      { tone: 'act', label: 'lesson learned' },
    ],
  },
  {
    n: 4,
    title: 'Request quotation',
    owner: 'Product Management · Service Points',
    body: `**All NEW products go directly to bidding automatically** — no manual request needed. (This whole listing process is for new products.)

**Old products / not on SP / branded:** products already on the store before automation, and non-SP or branded stores, need quotes requested **manually**, one by one — SP has no bulk "request for quote" or import feature yet. Sarah has asked our SP account manager for a solution; follow-up ongoing. (Example: the ~160 Vivo items requested manually were old products, not new ones.)

Turnaround is usually **2–3 days**. Some products quote very early; 2–3 days is typical.

**Known gaps in SP:** no email reminder if a quote is delayed by weekends or holidays, and **no notification when a quote is approved**. Instead, filter in SP by **Product status = Approved** to see what has been quoted. Sarah has asked Romy about the missing bulk request-for-quote; follow-up ongoing.`,
    tags: [
      { tone: 'go', label: 'automated on SP' },
      { tone: 'act', label: 'open item' },
    ],
  },
];

const DECISION: Node = {
  n: 5,
  title: 'Quote received?',
  owner: 'Product Management',
  body: `This is the decision point. If a quote comes back, we price and go live. If not, the product simply stays Out Of Stock — it never reaches a customer, so it can't cause an unfulfilled order or a refund.`,
  tags: [{ tone: 'chk', label: 'decision' }],
};

const LIVE: Node = {
  n: 6,
  title: 'Price goes live',
  owner: 'Product Management',
  body: `The updated, target-meeting price is published and the product becomes available for customers to purchase.`,
};

function FlowNode({ node, open = false }: { node: Node; open?: boolean }) {
  return (
    <Collapsible
      className="wk-stage wk-flow__node"
      headClassName="wk-stage__head"
      bodyClassName="wk-stage__body"
      defaultOpen={open}
      head={
        <>
          <span className="wk-stage__n">{node.n}</span>
          <span className="wk-stage__meta">
            <span className="wk-stage__title">{node.title}</span>
            <span className="wk-stage__goal">{node.owner}</span>
          </span>
          {node.tags?.map((t) => (
            <span className={`wk-minitag wk-minitag--${t.tone}`} key={t.label}>
              {t.label}
            </span>
          ))}
        </>
      }
    >
      <div className="wk-bacard__body" style={{ padding: 'var(--ev-sp-3) 0 0' }}>
        {node.body.split(/\n{2,}/).map((para, i) => (
          <p key={i} style={{ marginBottom: 'var(--ev-sp-3)' }}>
            <Rich text={para} />
          </p>
        ))}
      </div>
    </Collapsible>
  );
}

export function ListingFlow() {
  return (
    <div className="wk-flow">
      {NODES.map((n) => (
        <div key={n.n} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <FlowNode node={n} open={n.n === 3} />
          <div className="wk-flow__arrow" />
        </div>
      ))}

      <FlowNode node={DECISION} open />

      <div className="wk-flow__branch">
        <div>
          <span className="wk-flow__blabel wk-flow__blabel--no">NO — no quote</span>
          <div className="wk-flow__outcome wk-flow__outcome--no">
            <Rich
              text="**Product stays Out Of Stock.** Customers can't place an order, so no chargebacks and nothing to refund. We can ask Romy (our SP account manager) to quote again and retry."
            />
          </div>
        </div>
        <div>
          <span className="wk-flow__blabel wk-flow__blabel--yes">YES — quote received</span>
          <div className="wk-flow__outcome wk-flow__outcome--yes">
            <Rich
              text="**Set the price.** Export the quote from Service Points and compare against the current selling price (pushed from competitors). Price up or down to hit the **target gross profit margin set per store** — see [Reference](#reference). Update the store price to meet target."
            />
          </div>
        </div>
      </div>

      <div className="wk-flow__arrow" style={{ marginTop: 'var(--ev-sp-4)' }} />
      <FlowNode node={LIVE} />
    </div>
  );
}

export const listingFlowSearchText = [
  'product listing process research uploading out of stock request quotation quote received price live',
  ...[...NODES, DECISION, LIVE].map((n) => `${n.n} ${n.title} ${n.owner} ${stripMarkup(n.body)}`),
  'Romy Chen Sarah Vivo Opulent CopyHero BrandSearch AliExpress Amazon Shopify Flow Service Points',
].join(' ');
