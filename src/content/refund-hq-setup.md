Replaces the old metafield + Flow + Slack-connector setup. Run once per store, in order, before enabling monitoring:

1. **Counters exist in HQ** *(Dev)* — `orders_count` and `refunds_count`, integers, keyed on **store + product**. No Shopify metafields: HQ owns the data, which is what makes seeding and auditing possible.
2. **Webhooks subscribed and verified** *(Dev)* — `orders/create` and `refunds/create` registered for the store, with a retry queue and a delivery log. Both must be live — one without the other produces *wrong* rates, not missing rates.
3. **Slack connected** *(Dev)* — the HQ Slack app authorised and **#refund-alerts** existing in the workspace.
4. **Seed historical counts** *(Dev)* — counters start at zero, so HQ backfills lifetime units sold and units refunded per product from Shopify order/refund history via the Admin API. Products that could not be seeded are flagged **unseeded** so their alerts carry the caveat.
5. **Enable monitoring for the store** *(Portfolio Manager)* — a single toggle in HQ. There is no longer an activation order to get wrong; both counters go live together.

> **Before enabling — never skip this:** place a test order and a test refund and confirm both counters moved by the right quantity, and that a threshold breach produces exactly one Slack message. Spot-check 5 seeded products against Shopify Analytics — if seeding is wrong, every alert for those products is wrong. And do not enable a store where the refund webhook is live but the order webhook isn't: that configuration generates false kill alerts.
