// Statutory B2B late-payment rules + official reference-rate history.
// MAINTENANCE: add a row to each REFERENCE_RATES series every 1 Jan and 1 Jul.
export const RATES_CHECKED = '2026-12-24';

/**
 * Reference rate (%) in force from `from` until the next row.
 * An optional third item is a caveat shown wherever that period's rate is listed (not yet formally published).
 */
export const REFERENCE_RATES = {
  // Rate of the last ECB main refinancing operation before each half-year
  // (BOE-A-2026-14327: 2.40 % for H2 2026; Bundesbank press release of 22 Dec 2026: last operation at 2.90 %).
  ecb: {
    name: 'ECB main refinancing rate',
    source: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html',
    rows: [['2025-07-01', 2.15], ['2026-01-01', 2.15], ['2026-07-01', 2.40], ['2027-01-01', 2.90]],
  },
  // Bank of England base rate on 30 Jun / 31 Dec before each half-year
  // (Law Gazette: 11.75 % late-payment rate for both halves of 2026; Bank Rate 4 % since 5 Nov 2026).
  boe: {
    name: 'Bank of England base rate',
    source: 'https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate',
    rows: [['2025-07-01', 4.25], ['2026-01-01', 3.75], ['2026-07-01', 3.75],
      ['2027-01-01', 4.00, 'Set by Bank Rate on 31 December 2026: 4% since 5 November 2026, with no further decision scheduled until 4 February 2027.']],
  },
  // OeNB Basiszinssatz (Anknüpfungszinssätze page: 1.53 % on 1 Jul 2026; OeNB table 2.1: 2.03 % since 16 Sep 2026). Earlier periods not yet verified.
  oenb: {
    name: 'Basiszinssatz (Oesterreichische Nationalbank)',
    source: 'https://www.oenb.at/Service/Zins--und-Wechselkurse/Anknuepfungszinssaetze.html',
    rows: [['2026-01-01', 1.53], ['2026-07-01', 1.53], ['2027-01-01', 2.03]],
  },
  // Belgium publishes the full statutory rate (ECB + 8, rounded up to the next half point) in the Moniteur belge.
  // 10.5 % for H2 2025, H1 2026 and H2 2026 (embuild.be, huissier-dessouroux.be; matches the formula).
  be: {
    name: 'Belgian statutory commercial rate',
    source: 'https://e-justice.europa.eu/topics/taking-legal-action/where-and-how/interest-rates/be_fr',
    rows: [['2025-07-01', 10.5], ['2026-01-01', 10.5], ['2026-07-01', 10.5],
      ['2027-01-01', 11, 'Worked out from the statutory formula (2.90% + 8 points, rounded up to the next half point). Check the notice in the Moniteur belge before relying on it.']],
  },
  // Basiszinssatz under § 247 BGB (Bundesbank: 1.52 % from 1 Jul 2026, 2.02 % from 1 Jan 2027).
  bbk: {
    name: 'Basiszinssatz (Bundesbank)',
    source: 'https://www.bundesbank.de/en/bundesbank/organisation/agb-and-regulations/basic-rate-of-interest-622820',
    rows: [['2025-07-01', 1.27], ['2026-01-01', 1.27], ['2026-07-01', 1.52], ['2027-01-01', 2.02]],
  },
};

const flat40 = Object.assign(() => 40, { text: '€40 per late invoice', short: '€40' });
// 'fixed' = one rate, set when the debt became overdue (UK).
// 'periodic' = rate follows each half-year (EU member states).
const eu = (name, law, margin = 8) =>
  ({ name, currency: 'EUR', ref: 'ecb', margin, mode: 'periodic', law, compensation: flat40 });

export const JURISDICTIONS = {
  uk: {
    name: 'United Kingdom', currency: 'GBP', ref: 'boe', margin: 8, mode: 'fixed',
    law: 'the Late Payment of Commercial Debts (Interest) Act 1998',
    // Pending legislation shown as a notice. Re-check status at each rate update (scheduled task).
    pending: {
      text: 'Coming change, not yet law: the Commercial Payments Bill passed the House of Lords on 20 October 2026 and moves to the House of Commons. As drafted it caps private-sector payment terms at 60 days (30 days for public authorities). The current rules above still apply until it receives Royal Assent and comes into force.',
      source: 'https://lordslibrary.parliament.uk/research-briefings/lln-2026-0049/',
    },
    compensation: Object.assign((amt) => (amt < 1000 ? 40 : amt < 10000 ? 70 : 100), {
      text: '£40 for debts under £1,000, £70 up to £9,999.99 and £100 from £10,000', short: '£40, £70 or £100',
    }),
  },
  ie: {
    ...eu('Ireland', 'the European Communities (Late Payment in Commercial Transactions) Regulations 2012'),
    // S.I. 580/2012 Schedule (enterprise.gov.ie FAQ): ≤€1,000 → 40; ≤€10,000 → 70; above → 100.
    compensation: Object.assign((amt) => (amt <= 1000 ? 40 : amt <= 10000 ? 70 : 100), {
      text: '€40 for debts up to €1,000, €70 up to €10,000 and €100 above that', short: '€40, €70 or €100',
    }),
  },
  de: { ...eu('Germany', '§ 288 (2) and (5) BGB', 9), ref: 'bbk' },
  fr: eu('France', 'article L441-10 of the Code de commerce', 10),
  at: { ...eu('Austria', '§ 456 and § 458 of the Unternehmensgesetzbuch (UGB)', 9.2), ref: 'oenb' },
  be: {
    ...eu('Belgium', 'the Law of 2 August 2002 on combating late payment in commercial transactions', 0), ref: 'be',
    formula: 'ECB rate + 8 points, rounded up to the next half point, published in the Moniteur belge',
  },
  nl: eu('Netherlands', 'article 6:119a of the Burgerlijk Wetboek'),
  es: eu('Spain', 'Ley 3/2004 on late payment in commercial transactions'),
  it: eu('Italy', 'Decreto Legislativo 231/2002'),
  eu: {
    ...eu('Other EU country', 'Directive 2011/7/EU on combating late payment'),
    // Only a default: national rates differ (non-euro states use their own central bank rate and currency).
    caveat: "This uses the EU Directive's default (ECB rate + 8 points, in euros). Many countries set their own: non-euro countries such as Poland, Czechia, Sweden, Denmark, Hungary and Romania use their national central bank's rate and currency, and some euro countries differ too. Check your national statutory rate and enter it in the rate box.",
  },
};

/** Human-readable statutory formula, e.g. "ECB main refinancing rate + 8 points". */
export const rateFormula = (j) => j.formula ?? `${REFERENCE_RATES[j.ref].name} + ${j.margin} points`;
