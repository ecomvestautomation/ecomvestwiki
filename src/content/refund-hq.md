Automated detection of refund problems at product level, with Slack alerts and an owner-gated kill decision. This is the existing refund alert process **moved off Shopify Flow and into Ecomvest HQ** — the logic, thresholds and alerts are unchanged; only the engine moved.

> **What changed:** the two Shopify Flow workflows and the two product metafields are gone. Counting, rate calculation and alerting now run inside Ecomvest HQ, on Shopify webhooks, with counters stored in the HQ database. One system, all stores, one place to audit. Alerts still land in **#refund-alerts**.

Four principles govern the whole system:

1. **Units, not orders.** A customer buying 3 units counts as 3; refunding 3 units counts as 3. Both sides of the ratio use quantity, so the maths stays consistent.
2. **A rate is only as good as its denominator.** If order counting stops, refund rates inflate silently and the system starts recommending kills on healthy products. The order counter is the thing to monitor, not the alerts.
3. **No kill below 15 units sold.** Under 15 units there isn't enough data for a kill decision — the worst outcome is *To Investigate*.
4. **The system flags, a human kills.** HQ never delists anything. A "Kill product" alert is an escalation, not an action. The final decision sits with the store owner.
