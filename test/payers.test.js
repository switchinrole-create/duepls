import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv } from '../src/csv.js';
import { loadCompanies, companyBody, filingCard, retentionStats, displayName, earnsBadge, badgeSvg, reportStats, directoryKey, similarPayers } from '../scripts/payers.js';

const H = 'Report Id,Policy Regime,Financial period start date,Start date,End date,Filing date,Company,Company number,Average time to pay,% Invoices paid within 30 days,% Invoices paid later than 60 days,% Invoices not paid within agreed terms,Maximum contractual payment period,URL';
const row = (id, start, end, name, num, avg, w30 = 50, o60 = 10, late = 20) =>
  `${id},Regime-2,None,${start},${end},x,"${name}",${num},${avg},${w30},${o60},${late},60,https://example.gov/report/${id}`;

test('parseCsv handles quotes, escaped quotes, commas and newlines in fields, BOM and CRLF', () => {
  const rows = [...parseCsv('﻿a,b\r\n"x, ""y""","multi\nline"\r\n')];
  assert.deepEqual(rows, [['a', 'b'], ['x, "y"', 'multi\nline']]);
});

test('loadCompanies keeps the latest valid reports and drops bad dates, blanks and stale filers', () => {
  const csv = [H,
    row(1, '2025-01-01', '2025-06-30', 'ACME <LTD>', '01234567', 40),
    row(2, '2025-07-01', '2025-12-31', 'ACME <LTD>', '01234567', 30),
    row(3, '2025-07-01', '3025-06-30', 'TYPO PLC', '07654321', 10), // impossible date
    row(4, '2025-07-01', '2025-12-31', 'BLANK LTD', '11111111', ''),
    row(5, '2020-01-01', '2020-06-30', 'OLD LTD', '22222222', 99), // stale
    row(6, '2025-07-01', '2025-12-31', 'FAST LTD', 'SC123456', 10),
  ].join('\n');
  const cs = loadCompanies(csv, { today: '2026-11-28', since: '2025-06-01' });
  assert.deepEqual(cs.map((c) => c.number), ['01234567', 'SC123456']);
  const acme = cs[0];
  assert.deepEqual(acme.reports.map((r) => r.avgDays), [30, 40]);
  assert.equal(acme.fasterThanPct, 50); // FAST (10) is faster than ACME (30)
  assert.equal(cs[1].fasterThanPct, 0);
});

test('implausible averages are kept out of rankings and percentiles and flagged on the page', () => {
  const csv = [H,
    row(1, '2025-07-01', '2025-12-31', 'TYPO LTD', '01234567', 3812861),
    row(2, '2025-07-01', '2025-12-31', 'ZERO LTD', '07654321', 0),
    row(3, '2025-07-01', '2025-12-31', 'REAL LTD', '11111111', 40),
  ].join('\n');
  const cs = loadCompanies(csv, { today: '2026-11-28', since: '2025-06-01' });
  const by = Object.fromEntries(cs.map((c) => [c.name, c]));
  assert.equal(by['TYPO LTD'].plausible, false);
  assert.equal(by['ZERO LTD'].fasterThanPct, null);
  assert.equal(by['REAL LTD'].fasterThanPct, 0);
  const html = companyBody(by['TYPO LTD'], (x) => String(x), { calculatorHref: '', kitCard: '' });
  assert.match(html, /may be a reporting error/);
  assert.doesNotMatch(html, /class="total"/);
});

test('shared names get the company number; very long terms are labelled', () => {
  const csv = [H,
    row(1, '2025-07-01', '2025-12-31', 'SAME LTD', '01234567', 30),
    row(2, '2025-07-01', '2025-12-31', 'SAME LTD', '07654321', 40),
  ].join('\n').replace(',60,https', ',4750,https');
  const cs = loadCompanies(csv, { today: '2026-11-28', since: '2025-06-01' });
  assert.deepEqual(cs.map(displayName).sort(), ['Same LTD (01234567)', 'Same LTD (07654321)']);
  const html = companyBody(cs.find((c) => c.reports[0].maxTerms === 4750), (x) => String(x), { calculatorHref: '', kitCard: '' });
  assert.match(html, /4,750 days \(as reported; unusually long\)/);
});

