// Generates the paid "Late Payment Kit" PDF from the same verified data as the site.
// Usage: npm run kit   → kit/DuePls-Late-Payment-Kit.{html,pdf} (then upload the PDF to Gumroad).
// Needs Playwright; set PLAYWRIGHT_PATH if it isn't resolvable (e.g. /opt/node-tools/node_modules/playwright/index.mjs).
import { writeFileSync, mkdirSync } from 'node:fs';
import { JURISDICTIONS, rateFormula } from '../src/jurisdictions.js';
import { buildLetter, TONE_NAMES } from '../src/core.js';
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright');

mkdirSync(new URL('../kit/', import.meta.url), { recursive: true });
const out = new URL('../kit/DuePls-Late-Payment-Kit', import.meta.url).pathname;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// Evergreen by design: no rates or dates that change every six months, so the PDF never needs re-uploading
// for a rate update. Live figures come from the rates table on the site.
const RATES_URL = 'https://switchinrole-create.github.io/duepls/rates/';

const country = Object.entries(JURISDICTIONS).map(([code, j]) => {
  const rate = '[rate]';
  const vars = { client: '[Client name]', inv: '[Invoice number]', me: '[Your name]', amount: '[Invoice amount]', due: '[Due date]',
    asOf: '[Today]', days: '[X]', law: j.law, rate, daily: '[daily interest]', interest: '[interest]', comp: j.compensation.short.includes(',') ? `[${j.compensation.short}]` : j.compensation.short, total: '[total]' };
  const letters = TONE_NAMES.map((t) => { const l = buildLetter(t, vars); return `<div class="keep"><h3>${t[0].toUpperCase() + t.slice(1)} reminder</h3><pre>Subject: ${esc(l.subject)}\n\n${esc(l.body)}</pre></div>`; }).join('');
  const clause = `Payment terms. Invoices are payable within [30] days of the invoice date by bank transfer to the account shown on the invoice. If any amount is not paid by its due date, [Your business name] is entitled, without further notice, to statutory interest under ${j.law} and to fixed compensation for recovery costs of ${j.compensation.text}, in addition to any other reasonable recovery costs. [Your business name] may pause work on the project while any invoice is more than [14] days overdue.`;
  return `<section class="page"><h2>${esc(j.name)}</h2>
    <p class="facts"><b>Law:</b> ${esc(j.law)}<br><b>Statutory rate:</b> ${esc(rateFormula(j))}${j.mode === 'fixed' ? ', fixed on the day the debt became overdue' : ', updated every 1 January and 1 July'}<br><b>Compensation:</b> ${esc(j.compensation.text)}${j.caveat ? `<br><b>Note:</b> ${esc(j.caveat)}` : ''}</p>
    <div class="keep"><h3>Contract clause (add to your terms before you start work)</h3><pre>${esc(clause)}</pre></div>${letters}</section>`;
}).join('');

const html = `<!doctype html><html><head><meta charset="utf-8"><title>DuePls Late Payment Kit</title><style>
body{font:11pt/1.5 -apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1c1c1a;margin:0}
.page{page-break-before:always;padding:0}h1{font-size:28pt;margin:0 0 8pt;color:#0f766e}h2{font-size:18pt;color:#0f766e;border-bottom:2px solid #0f766e;padding-bottom:4pt}
h3{font-size:12pt;margin:14pt 0 4pt}pre{white-space:pre-wrap;font:9.5pt/1.45 Menlo,Consolas,monospace;background:#f4f4ef;border:1px solid #e4e4de;border-radius:6pt;padding:9pt;margin:0;page-break-inside:avoid}
.keep{page-break-inside:avoid;break-inside:avoid}.facts{background:#ecfdf5;border-left:4px solid #0f766e;padding:8pt 10pt}ol li{margin-bottom:6pt}.small{font-size:9pt;color:#6b6b66}
.cover{display:flex;flex-direction:column;justify-content:center;min-height:240mm}
</style></head><body>
<section class="cover"><h1>The Late Payment Kit</h1><p style="font-size:14pt">Get paid on time, and get paid interest when you're not.<br>${Object.values(JURISDICTIONS).map((j) => j.name.replace('Other EU country', 'rest of the EU')).join(' · ')}</p>
<p class="small">By DuePls · current rates, always up to date: ${RATES_URL} · free calculator: https://switchinrole-create.github.io/duepls/</p></section>
<section class="page"><h2>How to use this kit</h2><ol>
<li><b>Before the work starts:</b> paste the contract clause for your country into your terms or proposal. The client then knows from the start that late payment has a cost.</li>
<li><b>Day 0 (due date):</b> nothing has arrived? Check your bank, then check the invoice went to the right person (accounts payable, not only your contact).</li>
<li><b>Day 3:</b> send the <b>friendly</b> reminder. Most late payments are admin slips, not bad faith.</li>
<li><b>Day 14:</b> send the <b>firm</b> reminder with exact interest and compensation. Work out the figures with the free calculator.</li>
<li><b>Day 30:</b> send the <b>final notice</b>. Consider pausing work if your contract allows it.</li>
<li><b>After the final notice:</b> use your country's small-claims or payment-order procedure (for example, UK Money Claim Online, the German Mahnverfahren, or the EU-wide European Payment Order for cross-border debts). Get local advice for large amounts.</li>
</ol>
<h3>Rules that make it work</h3><ol><li>Statutory interest applies to <b>business-to-business</b> debts only, not consumers.</li><li>Use the invoice total <b>including VAT</b>.</li><li>Keep every reminder in writing, by email. It's your evidence.</li><li>Stay polite and factual; cite the law, don't threaten.</li></ol>
<p class="small">General information, not legal advice. A rate agreed in your contract can replace the statutory rate. For the [rate] and exact amounts, use the live rates table (${RATES_URL}) or the free calculator. They are updated every January and July. If the law itself changes, check the site before you use a letter.</p></section>
${country}</body></html>`;

writeFileSync(`${out}.html`, html);
const b = await chromium.launch(); const p = await b.newPage();
await p.setContent(html, { waitUntil: 'load' });
await p.pdf({ path: `${out}.pdf`, format: 'A4', margin: { top: '18mm', bottom: '18mm', left: '16mm', right: '16mm' }, printBackground: true,
  displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888">DuePls Late Payment Kit · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' });
await b.close();
console.log('ok');
