// "Does this company pay on time?" pages from the UK payment-practices register
// (check-payment-practices.service.gov.uk/export/csv/, Open Government Licence v3.0).

export const SOURCE_URL = 'https://check-payment-practices.service.gov.uk/';
export const ATTRIBUTION = 'Contains public sector information licensed under the Open Government Licence v3.0.';

import { parseCsv } from '../src/csv.js';
import { filingDeadline, periodEndFrom } from '../src/reporting.js';

const yesNo = (v) => ({ True: true, False: false })[v] ?? null;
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
      // Construction questions exist only in reports under the 2025 regulations; null = not asked or not answered.
      construction: yesNo(r[col['Qualifying construction contracts in reporting period']]),
      retentions: yesNo(r[col['Construction contracts have retention clauses']]),
      retentionRate: Number.parseFloat(r[col['Retention clauses standard rate percentage']]) || null,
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

const fmtDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** For staff of the company itself: the likely next deadline (only while it is still ahead) and the free calculator. */
export function filingCard(c, esc, { reportingHref, today }) {
  const nextStart = new Date(Date.parse(`${c.reports[0].end}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const nextEnd = periodEndFrom(nextStart);
  const deadline = filingDeadline(nextEnd);
  const when = deadline >= today ? ` If its financial year is unchanged, the next period ends on ${fmtDate(nextEnd)} and the report is due by ${fmtDate(deadline)}.` : '';
  return `<section class="card"><h2 style="margin-top:0">Preparing this company's next report?</h2>
    <p>Work out the figures from an invoice export, free and in your browser.${when}</p>
    <p><a class="btn" href="${reportingHref}">Payment practices report calculator →</a></p></section>`;
}

/** Body HTML for one company page; `esc` escapes text. */
export function companyBody(c, esc, { calculatorHref, kitCard, reportingHref, today }) {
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
    ${r.construction && r.retentions !== null ? row('Retention clauses in construction contracts', r.retentions ? `Yes${r.retentionRate ? ` (standard rate ${r.retentionRate}%)` : ''}` : 'No') : ''}
    ${row('Longest contractual payment period', r.maxTerms === null ? '—' : `${r.maxTerms.toLocaleString('en')} days${r.maxTerms > 365 ? ' (as reported; unusually long)' : ''}`)}
  </section>
  <section class="card"><h2 style="margin-top:0">Owed money by ${name}?</h2>
    <p>If you supply them as a business and an invoice is overdue, UK law lets you add statutory interest (Bank of England base rate + 8%) and £40–£100 fixed compensation per invoice.</p>
    <p><a class="btn primary" href="${calculatorHref}">Calculate what you're owed →</a></p></section>
  ${kitCard}
  <h2>Report history</h2>
  <div class="card" style="overflow-x:auto"><table class="rates"><thead><tr><th>Period</th><th>Avg. days</th><th>≤30 days</th><th>&gt;60 days</th><th>Late vs terms</th><th>Source</th></tr></thead><tbody>${history}</tbody></table></div>
  ${filingCard(c, esc, { reportingHref, today })}
  <p class="small">Figures as reported by the company (company number ${esc(c.number)}) to the UK payment practices register. ${ATTRIBUTION} <a href="${SOURCE_URL}" rel="noopener">Source</a>.</p>`;
}

/** "Pays on time" badge: strict, published criteria applied to the latest report. */
export const BADGE_RULE = 'average time to pay of 30 days or less, at least 80% of invoices paid within 30 days, and no more than 10% paid outside agreed terms';
export function earnsBadge(c) {
  const r = c.reports[0];
  return c.plausible && r.avgDays <= 30 && r.within30 !== null && r.within30 >= 80 && r.lateVsTerms !== null && r.lateVsTerms <= 10;
}

const xmlEsc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[ch]);

/** Self-contained SVG badge (no external fonts or scripts), safe to hotlink as <img>. */
export function badgeSvg(c) {
  const r = c.reports[0];
  const line2 = `Pays suppliers in ${r.avgDays} days · ${r.end.slice(0, 7)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="54" viewBox="0 0 260 54" role="img" aria-label="${xmlEsc(`Pays on time. ${line2}. Source: UK payment practices register via DuePls`)}">
<rect width="260" height="54" rx="8" fill="#0f766e"/>
<text x="14" y="23" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="700" fill="#fff">✓ Pays on time</text>
<text x="14" y="42" font-family="Arial,Helvetica,sans-serif" font-size="11" fill="#d1fae5">${xmlEsc(line2)} · DuePls</text>
</svg>
`;
}

/** Badge section for a qualifying company page, with copy-paste embed code. */
export function badgeSection(c, esc, pageUrl) {
  const img = `${pageUrl}badge.svg`;
  const code = `<a href="${pageUrl}"><img src="${img}" alt="Pays suppliers on time (UK payment practices register)" width="260" height="54"></a>`;
  return `<section class="card"><h2 style="margin-top:0">✓ Pays on time</h2>
    <p>${esc(displayName(c))} meets the DuePls "pays on time" standard: ${BADGE_RULE}, based on its latest report to the UK government.</p>
    <p><img src="badge.svg" alt="Pays on time badge" width="260" height="54"></p>
    <p class="small">Company representatives: show suppliers you pay promptly. Paste this into your website. It updates automatically with each new report.</p>
    <textarea readonly aria-label="Badge embed code" style="min-height:70px">${esc(code)}</textarea>
    <p class="small">The badge reflects reported figures only and is not an endorsement. It is removed automatically if a later report no longer meets the standard.</p></section>`;
}

export const MOVER_MAX_DAYS = 120;
export const MOVER_MAX_CHANGE = 60;

/** Headline statistics and movers for the payment-times report. */
export function reportStats(companies) {
  const current = companies.filter((c) => c.plausible);
  const days = current.map((c) => c.reports[0].avgDays).sort((a, b) => a - b);
  const share = (f) => Math.round((current.filter(f).length / current.length) * 100);
  // Movers: both reports in a normal range and a believable swing; huge jumps are usually a past filing error.
  const normal = (d) => d >= 1 && d <= MOVER_MAX_DAYS;
  const movers = current
    .filter((c) => c.reports[1] && normal(c.reports[0].avgDays) && normal(c.reports[1].avgDays))
    .map((c) => ({ c, change: c.reports[0].avgDays - c.reports[1].avgDays }))
    .filter((m) => Math.abs(m.change) <= MOVER_MAX_CHANGE);
  movers.sort((a, b) => a.change - b.change);
  return {
    count: current.length,
    median: days[Math.floor(days.length / 2)],
    within30: share((c) => c.reports[0].avgDays <= 30),
    over60: share((c) => c.reports[0].avgDays > 60),
    badges: current.filter(earnsBadge).length,
    improvers: movers.slice(0, 20).filter((m) => m.change < 0),
    decliners: movers.slice(-20).reverse().filter((m) => m.change > 0),
    buckets: [[1, 30], [31, 45], [46, 60], [61, 90], [91, 180]].map(([lo, hi]) => ({ lo, hi, n: days.filter((d) => d >= lo && d <= hi).length })),
  };
}

export function reportBody(s, esc, month) {
  const moverList = (ms) => `<ol>${ms.map(({ c, change }) => `<li><a href="../${c.number}/">${esc(displayName(c))}</a> · ${c.reports[1].avgDays} → ${c.reports[0].avgDays} days (${change > 0 ? '+' : ''}${change})</li>`).join('')}</ol>`;
  const bars = s.buckets.map((b) => `<tr><td>${b.lo}–${b.hi} days</td><td>${b.n.toLocaleString('en')}</td><td>${Math.round((b.n / s.count) * 100)}%</td></tr>`).join('');
  return `<section class="card">
    <div class="row"><span>Companies with a current report</span><span>${s.count.toLocaleString('en')}</span></div>
    <div class="row"><span>Median average time to pay</span><span><b>${s.median} days</b></span></div>
    <div class="row"><span>Pay within 30 days on average</span><span>${s.within30}%</span></div>
    <div class="row"><span>Take over 60 days on average</span><span>${s.over60}%</span></div>
    <div class="row"><span>Meet the "pays on time" standard</span><span>${s.badges.toLocaleString('en')}</span></div>
  </section>
  <h2>How long UK companies take to pay</h2>
  <div class="card" style="overflow-x:auto"><table class="rates"><thead><tr><th>Average time to pay</th><th>Companies</th><th>Share</th></tr></thead><tbody>${bars}</tbody></table></div>
  <h2>Biggest improvers</h2><p class="small">Change in average days between each company's two latest reports. Swings over ${MOVER_MAX_CHANGE} days or averages over ${MOVER_MAX_DAYS} days are left out as likely filing errors.</p>${moverList(s.improvers)}
  <h2>Biggest slowdowns</h2>${moverList(s.decliners)}
  <p class="small">${month} edition, refreshed weekly. Free to cite with a link to this page. Reported figures only, not verified; values outside 1–180 days are excluded as likely filing errors. ${ATTRIBUTION}</p>`;
}

/** Companies whose latest report covers construction contracts, split by whether those contracts include retention clauses. */
export function retentionStats(companies) {
  const construction = companies.filter((c) => c.reports[0].construction && c.reports[0].retentions !== null);
  const using = construction.filter((c) => c.reports[0].retentions);
  const rates = using.map((c) => c.reports[0].retentionRate).filter(Boolean);
  const count = (rate) => rates.filter((r) => r === rate).length;
  return { total: construction.length, using, notUsing: construction.filter((c) => !c.reports[0].retentions), rates: rates.length, fivePct: count(5), threePct: count(3) };
}

export function retentionBody(s, esc) {
  const n = (x) => x.toLocaleString('en');
  const list = (cs) => `<ul>${cs.map((c) => `<li><a href="../${c.number}/">${esc(displayName(c))}</a>${c.reports[0].retentionRate ? ` · ${c.reports[0].retentionRate}%` : ''}</li>`).join('')}</ul>`;
  return `<section class="card">
    <div class="row"><span>Large companies reporting on construction contracts</span><span>${n(s.total)}</span></div>
    <div class="row"><span>Contracts include retention clauses</span><span><b>${n(s.using.length)} (${Math.round((s.using.length / s.total) * 100)}%)</b></span></div>
    <div class="row"><span>Contracts do not include them</span><span>${n(s.notUsing.length)}</span></div>
    <div class="row"><span>Of ${n(s.rates)} that gave a standard rate: 5%</span><span>${n(s.fivePct)}</span></div>
    <div class="row"><span>Of ${n(s.rates)} that gave a standard rate: 3%</span><span>${n(s.threePct)}</span></div>
  </section>
  <h2>What is changing</h2>
  <p>The <a href="https://bills.parliament.uk/bills/4128" rel="noopener">Commercial Payments Bill</a>, now in the House of Commons, would ban retention clauses in the construction sector. It is not law yet. Until it is, retentions remain allowed.</p>
  <p>Large companies have had to report on retentions for financial years starting on or after 1 April 2025. This page counts each company's latest report.</p>
  <h2>Reported retention clauses in at least some contracts</h2>
  <p class="small">The percentage is the standard retention rate, where the company gave one.</p>
  <details class="more"><summary>Show all ${n(s.using.length)} companies</summary>${list(s.using)}</details>
  <h2>Reported no retention clauses</h2>
  <details class="more"><summary>Show all ${n(s.notUsing.length)} companies</summary>${list(s.notUsing)}</details>
  <p class="small">As reported by each company and not verified. The list includes any large company with construction contracts, such as property owners and retailers, not only builders. Free to cite with a link to this page. ${ATTRIBUTION} <a href="${SOURCE_URL}" rel="noopener">Source</a>.</p>`;
}

/** Directory bucket for a company: its first letter A–Z, or "0-9" for anything else. */
export function directoryKey(c) {
  const first = c.name.replace(/^[^A-Za-z0-9]+/, '')[0]?.toUpperCase() ?? '';
  return /[A-Z]/.test(first) ? first : '0-9';
}

/** Up to `n` companies whose latest plausible average is closest to this one's (excluding itself). */
export function similarPayers(sortedPlausible, c, n = 5) {
  const i = sortedPlausible.indexOf(c);
  if (i < 0) return [];
  const out = [];
  for (let lo = i - 1, hi = i + 1; out.length < n && (lo >= 0 || hi < sortedPlausible.length);) {
    const dLo = lo >= 0 ? c.reports[0].avgDays - sortedPlausible[lo].reports[0].avgDays : Infinity;
    const dHi = hi < sortedPlausible.length ? sortedPlausible[hi].reports[0].avgDays - c.reports[0].avgDays : Infinity;
    out.push(dLo <= dHi ? sortedPlausible[lo--] : sortedPlausible[hi++]);
  }
  return out;
}
