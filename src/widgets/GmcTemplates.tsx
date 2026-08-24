/**
 * Appeal and page-build templates.
 *
 * The two full Liquid pages are imported with `?raw` from files extracted
 * verbatim out of the original SOP (see scripts/extract-liquid-templates.mjs)
 * rather than retyped — they are ~330-line deliverables where one dropped brace
 * makes the template silently unusable.
 */
import { Snippets, type SnippetData } from './primitives';
import aboutLiquid from '../content/templates/about-page.liquid.txt?raw';
import termsLiquid from '../content/templates/terms-page.liquid.txt?raw';

const LETTERS: SnippetData[] = [
  {
    tag: 'email',
    title: 'Full appeal letter template (with 5 exhibit slots)',
    desc: 'The formatted evidence letter attached to the appeal. Fill the brackets; place your five screenshots at the marked exhibit slots. Keep the identity strings identical to GMC and the Ads payer.',
    body: `GOOGLE MERCHANT CENTER - MISREPRESENTATION APPEAL
[STORE]  ·  [domain]  ·  Merchant Center ID [MC ID]
Prepared [date]  ·  Target market: [country]  ·  Currency: [currency]

1 · SUMMARY
We have reviewed the account against the Misrepresentation policy and
corrected the issues we identified. Our business identity is verified and
consistent across the website, Merchant Center and Google Ads, and the
store is Verified and Claimed. We respectfully request a re-review.

2 · WHAT WE CORRECTED
  Issue                          ->  Fix
  [issue 1, most-impactful]      ->  [fix 1]
  [issue 2]                      ->  [fix 2]
  [issue 3]                      ->  [fix 3]
  Catalogue                      ->  Resynced; feed carries only clean URLs,
                                     each resolving to a matching page.

3 · IDENTITY CONSISTENCY (must match character-for-character)
  Source                     Entity + address
  Website legal detail       [ENTITY, address - no trailing "."]
  GMC business information   [ENTITY, address - identical]
  Google Ads payer profile   [ENTITY, address - identical]
  Contact email              [email - identical in GMC and on-site, no "."]

4 · EXHIBITS (screenshots attached)
  Exhibit 1 - Trustpilot: review page / badge showing the score.
      [ PASTE TRUSTPILOT SCREENSHOT ]
  Exhibit 2 - ScamAdviser: positive trust score.
      [ PASTE SCAMADVISER SCREENSHOT ]
  Exhibit 3 - Google Ads payment profile: payer entity + address.
      [ PASTE GOOGLE ADS PAYMENT PROFILE SCREENSHOT ]
  Exhibit 4 - GMC business information: business details, verified & claimed.
      [ PASTE GMC BUSINESS INFO SCREENSHOT ]
  Exhibit 5 - Website legal detail: entity, address and contact on-page.
      [ PASTE WEBSITE LEGAL-DETAIL PAGE SCREENSHOT ]

[Name] - [ENTITY] ([store])
[contact email - no trailing "."]`,
  },
  {
    tag: 'email',
    title: 'Worked example — filled with placeholder data',
    desc: 'The same letter with example values, so the structure is unambiguous. Note the deliberate absence of any period after the entity line, email and phone.',
    body: `GOOGLE MERCHANT CENTER - MISREPRESENTATION APPEAL
Northlane Goods  ·  northlanegoods.com  ·  Merchant Center ID 512-334-9981
Prepared 12 March 2026  ·  Target market: Germany  ·  Currency: EUR

1 · SUMMARY
We have reviewed the account against the Misrepresentation policy and
corrected the issues we identified. Our business identity is verified and
consistent across the website, Merchant Center and Google Ads, and the
store is Verified and Claimed. We respectfully request a re-review.

2 · WHAT WE CORRECTED
  Issue                           ->  Fix
  Announcement bar redirected     ->  Removed; all navigation stays on
  to an external site                 northlanegoods.com
  Broken links in footer          ->  All links now resolve to live pages
  (TM) symbol in product URLs     ->  URLs cleaned and resynced
  Catalogue                       ->  Resynced; feed carries only clean URLs

3 · IDENTITY CONSISTENCY
  Source                     Entity + address
  Website legal detail       Northlane Trading Ltd, 14 Harbour Rd, Berlin 10115, Germany
  GMC business information   Northlane Trading Ltd, 14 Harbour Rd, Berlin 10115, Germany
  Google Ads payer profile   Northlane Trading Ltd, 14 Harbour Rd, Berlin 10115, Germany
  Contact email              support@northlanegoods.com

4 · EXHIBITS (screenshots attached)
  Exhibit 1 - Trustpilot: TrustScore 4.2 on the review page.
      [ PASTE TRUSTPILOT SCREENSHOT ]
  Exhibit 2 - ScamAdviser: 87/100 trust score.
      [ PASTE SCAMADVISER SCREENSHOT ]
  Exhibit 3 - Google Ads payment profile: Northlane Trading Ltd, 14 Harbour Rd.
      [ PASTE GOOGLE ADS PAYMENT PROFILE SCREENSHOT ]
  Exhibit 4 - GMC business information: verified & claimed.
      [ PASTE GMC BUSINESS INFO SCREENSHOT ]
  Exhibit 5 - Website legal notice page showing entity + address + contact.
      [ PASTE WEBSITE LEGAL-DETAIL PAGE SCREENSHOT ]

Jonas Weber - Northlane Trading Ltd (Northlane Goods)
support@northlanegoods.com`,
  },
];

