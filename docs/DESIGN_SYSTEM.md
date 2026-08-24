# Ecomvest Design System — reference

**Purpose:** the canonical colour, type, spacing and component language of the Ecomvest dashboard, written
down so the **`ecomvestwiki`** SOP app (see `docs/PLAN_sop_wiki_2026-07-29.md`) looks like the same company
product. Values here are extracted from the live source, not from memory.

**Source of truth is code, not this file.** If they disagree, the CSS wins and this doc is stale.

| File | Role |
|---|---|
| `frontend-dashboard/src/ui/tokens.css` | **The system.** All tokens + light/dark themes + legacy bridge. |
| `frontend-dashboard/src/ui/fonts.css` | Self-hosted `@font-face` (Inter Variable, Geist Mono). |
| `frontend-dashboard/src/ui/components.css` | `.ev-*` primitives: button, input, badge, table, surface, page shell. |
| `frontend-dashboard/src/ui/icons.css` + `icons.tsx` | Icon system. |
| `frontend-dashboard/src/modern.css` | Legacy page styles (8k lines). **Do not copy into the wiki.** |
| `frontend-dashboard/public/fonts/*.woff2` | The three font files. Must be copied. |

### To reuse in the wiki

Copy these four, unchanged: `tokens.css`, `fonts.css`, `components.css`, `icons.css` + `icons.tsx`, plus the
three `.woff2` files into `wiki/public/fonts/`. Then **delete the legacy bridge** at the bottom of
`tokens.css` (lines ~173–229) — it exists only to keep un-migrated `modern.css` pages alive, and the wiki has
no legacy. Leave everything above it alone.

Do **not** copy `modern.css`. It is 8,027 lines of page-specific styling for tables, P&L freeze columns and
sticky-header quirks the wiki will never have.

---

## 1. Colour

### 1.1 Brand — green, one accent

```
--ev-brand:        #17cf89   /* the single action accent */
--ev-brand-dark:   #14b878   /* hover */
--ev-brand-tint:   rgba(23, 207, 137, 0.10)
--ev-brand-strong: rgba(23, 207, 137, 0.22)
--ev-brand-glow:   0 0 32px rgba(23, 207, 137, 0.25)
```

Green is the *only* action colour. Everything else is grey plus semantics used sparingly. Resist the urge to
give the wiki its own accent — a second brand colour is how two products stop looking related.

### 1.2 Neutral scale — 11 steps, warm-leaning

```
--ev-gray-50   #fafaf9      --ev-gray-500  #7c7e7a
--ev-gray-100  #f4f4f2      --ev-gray-600  #54564f
--ev-gray-200  #ecedea      --ev-gray-700  #34362f
--ev-gray-300  #d8dad6      --ev-gray-800  #1e1f1c
--ev-gray-400  #b0b2ad      --ev-gray-900  #121310
                            --ev-gray-950  #0a0a09
```

Note these are **warm/olive-tinted**, not neutral grey — `#34362f` not `#353535`. That warmth is what makes
the palette read as considered rather than default-bootstrap. Do not substitute pure greys.

### 1.3 Semantic

```
--ev-success  #17cf89   (= brand)
--ev-warning  #f59e0b
--ev-danger   #ef4444
--ev-info     #3b82f6
```

### 1.4 Per-module accents — icons and badge tints only

```
deals      #0ea5e9  sky        creative  #ec4899  pink
portfolio  #14b8a6  teal       finance   #17cf89  green (brand)
ops        #f97316  orange     people    #3b82f6  blue
lps        #14b8a6  teal
```

**Purple/indigo was retired 2026-06-11.** Accents stay in the green/blue family. This matters for the port:
three of Mehdi's source SOPs use a purple-based palette that must not survive.

For the wiki, map each **role category** to one of these rather than inventing new hues:

| Wiki category | Accent |
|---|---|
| Product Management | `--ev-mod-portfolio` teal |
| Supply Chain & Ops | `--ev-mod-ops` orange |
| Customer Service | `--ev-mod-people` blue |
| Growth & GMC | `--ev-mod-deals` sky |
| Investor Onboarding | `--ev-mod-finance` green |

### 1.5 Chart series palette

If the wiki ever charts anything, use the existing validated series palette in `modern.css:root` —
`--anlc-totalSales` … `--anlc-convRate`. It is CVD-validated (adjacent ≥15.8 ΔE under protan/deutan/tritan,
≥3:1 on white). **Do not recolour by eye** — re-run `scripts/validate_palette.js`.

