// Shareable calculation links: the letter can include a link that opens this exact calculation,
// so the client can check the figures. Only country, amount and dates go in the URL, never names.

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Builds a link to `pageUrl` that reproduces the calculation. */
export function shareUrl(pageUrl, { country, amount, due, asOf }) {
  const url = new URL(pageUrl);
  url.search = '';
  url.hash = '';
  url.searchParams.set('c', country);
  url.searchParams.set('amount', String(Number(amount)));
  url.searchParams.set('due', due);
  if (asOf) url.searchParams.set('asof', asOf);
  return url.toString();
}

/** Reads and validates calculation parameters from a query string; invalid values are dropped. */
export function readShareParams(search, knownCountries) {
  const p = new URLSearchParams(search);
  const out = {};
  if (Object.hasOwn(knownCountries, p.get('c') ?? '')) out.country = p.get('c');
  const amount = Number(p.get('amount'));
  if (Number.isFinite(amount) && amount > 0 && amount < 1e12) out.amount = amount;
  if (ISO.test(p.get('due') ?? '')) out.due = p.get('due');
  if (ISO.test(p.get('asof') ?? '')) out.asOf = p.get('asof');
  return out;
}
