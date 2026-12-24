// Builds the static site into dist/: calculator pages per jurisdiction, letter templates, the rates table
// and open data, and (when PAYERS_CSV points at the UK register export) one page per reporting company.
// Usage: SITE_URL=https://example.com/ PAYERS_CSV=/tmp/payers.csv node scripts/build.js
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { JURISDICTIONS, rateFormula, RATES_CHECKED } from '../src/jurisdictions.js';
import { statutoryRateOn, buildLetter, TONE_NAMES, calculate, formatMoney } from '../src/core.js';
import { KIT_URL, KIT_PRICE, INDEXNOW_KEY } from '../src/config.js';
import { ratesData, ratesTable, rateChangeTable, llmsTxt } from './rates.js';
import { loadCompanies, companyBody, displayName, ATTRIBUTION, SOURCE_URL, earnsBadge, badgeSvg, badgeSection, reportStats, reportBody, BADGE_RULE, directoryKey, similarPayers, retentionStats, retentionBody } from './payers.js';
import { legalBody } from './legal.js';
import { LOCAL_LETTERS } from './i18n.js';
import { breadcrumbJsonLd, datasetJsonLd, faqJsonLd, webAppJsonLd } from './jsonld.js';
import { nextStepsBody } from './next-steps-page.js';
import { aboutBody } from './about.js';
import { termsBody } from './terms-page.js';
import { reportingBody, REPORTING_FAQ } from './reporting-page.js';
import { guides } from './guides.js';
import { filingDeadlineRows } from './deadlines.js';

const SITE_URL = (process.env.SITE_URL || 'https://switchinrole-create.github.io/duepls/').replace(/\/?$/, '/');
const OUT = new URL('../dist/', import.meta.url);
const readSite = (f) => readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');
const template = readSite('template.html');
const pageTemplate = readSite('page.html');
const today = new Date().toISOString().slice(0, 10);

const FILL_CTA = '<p><a class="btn primary" href="../">Fill in your figures automatically →</a></p>';
const rateToday = (j) => statutoryRateOn(j, today);

/** True, current example for headlines: what a 45-days-late invoice earns in interest + compensation. */
function hookExample(j, amount) {
  try {
    const due = new Date(Date.parse(`${today}T00:00:00Z`) - 45 * 86_400_000).toISOString().slice(0, 10);
    const r = calculate({ amount, dueDate: due, asOf: today, jurisdiction: j });
    const m = (n) => formatMoney(n, j.currency);
    const whole = new Intl.NumberFormat('en', { style: 'currency', currency: j.currency, maximumFractionDigits: 0 }).format(amount);
    return `Example: a ${whole} invoice paid 45 days late in ${({ uk: 'the UK', nl: 'the Netherlands', eu: 'the EU' })[Object.keys(JURISDICTIONS).find((k) => JURISDICTIONS[k] === j)] ?? j.name} = ${m(r.interest + r.compensation)} extra you can legally claim.`;
  } catch {
    return '';
  }
}

