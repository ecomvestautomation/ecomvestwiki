/**
 * PayPal Business account setup — one templated SOP with a country selector.
 *
 * Replaces ECOMVEST_PayPal-Business-Canada-SOP.pdf and
 * ECOMVEST_PayPal-Business-UAE-SOP.pdf, which were ~95% identical. As separate
 * files they would drift, and at five countries it would be unmaintainable
 * (PLAN §2.1 item 4).
 *
 * ADDING A COUNTRY: append one entry to COUNTRIES below. Nothing else changes.
 */
import { useState } from 'react';
import { DoDont, Segmented, Steps, type StepData } from './primitives';
import { Rich, stripMarkup } from './Rich';
import { IconBan, IconCheck } from '../ui/icons';

interface Country {
  code: string;
  /** Display name used mid-sentence, including any article: "the UAE". */
  name: string;
  /** Adjective form: "Canadian", "UAE". */
  adj: string;
  /** PayPal's country-specific account-selection URL. */
  signup: string;
  /** The tax / registration identifiers PayPal asks this country for. */
  identifiers: string;
}

const COUNTRIES: Country[] = [
  {
    code: 'CA',
    name: 'Canada',
    adj: 'Canadian',
    signup: 'https://www.paypal.com/ca/webapps/mpp/account-selection',
    identifiers:
      'legal business name, business number, tax ID / Social Insurance Number (SIN), address, contact, and banking information',
  },
  {
    code: 'AE',
    name: 'the UAE',
    adj: 'UAE',
    signup: 'https://www.paypal.com/ae/webapps/mpp/account-selection',
    identifiers:
      'legal business name, trade license details, address, contact, and banking information',
  },
];

function buildSteps(c: Country): StepData[] {
  return [
    {
      h: 'Create a PayPal **Personal** account',
      p: [
        `Start by registering a standard **Personal** account with your ${c.adj} details. **Do not** attempt to open a Business account directly at this stage.`,
        `Sign up here: [${c.signup}](${c.signup}) — choose the **Personal** option.`,
      ],
    },
    {
      h: 'Wait 24 hours',
      p: [
        'Leave the Personal account untouched for a full day before making any changes. This lets the account settle before the upgrade.',
      ],
      wait: '**Wait 24 hours before proceeding**',
    },
    {
      h: 'Switch to a **Business** account',
      p: [
        "After the 24-hour wait, upgrade the same Personal account to a **Business** account — you don't create a separate account, you convert the existing one. Steps, per PayPal's official guidance:",
      ],
      ol: [
        'Log in and go to **Settings** (the gear icon), or [paypal.com/myaccount/settings](https://www.paypal.com/myaccount/settings).',
        'In the **Account Options** section, click **Upgrade to a Business Account**.',
        'Follow the prompts to add your business details and confirm the upgrade.',
      ],
      note: `Most Business accounts **cannot be downgraded** afterwards, so only upgrade once you're ready to operate as a ${c.adj} business.`,
    },
    {
      h: 'Complete all required information',
      p: [
        `Add every piece of required business information for your ${c.adj} entity — ${c.identifiers}. Complete the profile fully so no fields are left pending.`,
      ],
    },
  ];
}

function buildRules(c: Country) {
  return [
    {
      ok: false,
      text: `**Do not connect from outside ${c.name} for at least 30 days** after creating the account. All access during this period must originate from within ${c.name}.`,
    },
    {
      ok: false,
      text: `**Do not start the process if you are away.** If you are travelling or outside ${c.name} during the account-creation window, wait until you are back before beginning.`,
    },
    {
      ok: false,
      text: '**Do not use a VPN.** VPN traffic is a common trigger for account review and limitation.',
    },
    {
      ok: true,
      text: `**Not recommended in your case** — but if you do need a residential IP service (for example, if you are out of the country), use [mysteriumvpn.com](https://www.mysteriumvpn.com/) only, with an IP address near your **${c.adj} home location** — or the ${c.adj} location you use most often.`,
    },
  ];
}

export function PaypalSetup() {
  const [code, setCode] = useState(COUNTRIES[0].code);
  const country = COUNTRIES.find((c) => c.code === code) ?? COUNTRIES[0];

  return (
    <div>
      <div className="wk-toolbar wk-print-hide">
        <Segmented
          label="Investor's country of residence and entity"
          options={COUNTRIES.map((c) => ({ value: c.code, label: `${c.name} · ${c.code}` }))}
          value={code}
          onChange={setCode}
        />
      </div>

      <div className="wk-meta" style={{ marginTop: 0, marginBottom: 'var(--ev-sp-8)' }}>
        <div className="wk-meta__cell">
          <div className="wk-meta__k">Audience</div>
          <div className="wk-meta__v">{country.name === 'the UAE' ? 'UAE' : country.name}-based investors</div>
        </div>
        <div className="wk-meta__cell">
          <div className="wk-meta__k">Entity</div>
          <div className="wk-meta__v">{country.adj} registered</div>
        </div>
        <div className="wk-meta__cell">
          <div className="wk-meta__k">Est. timeline</div>
          <div className="wk-meta__v">24 hrs + 30-day hold</div>
        </div>
        <div className="wk-meta__cell">
          <div className="wk-meta__k">Owner</div>
          <div className="wk-meta__v">Ecomvest Ops Department</div>
        </div>
      </div>

      <h3 id="account-creation-sequence" style={{ marginBottom: 'var(--ev-sp-5)' }}>
        Account creation sequence
      </h3>
      <Steps steps={buildSteps(country)} />

      <h3 id="location-connection-rules" style={{ margin: 'var(--ev-sp-10) 0 var(--ev-sp-3)' }}>
        Location &amp; connection rules
      </h3>
      <p className="wk-panel__lead">
        These rules apply during creation <strong>and for the first 30 days</strong>. Treat them as
        mandatory.
      </p>
      <DoDont items={buildRules(country)} />

      <div className="wk-callout wk-callout--info" style={{ marginTop: 'var(--ev-sp-4)' }}>
        <span className="wk-callout__icon">
          <IconCheck size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">In short</strong>
          <Rich
            text={`One consistent ${country.adj} location and no VPN. A residential IP isn't recommended in your case, but if it's unavoidable (e.g. you're abroad), use Mysterium with an IP near your ${country.adj} home location. Keep everything stable for the first 30 days.`}
          />
        </div>
      </div>

      <div className="wk-callout wk-callout--danger" style={{ marginTop: 'var(--ev-sp-3)' }}>
        <span className="wk-callout__icon">
          <IconBan size={16} />
        </span>
        <div className="wk-callout__body">
          <strong className="wk-callout__title">The 30-day hold is the fragile part</strong>
          The account survives the sign-up easily. What gets accounts limited is week two — a trip, a
          VPN switched on for something unrelated, a login from an airport. Nothing about the account
          may change location for a full month.
        </div>
      </div>
    </div>
  );
}

export const paypalSetupSearchText = [
  'PayPal Business account setup investor onboarding',
  ...COUNTRIES.flatMap((c) => [
    c.name,
    c.adj,
    c.identifiers,
    ...buildSteps(c).flatMap((s) => [stripMarkup(s.h), ...s.p.map(stripMarkup), ...(s.ol ?? []).map(stripMarkup)]),
    ...buildRules(c).map((r) => stripMarkup(r.text)),
  ]),
  'Mysterium residential IP VPN 30 day hold personal upgrade business',
].join(' ');
