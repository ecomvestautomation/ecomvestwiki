## The three questions

Every "Order opened" alert resolves by answering these in order:

1. **What does the order actually show?** Open Service Points, find that specific order, read its real state — not what the alert implied.
2. **What most likely caused it?** Variant out of stock, address failure, no quote, unshipped-but-paid.
3. **How would you resolve it?** The answer to (2) almost always names the action: contact supplier, fix the address, or refund.

## Why "investigate" is the safe default

A refund is irreversible and a killed product is off the feed. Investigating costs minutes; both alternatives cost either money or a product line. When the instruction line is ambiguous, treat it as "investigate".

The exception is explicit: if the alert says **kill**, set the product to draft and move on. That instruction is only ever sent when the decision has already been made upstream.

## Deep links from Slack

These two flows exist to be read *at the moment an alert fires*. The alert itself should carry the link — that is the difference between an SOP people use and an SOP people remember exists.

Each section heading on this page is linkable. Copy the URL with the `#` fragment and paste it into the alert template so the person on duty lands on the right flow, not the wiki homepage.

## What this page does not cover

A **dispute** is not a refund alert. If the customer has gone to their bank or their processor — a PayPal inquiry or claim, a Klarna RFI, a card chargeback — the flows above do not apply and the deadline is not ours to set. Go to [Dispute management](#/d/dispute-management), which branches on how far it has escalated and why.