const MESSAGES: SnippetData[] = [
  {
    tag: 'email',
    title: 'Blank reusable appeal message (~1000 chars)',
    desc: 'The short remediation message pasted into the appeal form. Keep it around 1000 characters, fixes first, identity as a one-line closer.',
    body: `Subject: Misrepresentation review - corrected - <domain> (MC <ID>)

Hello,

Re: Merchant Center <ID>, <domain>. We reviewed the site and corrected
the issues we identified.

The fixes: (1) <most-impactful fix>; (2) <second fix>; (3) <third fix>.
We then resynced the catalogue with Merchant Center, so the feed now
carries only <clean state>, each item resolving to a matching page.

Our identity remains verified and consistent: the paying entity is
<ENTITY, reg/profile ID, country>, advertiser identity verified by Google,
and the store is Verified and Claimed. The Google Ads payer details match
the Merchant Center business information exactly.

Evidence package with screenshots attached.

<Name> - <ENTITY> (<store>)
<contact email>`,
  },
];

const GENERATORS: SnippetData[] = [
  {
    tag: 'prompt',
    title: 'Claude prompt — generate the ~1000-char appeal message',
    desc: 'Fill the brackets and paste into Claude. Produces the short remediation message you attach to the appeal form.',
    body: `Write a Google Merchant Center Misrepresentation appeal FORM MESSAGE for
[STORE], targeting [COUNTRY]. Hard limit ~1000 characters.

Context you must use:
- Legal / paying entity: [ENTITY, reg no, address]. Identity is verified;
  the store is Verified and Claimed.
- The concrete issues we FIXED (real ones, most-important first):
  [e.g. removed an external redirect; fixed broken links; cleaned symbols
  from product URLs; added local legal page; made contact details +
  selectable email prominent; policies consistent with GMC and local law;
  catalogue resynced; live inventory sync].
- Payment profile: Google Ads payer matches GMC business info exactly.

Rules:
- Lead with the fixes, most-impactful first (an off-site redirect fix, if
  present, is heaviest - keep it as one of several, not overplayed).
- Say "we corrected the issues we identified", NOT "the suspension was
  caused by X" - good-faith remediation, never over-claim a cause.
- Identity = ONE short closing line (entity, verified, claimed).
- End: "Evidence package with screenshots attached." + signatory.
- Plain, matter-of-fact tone. No gush, no emojis. Output the message only.`,
  },
  {
    tag: 'prompt',
    title: 'Claude prompt — build the full appeal letter (with screenshots)',
    desc: 'Produces the formatted DOCX letter with the five numbered exhibits, the way the store appeal packages are built.',
    body: `Build a full Google Merchant Center Misrepresentation APPEAL LETTER for
[STORE] as a polished DOCX, with numbered exhibit screenshots.

Identity / entity: [ENTITY, reg no, address, country]. Advertiser identity
verified by Google; store Verified and Claimed.
Suspension trigger (best guess): [site-behaviour / payment-profile mismatch
/ trust & transparency gap / broad misrepresentation].

Structure:
1. Short opening - acknowledge the review, state we've corrected the issues.
2. Before/after summary table - one row per fixed issue (issue -> fix).
3. Consistency table proving identity: GMC business info vs Google Ads payer
   MATCH EXACTLY (same entity, address, email).
4. Numbered exhibits with one-line captions, referencing the five
   screenshots I will provide:
   - Trustpilot (review page / badge with score)
   - ScamAdviser (positive trust score)
   - Google Ads payment profile (payer entity + address)
   - GMC business information (verified, claimed)
   - A website page showing the legal detail (entity, address, contact)

Rules:
- The Google Ads payer (exhibit 3) and GMC business info (exhibit 4) must
  match EXACTLY - same entity, address, email. If a screenshot shows a
  different value than the letter, FLAG it and tell me to fix it in GMC
  before submitting (e.g. .de vs .com email mismatch).
- Confirm the on-page legal detail has NO trailing "." after the entity
  line, emails or phone numbers (the crawler can't parse them otherwise).
- Make identity strings identical across GMC and Ads (reviewers are literal).
- Don't over-claim the cause; frame as remediation.
- Ask me to confirm each factual claim before finalising.
Wait for my screenshots, then place and caption them.`,
  },
];

