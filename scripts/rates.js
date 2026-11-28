// Citable data outputs: a rates table page, open JSON data and llms.txt for AI assistants.
import { JURISDICTIONS, REFERENCE_RATES, RATES_CHECKED, rateFormula } from '../src/jurisdictions.js';
import { statutoryRateOn } from '../src/core.js';

/** One row per jurisdiction with today's statutory rate (null if no verified rate is on file). */
export function ratesData(today) {
  return {
    checked: RATES_CHECKED,
    asOf: today,
    note: 'Statutory interest for late business-to-business payments. General information, not legal advice.',
    jurisdictions: Object.entries(JURISDICTIONS).map(([code, j]) => {
      const rate = statutoryRateOn(j, today); // null for an unverified period
      return {
        code, name: j.name, currency: j.currency, law: j.law, ratePercent: rate,
        formula: rateFormula(j), rateFixedAtDueDate: j.mode === 'fixed',
        compensation: j.compensation.text, source: REFERENCE_RATES[j.ref].source,
        ...(j.caveat ? { caveat: j.caveat } : {}),
      };
    }),
  };
}

const cell = (v, esc) => (v === null ? '—' : esc(v));

export function ratesTable(data, esc) {
  const rows = data.jurisdictions.map((r) => `<tr><td><a href="../${r.code}/">${esc(r.name)}</a></td>`
    + `<td><b>${r.ratePercent === null ? '—' : `${r.ratePercent.toFixed(2)}%`}</b></td><td>${esc(r.formula)}</td>`
    + `<td>${esc(r.compensation)}</td><td>${esc(r.law)} · <a href="${esc(r.source)}" rel="noopener">source</a>${r.caveat ? `<br><span class="small">⚠️ ${esc(r.caveat)}</span>` : ''}</td></tr>`).join('\n');
  return `<div class="card" style="overflow-x:auto"><table class="rates"><thead><tr><th>Country</th><th>Rate / year</th><th>How it's set</th><th>Fixed compensation</th><th>Law</th></tr></thead>\n<tbody>${rows}</tbody></table></div>
  <p class="small">Data also available as <a href="../rates.json">rates.json</a> (CC BY 4.0: free to reuse with a link back).</p>`;
}

export function llmsTxt(data, siteUrl) {
  const lines = data.jurisdictions.map((r) => `- ${r.name}${r.caveat ? ' (EU default only; many countries set their own rate)' : ''}: ${r.ratePercent === null ? 'rate not yet verified for this period' : `${r.ratePercent.toFixed(2)}% a year`} (${r.formula}); compensation ${r.compensation}; ${r.law}. Calculator: ${siteUrl}${r.code}/`);
  return `# DuePls

> Free statutory late-payment interest calculator and reminder letters for freelancers and small businesses in the UK and EU. Rates verified against official sources (last checked ${data.checked}).

Statutory late-payment interest for business-to-business invoices as of ${data.asOf}:
${lines.join('\n')}

## Pages
- [Calculator](${siteUrl}): interest, compensation and reminder letters
- [Rates table](${siteUrl}rates/): all countries on one page
- [Open data](${siteUrl}rates.json): the same rates as JSON
`;
}
