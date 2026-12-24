import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../scripts/build.js';
import { JURISDICTIONS } from '../src/jurisdictions.js';

test('build emits a page per jurisdiction with no unfilled placeholders', async () => {
  const { LOCAL_LETTERS } = await import('../scripts/i18n.js');
  assert.equal(build(), Object.keys(JURISDICTIONS).length * 2 + 8 + 8 + Object.keys(LOCAL_LETTERS).length); // + home, rates, legal, next-steps, about, payment-terms, payment-practices-report, guides index + 8 guides + local letters
  for (const code of ['', ...Object.keys(JURISDICTIONS).map((c) => `${c}/`)]) {
    const html = readFileSync(new URL(`../dist/${code}index.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /\{\{\w+\}\}/, code);
    assert.match(html, /<link rel="canonical"/);
    assert.match(html, /<link rel="icon"/);
    const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    assert.equal(JSON.parse(ld[1])['@type'], 'FAQPage', code);
    assert.match(html, /embed\/\?c=/, code);
  }
});

test('embed widget is built and not indexed', () => {
  build();
  const html = readFileSync(new URL('../dist/embed/index.html', import.meta.url), 'utf8');
  assert.match(html, /noindex/);
  assert.match(html, /src\/embed\.js/);
});

test('letter pages contain all three tones and no unfilled placeholders', () => {
  build();
  for (const code of Object.keys(JURISDICTIONS)) {
    const html = readFileSync(new URL(`../dist/${code}/late-payment-letter/index.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /\{\{?\w+\}\}?/, code);
    assert.equal(html.match(/<pre class="letter">/g).length, 3, code);
  }
});

test('IndexNow key file and payload cover every sitemap URL under the site root', async () => {
  build();
  const { INDEXNOW_KEY } = await import('../src/config.js');
  const { payload } = await import('../scripts/indexnow.js');
  assert.equal(readFileSync(new URL(`../dist/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8'), INDEXNOW_KEY);
  const p = payload(readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8'), INDEXNOW_KEY);
  assert.equal(p.host, 'switchinrole-create.github.io');
  assert.ok(p.urlList.every((u) => u.startsWith(p.keyLocation.replace(/[^/]+\.txt$/, ''))));
  assert.deepEqual(payload('<loc>https://x.io/a/</loc><loc>https://x.io/a/payers/</loc><loc>https://x.io/a/payers/01234567/</loc>', 'k').urlList,
    ['https://x.io/a/', 'https://x.io/a/payers/']);
});

test('rates table, rates.json and llms.txt list every jurisdiction with a verified rate', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  const data = JSON.parse(read('rates.json'));
  assert.equal(data.jurisdictions.length, Object.keys(JURISDICTIONS).length);
  for (const r of data.jurisdictions) {
    assert.ok(r.source.startsWith('https://'), r.code);
    assert.match(read('llms.txt'), new RegExp(r.name));
  }
  const html = read('rates/index.html');
  assert.doesNotMatch(html, /\{\{\w+\}\}/);
  assert.equal(html.match(/<tr><td>/g).length, data.jurisdictions.length);
});

test('payer pages are built from a register CSV and linked in the sitemap', async () => {
  const { writeFileSync, mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const dir = mkdtempSync(`${tmpdir()}/payers-`);
  const end = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
  writeFileSync(`${dir}/r.csv`, `Report Id,Start date,End date,Company,Company number,Average time to pay,% Invoices paid within 30 days,% Invoices paid later than 60 days,% Invoices not paid within agreed terms,Maximum contractual payment period,URL\n1,2025-01-01,${end},ACME LTD,01234567,45,40,20,30,60,https://example.gov/report/1\n`);
  build({ payersCsv: `${dir}/r.csv` });
  const page = readFileSync(new URL('../dist/payers/01234567/index.html', import.meta.url), 'utf8');
  assert.match(page, /Does Acme LTD pay its suppliers on time\?/);
  assert.match(readFileSync(new URL('../dist/payers/browse/a/index.html', import.meta.url), 'utf8'), /href="\.\.\/\.\.\/01234567\/"/);
  assert.doesNotMatch(page, /\{\{\w+\}\}/);
  assert.match(readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8'), /payers\/01234567\//);
  const sitemap = readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
  assert.match(sitemap, new RegExp(`payers/01234567/</loc><lastmod>${end}</lastmod>`));
  const ld = [...page.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  assert.equal(ld.find((d) => d['@type'] === 'BreadcrumbList').itemListElement.length, 3);
  const csv = readFileSync(new URL('../dist/payers/payers.csv', import.meta.url), 'utf8').trim().split('\n');
  assert.equal(csv.length, 2);
  assert.match(csv[1], /^01234567,ACME LTD,/);
  assert.match(readFileSync(new URL('../dist/payers/report/index.html', import.meta.url), 'utf8'), /"@type":"Dataset"/);
  build({ payersCsv: '' }); // leave dist in the default state for other tests
});

test('pending UK legislation is shown on the UK page only, clearly marked as not yet law', () => {
  build();
  const uk = readFileSync(new URL('../dist/uk/index.html', import.meta.url), 'utf8');
  assert.match(uk, /not yet law: the Commercial Payments Bill/);
  assert.doesNotMatch(readFileSync(new URL('../dist/de/index.html', import.meta.url), 'utf8'), /Commercial Payments Bill/);
});

test('legal page exists, every page links to it and sends a strict CSP', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  assert.match(read('legal/index.html'), /Not legal advice[\s\S]*Open Government Licence[\s\S]*correction request/);
  for (const f of ['index.html', 'uk/index.html', 'uk/late-payment-letter/index.html', 'rates/index.html', 'embed/index.html']) {
    assert.match(read(f), /Content-Security-Policy" content="default-src 'self'; script-src 'self'/, f);
    if (f !== 'embed/index.html') assert.match(read(f), /legal\/">Privacy, terms and corrections/, f);
  }
});

test('rates page carries Dataset structured data pointing at rates.json', () => {
  build();
  const html = readFileSync(new URL('../dist/rates/index.html', import.meta.url), 'utf8');
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const ds = ld.find((d) => d['@type'] === 'Dataset');
  assert.ok(ds.distribution[0].contentUrl.endsWith('rates.json'));
  assert.match(ds.license, /creativecommons/);
});

test('local-language letter pages: right lang, local rate format, three letters, hreflang both ways', async () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  const deHtml = read('de/mahnung-vorlage/index.html');
  assert.match(deHtml, /<html lang="de">/);
  assert.match(deHtml, /10,52 % pro Jahr/);
  assert.equal(deHtml.match(/<pre class="letter">/g).length, 3);
  assert.doesNotMatch(deHtml, /\{rate\}|\{\{\w+\}\}/);
  assert.match(deHtml, /hreflang="en" href="[^"]+de\/late-payment-letter\/"/);
  assert.match(read('de/late-payment-letter/index.html'), /hreflang="de" href="[^"]+de\/mahnung-vorlage\/"/);
  assert.match(read('fr/lettre-de-relance/index.html'), /12,40 % par an/);
  assert.match(read('at/mahnung-vorlage/index.html'), /10,73 %/);
});

test('next-steps page has the chooser and is linked from calculator and letter pages', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  const ns = read('next-steps/index.html');
  assert.match(ns, /<select id="client">[\s\S]*value="dk"/);
  assert.match(ns, /src="\.\.\/src\/next-steps\.js"/);
  assert.match(read('uk/index.html'), /href="\.\.\/next-steps\/"/);
  assert.match(read('de/late-payment-letter/index.html'), /href="\.\.\/\.\.\/next-steps\/"/);
});

test('trust: about page, honest Autopilot wording, verified-date strip, kit claims limited to covered countries', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  assert.match(read('about/index.html'), /not a law firm[\s\S]*Primary sources only/);
  const home = read('index.html');
  assert.match(home, /Not available yet/);
  assert.match(home, /No payment is taken now/);
  assert.doesNotMatch(home, /Autopilot sends/);
  assert.match(home, /Rates checked \d{4}-\d{2}-\d{2} against official/);
  assert.doesNotMatch(home + read('uk/late-payment-letter/index.html'), /every country/);
});

test('share cards and real-number hooks', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  for (const f of ['index.html', 'de/index.html', 'rates/index.html']) {
    assert.match(read(f), /<meta property="og:image" content="https:\/\/[^"]+og\.png">/, f);
    assert.match(read(f), /twitter:card" content="summary_large_image/, f);
  }
  assert.match(read('de/index.html'), /a €2,500 invoice paid 45 days late in Germany = €\d+\.\d\d extra/);
  assert.match(read('index.html'), /<p class="lede">[^<]*45 days late in Germany = €\d/);
  assert.match(read('uk/index.html'), /late in the UK = £/);
  assert.doesNotMatch(read('index.html'), /Most freelancers never/);
});

test('payment-terms page and WebApplication markup on calculators', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  assert.match(read('payment-terms/index.html'), /hard ceiling[\s\S]*§ 271a BGB|§ 271a BGB[\s\S]*hard ceiling/);
  const ld = [...read('de/index.html').matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const app = ld.find((d) => d['@type'] === 'WebApplication');
  assert.equal(app.offers.price, '0');
  assert.match(read('index.html'), /href="payment-terms\/">Legal payment terms/);
});

test('EU default carries a national-rate caveat everywhere it appears', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  assert.match(read('eu/index.html'), /non-euro countries such as Poland/);
  assert.match(read('rates/index.html'), /non-euro countries such as Poland/);
  assert.match(JSON.parse(read('rates.json')).jurisdictions.find((r) => r.code === 'eu').caveat, /central bank/);
  assert.match(read('llms.txt'), /EU default only/);
  assert.doesNotMatch(read('de/index.html'), /non-euro countries/);
});

test('kit price and coverage come from one place and match the final PDF', async () => {
  build();
  const { KIT_PRICE } = await import('../src/config.js');
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  for (const f of ['index.html', 'uk/late-payment-letter/index.html']) {
    assert.match(read(f), new RegExp(`Get the kit[^<]*\\${KIT_PRICE}`), f);
    assert.doesNotMatch(read(f), /\$9/, f);
    assert.match(read(f), /Austria, Belgium/, f);
  }
});

test('guides: live figures, FAQ markup, no unfilled placeholders, linked from home', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  const uk = read('guides/charge-interest-late-invoice-uk/index.html');
  assert.match(uk, /<b>\d+\.\d\d% a year<\/b>/);
  assert.match(uk, /45 days late in the UK = £\d/);
  assert.match(uk, /"@type":"FAQPage"/);
  assert.doesNotMatch(uk + read('guides/germany-late-payment-interest-verzugszinsen/index.html'), /\{\{\w+\}\}|undefined|never claim/);
  assert.match(read('index.html'), /href="guides\/">Guides/);
});

test('letter section offers the verify link checkbox and the shared-calculation note', () => {
  build();
  const html = readFileSync(new URL('../dist/de/index.html', import.meta.url), 'utf8');
  assert.match(html, /<input id="verify" type="checkbox" checked/);
  assert.match(html, /id="sharedNote" hidden/);
});

test('guides show the kit to people who are owed money, not to companies filing reports', () => {
  build();
  const read = (p) => readFileSync(new URL(`../dist/${p}`, import.meta.url), 'utf8');
  assert.match(read('guides/unpaid-retention-letter-uk/index.html'), /gumroad\.com\/l\/dcbqar/);
  assert.doesNotMatch(read('guides/payment-practices-report-deadline/index.html'), /gumroad\.com\/l\/dcbqar/);
  assert.match(read('llms.txt'), /payment-practices-report\//);
});
