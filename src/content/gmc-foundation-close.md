## Reading the reviewer's own visit

Microsoft Clarity is in the Foundation list for one specific reason: it lets you **watch Google's reviewer visit the store**.

Reviewer sessions almost always originate from **India, the Philippines, Malaysia, Portugal, Spain or Brazil**. Filter Clarity for those geographies and you can usually find the review session itself. Reading it:

- A **circled or highlighted element** is very likely what the reviewer flagged.
- A plain **hover** is just a presence check — they were confirming something exists, not objecting to it.

Cross-check whatever the session suggests against **Search Console → Links → Crawl report**, which shows what the AdsBot crawler actually fetched. Between the two you usually know what to fix without guessing.

## The trailing-period trap

Worth calling out on its own because it looks like nothing:

**Never leave a full stop after the legal entity line, an email address, or a phone number.** `…Country.` / `info@store.com.` / `+1 234 5678.` all stop the crawler parsing the value cleanly.

This applies everywhere the legal detail is crawlable — footer, legal notice, contact page. It costs nothing to get right and has broken an appeal before.
