import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, daysLate, buildLetter } from '../src/core.js';
import { JURISDICTIONS } from '../src/jurisdictions.js';

test('daysLate counts calendar days and never goes negative', () => {
  assert.equal(daysLate('2026-01-01', '2026-01-26'), 25);
  assert.equal(daysLate('2026-03-01', '2026-02-01'), 0);
  assert.equal(daysLate('2024-02-28', '2024-03-01'), 2); // leap year
});

test('matches Irish government worked example (€1,000, 10.4%, 25 days ≈ €7.12)', () => {
  const r = calculate({ amount: 1000, dueDate: '2026-01-01', asOf: '2026-01-26', refRate: 2.4, jurisdiction: JURISDICTIONS.IE });
  assert.equal(r.annualRate, 10.4);
  assert.equal(r.interest, 7.12);
  assert.equal(r.compensation, 40);
  assert.equal(r.total, 1047.12);
});

test('UK compensation bands', () => {
  const c = JURISDICTIONS.UK.compensation;
  assert.equal(c(999.99), 40);
  assert.equal(c(1000), 70);
  assert.equal(c(10000), 100);
});

test('no compensation when not yet late', () => {
  const r = calculate({ amount: 500, dueDate: '2026-05-01', asOf: '2026-05-01', refRate: 4, jurisdiction: JURISDICTIONS.UK });
  assert.equal(r.days, 0);
  assert.equal(r.total, 500);
});

test('rejects bad input', () => {
  assert.throws(() => calculate({ amount: 0, dueDate: '2026-01-01', asOf: '2026-02-01', refRate: 1, jurisdiction: JURISDICTIONS.EU }));
  assert.throws(() => calculate({ amount: 10, dueDate: 'nope', asOf: '2026-02-01', refRate: 1, jurisdiction: JURISDICTIONS.EU }));
});

test('letters fill every placeholder', () => {
  const vars = { inv: 'INV-7', client: 'Acme', amount: '€1,000', due: '1 Jan', days: 25, law: 'X', rate: 10.4,
    daily: '€0.28', comp: '€40', asOf: '26 Jan', total: '€1,047.12', interest: '€7.12', me: 'Sam' };
  for (const tone of ['friendly', 'firm', 'final']) {
    const { subject, body } = buildLetter(tone, vars);
    assert.doesNotMatch(subject + body, /\{\w+\}/, tone);
  }
});
