// UK payment practices report: statistics worked out from a list of supplier invoices (no DOM).
// Rules: GOV.UK "Duty to report" guidance to reporting on payment practices and performance.

const DAY_MS = 86_400_000;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const roundHalfUp = (n) => Math.floor(n + 0.5 + 1e-9);
const toMs = (iso) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (ms) => new Date(ms).toISOString().slice(0, 10);

function isoFrom(y, m, d) {
  const year = y < 100 ? 2000 + y : y;
  const t = new Date(Date.UTC(year, m - 1, d));
  return t.getUTCFullYear() === year && t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? toIso(t.getTime()) : null;
}

/** UK day-first dates, ISO dates, "5 Jan 2026" and Excel serials → YYYY-MM-DD. '' if blank, null if unreadable. */
export function parseDate(value) {
  const s = String(value ?? '').trim();
  if (s === '') return '';
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/);
  if (m) return isoFrom(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?: .*)?$/);
  if (m) return isoFrom(+m[3], +m[2], +m[1]);
  m = s.match(/^(\d{1,2})[ -]([A-Za-z]{3})[a-z]*[ -](\d{4}|\d{2})$/);
  if (m) return isoFrom(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1]);
  if (/^\d{5}$/.test(s)) return toIso(Date.UTC(1899, 11, 30) + Number(s) * DAY_MS);
  return null;
}

/** "£1,234.50" → 1234.5; "(50.00)" and "50.00-" → -50; null if unreadable. */
export function parseAmount(value) {
  const s = String(value ?? '').trim().replace(/[£,\s]|GBP/g, '');
  const negative = /^\(.*\)$/.test(s) || /-$/.test(s);
  const digits = s.replace(/^\(|\)$|-$/g, '');
  if (!/^[+-]?\d+(\.\d+)?$/.test(digits)) return null;
  return negative ? -Number(digits) : Number(digits);
}

export const parseYes = (value) => /^(y|yes|true|1|disputed|x)$/i.test(String(value ?? '').trim());

/** Column guesses from common ledger export headings. */
const HEADINGS = {
  received: [/recei(ved|pt)/, /invoice date|doc(ument)? date/],
  paid: [/(paid|payment|cleared|clearing|settle\w*) ?(on|date)?$|date paid/],
  due: [/due/],
  amount: [/amount|value|total|gross/],
  disputed: [/disput/],
  ref: [/invoice (no|number|ref|id)|^ref|doc(ument)? (no|number)/],
};
export function guessColumns(header) {
  const names = header.map((h) => h.toLowerCase().replace(/[_\s]+/g, ' ').trim());
  const used = new Set();
  return Object.fromEntries(Object.entries(HEADINGS).map(([key, patterns]) => {
    for (const p of patterns) {
      const i = names.findIndex((n, k) => !used.has(k) && p.test(n));
      if (i >= 0) { used.add(i); return [key, i]; }
    }
    return [key, -1];
  }));
}

/** Whole percentages of `parts` that always add up to 100 (largest remainder), as the online form requires. */
export function percentagesTo100(parts) {
  const total = parts.reduce((a, b) => a + b, 0);
  if (total === 0) return parts.map(() => 0);
  const exact = parts.map((p) => (p / total) * 100);
  const out = exact.map(Math.floor);
  const order = exact.map((e, i) => [e - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, left = 100 - out.reduce((a, b) => a + b, 0); k < left; k++) out[order[k][1]]++;
  return out;
}

/** Last day to publish: within 30 days, day 1 being the day after the period ends. */
export const filingDeadline = (periodEnd) => toIso(toMs(periodEnd) + 30 * DAY_MS);

/** Last day of the six-month reporting period that starts on `start`. */
export function periodEndFrom(start) {
  const [y, m, d] = start.split('-').map(Number);
  const lastOfMonth = new Date(Date.UTC(y, m + 6, 0)).getUTCDate();
  return toIso(d > lastOfMonth ? Date.UTC(y, m + 5, lastOfMonth) : Date.UTC(y, m + 5, d) - DAY_MS);
}

/**
 * invoices: [{ line, ref, received, paid, due, amount, disputed }] with dates from parseDate and amount from parseAmount.
 * Returns the figures the online service asks for, plus every line left out or worth checking.
 */
export function reportFigures(invoices, { start, end }) {
  if (!start || !end || start > end) throw new Error('Check the reporting period: the start date must be before the end date.');
  const excluded = [];
  const check = [];
  const inPeriod = (d) => d >= start && d <= end;
  const paidIn = [];
  const dueIn = [];
  const seen = new Set();
  for (const inv of invoices) {
    const leaveOut = (reason) => excluded.push({ line: inv.line, ref: inv.ref, reason });
    if (inv.amount === null) { leaveOut('amount is missing or unreadable'); continue; }
    if (inv.amount <= 0) { leaveOut('credit note or zero amount'); continue; }
    if (!inv.received) { leaveOut('date received is missing or unreadable'); continue; }
    if (inv.paid === null) { leaveOut('date paid is unreadable'); continue; }
    if (inv.paid && inv.paid < inv.received) { leaveOut('paid before the invoice was received'); continue; }
    const paidNow = inv.paid !== '' && inPeriod(inv.paid);
    const dueNow = Boolean(inv.due) && inPeriod(inv.due);
    if (!inv.due && (paidNow || !inv.paid)) check.push({ line: inv.line, ref: inv.ref, reason: 'no readable due date, so not counted in the late-payment figures' });
    if (!paidNow && !dueNow) continue;
    if (inv.ref) {
      const key = [inv.ref, inv.received, inv.paid, inv.amount].join('|');
      if (seen.has(key)) check.push({ line: inv.line, ref: inv.ref, reason: 'possible duplicate (same reference, dates and amount), counted twice' });
      seen.add(key);
    }
    if (paidNow) paidIn.push({ days: (toMs(inv.paid) - toMs(inv.received)) / DAY_MS, amount: inv.amount });
    if (dueNow) dueIn.push({ amount: inv.amount, late: inv.paid === '' || inv.paid > inv.due, disputed: inv.disputed });
  }
  const bands = [(d) => d <= 30, (d) => d > 30 && d <= 60, (d) => d > 60].map((f) => paidIn.filter((p) => f(p.days)));
  const sum = (xs) => roundHalfUp(xs.reduce((a, x) => a + x.amount, 0));
  const late = dueIn.filter((d) => d.late);
  const share = (n, of) => (of === 0 ? null : roundHalfUp((n / of) * 100));
  return {
    paidCount: paidIn.length,
    dueCount: dueIn.length,
    lateCount: late.length,
    averageDays: paidIn.length ? roundHalfUp(paidIn.reduce((a, p) => a + p.days, 0) / paidIn.length) : null,
    bandPercent: percentagesTo100(bands.map((b) => b.length)),
    bandValue: bands.map(sum),
    latePercent: share(late.length, dueIn.length),
    lateValue: sum(late),
    disputePercent: share(late.filter((l) => l.disputed).length, late.length),
    excluded,
    check,
  };
}

/** Share of `days` (one average per company) strictly below `value`, as a whole percentage. */
export const percentFaster = (days, value) => Math.round((days.filter((d) => d < value).length / days.length) * 100);