/** Writes `html` to dist/<relPath> (e.g. "uk/index.html"), creating folders as needed. */
function writePage(relPath, html) {
  const file = new URL(relPath, OUT);
  mkdirSync(new URL('./', file), { recursive: true });
  writeFileSync(file, html);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function countryCopy(code, j) {
  const rate = rateToday(j); // null when the table isn't updated yet: omit the figure rather than guess
  const rateText = rate === null ? '' : ` Statutory rate today: ${rate.toFixed(2)}% a year.`;
  return {
    title: `Late Payment Interest Calculator: ${j.name} | DuePls`,
    description: `Free calculator for late business invoices in ${j.name}: statutory interest plus ${j.compensation.short} compensation under ${j.law}.${rateText} Then send a reminder letter that cites the law.`,
    h1: `Late payment interest calculator: ${j.name}`,
    lede: `${hookExample(j, j.currency === 'GBP' ? 2000 : 2500)} Find your number below, then send a reminder that cites the law.`.trim(),
  };
}

const GLOBAL = {
  title: 'DuePls · Late Payment Interest Calculator for Freelancers',
  description: 'Free late payment interest calculator for freelancers in the UK and EU. Work out statutory interest and fixed compensation, then generate a reminder letter that cites the law.',
  h1: 'Late client? You\'re owed more than the invoice.',
  lede: 'The law adds interest and fixed compensation to every late business invoice in the UK and EU, even if your contract says nothing.',
};

function faqFor(code, j) {
  if (!j) {
    return [
      ['Can I charge interest on a late invoice?', 'In the UK and every EU country, yes, for business-to-business invoices. The law adds statutory interest and fixed compensation automatically, even if your contract does not mention them.'],
      ['Does this apply to consumers?', 'No. These rules cover debts between businesses, including freelancers and sole traders invoicing companies.'],
      ['Will charging interest damage the client relationship?', 'Start with a friendly reminder. Mention statutory interest in the firm reminder only if payment still does not arrive. Citing the law shows the client you know your rights.'],
    ];
  }
  const place = { uk: 'the UK', nl: 'the Netherlands', eu: 'your EU country' }[code] ?? j.name;
  const rate = rateToday(j) === null ? 'the reference rate' : `${rateToday(j).toFixed(2)}%`;
  const comp = `${j.compensation.text}, plus reasonable recovery costs above that`;
  return [
    [`Can I charge interest on a late invoice in ${place}?`, `Yes, if your client is a business. ${j.law} gives you statutory interest and fixed compensation automatically, even if your contract is silent. A rate agreed in the contract can replace the statutory one.`],
    [`What is the late payment interest rate in ${place}?`, `For debts late today it is ${rate} a year (${rateFormula(j)}). ${j.mode === 'fixed' ? 'The rate in force on the day the debt became overdue applies for its whole life.' : 'The reference rate is updated every 1 January and 1 July, and each period uses its own rate.'}`],
    [`How much compensation can I claim in ${place}?`, `${comp}.`],
  ];
}

function faqHtml(items) {
  return `<h2>Frequently asked questions</h2>\n${items.map(([q, a]) => `  <h3>${esc(q)}</h3>\n  <p>${esc(a)}</p>`).join('\n')}`;
}

function fill(tpl, vars, raw) {
  raw = { head: '', ...raw }; // optional slots
  vars = { lang: 'en', ogimage: `${SITE_URL}og.png`, kitprice: KIT_PRICE, ...vars };
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (k in raw) return raw[k];
    if (!(k in vars)) throw new Error(`Missing template var: ${k}`);
    return esc(vars[k]);
  });
}

function letterPage(code, j) {
  const rate = rateToday(j) === null ? '[rate]' : rateToday(j).toFixed(2);
  const vars = {
    client: '[Client name]', inv: '[Invoice number]', me: '[Your name]', amount: '[Invoice amount]',
    due: '[Due date]', asOf: '[Today\'s date]', days: '[X]', law: j.law, rate, daily: '[daily interest]',
    interest: '[interest]', comp: j.compensation.short.includes(',') ? `[${j.compensation.short}]` : j.compensation.short, total: '[total]',
  };
  const letters = TONE_NAMES.map((tone, i) => {
    const { subject, body } = buildLetter(tone, vars);
    const when = ['when the invoice is a few days late', 'after one to two weeks', 'when earlier reminders have been ignored'][i];
    return `<section class="card"><h2 style="margin-top:0">${i + 1}. ${tone[0].toUpperCase() + tone.slice(1)} reminder</h2>`
      + `<p class="small">Send ${when}.</p><pre class="letter">Subject: ${esc(subject)}\n\n${esc(body)}</pre></section>`;
  }).join('\n  ');
  const nav = `Other countries: ${Object.entries(JURISDICTIONS).map(([c, x]) => `<a href="../../${c}/late-payment-letter/">${esc(x.name)}</a>`).join(' · ')}`;
  const vars2 = {
    title: `Late Payment Letter Template: ${j.name} (3 free reminders) | DuePls`,
    description: `Free late payment reminder letters for ${j.name}: friendly, firm and final notice, citing ${j.law} with the current statutory interest rate.`,
    h1: `Late payment letter templates: ${j.name}`,
    intro: `Three escalating reminders for business clients who pay late. The firm and final letters cite ${j.law}. Copy one and replace the [brackets], or use the calculator to fill in the exact interest and compensation.`,
    canonical: `${SITE_URL}${code}/late-payment-letter/`, base: '../../', crumb: 'late payment letter templates',
  };
  const nextSteps = '<p class="card">Final notice ignored? <a href="../../next-steps/">Small claims and payment orders: what to do next →</a></p>';
  const local = LOCAL_LETTERS[code];
  const localLink = local ? `<p class="card">${esc(local.h1.split(':')[0])}? <a href="../${local.slug}/" hreflang="${local.lang}">${esc(local.title.split(':')[0])} →</a></p>` : '';
  return fill(pageTemplate, vars2, {
    letters: localLink + letters + nextSteps, nav, kit: kitCard(), cta: FILL_CTA,
    head: local ? hreflangLinks(code, local) : '',
  });
}

