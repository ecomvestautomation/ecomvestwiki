## Adding another country

This document is templated. Adding a country means adding one entry to the country table in `src/widgets/PaypalSetup.tsx` — the sign-up URL, the tax-identifier wording, and the country's display name. Everything else is shared.

The Canada and UAE versions were originally two near-identical PDFs. At two countries that was a duplication; at five it would be unmaintainable, and the copies would silently drift apart. One templated document with a selector is the fix (PLAN §2.1 item 4).

## Handing this to an investor

Investors do not have wiki logins, and getting them one is out of scope by design. Two ways to share:

- **Print to PDF.** Use the Print action in the document footer. The print stylesheet expands every collapsed section, prints the checkboxes as empty boxes to tick by hand, and shows link targets in full — so the paper version is still actionable.
- **Read it aloud on the call.** The step list is written to be followed in order over a screen-share.

> **Note:** Only ever send the country the investor actually needs. Sending a Canadian investor a document that also explains the UAE trade-licence flow invites them to fill in the wrong field.
