/**
 * The store fact-sheet as data plus a builder.
 *
 * One schema (FACTSHEET_GROUPS) drives both the in-app fillable form and
 * buildFactsheetHtml(), which emits the complete standalone HTML sheet —
 * styled identically to the original docs/factsheet_template.html master.
 * Because the blank template is just buildFactsheetHtml() with no values,
 * there is exactly one source of truth: this file.
 */

export type Channel = '' | 'google' | 'meta';

export interface FieldDef {
  key: string;
  label: string;
  /** Placeholder guidance shown in the form and printed as the blank hint. */
  hint?: string;
}

export interface GroupDef {
  title: string;
  fields: FieldDef[];
}

/** `channel` is rendered specially (segmented control / checkbox row). */
export const CHANNEL_KEY = 'channel';

export const FACTSHEET_GROUPS: GroupDef[] = [
  {
    title: 'Store & market',
    fields: [
      { key: 'storeName', label: 'Store name' },
      { key: 'domainHosting', label: 'Domain & hosting', hint: 'domain + host (e.g. Namecheap / Shopify)' },
      { key: CHANNEL_KEY, label: 'Channel' },
      { key: 'market', label: 'Market', hint: 'countries the store sells into' },
      { key: 'niche', label: 'Niche' },
      { key: 'brandReport', label: 'Brand report (Acquisition)', hint: 'link — from the Acquisition team' },
    ],
  },
  {
    title: 'Economics',
    fields: [
      { key: 'aov', label: 'AOV' },
      { key: 'grossMargin', label: 'Gross profit margin', hint: 'store target range' },
      { key: 'netProfit', label: 'Net profit (year / TTM)' },
      { key: 'netSales', label: 'Net sales (year / TTM)' },
      { key: 'pnlLink', label: 'P&L link', hint: "link to the store's P&L sheet" },
    ],
  },
  {
    title: 'Marketing & tracking',
    fields: [
      { key: 'marketingChannel', label: 'Marketing channel', hint: 'e.g. Google Ads / GMC, or Meta' },
      { key: 'gmcApp', label: 'GMC sync app', hint: 'if Google store (e.g. MultiFeed)' },
      { key: 'tracking', label: 'Conversion tracking', hint: 'tool + status (transferred / reconnected?)' },
      { key: 'emailMarketing', label: 'Email marketing', hint: 'ESP / app in use' },
      { key: 'social', label: 'Social media', hint: 'pages/handles, or none' },
    ],
  },
  {
    title: 'Payments & risk',
    fields: [
      { key: 'paymentMethods', label: 'Payment methods', hint: 'gateways live + methods offered at checkout' },
      { key: 'disputePrevention', label: 'Dispute prevention', hint: 'e.g. Disputifier — active?' },
      { key: 'trustpilot', label: 'Trustpilot', hint: 'link + score' },
    ],
  },
  {
    title: 'Operations',
    fields: [
      { key: 'customerService', label: 'Customer service', hint: 'CS agent / team assigned + tool' },
      { key: 'suppliers', label: 'Supplier(s)', hint: 'name + contact + status of takeover' },
      { key: 'firstOrder', label: 'First order (ours)', hint: 'order number handover cut-over' },
    ],
  },
  {
    title: "Product-testing / creative-testing strategy (seller's playbook — keep running)",
    fields: [
      { key: 'cadence', label: 'Cadence', hint: 'e.g. 50 products/week every Monday · or creative test cycle' },
      { key: 'pruning', label: 'Pruning', hint: 'e.g. remove non-sellers after N days' },
      { key: 'sourcingSignal', label: 'Sourcing / angle signal', hint: 'how winners are found (keywords, competitors, UGC angles…)' },
    ],
  },
  {
    title: 'Access & meetings',
    fields: [
      { key: 'vault', label: 'Access location', hint: '1Password vault name / link' },
      { key: 'transferSheet', label: 'Asset transfer sheet', hint: 'link — from handover' },
      { key: 'supportCalls', label: 'Seller support calls', hint: 'schedule (4 calls / 4 weeks) + time zone' },
      { key: 'callLink', label: 'Call link', hint: 'Google Meet link' },
    ],
  },
  {
    title: 'Open items to close',
    fields: [
      { key: 'openPayments', label: 'Payments' },
      { key: 'openCs', label: 'Customer service' },
      { key: 'openSupplier', label: 'Supplier' },
      { key: 'openEconomics', label: 'Economics' },
      { key: 'openOther', label: 'Reputation / other' },
    ],
  },
];

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cell(value: string | undefined, hint: string | undefined): string {
  const v = (value ?? '').trim();
  if (v) return esc(v).replace(/\n/g, '<br>');
  return hint ? `<span class="hint">${esc(hint)}</span>` : '<span class="blank">—</span>';
}

function channelCell(channel: Channel): string {
  const g = 'Google (product testing)';
  const m = 'Meta (creative testing)';
  if (channel === 'google') return `☑ <b>${g}</b> &nbsp; ☐ ${m}`;
  if (channel === 'meta') return `☐ ${g} &nbsp; ☑ <b>${m}</b>`;
  return `<span class="blank">☐ ${g} &nbsp; ☐ ${m}</span>`;
}