**Banned chart forms:** pie charts, gauges, dual-axis charts.

### 1.6 Banned outright

- Purple / indigo anywhere
- Coloured accent stripes down the side of cards
- Emoji as UI chrome (emoji inside SOP *prose* is fine)
- Pies, gauges, dual axes
- A second brand accent

---

## 2. Typography

**Inter Variable** (sans) + **Geist Mono** (mono), both **self-hosted** in `/public/fonts` and precached by
the service worker. They replaced render-blocking cross-origin stylesheets from `rsms.me` and Google Fonts.

> This is directly relevant to the port: `order-triage-flow (1).html` loads Google Fonts over the network. A
> `font-src 'self'` CSP will block it. Self-host, always — no `<link>` to a font CDN.

```css
--ev-font-sans: "Inter", "Inter var", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
--ev-font-mono: "Geist Mono", ui-monospace, "SF Mono", Menlo, monospace;
```

Size scale (px, deliberately small and few):

```
--ev-fs-11  11px   labels, badges, table headers
--ev-fs-12  12px   compact table cells, small buttons
--ev-fs-13  13px   default table cells, inputs, buttons
--ev-fs-14  14px   BODY DEFAULT
--ev-fs-16  16px
--ev-fs-20  20px
--ev-fs-24  24px
--ev-fs-32  32px   page titles
--ev-lh-tight  1.2
--ev-lh-normal 1.5
```

Base is set on `html, body, #root` at `14px / 1.5` with:

```css
font-feature-settings: "cv11", "ss01", "ss03";   /* clean digits, alt a/l */
-webkit-font-smoothing: antialiased;
text-rendering: optimizeLegibility;
```

**Tabular figures** are applied by default to `table, .ev-num, [data-num]` etc. via `"tnum", "cv11"` so
numbers align in columns. Headings stay proportional.

---

## 3. Spacing, radii, motion, elevation

```
Spacing (4-based)   --ev-sp-1..12 → 4 8 12 16 20 24 32 40 48 px
Radii               --ev-r-sm 6px · --ev-r-md 8px · --ev-r-lg 12px · --ev-r-pill 999px
Motion              --ev-easing cubic-bezier(0.4, 0, 0.2, 1)
                    --ev-dur-fast 120ms · --ev-dur-normal 180ms · --ev-dur-slow 280ms
Elevation           --ev-shadow-sm / -md / -lg  (warm-tinted rgba(20,22,18,…), very low alpha)
```

Radii are deliberately small — the comment in source reads *"smaller = more institutional."* Shadows are
*"subtle, not floaty."* Both are house character; don't soften them.

---

## 4. Theming

**Light-first, dark-optional**, switched by a `data-theme` attribute on the root — `[data-theme="light"]` /
`[data-theme="dark"]`. Each theme defines surfaces, borders, text hierarchy, glass params and tints.

```
            LIGHT                          DARK
bg          --ev-gray-50  #fafaf9          #0a0a09
bg-elevated #ffffff                        #121310
surface     rgba(255,255,255,0.72) glass    rgba(255,255,255,0.05) glass
border      rgba(20,22,18,0.08)            rgba(255,255,255,0.08)
text        --ev-gray-900                  #f5f5f3
text-2      --ev-gray-700                  #d4d6d0
text-muted  --ev-gray-500                  #8c8e88
```

`color-scheme` is set per theme so native form controls follow.

**Glass morphism is retained** (founder direction) via `.glass` / `.ev-surface`:
`backdrop-filter: blur(18px) saturate(1.4)` + hairline border + `--ev-shadow-sm`, hover lifts to
`--ev-shadow-md`. The old mouse-tracking specular overlay and ambient orbs were removed at source — do not
reintroduce them.

---

## 5. Components (`.ev-*`)

All primitives are namespaced `.ev-` so they never collide.

**Buttons** — `.ev-btn` + one size + one variant.

| | |
|---|---|
| Sizes | `--sm` 28px/12px · `--md` 32px/13px · `--lg` 40px/14px |
| Variants | `--primary` (brand fill) · `--secondary` (elevated + strong border) · `--ghost` (transparent) · `--danger` (transparent, red text + 30% border) |
| Behaviour | weight 500, radius `--ev-r-md`, `:active` nudges `translateY(0.5px)`, `:disabled` opacity 0.6 |

Only **one** `--primary` per view. Danger is never a filled red button.