const PAGES: SnippetData[] = [
  {
    tag: 'prompt',
    title: '/pages/ version — rich, localized Liquid page prompt',
    desc: 'The branded, on-brand page linked in nav and footer. Resolves at /pages/[slug] (EN) and /[locale]/pages/[slug].',
    body: `Build the /pages/ version of [PAGE] for [BRAND], targeting [COUNTRY], as a
bilingual Shopify Liquid page template (the rich, on-brand page).
- Start with {% layout 'theme' %}.
- Locale-branch the body: {% case request.locale.iso_code %}
  {% when '[xx]' %} ...localized... {% else %} ...English... {% endcase %}.
  Put shared CSS/JS OUTSIDE the case block.
- Localize to [COUNTRY] law in native legal terms (e.g. Poland: RODO,
  rekojmia, UODO/UOKiK, Dyrektywa in WE format, "art. 6 ust. 1 lit. b").
- Design system + unique CSS class prefix (no collisions).
- Structure: dark hero with pills -> entity strip -> sticky numbered
  sidebar nav -> card/grid -> footer.
- Clickable company details: tel: phone, mailto: email, m.me live chat.
  NO trailing "." after the entity line, email or phone (crawler parsing).
- Full copy-paste .liquid file, no diffs.`,
  },
  {
    tag: 'code',
    title: 'About Us — full Liquid page template',
    desc: 'Complete, copy-paste /pages/ Liquid template. Every store-specific value is a [PLACEHOLDER]. No trailing period after the entity line, email or phone.',
    body: aboutLiquid,
  },
  {
    tag: 'code',
    title: 'Terms of Service — full Liquid page template',
    desc: 'Complete, copy-paste /pages/ Liquid template. Placeholders for entity, address, state, dates, payment methods, delivery and return windows. Adapt the jurisdiction and consumer-law references to the target market.',
    body: termsLiquid,
  },
];

export const TplAppeal = () => <Snippets items={LETTERS} />;
export const TplMessage = () => <Snippets items={MESSAGES} />;
export const TplGenerators = () => <Snippets items={GENERATORS} />;
export const TplPages = () => <Snippets items={PAGES} />;

export const tplAppealSearchText =
  'appeal letter template exhibit slots identity consistency table worked example Northlane placeholder DOCX';
export const tplMessageSearchText =
  'appeal form message 1000 characters remediation blank reusable template subject line';
export const tplGeneratorsSearchText =
  'Claude prompt generate appeal message build full appeal letter DOCX exhibits generator';
export const tplPagesSearchText =
  'store pages Liquid template About Us Terms of Service page build prompt localized bilingual Shopify locale RODO rekojmia placeholder';
