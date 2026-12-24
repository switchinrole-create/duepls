import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, daysLate, buildLetter, referenceRateOn, localIsoDate, statutoryRateOn, rateNoteOn } from '../src/core.js';
import { JURISDICTIONS } from '../src/jurisdictions.js';

const { uk, ie, de, es, fr } = JURISDICTIONS;

test('daysLate counts calendar days and never goes negative', () => {
  assert.equal(daysLate('2026-01-01', '2026-01-26'), 25);
  assert.equal(daysLate('2026-03-01', '2026-02-01'), 0);
  assert.equal(daysLate('2024-02-28', '2024-03-01'), 2); // leap year
});

test('matches Irish government worked example (€1,000, 10.4%, 25 days ≈ €7.12)', () => {
  const r = calculate({ amount: 1000, dueDate: '2026-01-01', asOf: '2026-01-26', overrideRate: 2.4, jurisdiction: ie });
  assert.equal(r.currentRate, 10.4);
  assert.equal(r.interest, 7.12);
  assert.equal(r.total, 1047.12);
});

test('official reference rates: Spain H2 2026 = 10.40 %, Germany H2 2026 = 10.52 %, UK 2026 = 11.75 %', () => {
  const asOf = '2026-11-28';
  assert.equal(calculate({ amount: 100, dueDate: '2026-08-01', asOf, jurisdiction: es }).currentRate, 10.4);
  assert.equal(calculate({ amount: 100, dueDate: '2026-08-01', asOf, jurisdiction: de }).currentRate, 10.52);
  assert.equal(calculate({ amount: 100, dueDate: '2026-02-01', asOf, jurisdiction: uk }).currentRate, 11.75);
});

test('EU rate changes at the half-year boundary', () => {
  const r = calculate({ amount: 10000, dueDate: '2026-06-20', asOf: '2026-07-10', jurisdiction: es });
  assert.deepEqual(r.segments.map((s) => [s.from, s.days, s.annualRate]),
    [['2026-06-21', 10, 10.15], ['2026-07-01', 10, 10.4]]);
  assert.equal(r.interest, round2(10000 * 10.15 * 10 / 36500) + round2(10000 * 10.4 * 10 / 36500));
});

test('UK rate is fixed on the day the debt became overdue', () => {
  const r = calculate({ amount: 1000, dueDate: '2025-12-15', asOf: '2026-02-15', jurisdiction: uk });
  assert.equal(r.segments.length, 1);
  assert.equal(r.currentRate, 12.25); // 4.25 base (30 Jun 2025) + 8
});

test('rates from 1 January 2027 match the central bank announcements', () => {
  const expected = { uk: 12, ie: 10.9, de: 11.02, fr: 12.9, at: 11.23, be: 11, nl: 10.9, es: 10.9, it: 10.9, eu: 10.9 };
  for (const [code, rate] of Object.entries(expected)) assert.equal(statutoryRateOn(JURISDICTIONS[code], '2027-01-01'), rate, code);
});

test('across the new year the UK keeps the old rate, while EU interest is split by period', () => {
  const args = { amount: 1000, dueDate: '2026-12-21', asOf: '2027-01-10' };
  assert.deepEqual(calculate({ ...args, jurisdiction: uk }).segments.map((s) => s.annualRate), [11.75]);
  assert.deepEqual(calculate({ ...args, jurisdiction: de }).segments.map((s) => [s.days, s.annualRate]), [[10, 10.52], [10, 11.02]]);
  assert.equal(calculate({ ...args, dueDate: '2026-12-31', jurisdiction: uk }).currentRate, 12);
});

test('rates that are not formally published yet carry a note', () => {
  assert.match(rateNoteOn(JURISDICTIONS.be, '2027-01-01'), /Moniteur belge/);
  assert.equal(rateNoteOn(de, '2027-01-01'), '');
});

test('refuses to guess when no reference rate is on file', () => {
  assert.throws(() => referenceRateOn('ecb', '2027-07-01'), /Enter the rate manually/);
  assert.throws(() => referenceRateOn('ecb', '2024-01-01'), /Enter the rate manually/);
  assert.doesNotThrow(() => calculate({ amount: 1, dueDate: '2027-01-01', asOf: '2027-02-01', overrideRate: 2, jurisdiction: ie }));
});

test('UK compensation bands', () => {
  assert.equal(uk.compensation(999.99), 40);
  assert.equal(uk.compensation(1000), 70);
  assert.equal(uk.compensation(10000), 100);
});

test('no interest or compensation when not yet late', () => {
  const r = calculate({ amount: 500, dueDate: '2026-05-01', asOf: '2026-05-01', jurisdiction: uk });
  assert.equal(r.days, 0);
  assert.equal(r.total, 500);
});

test('rejects bad input', () => {
  assert.throws(() => calculate({ amount: 0, dueDate: '2026-01-01', asOf: '2026-02-01', jurisdiction: ie }));
  assert.throws(() => calculate({ amount: 10, dueDate: 'nope', asOf: '2026-02-01', jurisdiction: ie }));
  assert.throws(() => calculate({ amount: 10, dueDate: '2026-01-01', asOf: '2026-02-01', overrideRate: 'x', jurisdiction: ie }));
});

test('letters fill every placeholder', () => {
  const vars = { inv: 'INV-7', client: 'Acme', amount: '€1,000', due: '1 Jan', days: 25, law: 'X', rate: 10.4,
    daily: '€0.28', comp: '€40', asOf: '26 Jan', total: '€1,047.12', interest: '€7.12', me: 'Sam' };
  for (const tone of ['friendly', 'firm', 'final']) {
    const { subject, body } = buildLetter(tone, vars);
    assert.doesNotMatch(subject + body, /\{\w+\}/, tone);
  }
});

test('Irish compensation tiers (S.I. 580/2012): boundaries are inclusive, unlike the UK', () => {
  assert.deepEqual([1000, 1000.01, 10000, 10000.01].map(ie.compensation), [40, 70, 70, 100]);
  assert.equal(fr.compensation(50000), 40);
});

test('localIsoDate uses local calendar fields', () => {
  assert.equal(localIsoDate(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
});

test('Austria H2 2026 = 10.73 % (OeNB 1.53 + 9.2); Belgium H2 2026 = 10.5 % (published rate)', () => {
  const { at, be } = JURISDICTIONS;
  assert.equal(calculate({ amount: 100, dueDate: '2026-08-01', asOf: '2026-11-28', jurisdiction: at }).currentRate, 10.73);
  assert.equal(calculate({ amount: 100, dueDate: '2026-08-01', asOf: '2026-11-28', jurisdiction: be }).currentRate, 10.5);
  assert.throws(() => calculate({ amount: 100, dueDate: '2025-09-01', asOf: '2025-10-01', jurisdiction: at }), /Enter the rate manually/);
});

test('statutoryRateOn returns the rate, or null when no verified rate is on file', () => {
  assert.equal(statutoryRateOn(de, '2026-11-28'), 10.52);
  assert.equal(statutoryRateOn(de, '2030-01-01'), null);
});

function round2(n) { return Math.round(n * 100) / 100; }
