The tree fires on every refund. **Volume decides which scale applies**: under 15 lifetime units sold, percentages are noise, so absolute refund counts are used and only *To Investigate* is possible; from 15 units the lifetime refund rate drives the outcome, including the kill escalation.

**Under 15 units — early warning scale**

| Units sold | Refunds needed to trigger | Alert |
| --- | --- | --- |
| 1–2 | 1 refund | To Investigate |
| 3–5 | 2 refunds | To Investigate |
| 6–10 | 3 refunds | To Investigate |
| 11–14 | 4 refunds | To Investigate |

**15+ units — rate-based scale**

| Lifetime refund rate | Alert | Meaning |
| --- | --- | --- |
| Below 1% | No alert | Normal. Nothing is written to Slack. |
| 1% – 3% | **To Investigate** | Diagnose before touching the product — see the response tree below. |
| Above 3% | **Kill product** | Escalation to the store owner. Never an automatic delist. |

Every alert carries **store name, product name, refund rate, refund count and order count** — an alert without its denominator can't be acted on. Example:

```
#refund-alerts | [Store Name] — [Product Name] — To Investigate · rate 2.4% · 6 refunds / 250 units · [open in HQ]
```

> **Careful:** HQ should not re-alert on every subsequent refund at the same severity — one alert per product per severity, re-firing only on escalation or after a cooldown window. Without this, one bad product floods the channel and the team stops reading it. And no alert may fire on a product flagged **unseeded** (see setup, step 4) without that caveat attached.
