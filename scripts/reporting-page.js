// Static HTML for /payment-practices-report/ (behaviour in src/reporting-page.js).
import { PACK_URL, PACK_PRICE } from '../src/config.js';

const GUIDANCE = 'https://www.gov.uk/government/publications/business-payment-practices-and-performance-reporting-requirements/duty-to-report-guidance-to-reporting-on-payment-practices-and-performance';

export const REPORTING_FAQ = [
  ['When is a payment practices report due?', 'Within 30 days of the end of each reporting period. For a period ending 31 December 2026, that is 30 January 2027. A 12-month financial year has two reporting periods of six months each.'],
  ['Who has to report?', 'UK companies and LLPs that exceed at least two of these on their last two balance sheet dates: £54 million turnover, £27 million balance sheet total, 250 employees. Parent companies have separate group thresholds.'],
  ['How is the average time to pay calculated?', 'Add up the days taken for every payment made in the period and divide by the number of payments. Day 1 is the day after you receive the invoice. Invoices you have not paid yet are left out of this figure.'],
  ['What happens if a company reports late?', 'Failing to publish within the 30-day filing period is a criminal offence by the business and every director, punishable by a fine. A director who took all reasonable steps to get the report published on time has a defence.'],
  ['Do weekends and bank holidays count?', 'Yes. The guidance counts calendar days, not working days.'],
];

export function reportingBody(esc) {
  return `<section class="card">
    <h2 style="margin-top:0">1. Reporting period</h2>
    <div class="grid">
      <div><label for="start">First day</label><input id="start" type="date"></div>
      <div><label for="end">Last day</label><input id="end" type="date"></div>
    </div>
    <p id="deadline"></p>
    <h2>2. Your supplier invoices</h2>
    <p>Export a CSV with one line per invoice: date received, date paid, due date and amount. Include every invoice <b>paid</b> in the period and every invoice that <b>fell due</b> in it, paid or not.</p>
    <p><input id="file" type="file" accept=".csv,.txt,text/csv" aria-label="CSV file"></p>
    <p class="small">✓ The file is read in your browser and is not uploaded. · <button type="button" class="link" id="sample">Try it with sample data</button></p>
    <div id="mapping" hidden><p class="small">Check that each column is matched correctly. Dates are read as day/month/year.</p><div class="grid" id="columns"></div></div>
    <p class="err" id="err" role="alert"></p>
  </section>
  <div id="figures" aria-live="polite"></div>
  <section class="card" id="pack" data-url="${esc(PACK_URL)}" hidden>
    <h2 style="margin-top:0">Keep a record behind the numbers: the Filing Pack, ${esc(PACK_PRICE)}</h2>
    <p>An Excel workbook that shows how every figure was reached, invoice by invoice, with a data checks sheet, a director approval record, prompts for the narrative answers and wording for the directors' report. Works offline and can be reused each period.</p>
    <p><a class="btn primary" href="${esc(PACK_URL)}" target="_blank" rel="noopener">Get the Filing Pack (${esc(PACK_PRICE)})</a></p>
  </section>
  <h2>What to leave out, and what to watch for</h2>
  <ul>
    <li><b>Leave out</b> financial services contracts, business rates, invoices fully covered by a credit note and invoices fully offset.</li>
    <li><b>Date received</b> is when the invoice first reached the business, not when it was approved or entered in the system.</li>
    <li><b>Date paid</b> is when the supplier receives the money. Add clearing time for cheques and card payments.</li>
    <li><b>Part payments:</b> if you paid part on time and part late, put each part on its own line.</li>
    <li><b>Already overdue</b> when the period began? It counts in the average when you pay it, but not in the late figures. The tool handles this if the due date is right.</li>
    <li><b>Construction retention figures</b> are not covered here. See the official guidance.</li>
  </ul>
  <p><a href="../guides/payment-practices-report-deadline/">Deadlines by financial year end →</a><br><a href="../guides/directors-report-payment-practices-wording/">Example wording for the directors' report →</a></p>
  <p>Then publish the report on the government's service. You need a Companies House account and your company authentication code, which can take up to 5 working days to arrive by post, and a named director must approve the report.</p>
  <p class="small">Rules from the official <a href="${GUIDANCE}" rel="noopener">GOV.UK guidance</a>, checked 24 December 2026. The calculation is tested against the guidance's own examples. DuePls is independent and not a government service. You are responsible for what you file.</p>
  <script type="module" src="../src/reporting-page.js"></script>`;
}
