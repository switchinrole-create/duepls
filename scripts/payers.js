// "Does this company pay on time?" pages from the UK payment-practices register
// (check-payment-practices.service.gov.uk/export/csv/, Open Government Licence v3.0).

export const SOURCE_URL = 'https://check-payment-practices.service.gov.uk/';
export const ATTRIBUTION = 'Contains public sector information licensed under the Open Government Licence v3.0.';

/** RFC 4180 CSV parser: quoted fields, escaped quotes, newlines inside quotes. Yields arrays. */
export function* parseCsv(text) {
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      yield row; row = [];
    } else field += c;
  }
  if (field !== '' || row.length) { row.push(field); yield row; }
}

const int = (v) => (/^\d+$/.test(String(v).trim()) ? Number(v) : null);

/** Averages outside this range are almost always filing errors (e.g. 3,812,861 days); never rank or headline them. */
export const PLAUSIBLE_DAYS = { min: 1, max: 180 };
export const isPlausible = (days) => days >= PLAUSIBLE_DAYS.min && days <= PLAUSIBLE_DAYS.max;

/**
 * One entry per company number: its reports (newest first) that have an average time to pay
 * and a plausible end date, kept only if the latest one ended on or after `since`.
 */
export function loadCompanies(csvText, { today, since }) {
  const rows = parseCsv(csvText);
  const header = rows.next().value;
  const col = Object.fromEntries(header.map((h, i) => [h, i]));
  const byNumber = new Map();
  for (const r of rows) {
    if (r.length < header.length) continue;
    const avgDays = int(r[col['Average time to pay']]);
    const end = r[col['End date']];
    if (avgDays === null || !/^\d{4}-\d{2}-\d{2}$/.test(end) || end > today) continue;
    const number = r[col['Company number']].trim().toUpperCase();
    if (!/^[A-Z0-9]{8}$/.test(number)) continue;
    const report = {
      start: r[col['Start date']], end, avgDays,
      within30: int(r[col['% Invoices paid within 30 days']]),
      over60: int(r[col['% Invoices paid later than 60 days']]),
      lateVsTerms: int(r[col['% Invoices not paid within agreed terms']]),
      maxTerms: int(r[col['Maximum contractual payment period']]),
      url: r[col.URL],
    };
    const c = byNumber.get(number) ?? { number, name: r[col.Company].trim(), reports: [] };
    c.reports.push(report);
    byNumber.set(number, c);
  }
  const companies = [];
  for (const c of byNumber.values()) {
    c.reports.sort((a, b) => b.end.localeCompare(a.end));
    if (c.reports[0].end < since) continue;
    c.reports = c.reports.slice(0, 6);
    companies.push(c);
  }
  // Share of plausible current filers whose latest average is strictly faster (fewer days).
  const sorted = companies.map((c) => c.reports[0].avgDays).filter(isPlausible).sort((x, y) => x - y);
  for (const c of companies) {
    const days = c.reports[0].avgDays;
    c.plausible = isPlausible(days);
    c.fasterThanPct = c.plausible ? Math.round((sorted.findIndex((d) => d >= days) / sorted.length) * 100) : null;
  }
  const nameCount = new Map();
  for (const c of companies) nameCount.set(c.name, (nameCount.get(c.name) ?? 0) + 1);
  for (const c of companies) c.sharedName = nameCount.get(c.name) > 1;
  return companies.sort((a, b) => a.name.localeCompare(b.name));
}

const titleCase = (s) => s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase())
  .replace(/\b(Ltd|Llp|Plc|Uk)\b/g, (m) => m.toUpperCase());

/** Readable name; companies sharing a registered name also get their number so pages stay distinct. */
export const displayName = (c) => (c.sharedName ? `${titleCase(c.name)} (${c.number})` : titleCase(c.name));

/** Body HTML for one company page; `esc` escapes text. */
export function companyBody(c, esc, { calculatorHref, kitCard }) {
  const r = c.reports[0];
  const name = esc(displayName(c));
  const pct = (v) => (v === null ? '—' : `${v}%`);
  const row = (label, value) => `<div class="row"><span>${label}</span><span>${value}</span></div>`;
  const history = c.reports.map((x) => `<tr><td>${esc(x.start)} → ${esc(x.end)}</td><td>${x.avgDays} days</td>`
    + `<td>${pct(x.within30)}</td><td>${pct(x.over60)}</td><td>${pct(x.lateVsTerms)}</td>`
    + `<td><a href="${esc(x.url)}" rel="noopener">report</a></td></tr>`).join('');
  return `<section class="card">
    <p class="small">Latest report: ${esc(r.start)} to ${esc(r.end)}</p>
    ${c.plausible
    ? `<p class="total">${r.avgDays} days</p>
    <p>Average time ${name} reported taking to pay its suppliers. ${c.fasterThanPct}% of large UK companies that report pay faster on average.</p>`
    : `<p>${name} reported an average of ${r.avgDays.toLocaleString('en')} days to pay suppliers. That is unusually high or low and may be a reporting error, so it is left out of our comparisons. <a href="${esc(r.url)}" rel="noopener">Check the original report</a>.</p>`}
    ${row('Invoices paid within 30 days', pct(r.within30))}
    ${row('Invoices paid after 60 days', pct(r.over60))}
    ${row('Invoices not paid within agreed terms', pct(r.lateVsTerms))}
    ${row('Longest contractual payment period', r.maxTerms === null ? '—' : `${r.maxTerms.toLocaleString('en')} days${r.maxTerms > 365 ? ' (as reported; unusually long)' : ''}`)}
  </section>
  <section class="card"><h2 style="margin-top:0">Owed money by ${name}?</h2>
    <p>If you supply them as a business and an invoice is overdue, UK law lets you add statutory interest (Bank of England base rate + 8%) and £40–£100 fixed compensation per invoice.</p>
    <p><a class="btn primary" href="${calculatorHref}">Calculate what you're owed →</a></p></section>
  ${kitCard}
  <h2>Report history</h2>
  <div class="card" style="overflow-x:auto"><table class="rates"><thead><tr><th>Period</th><th>Avg. days</th><th>≤30 days</th><th>&gt;60 days</th><th>Late vs terms</th><th>Source</th></tr></thead><tbody>${history}</tbody></table></div>
  <p class="small">Figures as reported by the company (company number ${esc(c.number)}) to the UK payment practices register. ${ATTRIBUTION} <a href="${SOURCE_URL}" rel="noopener">Source</a>.</p>`;
}
