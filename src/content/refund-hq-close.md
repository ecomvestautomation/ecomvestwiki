> **Open items — to confirm before this ships:**
> 1. **Alert de-duplication window** — one alert per product per severity with a cooldown is specified; the length isn't. Pick one (e.g. 7 days) or say "alert every time".
> 2. **Who gets tagged** — alerts land in #refund-alerts, but "escalate immediately to the store owner" needs a mechanism. Slack mention of the assigned Portfolio Manager on *To Investigate*, and the owner on *Kill product*?
> 3. **Store type must be a field in HQ** — the whole response tree branches on Google/SP vs branded vs single-product. If HQ doesn't tag stores this way, the alert can't tell the team which branch to take.
> 4. **Silence-detection threshold** — how many hours of zero counted orders on an active store before HQ raises a pipeline alert.

What the person on duty does when one of these alerts lands in Slack is covered by [Refund & order alerts](#/d/refund-alerts) — that page is the response runbook; this page is the system that generates the alert.

**This engine has a sibling.** [Dispute management](#/d/dispute-management) counts disputes instead of refunds, on the *same* counters, the same 15-unit floor and the same store-type gate — its combined line reads this page's refund rate directly. Change a shared number here, not there, and read the two together: a product can be clean on refunds and still be killed by chargebacks.
