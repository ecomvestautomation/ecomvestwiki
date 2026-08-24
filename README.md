# Ecomvest SOP Wiki

**Live: https://ecomvestwiki.web.app**

Standard-operating-procedure library. React + Vite + Firebase, deployed to
Firebase Hosting on the **`ecomvestwiki`** project.

**There is no sign-in.** Anyone with the URL reads the wiki, the way a wiki is read.
Nothing in it is behind an account, so nothing in it can be person-specific — see
*How access control works* for what that costs and what it protects.

Deploys run as `automations@ecomvest.com`. If the CLI is on a different account:
`firebase login:use automations@ecomvest.com`.

---

## Run it

```bash
npm install
npm run fonts     # vendors Inter + Geist Mono into public/fonts (once, after install)
npm run dev       # http://localhost:5180
```

`npm run fonts` is required after a fresh `npm install`. Fonts are self-hosted rather
than loaded from a CDN — the CSP ships `font-src 'self'` and would block one.

| Script | Does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Typecheck then production build to `dist/` |
| `npm run typecheck` | Types only |
| `npm run preview` | Serve the built `dist/` locally |
| `npm run fonts` | Copy the two typefaces out of `node_modules` |
| `npm run preflight` | Check the Firebase CLI is present, logged in, and can see this project |
| `npm run deploy` | Preflight, build, then `firebase deploy --only hosting` |
| `npm run deploy:rules` | Preflight, then deploy `firestore.rules` only |

### A note on the folder path

This project sits under **`Business & Projects`**, and the `&` matters. On Windows,
npm runs scripts through `cmd.exe` and prepends `<cwd>/node_modules/.bin` to `PATH`;
`cmd.exe` splits that path at the `&`, so any script that resolves a `.bin` shim — plain
`vite`, plain `tsc` — dies with:

```
'Projects\ecomvestwiki\node_modules\.bin\' is not recognized as an internal or external command
```

The scripts above call `node ./node_modules/<pkg>/bin/...` directly, which never touches a
shim, so they work as-is. If you add a script, follow that pattern or it will break.

Renaming the parent folder to drop the `&` is the cleaner permanent fix and helps every
other tool in there, not just npm.

---

## Deploy status

Both Hosting and Firestore rules are **deployed**. Verify readiness any time with:

```bash
npm run preflight
```

It checks the CLI is present, which account it's on, that the account can see the
project, that Hosting is reachable, and that the Firestore database exists.

| Done | Still needed |
|---|---|
| Hosting live at `ecomvestwiki.web.app` | **Release the open rules** — `npm run deploy:rules` |
| Firestore database exists | Custom domain (optional) |
| `firestore.rules` rewritten for anonymous readers | |

### 1. Release the rules — required

The rules in this repo allow anonymous reads. Until they are deployed, the
previous auth-required rules are still live and every Firestore read is refused: the
procedure text still renders (it ships in the bundle) but **Reference** shows only its
fallback numbers and the request board shows "Can't reach the request board".

```bash
npm run deploy:rules
```

Google sign-in can be disabled in the console (Authentication → Sign-in method) — nothing
in the app calls it any more. Leaving it enabled is harmless; there is no client that can
reach it.

### 2. Custom domain — optional

Hosting → Add custom domain (`sop.ecomvest.com` or `wiki.ecomvest.com`), then add the
DNS records it gives you. **Do not touch the `.io` domain's existing records.**

No auth follow-ups any more — the old `frame-src` / Authorized-domains steps are gone
with the sign-in.

### Redeploying

```bash
npm run deploy         # preflight, typecheck, build, deploy hosting
npm run deploy:rules   # rules only
```

---

## How access control works

There is none on the reading side, on purpose. No sign-in, no domain restriction, no
per-person state. `firestore.rules` is the only gate left and its whole job is the **write**
side:

| Path | Read | Write |
|---|---|---|
| `doc_edits/{docId}` (+ `revisions`) | anyone | **nobody** — console / Admin SDK only |
| `reference_facts/{docId}` | anyone | **nobody** — the sync service account only |
| `sop_requests/{reqId}` | anyone | anyone, shape-checked (see below) |
| everything else | nobody | nobody |