function mandate(channel: Channel): string {
  if (channel === 'google')
    return '<b>Testing mandate:</b> Google store → <b>keep product testing running</b> — from day one.';
  if (channel === 'meta')
    return '<b>Testing mandate:</b> Meta store → <b>keep creative testing running</b> — from day one.';
  return '<b>Testing mandate:</b> set per channel — <b>Google store → keep product testing running</b>; <b>Meta store → keep creative testing running</b> — from day one.';
}

/* CSS lifted verbatim from the original master (docs/factsheet_template.html),
   plus `.chip.on` for filled header chips. */
const SHEET_CSS = `
 :root{--ink:#12181f;--paper:#f6f5f1;--panel:#fff;--line:#dcdad2;--muted:#6a7078;--navy:#1f3a5f;
  --am:#1f3a5f;--ambg:#e7edf4;--amln:#4a6a92;
  --live:#3b6d11;--livebg:#eaf3de;--liveln:#639922;
  --amber:#854f0b;--amberbg:#faeeda;--amberln:#ba7517;
  --red:#a32d2d;--redbg:#fcebeb;--redln:#e24b4a;
  --mono:'SFMono-Regular',ui-monospace,'Consolas',monospace;--sans:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif}
 *{box-sizing:border-box}
 html{background:var(--paper)}
 body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--sans);line-height:1.5;padding:0 16px 70px;min-height:100%}
 .wrap{max-width:900px;margin:0 auto}
 header.top{padding:24px 0 14px;border-bottom:2px solid var(--ink)}
 .eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin:0 0 6px}
 h1{font-size:26px;line-height:1.05;margin:0;font-weight:800;letter-spacing:-.02em}h1 .accent{color:var(--navy)}
 .sub{color:var(--muted);font-size:14px;margin:8px 0 0;max-width:700px}
 .tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
 .chip{font-size:12px;font-weight:700;border-radius:16px;padding:5px 12px;font-family:var(--mono);letter-spacing:.03em;text-transform:uppercase}
 .chip.blank{background:var(--panel);color:var(--muted);border:1px dashed var(--line)}
 .chip.on{background:var(--ambg);color:var(--am);border:1px solid var(--amln)}
 .mandate{background:var(--ambg);border:1px solid var(--amln);border-radius:12px;padding:13px 16px;margin-top:18px;font-size:13.5px}
 .mandate b{color:var(--am)}
 section{margin-top:26px}
 .sh{font-family:var(--mono);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--navy);font-weight:700;margin-bottom:8px}
 .kdoc{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel)}
 .krow{display:flex;border-bottom:1px solid var(--line)}
 .krow:last-child{border-bottom:none}
 .kk{flex:0 0 210px;padding:11px 14px;font-size:12.5px;font-weight:600;border-right:1px solid var(--line);background:#fbfaf7}
 .kv{flex:1;padding:11px 14px;font-size:13px;color:var(--ink);word-break:break-word;min-height:42px}
 .kv .hint{color:var(--muted);font-style:italic}
 .kv .blank{color:var(--muted)}
 @media(max-width:640px){.kk{flex-basis:130px}}
 footer{margin-top:30px;padding-top:14px;border-top:1px solid var(--line);font-size:12px;color:var(--muted);text-align:center}
 @media print{html,body{background:var(--paper) !important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{padding:14mm 12mm}section{break-inside:avoid;page-break-inside:avoid}.kdoc{break-inside:avoid}}
`;

/**
 * The complete standalone fact-sheet page. With no arguments this is the
 * blank master; with values it is the filled per-store copy, ready to open,
 * print to PDF, or share.
 */
export function buildFactsheetHtml(values: Record<string, string> = {}, channel: Channel = ''): string {
  const store = (values.storeName ?? '').trim();
  const market = (values.market ?? '').trim();
  const niche = (values.niche ?? '').trim();
  const channelChip =
    channel === 'google' ? 'Channel: Google' : channel === 'meta' ? 'Channel: Meta' : 'Channel: Google / Meta';

  const sections = FACTSHEET_GROUPS.map((g) => {
    const rows = g.fields
      .map((f) => {
        const kv = f.key === CHANNEL_KEY ? channelCell(channel) : cell(values[f.key], f.hint);
        return `   <div class="krow"><div class="kk">${esc(f.label)}</div><div class="kv">${kv}</div></div>`;
      })
      .join('\n');
    return ` <section>\n  <div class="sh">${esc(g.title)}</div>\n  <div class="kdoc">\n${rows}\n  </div>\n </section>`;
  }).join('\n\n');

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${store ? `${esc(store)} — Store Fact-Sheet` : 'Store Fact-Sheet — Template'}</title>
<style>${SHEET_CSS}</style></head><body><div class="wrap">
 <header class="top">
  <p class="eyebrow">Ecomvest · Asset Management · Store Fact-Sheet</p>
  <h1>${store ? esc(store) : '[ Store name ]'}</h1>
  <p class="sub">Reference sheet for the operating team. Fill one per store and share with everyone assigned.</p>
  <div class="tags">
   <span class="chip ${channel ? 'on' : 'blank'}">${channelChip}</span>
   <span class="chip ${market ? 'on' : 'blank'}">${market ? esc(market) : 'Market'}</span>
   <span class="chip ${niche ? 'on' : 'blank'}">${niche ? esc(niche) : 'Niche'}</span>
  </div>
  <div class="mandate">${mandate(channel)}</div>
 </header>

${sections}

 <footer>Ecomvest asset-management · store fact-sheet · fill one per store · share with all assigned owners.</footer>
</div></body></html>
`;
}
