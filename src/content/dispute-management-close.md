---

Two pages sit either side of this one. [Refund rate monitoring in HQ](#/d/refund-monitoring-hq) is the same engine counting refunds instead of disputes, and shares the counters, the 15-unit floor and the store-type gate — the two are meant to be read together. [Store dispute health](#/d/dispute-health-check) is this document turned into a scheduled check on one named store, which is how the weekly review in Section 05 actually gets done.

For what the person on duty does the moment an alert lands, the response runbook is [Refund & order alerts](#/d/refund-alerts).

> **Open items — to confirm before this ships:**
> 1. **Section 05 is a standing commitment, not a document.** The weekly dispute review needs an owner and a slot in the calendar, or it becomes the part of this SOP that everyone agrees with and nobody does.
> 2. **Reason-code mapping needs a fallback.** PayPal and Klarna reason codes do not map cleanly onto INR / SNAD in every case. Decide what an unmappable dispute counts as — our own guess is that it should count toward the combined line but not toward either kill line, and be queued for a human to tag.
> 3. **The agency has to feed outcomes back.** Steps 4 and 5 assume win/loss and reason arrive from an external agency running its own process. If that data does not come back, the supplier-recovery log and the whole prevention feedback loop stay empty.
