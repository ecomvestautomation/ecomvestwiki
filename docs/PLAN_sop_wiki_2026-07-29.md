# SOP Wiki — Plan (`ecomvestwiki`)

**Date:** 2026-07-29
**Owner decision:** Siddharth
**Status:** Approved — not started
**Authoring source:** Mehdi (SOP content), Sid (build)

---

## 1. Decision

Build the SOP/workflow library as a **standalone product in its own Firebase project, `ecomvestwiki`**:

| Element | Decision |
|---|---|
| Firebase / GCP project | **New — `ecomvestwiki`** (separate from `openclawagentv1`) |
| Domain | **Own domain** (TBD — e.g. `sop.ecomvest.com` / `wiki.ecomvest.com`) |
| Database | **Own Firestore database** in `ecomvestwiki` |
| Login | **Own login** — separate Firebase Auth tenant |
| SOP content storage | **Markdown files in the repo** (decided 2026-07-29) |
| Link from the main app | **Single outbound link** in the dashboard (sidebar + ⌘K) — no SOP content in the dashboard |

Rationale for full separation (owner's call): SOP volume is expected to grow well beyond the current nine
documents. A reference library and a monitoring dashboard are different products, with different users and
different reading modes. Keeping them apart means the wiki can grow to hundreds of documents without ever
touching the dashboard's bundle, navigation, or deploy pipeline — SOP edits must never redeploy the P&L app
or invalidate its service worker.

### 1.1 Accepted trade-offs

Recorded so they are not rediscovered later. All were raised, weighed, and accepted.

| Trade-off | Mitigation |
|---|---|
| **Second login.** Separate Auth tenant; the dashboard session does not carry over. | Use **Google sign-in restricted to `@ecomvest.io` / `@ecomvest.com`**. Because the team is on Google Workspace, this reduces the second login to a single consent click — this is what makes the cost minor rather than real. Do **not** build email/password as the primary path. |
| **No free live-data reads.** The wiki cannot read `openclawagentv1` Firestore as the signed-in user. | Phase 4 changes from "read live" to "**sync a small reference doc**" (see §6). |
| **Duplicated foundations.** Auth bootstrap, design tokens, Firebase init must be re-created. | Copy the ~150 relevant lines from `frontend-dashboard/src` (`firebase-core.ts`, `auth-utils.ts`, `LoginScreen.tsx`, token layer of `modern.css`). Copy, don't share — the two will diverge. |
| **Second surface to operate.** New rules file, region choice, billing, deploy path, DNS. | One-time setup, captured in Phase 1. Pick the Firestore region deliberately — mirror the main project's region so Functions land in the same place. |
| **Client-side auth only.** Firebase Hosting has no server-side gate, so markdown baked into the bundle is technically fetchable before login. | Acceptable — these are operating procedures, already circulating as PDFs over Slack/email. **Rule: any SOP containing real credentials goes in Firestore behind rules, never in the bundle.** |
| **New user provisioning.** Team accounts must exist in the new project. | Domain-restricted Google sign-in means no manual invites for internal staff. Roles live in Firestore (§5.3). |

---

## 2. Source documents

The nine SOPs/workflows supplied by Mehdi. **Commit these to `docs/sops/_source/` unchanged** as the
authoring record before any porting begins.

| # | File | Audience | Shape | Interactive |
|---|---|---|---|---|
| 1 | `ECOMVEST_PayPal-Business-Canada-SOP.pdf` | Investors (CA) | 4 steps + location/connection rules | — |
| 2 | `ECOMVEST_PayPal-Business-UAE-SOP.pdf` | Investors (UAE) | Same doc, country-swapped | — |
| 3 | `ECOMVEST_Stripe_Screenshots-SOP.pdf` | Investors w/ Stripe | 5 steps — evidence for a Shopify Payments appeal | — |
| 4 | `gmc-sop.html` | Growth / store build | **Largest by far.** 5 tabs: Foundation; 10 build stages (~35 tasks); catalog risk register (8 findings); suspension recovery (4 diagnosed cases, 2 appeal paths); 6 templates incl. two complete Liquid pages | Payment-profile matcher, 2 date-driven waiting gates, severity filter, progress checkboxes (localStorage) |
| 5 | `listing-process-flow_updated.html` | Product Management | 6-stage flow, one decision branch | Expand/collapse |
| 6 | `order-triage-flow (1).html` | Supply Chain / Ops | 5 steps: 36h/48h timing by payment method, SP scope, quote & status check, requote, address fixes | Expand/collapse |
| 7 | `product-evaluation-sop_updated.html` | Product Mgmt / Marketing | Spend threshold (2× / 1× / 0.5× selling price by SKU count), ATC benchmark (~5 ATC ≈ 1 sale), keep-vs-remove | **Live calculator** |
| 8 | `refund_alert_sop (1).pdf` | Ops / CS | 2 flowcharts driven off Slack alerts | — |
| 9 | `supply-chain-overview.html` | Supply Chain | Before/after, 9 rows, 4 changed (COGS target fixed end-April; quote-up-front end-June; 48h cancellation; proactive supplier refunds) | Diff-only toggle |

### 2.1 Findings in the source material

Fix during the port — do not carry these forward.

1. **`product-evaluation-sop_updated.html` has a live HTML defect.** The "Key principle" block has a stray
   `</div>` and never applies its `.principle` class — the text renders unstyled and closes the page wrapper
   early. The `.principle` CSS is defined but dead.
2. **`order-triage-flow (1).html` loads fonts from `fonts.googleapis.com`.** Blocked under a `font-src 'self'`
   CSP. All fonts must be self-hosted in the wiki.
3. **Three competing design systems**, one of which uses purple — against the standing design rule. Unifying
   to a single system is real work in Phase 1, not a polish pass.
4. **PayPal CA and UAE are ~95% identical.** As separate files they will drift; at five countries it is
   unmaintainable. Collapse to one templated SOP with a country selector (Phase 3).
5. **Three documents describe the same quote flow** (`listing` stage 4, `supply-chain` row 4, `order-triage`
   steps 3–4), and two independently restate *"target GP margin per store — Performance Overview Sheet,
   Operation Input tab."* Duplicated facts are how SOPs go stale — single-source them (Phase 3).
6. **Four unresolved TODOs are buried inside the prose**, currently invisible as work:
   - no automated checks on imported images (copyright / resolution / format / size) — *"Sid to advise"*
   - Service Points has no bulk request-for-quote — Sarah → Romy, open
   - no notification when a quote is approved (must filter by `Product status = Approved`)
   - scarcity/urgency after 4–6 weeks is untested
   → surface these as an **Open Items register** (Phase 6).
7. **GMC progress is in `localStorage`** — per-browser, not per-user. Two people working one launch cannot see
   each other's progress, and clearing cache wipes it. Move to Firestore (Phase 5).

---

## 3. Information architecture

The separate domain solves *dashboard* clutter. It does not solve *wiki* volume — that is what decides
whether anyone uses it. So the wiki is **search-first and organised by role**, not by document type:

- Product Management
- Supply Chain & Ops
- Customer Service
- Growth & GMC
- Investor Onboarding

Each user lands on their own role's set, not a global list. The nine existing documents fall cleanly into
five of these, which is evidence the taxonomy holds as volume grows.

Every document carries: **title · audience · owner · last updated · status**. "Last updated" is displayed
prominently — an SOP with no visible freshness date gets silently distrusted.

---

## 4. Repository layout

Same git repo (`/opt/ecomvest`), new top-level app. One history, both apps editable in one place, zero
coupling at build or deploy time.

```
/opt/ecomvest/
  frontend-dashboard/          ← existing app, project openclawagentv1 (untouched)
  wiki/                        ← NEW app, project ecomvestwiki
    firebase.json              ← own hosting + firestore config
    .firebaserc                ← project: ecomvestwiki
    firestore.rules
    index.html
    vite.config.ts
    src/
      main.tsx
      LoginScreen.tsx          ← copied, Google-only, domain-restricted
      firebase-core.ts         ← copied, ecomvestwiki config
      auth-utils.ts            ← copied + trimmed
      wikiRegistry.ts          ← typed index of every SOP
      WikiPage.tsx             ← rail + search + doc renderer
      content/*.md             ← SOP prose, imported via Vite ?raw
      widgets/                 ← interactive components (§5.2)
      wiki.css                 ← single design system
  docs/sops/_source/           ← Mehdi's original 9 files, unchanged
```

**Deployment is fully independent:** `cd wiki && firebase deploy --only hosting`. It cannot touch
`openclawagentv1`, its bundle, or its service worker. This is the whole point of the separation.

---

## 5. Content and data model

### 5.1 Content — markdown in the repo

SOP prose lives in `wiki/src/content/*.md`, imported with Vite's `?raw`. Metadata lives in a **typed
registry** (`wikiRegistry.ts`), not markdown frontmatter — so no `gray-matter`, no `js-yaml`, and the
TypeScript compiler catches a malformed entry at build time.

A document is an ordered list of blocks, each either a markdown file or a named widget. This avoids
inventing a custom markdown directive syntax while still allowing calculators mid-page.

**One new dependency pair:** `react-markdown` + `remark-gfm`. Renders to React elements — no
`dangerouslySetInnerHTML`, no sanitizer, no CSP exception.

Why markdown in the repo rather than Firestore: git gives diffs, review, and history. These SOPs already
have versioning baked into them (`supply-chain-overview` is literally a before/after of a process change),
so diffs are a requirement, not a nicety. It also means Claude can edit SOPs directly.

### 5.2 Widgets to preserve

Five pieces of genuine functionality exist in the source HTML and must survive the port:

| Widget | From | Function |
|---|---|---|
| `PaymentMatcher` | gmc-sop | Character-for-character compare of entity+address across website / GMC / Ads payer |
| `GateTimers` | gmc-sop | Date-driven 5–10 day and 5 day waiting gates |
| `SpendThreshold` | product-evaluation | SKU-count → multiplier → allowable ad spend before removal |
| `BeforeAfter` | supply-chain-overview | Paired before/after rows with changes-only filter |
| `RiskRegister` | gmc-sop | Severity-filtered findings list |

### 5.3 Firestore (`ecomvestwiki` database)

Small by design. Content is not in here.

| Collection | Purpose |
|---|---|
| `users/{uid}` | Role + display info. Populated on first domain-restricted Google sign-in. |
| `sop_progress/{uid}` | Per-user checklist state and gate dates — replaces `localStorage`. |
| `reference_facts/current` | Synced snapshot of shared operating numbers (§6). |
| `open_items/{id}` | The Open Items register (§2.1 item 6). |

Rules: authenticated `@ecomvest.io` / `@ecomvest.com` only; `sop_progress` readable and writable by its
owner uid alone; `reference_facts` read-only to clients, written only by the sync function.

---

## 6. Live operating numbers (revised approach)

Several SOPs tell the reader to go look a number up in a spreadsheet — per-store target GP margin, the
COGS ≤ 30% auto-approve threshold, product-level sessions. Showing those numbers in the SOP is the single
highest-value improvement over the current PDFs.

A separate project cannot read `openclawagentv1` Firestore as the signed-in user, so this is no longer free.
Approach:

> A scheduled Cloud Function in **`openclawagentv1`** (which already holds the data) writes a single small
> document into `ecomvestwiki` → `reference_facts/current`, using a service account granted Firestore write
> on `ecomvestwiki`. One-way, one document, no PII, no per-store financials beyond the target margins the
> SOPs already cite.

Runs once daily. Must respect the standing rule that P&L numbers are set by the morning runs and never move
intraday — schedule it after the morning window, not on a short interval.

If this proves fiddly, the fallback is to hardcode the thresholds in markdown and accept manual updates —
strictly worse, but not a blocker for launch.

---

## 7. Execution phases

| # | Phase | Work | Estimate |
|---|---|---|---|
| 0 | **Inventory & confirm** | Confirm the nine documents are everything Mehdi has; commit them to `docs/sops/_source/`. Lock the domain. Create the `ecomvestwiki` Firebase project, pick the Firestore region, enable Google auth with domain restriction. | ½ day |
| 1 | **Foundation** | `wiki/` app scaffold, Vite config, copied auth + Firebase init, domain-restricted Google login, DNS + custom domain, Firestore rules. Wiki shell: role-based rail, client-side search, document renderer, print view. **One** design system — no purple, no external fonts, self-hosted type. | 2–3 days |
| 2 | **Port the six interactive docs** | Convert HTML → markdown + the five widgets. Fix the `product-evaluation` defect and the external-font issue. **`gmc-sop` alone is roughly half this phase** — 5 tabs, ~35 tasks, 8 findings, 6 templates including two full Liquid pages. | 2–3 days |
| 3 | **De-duplicate** | One PayPal SOP with a country selector (CA + UAE + room for more). Extract shared facts — per-store GP target, COGS auto-approve threshold, SP contacts — into a Reference section the others link to. Reconcile the three quote-flow documents so they cross-reference rather than diverge. | 1 day |
| 4 | **Reference-facts sync** | The daily one-document sync from `openclawagentv1` (§6), and render those numbers inline in the SOPs that currently say "check the sheet." | 1 day |
| 5 | **Progress + entry points** | `sop_progress` in Firestore replacing localStorage. Single outbound link in the dashboard sidebar + ⌘K entry. **Deep-link Slack alerts to their SOP section** — the refund and order-opened SOPs exist to be read when an alert fires, so the alert should carry the link. | 1 day |
| 6 | **Open Items register** | Surface the four buried TODOs (§2.1 item 6) as a live list, so they stop hiding inside prose. | ½ day |

**Total: ~8–10 working days.** Phases 1–2 produce a usable wiki; everything after compounds.

### 7.1 Investor SOPs

The three investor PDFs stay as PDFs for now. They are already polished, and they target an audience that
will not have `ecomvestwiki` logins. They get index entries in the wiki that link to the files. Revisit only
if investors need self-serve access — that would need a public, unauthenticated path, which is a separate
decision.

---

## 8. Durability risk

The largest risk is not technical. It is that the wiki is built, then rots.

- **Authoring.** Decided: markdown in the repo. This only holds if Mehdi is on board. If he keeps authoring
  in HTML, Phase 2 becomes a permanent recurring translation job instead of a one-time port. **Have that
  conversation before Phase 2, not after.**
- **Discovery.** A wiki nobody opens is worth nothing. Phase 5's Slack deep-links are the mitigation that
  matters most — the SOP arrives where the work already happens.
- **Freshness.** Every document shows its last-updated date. Anything older than a set threshold gets flagged
  for review rather than quietly trusted.

---

## 9. Open questions

1. **Domain** — `sop.ecomvest.com` or `wiki.ecomvest.com`? (Do not touch the `.io` domain.)
2. **Firestore region** for `ecomvestwiki` — mirror the main project unless there is a reason not to.
3. **Is Mehdi's set of nine complete**, or are there unrendered SOPs not yet shared?
4. **Does anyone outside `@ecomvest.io` / `@ecomvest.com` need access** — Chen's team, Romy, suppliers, CS
   contractors? Domain-restricted Google sign-in excludes them by design; if they are in scope, the auth model
   needs an allowlist path before Phase 1 ships.