test('company page escapes names and carries the OGL attribution and calculator link', () => {
  const csv = [H, row(1, '2025-07-01', '2025-12-31', 'ACME <SCRIPT> LTD', '01234567', 45)].join('\n');
  const [c] = loadCompanies(csv, { today: '2026-11-28', since: '2025-06-01' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const html = companyBody(c, esc, { calculatorHref: '../../uk/', kitCard: '' });
  assert.doesNotMatch(html, /<script>/i);
  assert.match(html, /Open Government Licence v3\.0/);
  assert.match(html, /href="\.\.\/\.\.\/uk\/"/);
  assert.equal(displayName({ name: 'MARKS AND SPENCER PLC' }), 'Marks And Spencer PLC');
});

test('badge needs all three criteria; SVG escapes text and contains no script', () => {
  const csv = [H,
    row(1, '2025-07-01', '2025-12-31', 'GOOD & CO <LTD>', '01234567', 20, 90, 2, 5),
    row(2, '2025-07-01', '2025-12-31', 'SLOWISH LTD', '07654321', 35, 90, 2, 5),
    row(3, '2025-07-01', '2025-12-31', 'LATE LTD', '11111111', 20, 90, 2, 25),
  ].join('\n');
  const cs = loadCompanies(csv, { today: '2026-11-28', since: '2025-06-01' });
  assert.deepEqual(cs.filter(earnsBadge).map((c) => c.number), ['01234567']);
  const svg = badgeSvg(cs.find(earnsBadge));
  assert.match(svg, /Pays suppliers in 20 days · 2025-12/);
  assert.match(svg, /Good &amp; Co &lt;LTD&gt;|aria-label/);
  assert.doesNotMatch(svg, /<script|<LTD>/i);
});

test('report stats: median, shares and movers between the two latest plausible reports', () => {
  const csv = [H,
    row(1, '2025-01-01', '2025-06-30', 'A LTD', '01234567', 60),
    row(2, '2025-07-01', '2025-12-31', 'A LTD', '01234567', 30),
    row(3, '2025-01-01', '2025-06-30', 'B LTD', '07654321', 20),
    row(4, '2025-07-01', '2025-12-31', 'B LTD', '07654321', 70),
    row(5, '2025-07-01', '2025-12-31', 'C LTD', '11111111', 40),
    row(6, '2025-01-01', '2025-06-30', 'D LTD', '22222222', 163), // suspicious history
    row(7, '2025-07-01', '2025-12-31', 'D LTD', '22222222', 17),
  ].join('\n');
  const s = reportStats(loadCompanies(csv, { today: '2026-11-28', since: '2025-06-01' }));
  assert.equal(s.count, 4);
  assert.equal(s.median, 40);
  assert.equal(s.over60, 25);
  assert.deepEqual(s.improvers.map((m) => [m.c.number, m.change]), [['01234567', -30]]);
  assert.deepEqual(s.decliners.map((m) => [m.c.number, m.change]), [['07654321', 50]]);
});

test('directoryKey groups by first letter, skipping leading punctuation', () => {
  assert.equal(directoryKey({ name: '.BIG YELLOW LTD' }), 'B');
  assert.equal(directoryKey({ name: '3M UK PLC' }), '0-9');
  assert.equal(directoryKey({ name: 'tesco plc' }), 'T');
});

test('similarPayers returns the nearest averages, never the company itself', () => {
  const mk = (n, d) => ({ number: n, reports: [{ avgDays: d }] });
  const list = [mk('a', 10), mk('b', 20), mk('c', 22), mk('d', 25), mk('e', 60)];
  assert.deepEqual(similarPayers(list, list[2], 3).map((x) => x.number), ['b', 'd', 'a']);
  assert.deepEqual(similarPayers(list, mk('z', 1)), []);
});

test('filing card names the next deadline only while it is still ahead', () => {
  const c = { reports: [{ end: '2026-06-30' }] };
  const opts = { reportingHref: 'x/' };
  assert.match(filingCard(c, String, { ...opts, today: '2026-12-24' }), /ends on 31 December 2026 and the report is due by 30 January 2027/);
  assert.doesNotMatch(filingCard(c, String, { ...opts, today: '2027-02-01' }), /due by/);
});

test('retention figures count only companies that answered the construction questions', () => {
  const c = (construction, retentions, retentionRate = null) => ({ reports: [{ construction, retentions, retentionRate }] });
  const s = retentionStats([c(true, true, 5), c(true, true), c(true, false), c(false, null), c(null, null)]);
  assert.deepEqual([s.total, s.using.length, s.notUsing.length, s.rates, s.fivePct], [3, 2, 1, 1, 1]);
});
