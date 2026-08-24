The engine is the same shape as the refund engine, and deliberately so — one counter model, one alert pipeline, two sets of thresholds.

1. **Counters per product per store** *(Dev)* — `orders`, `inq_INR`, `inq_SNAD`, `cb_INR`, `cb_SNAD`, `refunds`. Same database and same keying as the refund counters, so the combined line can be computed at all.
2. **Ingest dispute webhooks, tagged stage × reason** *(Dev)* — PayPal and Klarna dispute/case webhooks map to a stage (inquiry/RFI vs chargeback/claim) and a reason (INR vs SNAD) from the processor's reason code, then increment the matching counter. Card chargebacks arrive via the processor feed.
3. **Evaluate the lines on every event** *(HQ)* — recompute the product rates and the per-processor-per-store chargeback rate, then check the thresholds. The 15-unit floor is enforced before any kill line is allowed to fire.
4. **Fire one alert to #dispute-alerts** *(HQ)* — the payload carries store, product, which line tripped, every rate and every count. De-duplicated to one alert per product per severity, re-firing only on escalation. The store type is tagged so the kill gate is obvious in the alert itself.
5. **Owner acts; log the outcome back** *(Owner / CS / Supply Chain)* — the owner kills or investigates, CS logs win/loss and reason, Supply Chain logs the supplier claim. That feedback is what makes the supplier-recovery rate and future product selection better than guesswork.

```
#dispute-alerts | [Store] — [Product] — KILL · SNAD cb 1.4% · 3 cb / 210 units
                 · refund 1.1% · combined 3.9% · processor cb 0.7% · [open in HQ]
```

> **Thresholds are tunable defaults, not physics.** SNAD chargebacks above 1%, INR chargebacks above 2.5%, refunds above 3%, combined above 5%, inquiries above 2%, the 1% processor ceiling and the 15-unit floor all live in HQ config, and should be adjusted against real PayPal and Klarna data rather than left because they were written down once.
