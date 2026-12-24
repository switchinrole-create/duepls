import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reportFigures, parseDate, parseAmount, guessColumns, percentagesTo100, filingDeadline, periodEndFrom, percentFaster } from '../src/reporting.js';
import { nextPeriodEnd } from '../scripts/deadlines.js';

const PERIOD = { start: '2026-07-01', end: '2026-12-31' };
const add = (iso, n) => new Date(Date.parse(iso) + n * 86_400_000).toISOString().slice(0, 10);
let line = 1;
/** Invoice received 1 Jul 2026, paid after `days` (null = unpaid), due after `terms`. */
const inv = (days, terms = 30, extra = {}) => ({
  line: ++line, ref: `INV-${line}`, received: '2026-07-01', paid: days === null ? '' : add('2026-07-01', days),
  due: add('2026-07-01', terms), amount: 100, disputed: false, ...extra,
});
const times = (n, f) => Array.from({ length: n }, f);

test('GOV.UK example: 5 paid in 10 days, 5 in 20 days, 5 outstanding = 15 days average', () => {
  const r = reportFigures([...times(5, () => inv(10)), ...times(5, () => inv(20)), ...times(5, () => inv(null))], PERIOD);
  assert.equal(r.averageDays, 15);
  assert.equal(r.paidCount, 10);
});

test('GOV.UK example: 80% / 15% / 5%, with day 60 in the middle band', () => {
  const r = reportFigures([...times(10, () => inv(20)), ...times(6, () => inv(29)), ...times(2, () => inv(45)), inv(60), inv(70)], PERIOD);
  assert.deepEqual(r.bandPercent, [80, 15, 5]);
});

test('GOV.UK example: sums of £19,000, £0 and £10,000', () => {
  const r = reportFigures([inv(19, 30, { amount: 15000 }), inv(28, 30, { amount: 4000 }), inv(70, 80, { amount: 10000 })], PERIOD);
  assert.deepEqual(r.bandValue, [19000, 0, 10000]);
});

test('GOV.UK example: part payment as two lines, £2,000 not paid within terms', () => {
  assert.equal(reportFigures([inv(27, 30, { amount: 7000 }), inv(45, 30, { amount: 2000 })], PERIOD).lateValue, 2000);
});

test('GOV.UK example: 5 of 15 paid after 60-day terms = 33%', () => {
  assert.equal(reportFigures([...times(5, () => inv(65, 60)), ...times(10, () => inv(55, 60))], PERIOD).latePercent, 33);
});

test('GOV.UK example: 1 of 4 late payments due to a dispute = 25%', () => {
  const r = reportFigures([inv(71, 60, { disputed: true }), ...times(3, () => inv(65, 60)), ...times(6, () => inv(50, 60))], PERIOD);
  assert.equal(r.disputePercent, 25);
  assert.equal(r.latePercent, 40);
});

test('paid and due figures use separate sets of invoices', () => {
  const before = inv(null, 0, { received: '2026-05-01', due: '2026-05-31', paid: '2026-07-10' }); // already overdue at the start
  const after = inv(null, 0, { received: '2026-12-20', due: '2027-01-19', paid: '' }); // not due yet
  const unpaidLate = inv(null, 30);
  const r = reportFigures([before, after, unpaidLate], PERIOD);
  assert.equal(r.paidCount, 1);
  assert.equal(r.averageDays, 70);
  assert.equal(r.dueCount, 1);
  assert.equal(r.latePercent, 100);
});

test('unusable lines are left out and reported, never silently dropped', () => {
  const r = reportFigures([inv(10), inv(10, 30, { amount: -50 }), inv(10, 30, { received: null }), inv(-3), inv(10, 30, { amount: null }), inv(10, 30, { paid: null })], PERIOD);
  assert.equal(r.paidCount, 1);
  assert.equal(r.excluded.length, 5);
  const dup = inv(5);
  assert.match(reportFigures([dup, { ...dup, line: 99 }], PERIOD).check[0].reason, /duplicate/);
  assert.match(reportFigures([inv(5, 30, { due: '' })], PERIOD).check[0].reason, /due date/);
});

test('no payments: no average and no invented percentages', () => {
  const r = reportFigures([], PERIOD);
  assert.deepEqual([r.averageDays, r.latePercent, r.disputePercent], [null, null, null]);
  assert.throws(() => reportFigures([], { start: '2026-12-31', end: '2026-07-01' }), /reporting period/);
});

test('percentages always add up to 100', () => {
  assert.deepEqual(percentagesTo100([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(percentagesTo100([0, 0, 0]), [0, 0, 0]);
});

test('dates: UK day-first, ISO, month names, Excel serials; impossible dates are refused', () => {
  for (const s of ['05/01/2026', '5.1.26', '2026-01-05', '2026-01-05T00:00:00', '5 Jan 2026', '05-January-2026', '46027']) assert.equal(parseDate(s), '2026-01-05', s);
  assert.equal(parseDate(' '), '');
  for (const s of ['01/13/2026', '31/02/2026', 'soon', '5 Foo 2026']) assert.equal(parseDate(s), null, s);
});

test('amounts: currency signs, separators and negatives', () => {
  assert.deepEqual(['£1,234.50', '(50.00)', '50.00-', '-3', 'n/a', ''].map(parseAmount), [1234.5, -50, -50, -3, null, null]);
});

test('column headings from typical exports are recognised', () => {
  assert.deepEqual(guessColumns(['Supplier', 'Invoice No', 'Date received', 'Due Date', 'Payment Date', 'Gross Amount', 'Disputed']),
    { received: 2, paid: 4, due: 3, amount: 5, disputed: 6, ref: 1 });
});

test('GOV.UK period examples and the 30-day deadline', () => {
  assert.equal(periodEndFrom('2026-01-01'), '2026-06-30');
  assert.equal(periodEndFrom('2026-07-01'), '2026-12-31');
  assert.equal(periodEndFrom('2026-03-20'), '2026-09-19');
  assert.equal(periodEndFrom('2026-01-31'), '2026-07-30');
  assert.equal(filingDeadline('2026-12-31'), '2027-01-30');
});

test('percentFaster', () => assert.equal(percentFaster([10, 20, 30, 40], 30), 50));

test('deadline table: next deadline still ahead for each year end', () => {
  assert.equal(nextPeriodEnd(12, '2026-12-24'), '2026-12-31');
  assert.equal(nextPeriodEnd(6, '2027-01-30'), '2026-12-31');
  assert.equal(nextPeriodEnd(6, '2027-01-31'), '2027-06-30');
  assert.equal(nextPeriodEnd(5, '2026-12-24'), '2026-11-30');
  assert.equal(nextPeriodEnd(8, '2027-02-01'), '2027-02-28');
});
