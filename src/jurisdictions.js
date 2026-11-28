// Statutory B2B late-payment rules + official reference-rate history.
// MAINTENANCE: add a row to each REFERENCE_RATES series every 1 Jan and 1 Jul.
export const RATES_CHECKED = '2026-11-28';

/** Reference rate (%) in force from `from` until the next row. */
export const REFERENCE_RATES = {
  // Rate of the last ECB main refinancing operation before each half-year
  // (BOE-A-2026-14327: 2.40 % for H2 2026).
  ecb: {
    name: 'ECB main refinancing rate',
    source: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html',
    rows: [['2025-07-01', 2.15], ['2026-01-01', 2.15], ['2026-07-01', 2.40]],
  },
  // Bank of England base rate on 30 Jun / 31 Dec before each half-year
  // (Law Gazette: 11.75 % late-payment rate for both halves of 2026).
  boe: {
    name: 'Bank of England base rate',
    source: 'https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate',
    rows: [['2025-07-01', 4.25], ['2026-01-01', 3.75], ['2026-07-01', 3.75]],
  },
  // Basiszinssatz under § 247 BGB (Bundesbank: 1.52 % from 1 Jul 2026).
  bbk: {
    name: 'Basiszinssatz (Bundesbank)',
    source: 'https://www.bundesbank.de/en/bundesbank/organisation/agb-and-regulations/basic-rate-of-interest-622820',
    rows: [['2025-07-01', 1.27], ['2026-01-01', 1.27], ['2026-07-01', 1.52]],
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
  nl: eu('Netherlands', 'article 6:119a of the Burgerlijk Wetboek'),
  es: eu('Spain', 'Ley 3/2004 on late payment in commercial transactions'),
  it: eu('Italy', 'Decreto Legislativo 231/2002'),
  eu: eu('Other EU country', 'Directive 2011/7/EU on combating late payment'),
};