The procedure text is not client-writable at all, which is the trade that made removing
sign-in safe: an override records *who* changed a procedure, and with no accounts there is
nobody to record. So the in-wiki editor is gone (`git` has it if it is ever wanted back
behind an editors-only login) and an SOP is changed by editing `src/content/*.md` and
deploying.

**The request board is the one exception** — a suggestion box, kept working without an
account. The rules constrain it instead of the author: exactly five fields, title ≤ 200
chars, detail ≤ 1000, a server-set timestamp, and an existing row's text is immutable so
only its status can move. Nothing there can touch a procedure. Anyone can delete a request,
because there is no author to check a deletion against.

Two things that follow from the wiki being open, and they are not optional:

> **Any SOP containing real credentials, customer data, or anything you would not hand a
> stranger does not belong in this app.** It was already true — Hosting has no server-side
> gate, so the bundled markdown was fetchable before login even when login existed. It is
> now true without the qualifier.

> **`noindex, nofollow` in `index.html` is the only thing keeping the wiki out of search
> results.** It is a request, not a control. Don't remove it, and treat the URL as the
> whole of the obscurity.

### Where an override lives

The markdown in `src/content/` is the **baseline**: it ships in the bundle, it has git
history, and it is what renders when Firestore is unreachable. Overrides written before the
editor was removed still live in `doc_edits/{docId}` and are still layered on top at read
time (`src/lib/docEdits.ts`), so nothing already saved was lost.

Two consequences:

- **Editing the markdown file does not change an overridden block.** The Firestore override
  wins until it is deleted from the console. If a document ignores your edit, look for a
  `doc_edits/{docId}` document holding that block's key.
- Every prose block has a stable `key` in `src/wiki/registry.ts` (the content filename). It
  is the address an override is filed under, so **renaming one orphans that override**.

### Checklist progress

Per browser, in `localStorage` (`src/lib/progress.ts`). It was per-user in Firestore; with
no uid to key it to, a single shared document would put your half-finished checklist in
everyone else's copy of the same procedure. So it is local, and the cost is stated in the
one document that promised otherwise (`gmc-build.md`): progress does not follow you between
devices, and clearing site data clears it.

---

## Layout

```
src/
  content/            SOP prose as markdown, imported with Vite ?raw — the BASELINE
    templates/        the two full Liquid store pages, extracted verbatim
  lib/
    firebase.ts       project init — Firestore only, no auth, no analytics
    docEdits.ts       the override layer, read-only: resolveDoc + listeners
    progress.ts       checklist store, localStorage
    useProgress.tsx   React bindings for the store
    useSharedSnapshot.ts  refcounted Firestore subscriptions
  ui/
    tokens.css        copied unchanged from the dashboard
    components.css    copied unchanged from the dashboard
    fonts.css         self-hosted @font-face
    wiki.css          the wiki's own reading layer
    print.css         print output — SOPs get printed
    icons.tsx         one icon set, no second library
    CommandPalette.tsx, ErrorBoundary.tsx, theme.ts
  widgets/            the interactive parts, one file per SOP area
  wiki/
    types.ts          document model + category list
    registry.ts       every document, typed
    search.ts         client-side search over prose AND widget content
    nav.tsx           hash routing
    DocView.tsx, HomeView.tsx, WikiShell.tsx, Markdown.tsx
docs/
  DESIGN_SYSTEM.md    the colour/type/spacing contract
  PLAN_sop_wiki_2026-07-29.md
  sops/_source/       Mehdi's original 9 files, unchanged
scripts/
  sync-fonts.mjs
  extract-liquid-templates.mjs
```

`tokens.css` and `components.css` are byte-identical to the dashboard's except for the
deleted legacy variable bridge, so the two stay diffable.

---

## Adding or editing content

**Editing prose.** Edit the markdown in `src/content/`, bump `updated` in
`src/wiki/registry.ts`, and deploy. One ordering rule: if that block has a Firestore override
from the days of the in-wiki editor, the override wins and your change won't show until it is
deleted from the console.