**Inputs** — `.ev-input`, 32px default, elevated background, `--ev-border-strong` hairline. Focus =
brand border + `0 0 0 3px var(--ev-brand-tint)` ring. Sizes `--sm` 28px / `--lg` 40px.

**Badges** — `.ev-badge`, 20px tall, 11px/500, radius `--ev-r-sm`. Variants `neutral · brand · success ·
warning · danger · info`, built with `color-mix()` tints at 12–14% and darkened text; dark mode lightens the
text toward white for contrast. Use for SOP status (`Live` / `Draft` / `Needs review`) and audience tags.

**Tables** — `.ev-table` inside `.ev-table-wrap`.

- 13px, `border-collapse: collapse`, tabular figures
- `thead th`: **sticky top**, 11px uppercase 0.04em muted, elevated background, plus a soft drop shadow
  (`0 3px 6px -3px`) so rows scrolling beneath read as a separate layer — a border alone disappears against
  zebra rows
- Zebra striping via `nth-child(even)` at `color-mix(--ev-text 3%)`
- Row hover `--ev-tint-hover`
- Numbers right-aligned via `.ev-td--num` / `.ev-th--num`
- **House density standard: 5–7px vertical padding, 8px is the airy ceiling.** 12px rows were the outlier
  removed in the 07-09/07-10 standardization passes. `.ev-table--compact` = 5px + 12px text.

**Page shell** — `.ev-page` = `24px 32px` padding, `max-width: 1600px`, centred. `.ev-page-header` is a
flex row, items bottom-aligned, title left / actions right.

---

## 6. Table house rules (apply to any tabular SOP content)

Standing rules from prior work, not re-derivable from CSS:

1. **Every column sortable.** No exceptions.
2. **Serial number column first** (`#`), then the entity.
3. **Stores listed alphabetically** by default.
4. **Compact density** — see the 5–7px standard above.
5. **Frozen/pinned first columns** where the table is wider than the viewport.
6. Combine multi-market brands under one canonical name (Enfant + Clearwipe) — relevant if any SOP tabulates
   stores.

---

## 7. UX conventions worth carrying over

| Convention | Where | Wiki relevance |
|---|---|---|
| **⌘K command palette** | `ui/CommandPalette.tsx` | High — the fastest path to a document once there are 50+. Port it and index SOP titles. |
| **Toasts** | `ui/Toast.tsx` | Low-moderate — "progress saved". |
| **Spinner / ErrorCard** | `ui/Spinner.tsx`, `ui/ErrorCard.tsx` | Yes — reuse for lazy-loaded doc chunks. |
| **Print stylesheet** | `pages/print.css` (overrides `--ev-brand` to a darker `#0e9463` for ink) | **High.** SOPs get printed. Copy this pattern. |
| **Icon set** | `ui/icons.tsx` | Yes — do not mix in a second icon library. |
| **Uptime page off the sidebar, ⌘K only** | precedent | Useful precedent for keeping the wiki rail short as volume grows. |

**Mobile:** `ui/mobile.css` (1,316 lines) holds the responsive layer and has four known CSS traps documented
in project memory. SOPs *will* be read on phones — warehouse, supplier calls, CS on the move — so the wiki
must be mobile-first in a way the dashboard is not.

---

## 8. Where the wiki should deliberately DIVERGE

Copying tokens is right. Copying *density* is wrong. The dashboard is a data surface optimised for
information per pixel; the wiki is a **reading** surface. Same system, different application:

| Aspect | Dashboard | Wiki |
|---|---|---|
| Body size | `--ev-fs-14` (14px) | **`--ev-fs-16` (16px)** — 14px is too tight for multi-paragraph prose |
| Line height | 1.5 | **1.65–1.7** for body copy |
| Measure | full width to 1600px | **65–75ch max** on prose; long lines destroy readability |
| Page max-width | 1600px | **~820px** for a document, wider only for tables |
| Density | compact, 5–7px rows | compact for tables, **generous vertical rhythm** between sections |
| Glass surfaces | throughout | **sparingly** — blur behind body text hurts legibility. Use `.ev-surface--solid` for reading panes, keep glass for the rail and cards |
| Shadows | subtle everywhere | flatter still; a document is not a stack of cards |

Everything else — colour, fonts, radii, motion, buttons, badges, semantics — copies straight across.

The one-line test: **a screenshot of the wiki and a screenshot of the dashboard should be obviously the same
company, and obviously not the same page.**
