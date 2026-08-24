The alerts are only trustworthy if the counters are. Three standing controls keep the system honest:

| Cadence | Owner | Control |
| --- | --- | --- |
| Weekly | Dev | **Counter reconciliation.** Sample products per store: HQ `orders_count` vs Shopify units sold, `refunds_count` vs units refunded. Drift means events are being lost — fix the pipeline before trusting any alert. |
| Continuous | HQ | **Silence detection.** If an active store logs zero counted orders for an unusually long window, that is a webhook failure, not a quiet week. HQ alerts on the *absence* of events — a dead order counter produces no error, it just inflates every rate. |
| Monthly | Portfolio Manager | **Alert hygiene.** Review closed alerts: how many were fulfilment/stock issues rather than product issues, and how many products re-alerted after being closed. Repeated re-alerts mean the first investigation didn't find the real cause. |

> **Known limitations, carried over from the Flow version:** the system counts units, not orders (deliberate — keeps the ratio consistent); rates are lifetime, not windowed, so a long clean history dilutes a recent spike (the early-warning scale exists partly to catch what the lifetime rate hides); there is no kill alert under 15 units sold, by design; and accuracy depends entirely on both webhooks running — which is why these controls exist.
