## Why the old system caused problems

Because quotes were approved only at order time, and against the wrong target, customers could place orders on products that:

- had **no quote** yet,
- were **out of stock**,
- had a **price not yet revised** to meet target,
- had an **unavailable variant**, or
- were **sold to a country the supplier can't ship to**.

That created a large backlog and constant back-and-forth between Romy, the suppliers, and the Supply Chain / Ops team.

The current SOP prevents all five by quoting **before a product is buyable**. That is the whole change, and everything else follows from it.

## The COGS mistake worth remembering

Auto-approval originally ran on a COGS target of **70%** — because COGS was mistaken for the store's gross-profit-margin target. The two are complements, not the same number.

The effect: almost everything auto-approved, including products far outside our real margin, so in practice the team ended up approving mostly by hand anyway. Fixed end of April to **COGS ≤ 30% auto-approves**, anything above goes to manual.

It is a good example of a threshold that looked plausible, ran for months, and quietly did the opposite of its job. Current values are in **Reference**.

## Where the chargeback recovery in change 9 is specified

Change 9 records *that* Supply Chain now pursues supplier refunds proactively rather than waiting for CS to ask. Which disputes are the supplier's fault, and therefore what is claimable, is decided in [Dispute management](#/d/dispute-management#supplier-recovery-decision) — a SNAD chargeback is a quality claim, an INR lost despite valid tracking is not.
