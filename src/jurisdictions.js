// Statutory B2B late-payment rules. Reference rates change every 6 months:
// defaults are editable in the UI and must be verified against `rateSource`.
export const RATES_CHECKED = '2026-11-28';

const ecb = {
  refName: 'ECB main refinancing rate',
  defaultRef: 2.65,
  rateSource: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/key_ecb_interest_rates/html/index.en.html',
};

const flat40 = () => 40;

export const JURISDICTIONS = {
  UK: {
    name: 'United Kingdom', currency: 'GBP',
    refName: 'Bank of England base rate', defaultRef: 4.0, margin: 8,
    rateSource: 'https://www.bankofengland.co.uk/monetary-policy/the-interest-rate-bank-rate',
    law: 'Late Payment of Commercial Debts (Interest) Act 1998',
    compensation: (amt) => (amt < 1000 ? 40 : amt < 10000 ? 70 : 100),
  },
  IE: { name: 'Ireland', currency: 'EUR', ...ecb, margin: 8,
    law: 'European Communities (Late Payment in Commercial Transactions) Regulations 2012', compensation: flat40 },
  DE: { name: 'Germany', currency: 'EUR', margin: 9,
    refName: 'Basiszinssatz (Bundesbank base rate)', defaultRef: 1.27,
    rateSource: 'https://www.bundesbank.de/en/bundesbank/organisation/agb-and-regulations/basic-rate-of-interest-622820',
    law: '§ 288 (2) and (5) BGB', compensation: flat40 },
  FR: { name: 'France', currency: 'EUR', ...ecb, margin: 10,
    law: 'Code de commerce, art. L441-10', compensation: flat40 },
  EU: { name: 'Other EU country (Directive default)', currency: 'EUR', ...ecb, margin: 8,
    law: 'Directive 2011/7/EU on combating late payment', compensation: flat40 },
};