/** hreflang alternates between a country's English letter page and its local-language version. */
function hreflangLinks(code, local) {
  return `<link rel="alternate" hreflang="en" href="${SITE_URL}${code}/late-payment-letter/">\n<link rel="alternate" hreflang="${local.lang}" href="${SITE_URL}${code}/${local.slug}/">`;
}

/** Local-language letter page (e.g. /de/mahnung-vorlage/). */
function localLetterPage(code, j, L) {
  const r = statutoryRateOn(j, today);
  const rate = r === null ? '[…]' : r.toLocaleString(L.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const withRate = (s) => s.replaceAll('{rate}', rate);
  const letters = L.letters.map(([name, subject, body], i) => `<section class="card"><h2 style="margin-top:0">${i + 1}. ${esc(name)}</h2>`
    + `<p class="small">${esc(L.when[i])}</p><pre class="letter">${esc(withRate(subject))}\n\n${esc(withRate(body))}</pre></section>`).join('\n  ');
  return fill(pageTemplate, {
    lang: L.lang, title: L.title, description: L.description, h1: L.h1, intro: withRate(L.intro),
    canonical: `${SITE_URL}${code}/${L.slug}/`, base: '../../', crumb: L.h1.split(':')[0],
  }, {
    letters: `${letters}\n  <p class="small">${esc(L.disclaimer)}</p>`, nav: `<a href="../late-payment-letter/" hreflang="en">English version</a>`,
    kit: '', cta: `<p><a class="btn primary" href="../">${esc(L.cta)}</a></p>`, head: hreflangLinks(code, L),
  });
}

function kitCard() {
  return KIT_URL ? `<section class="card"><h2 style="margin-top:0">Want it all in one document, plus contract clauses?</h2>`
    + `<p>The Late Payment Kit (${KIT_PRICE} PDF) covers the UK, Ireland, Germany, Austria, Belgium, France, the Netherlands, Spain, Italy and the general EU rules: a contract clause per country that makes clients agree to late-payment interest before work starts, the reminder letters, and a day-by-day plan from the due date to small claims. Instant download via Gumroad; refund if it's defective or not as described.</p>`
    + `<p><a class="btn primary" href="${esc(KIT_URL)}" target="_blank" rel="noopener">Get the kit: ${KIT_PRICE}</a></p></section>` : '';
}

function ratesPage(data) {
  const nav = `Calculators by country: ${Object.entries(JURISDICTIONS).map(([c, x]) => `<a href="../${c}/">${esc(x.name)}</a>`).join(' · ')}`;
  return fill(pageTemplate, {
    title: `Late Payment Interest Rates ${today.slice(0, 4)}: UK & EU Table | DuePls`,
    description: `Statutory late-payment interest rates for business invoices in ${data.jurisdictions.length} countries, with the law, the formula and the fixed compensation. Verified against official sources.`,
    h1: 'Late payment interest rates: UK & EU',
    intro: `Statutory interest you can charge business clients who pay late, as of ${today}. Each rate links to its official source; the table is checked every January and July.`,
    canonical: `${SITE_URL}rates/`, base: '../', crumb: 'rates table',
  }, {
    letters: ratesTable(data, esc), nav, kit: kitCard(), cta: FILL_CTA,
    head: datasetJsonLd({
      name: 'Statutory late payment interest rates, UK and EU',
      description: `Statutory interest rates and fixed compensation for late business-to-business payments in ${data.jurisdictions.length} jurisdictions, with legal basis and official source for each.`,
      url: `${SITE_URL}rates/`, license: 'https://creativecommons.org/licenses/by/4.0/',
      files: [[`${SITE_URL}rates.json`, 'application/json']], temporalCoverage: today.slice(0, 4), siteUrl: SITE_URL, today,
    }).replace('"spatialCoverage":"United Kingdom"', '"spatialCoverage":"United Kingdom and European Union"'),
  });
}

/** Writes /payers/ pages from the UK register CSV; returns their URLs. */
function buildPayers(csvText) {
  const since = new Date(Date.parse(today) - 548 * 86_400_000).toISOString().slice(0, 10); // ~18 months
  const companies = loadCompanies(csvText, { today, since });
  const urls = [`${SITE_URL}payers/`];
  const byPlausibleDays = companies.filter((c) => c.plausible).sort((a, b) => a.reports[0].avgDays - b.reports[0].avgDays || a.name.localeCompare(b.name));
  const similarHtml = (c) => {
    const sim = similarPayers(byPlausibleDays, c);
    return sim.length ? `<h2>Companies with similar payment times</h2><ul>${sim.map((s) => `<li><a href="../${s.number}/">${esc(displayName(s))}</a> · ${s.reports[0].avgDays} days</li>`).join('')}</ul>` : '';
  };
  for (const c of companies) {
    const name = displayName(c);
    writePage(`payers/${c.number}/index.html`, fill(pageTemplate, {
      title: c.plausible ? `Does ${name} pay on time? ${c.reports[0].avgDays} days on average | DuePls` : `Does ${name} pay on time? Payment practices | DuePls`,
      description: `${name}: payment times reported to the UK government (${c.reports[0].end}). See invoices paid late, payment terms and history, then work out interest you're owed.`,
      h1: `Does ${name} pay its suppliers on time?`,
      intro: 'Payment data the company reported to the UK government, with what you can claim if they pay you late.',
      canonical: `${SITE_URL}payers/${c.number}/`, base: '../../',
    }, {
      crumb: '<a href="../">UK company payment times</a>', kit: '', cta: '', nav: '<a href="../">Search all companies</a>',
      head: breadcrumbJsonLd([['DuePls', SITE_URL], ['UK company payment times', `${SITE_URL}payers/`], [name, `${SITE_URL}payers/${c.number}/`]]),
      letters: (earnsBadge(c) ? badgeSection(c, esc, `${SITE_URL}payers/${c.number}/`) : '')
        + companyBody(c, esc, { calculatorHref: '../../uk/', kitCard: kitCard(), reportingHref: '../../payment-practices-report/', today }) + similarHtml(c),
    }));
    if (earnsBadge(c)) writePage(`payers/${c.number}/badge.svg`, badgeSvg(c));
    urls.push([`${SITE_URL}payers/${c.number}/`, c.reports[0].end]);
  }
  writePage('payers/index.json', JSON.stringify(companies.map((c) => [c.number, displayName(c), c.plausible ? c.reports[0].avgDays : null])));
  const byDays = companies.filter((c) => c.plausible).sort((a, b) => b.reports[0].avgDays - a.reports[0].avgDays);
  const groups = new Map();
  for (const c of companies) {
    const k = directoryKey(c);
    groups.set(k, [...(groups.get(k) ?? []), c]);
  }
  const keys = [...groups.keys()].sort((a, b) => (a === '0-9') - (b === '0-9') || a.localeCompare(b));
  const azNav = (prefix) => keys.map((k) => `<a href="${prefix}${k.toLowerCase()}/">${k}</a>`).join(' · ');
  for (const k of keys) {
    const cs = groups.get(k);
    writePage(`payers/browse/${k.toLowerCase()}/index.html`, fill(pageTemplate, {
      title: `UK company payment times: ${k} (${cs.length} companies) | DuePls`,
      description: `How fast ${cs.length} large UK companies starting with ${k} pay their suppliers, from their reports to the UK government.`,
      h1: `Company payment times: ${k}`,
      intro: `${cs.length} large UK companies, with the average days each reported taking to pay suppliers.`,
      canonical: `${SITE_URL}payers/browse/${k.toLowerCase()}/`, base: '../../../',
    }, {
      crumb: '<a href="../../">UK company payment times</a>', kit: '', cta: '', nav: `Browse: ${azNav('../')}`,
      letters: `<ul>${cs.map((c) => `<li><a href="../../${c.number}/">${esc(displayName(c))}</a> · ${c.plausible ? `${c.reports[0].avgDays} days` : 'see report'}</li>`).join('')}</ul>`,
    }));
    urls.push(`${SITE_URL}payers/browse/${k.toLowerCase()}/`);
  }
  const csvCell = (v) => (v === null || v === undefined ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const csvRows = companies.map((c) => {
    const r = c.reports[0];
    return [c.number, c.name, r.start, r.end, r.avgDays, r.within30, r.over60, r.lateVsTerms, r.maxTerms, c.plausible, earnsBadge(c), r.url].map(csvCell).join(',');
  });
  writePage('payers/payers.csv', `company_number,company_name,period_start,period_end,average_days_to_pay,pct_paid_within_30_days,pct_paid_after_60_days,pct_not_paid_within_terms,max_contractual_days,plausible_average,pays_on_time_badge,source_report_url\n${csvRows.join('\n')}\n`);
  const month = new Date(`${today}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const stats = reportStats(companies);
  writePage('payers/report/index.html', fill(pageTemplate, {
    title: `How fast do UK companies pay suppliers? ${month} report | DuePls`,
    description: `Median ${stats.median} days. Payment times of ${stats.count.toLocaleString('en')} large UK companies from government data: distribution, biggest improvers and slowdowns.`,
    h1: `UK payment times report: ${month}`,
    intro: `How quickly ${stats.count.toLocaleString('en')} large UK companies pay their suppliers, from their reports to the UK government, and who changed most since their previous report.`,
    canonical: `${SITE_URL}payers/report/`, base: '../../',
  }, {
    crumb: '<a href="../">UK company payment times</a>', nav: '<a href="../">Search all companies</a>', kit: '', cta: '',
    letters: `${reportBody(stats, esc, month)}\n  <p><a class="btn" href="../payers.csv">Download the data (CSV, ${stats.count.toLocaleString('en')}+ companies)</a></p>`,
    head: datasetJsonLd({
      name: 'UK large company supplier payment times (latest report per company)',
      description: `Latest reported average time to pay suppliers, share of invoices paid within 30 days, after 60 days and outside agreed terms, for ${companies.length.toLocaleString('en')} large UK companies. Derived from the UK Government payment practices register; implausible values flagged.`,
      url: `${SITE_URL}payers/report/`, license: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
      files: [[`${SITE_URL}payers/payers.csv`, 'text/csv']], temporalCoverage: `${since}/${today}`, siteUrl: SITE_URL, today,
    }),
  }));
  urls.push(`${SITE_URL}payers/report/`);
  const retention = retentionStats(companies);
  if (retention.total > 0) {
    writePage('payers/retentions/index.html', fill(pageTemplate, {
      title: 'Construction retentions: which large UK companies still use them | DuePls',
      description: `${retention.using.length.toLocaleString('en')} of ${retention.total.toLocaleString('en')} large UK companies with construction contracts report using retention clauses, ahead of a proposed ban. Check a company by name.`,
      h1: 'Construction retentions: who still uses them?',
      intro: `${retention.using.length.toLocaleString('en')} of ${retention.total.toLocaleString('en')} large UK companies with construction contracts say those contracts include retention clauses, according to their latest reports to the government.`,
      canonical: `${SITE_URL}payers/retentions/`, base: '../../',
    }, {
      crumb: '<a href="../">UK company payment times</a>', kit: kitCard(), cta: '<p><a class="btn primary" href="../../guides/unpaid-retention-letter-uk/">Owed retention? Get the letter →</a></p>', letters: retentionBody(retention, esc),
      nav: '<a href="../">Search all companies</a> · <a href="../report/">Payment times report</a> · <a href="../../uk/">Work out interest on a late invoice</a>',
    }));
    urls.push(`${SITE_URL}payers/retentions/`);
  }
  const list = (cs) => `<ol>${cs.map((c) => `<li><a href="${c.number}/">${esc(displayName(c))}</a> · ${c.reports[0].avgDays} days</li>`).join('')}</ol>`;
  writePage('payers/index.html', fill(pageTemplate, {
    title: `How long do UK companies take to pay suppliers? Search ${companies.length.toLocaleString('en')} | DuePls`,
    description: `Search the payment times ${companies.length.toLocaleString('en')} large UK companies reported to the government: average days to pay, invoices paid late and payment terms.`,
    h1: 'Does your client pay on time?',
    intro: `Large UK companies must report how fast they pay suppliers. The median takes ${stats.median} days, and only ${stats.within30}% pay within 30 days on average. Search ${companies.length.toLocaleString('en')} of them before you take on work, or check what you can claim if one pays you late.`,
    canonical: `${SITE_URL}payers/`, base: '../', crumb: 'UK company payment times',
  }, {
    letters: `<p><a class="btn primary" href="report/">Read the ${month} payment times report →</a>${retention.total > 0 ? ' <a class="btn" href="retentions/">Construction retentions: who uses them</a>' : ''}</p>
  <p class="small">Browse all companies: ${azNav('browse/')}</p>
  <section class="card"><label for="q">Company name</label><input id="q" type="search" placeholder="e.g. Tesco" autocomplete="off"><ul id="results"></ul></section>
  <p class="small">✓ ${stats.badges.toLocaleString('en')} companies meet the "pays on time" standard (${BADGE_RULE}).</p>
  <h2>Slowest reported payers</h2>${list(byDays.slice(0, 25))}
  <h2>Fastest reported payers</h2>${list(byDays.slice(-25).reverse())}
  <p class="small">${ATTRIBUTION} <a href="${SOURCE_URL}" rel="noopener">Source</a>. Figures are as reported by each company for its latest period.</p>
  <script type="module" src="../src/payers-search.js"></script>`,
    nav: '<a href="../payment-practices-report/">Preparing your own report? Free calculator</a>', kit: kitCard(), cta: '',
  }));
  return urls;
}

function render(copy, { country, base, path, faq }) {
  const nav = Object.entries(JURISDICTIONS)
    .map(([c, j]) => `<a href="${base}${c}/">${esc(j.name)}</a>`).join(' · ');
  const embed = `<iframe src="${SITE_URL}embed/?c=${country}" title="Late payment interest calculator" width="100%" height="230" style="border:1px solid #e4e4de;border-radius:8px" loading="lazy"></iframe>\n<p style="font-size:12px">Calculator by <a href="${SITE_URL}${path}">DuePls late payment interest calculator</a></p>`;
  const letterLink = path ? 'late-payment-letter/' : 'uk/late-payment-letter/';
  const { pending, caveat } = JURISDICTIONS[country] ?? {};
  const newRates = `<p class="card small"><a href="${base}guides/late-payment-interest-rates-2027/">New statutory rates from 1 January 2027: old and new by country →</a></p>`;
  const notice = newRates + (!path ? ''
    : pending ? `<p class="card small">${esc(pending.text)} <a href="${esc(pending.source)}" rel="noopener">House of Lords Library</a></p>`
    : caveat ? `<p class="card small">⚠️ ${esc(caveat)}</p>` : '');
  const appld = webAppJsonLd({ name: copy.h1, url: SITE_URL + path, description: copy.description });
  const raw = { nav, letterLink, notice, appld, faq: faqHtml(faq), jsonld: faqJsonLd(faq), embed: esc(embed) };
  return fill(template, { ...copy, country, base, canonical: SITE_URL + path, checked: RATES_CHECKED }, raw);
}

/** Pages rebuilt from weekly data change every build; the rest change when rates are re-checked. */
const lastmodFor = (url) => (url.includes('/payers/') ? today : RATES_CHECKED);

export function build({ payersCsv = process.env.PAYERS_CSV } = {}) {
  let companyCount = 0;
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  cpSync(new URL('../src/', import.meta.url), new URL('src/', OUT), { recursive: true });
  writeFileSync(new URL('index.html', OUT), render({ ...GLOBAL, lede: `${GLOBAL.lede} ${hookExample(JURISDICTIONS.de, 2500)}`.trim() }, { country: 'uk', base: '', path: '', faq: faqFor() }));
  cpSync(new URL('../site/style.css', import.meta.url), new URL('style.css', OUT));
  cpSync(new URL('../site/og.png', import.meta.url), new URL('og.png', OUT));
  writePage('embed/index.html', readSite('embed.html'));
  const urls = [SITE_URL];
  for (const [code, j] of Object.entries(JURISDICTIONS)) {
    writePage(`${code}/index.html`, render(countryCopy(code, j), { country: code, base: '../', path: `${code}/`, faq: faqFor(code, j) }));
    writePage(`${code}/late-payment-letter/index.html`, letterPage(code, j));
    if (LOCAL_LETTERS[code]) {
      writePage(`${code}/${LOCAL_LETTERS[code].slug}/index.html`, localLetterPage(code, j, LOCAL_LETTERS[code]));
      urls.push(`${SITE_URL}${code}/${LOCAL_LETTERS[code].slug}/`);
    }
    urls.push(`${SITE_URL}${code}/`, `${SITE_URL}${code}/late-payment-letter/`);
  }
  if (payersCsv && existsSync(payersCsv)) {
    const payerUrls = buildPayers(readFileSync(payersCsv, 'utf8'));
    companyCount = payerUrls.filter((u) => Array.isArray(u)).length;
    urls.push(...payerUrls);
  }
  const data = ratesData(today);
  writePage('rates/index.html', ratesPage(data));
  const opts = (extra) => [...Object.entries(JURISDICTIONS).map(([c, x]) => [c, x.name]), ...extra]
    .map(([v, label]) => `<option value="${v}">${esc(label)}</option>`).join('');
  writePage('next-steps/index.html', fill(pageTemplate, {
    title: 'Client still won\'t pay? Small claims and payment orders in the UK and EU | DuePls',
    description: 'What to do when a business client ignores your final notice: European Small Claims (up to €5,000), the European Payment Order, and national procedures in the UK, Germany, France and more.',
    h1: 'They still won\'t pay. What next?',
    intro: 'Most late invoices are paid after a firm reminder. If yours isn\'t, there are official procedures, including cheap EU-wide ones most freelancers never hear about. Answer four questions to see which fit.',
    canonical: `${SITE_URL}next-steps/`, base: '../', crumb: 'next steps',
  }, {
    letters: nextStepsBody(opts),
    nav: '', kit: kitCard(), cta: '',
  }));
  urls.push(`${SITE_URL}next-steps/`);
  const pct = (j) => (rateToday(j) === null ? 'the current statutory rate' : `${rateToday(j).toFixed(2)}%`);
  const pctOn = (code, day) => `${statutoryRateOn(JURISDICTIONS[code], day).toFixed(2)}%`;
  const [OLD, NEW] = ['2026-12-31', '2027-01-01'];
  const guideList = guides({
    uk2026: pctOn('uk', OLD), uk2027: pctOn('uk', NEW), de2026: pctOn('de', OLD), de2027: pctOn('de', NEW),
    fr2027: pctOn('fr', NEW), eu2027: pctOn('eu', NEW), changeTable: rateChangeTable(OLD, NEW, esc),
    deadlineRows: filingDeadlineRows(today),
    ukRate: pct(JURISDICTIONS.uk), deRate: pct(JURISDICTIONS.de), euRate: pct(JURISDICTIONS.eu),
    ukRetentionExample: hookExample(JURISDICTIONS.uk, 5000),
    ukExample: hookExample(JURISDICTIONS.uk, 2000), deExample: hookExample(JURISDICTIONS.de, 2500),
  });
  for (const g of guideList) {
    const body = g.sections.map(([h, html]) => `<h2>${esc(h)}</h2>\n  ${html}`).join('\n  ')
      + `\n  ${faqHtml(g.faq)}\n  <section class="card"><h2 style="margin-top:0">Free tools</h2><ul>${g.links.map(([t, href]) => `<li><a href="${href}">${esc(t)}</a></li>`).join('')}</ul></section>`
      + '\n  <p class="small">General information, not legal advice. Rates update every 1 January and 1 July and this guide updates with them.</p>';
    writePage(`guides/${g.slug}/index.html`, fill(pageTemplate, {
      title: `${g.title} | DuePls`, description: g.description, h1: g.title, intro: g.intro,
      canonical: `${SITE_URL}guides/${g.slug}/`, base: '../../',
    }, {
      crumb: '<a href="../">guides</a>', letters: body, nav: '<a href="../">All guides</a>', kit: g.audience === 'payer' ? '' : kitCard(), cta: '',
      head: faqJsonLd(g.faq) + breadcrumbJsonLd([['DuePls', SITE_URL], ['Guides', `${SITE_URL}guides/`], [g.title, `${SITE_URL}guides/${g.slug}/`]]),
    }));
    urls.push(`${SITE_URL}guides/${g.slug}/`);
  }
  writePage('guides/index.html', fill(pageTemplate, {
    title: 'Late payment guides for freelancers and small businesses (UK & EU) | DuePls',
    description: 'Plain-English guides: charging interest on late invoices, the £40/€40 compensation, German Verzugszinsen, what to do when a client won\'t pay, and late fees vs statutory interest.',
    h1: 'Late payment guides', intro: 'Straight answers to the questions people ask when a client pays late.',
    canonical: `${SITE_URL}guides/`, base: '../', crumb: 'guides',
  }, {
    letters: `<ul>${guideList.map((g) => `<li><a href="${g.slug}/">${esc(g.title)}</a><br><span class="small">${esc(g.description)}</span></li>`).join('')}</ul>`,
    nav: '', kit: '', cta: '',
  }));
  urls.push(`${SITE_URL}guides/`);
  writePage('payment-terms/index.html', fill(pageTemplate, {
    title: 'Maximum payment terms by country: UK, EU, France, Germany, Spain | DuePls',
    description: 'How long a business client can legally take to pay: default terms, 60-day caps and what you can agree, in the UK, the EU, France, Germany and Spain. Plus how to protect yourself before you start.',
    h1: 'How long can a client legally take to pay?',
    intro: 'The default term when nothing is agreed, the maximum you can agree, and four steps that prevent late payment before you start work.',
    canonical: `${SITE_URL}payment-terms/`, base: '../', crumb: 'payment terms',
  }, { letters: termsBody(esc), nav: '', kit: kitCard(), cta: '' }));
  urls.push(`${SITE_URL}payment-terms/`);
  writePage('payment-practices-report/index.html', fill(pageTemplate, {
    title: 'Payment practices report calculator (UK, free) | DuePls',
    description: 'Work out the figures for your UK payment practices report from a CSV of invoices: average time to pay, 30/60-day bands, late payments and disputes. Nothing is uploaded.',
    h1: 'Payment practices report calculator',
    intro: 'Large UK companies must publish how they pay suppliers twice a year. Turn an invoice export into the figures the government service asks for.',
    canonical: `${SITE_URL}payment-practices-report/`, base: '../', crumb: 'payment practices report',
  }, {
    letters: `${reportingBody(esc)}\n  ${faqHtml(REPORTING_FAQ)}`,
    nav: '<a href="../payers/report/">How fast other large UK companies pay</a> · <a href="../payers/">Search published reports</a>',
    kit: '', cta: '', head: faqJsonLd(REPORTING_FAQ),
  }));
  urls.push(`${SITE_URL}payment-practices-report/`);
  writePage('about/index.html', fill(pageTemplate, {
    title: 'About DuePls: who runs it and how the numbers are verified',
    description: 'DuePls is a small independent, open-source project. How statutory rates are verified against official sources, tested, and corrected.',
    h1: 'About DuePls', intro: 'Free tools so people who did the work get paid on time.',
    canonical: `${SITE_URL}about/`, base: '../', crumb: 'about',
  }, {
    letters: aboutBody({
      checked: RATES_CHECKED,
      jurisdictions: `Statutory late-payment rules for ${Object.values(JURISDICTIONS).map((x) => x.name.replace('Other EU country', 'the general EU rules')).join(', ')}`,
      companies: companyCount ? `${companyCount.toLocaleString('en')} large UK companies` : 'large UK companies',
    }),
    nav: '', kit: '', cta: '',
  }));
  urls.push(`${SITE_URL}about/`);
  writePage('legal/index.html', fill(pageTemplate, {
    title: 'Privacy, terms and corrections | DuePls',
    description: 'How DuePls handles data (it collects none in the calculator), its terms of use, data sources and how to request a correction.',
    h1: 'Privacy, terms and corrections', intro: 'Plain-language rules for using DuePls.',
    canonical: `${SITE_URL}legal/`, base: '../', crumb: 'legal',
  }, { letters: legalBody(today), nav: '', kit: '', cta: '' }));
  urls.push(`${SITE_URL}legal/`);
  writeFileSync(new URL('rates.json', OUT), `${JSON.stringify(data, null, 2)}\n`);
  writeFileSync(new URL('llms.txt', OUT), llmsTxt(data, SITE_URL));
  urls.push(`${SITE_URL}rates/`);
  writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => {
      const [loc, lastmod] = Array.isArray(u) ? u : [u, lastmodFor(u)];
      return `  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`;
    }).join('\n')}\n</urlset>\n`);
  writeFileSync(new URL(`${INDEXNOW_KEY}.txt`, OUT), INDEXNOW_KEY);
  writeFileSync(new URL('robots.txt', OUT), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
  return urls.length;
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(`Built ${build()} pages into dist/`);
