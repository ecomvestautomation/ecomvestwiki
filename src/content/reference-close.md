## Contacts

| Role | Who | Channel |
|---|---|---|
| Service Points account manager | Romy | Via SP / Slack |
| Supply chain escalation | Sarah, Mehdi | Slack |
| Product uploads | Chen and team | Slack |
| Customer address / contact chase | Global Support | WhatsApp |
| Customer service escalation | Inbox Unity | Slack |
| Spend thresholds (source) | Daniel, Marketing Storm | — |

## Where the live numbers come from

The values above marked **synced** are written once daily by a scheduled job in the dashboard project (`openclawagentv1`), which already holds the data, into a single `reference_facts/current` document in this project. One direction, one document, no PII.

The sync deliberately runs **after the morning window**. P&L numbers are set by the morning runs and never move intraday — a short-interval sync would show numbers that contradict the dashboard.

Until that job is switched on, the values here are the manually maintained fallback. They are correct as of this document's last-updated date, which is exactly why that date is displayed at the top of every page.

> **If a number here is wrong, fix it here.** Do not fix it in the SOP that cites it. The whole point of this page is that there is one copy.