**A wording fix that cannot wait for a deploy.** Write the block into
`doc_edits/{docId}` from the console — `blocks: { "<block-key>": "<markdown>" }`. Admin
writes bypass the rules. Fold it back into `src/content/` afterwards, or the repo and the
live page quietly disagree.

**A new document.** Add a markdown file, then an entry to `DOCS` in
`src/wiki/registry.ts`, giving each prose block a `key` (use the filename). TypeScript will
tell you what is missing.

**A new interactive widget.** Add the component, add its id to the `WidgetId` union in
`src/wiki/types.ts`, and register it in `src/widgets/index.ts`. The compiler enforces
both halves. Export a `searchText` string too, or the widget's content is invisible to
search.

**A new PayPal country.** One entry in `COUNTRIES` in `src/widgets/PaypalSetup.tsx`.
Nothing else changes — that is the point of collapsing the two source PDFs into one
templated document.

**Widget copy** uses a small inline-markup subset — `**bold**`, `*italic*`, `` `code` ``,
`==highlight==`, `[label](url)`, `[label](#doc-id)` for an in-wiki jump. It is parsed to
React elements in `src/widgets/Rich.tsx`; there is no `dangerouslySetInnerHTML` anywhere
in this app.

**Don't restate a shared number.** Per-store GP margin, the COGS threshold, the open-order
windows — those live in `src/widgets/ReferenceFacts.tsx` and everything else links to
**Reference**. Three source documents independently restated the same margin lookup; that
is how SOPs go stale.

Where a number is shared by only two documents rather than the whole wiki, it gets a small
module of its own instead of a Reference row. `src/widgets/disputeThresholds.ts` is the
worked example: the dispute engine and the store dispute-health checklist arrived as two
HTML files each carrying its own copy of the same threshold table, which is precisely how
one ends up saying SNAD > 0.8% while the other still says 1%. Both import it now. The same
applies to a number one document *owns* and another only reads — the dispute engine's
combined line needs the refund kill rate, so it links to **Refund rate monitoring** and
says out loud that the number is not its to change.

**Two documents are called "handover" and they point opposite ways.** `post-handover-knowledge`
is the **buy** side (30 days of seller support we receive after acquiring a store);
`financial-handover-buyer` is the **sell** side (30 days we manage a sold store for its
buyer, ending with financial control moving to them). Same word, same duration, opposite
parties, and they are adjacent in the same category — each one's closing block disambiguates
against the other, so keep that if you edit either.

---

## Deep-linking from Slack

Every section is addressable:

```
https://<host>/#/d/refund-alerts#refund-alert
https://<host>/#/d/order-triage#the-five-steps
```

The refund and order-opened flows exist to be read the moment an alert fires, so the
alert should carry the link. Wire the fragment into the alert template.

---

## Still open

- **Reference-facts sync.** `reference_facts/current` is read by the wiki but nothing
  writes it yet. The plan is a daily scheduled Function in `openclawagentv1` using a
  service account with Firestore write on `ecomvestwiki`. It must run **after** the
  morning window — P&L numbers are set by the morning runs and never move intraday.
  Until then the values in `ReferenceFacts.tsx` are the maintained fallback.
- **Authoring handoff — open again.** The in-wiki editor closed this, and removing sign-in
  reopened it: keeping an SOP current means editing markdown and deploying, so it is a
  developer's job again. If that becomes the bottleneck, the honest fix is a login for
  authors only — readers stay anonymous, and the pencil comes back for a signed-in editor.
  The deleted editor (`src/ui/DocEditor.tsx`, `src/lib/auth.ts`, `src/lib/editors.ts`) is in
  git history rather than gone.
- ~~**Investor access.**~~ **Closed.** The investor SOPs no longer assume a login; the URL is
  the whole of the access. Nothing needs printing to PDF to be shared.
- **The URL is now the only thing limiting who reads this.** Chen's team, Romy and CS
  contractors are included by default rather than excluded by design, and so is anyone they
  forward the link to. That is the decision this change made — if it should be narrower, the
  options are Hosting behind IAP / App Check, or bringing the sign-in back.
