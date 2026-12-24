// Next payment practices filing deadline for each month-end financial year (UK duty to report).
import { filingDeadline } from '../src/reporting.js';

const lastDay = (y, month) => new Date(Date.UTC(y, month, 0)).toISOString().slice(0, 10); // month: 1-12
const show = (iso, options) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });

/** The earliest period end (the year end or six months from it) whose deadline has not passed on `today`. */
export function nextPeriodEnd(yearEndMonth, today) {
  const year = Number(today.slice(0, 4));
  const months = [yearEndMonth, ((yearEndMonth + 5) % 12) + 1];
  return [year - 1, year, year + 1].flatMap((y) => months.map((m) => lastDay(y, m))).sort().find((end) => filingDeadline(end) >= today);
}

export function filingDeadlineRows(today) {
  const long = { day: 'numeric', month: 'long', year: 'numeric' };
  return Array.from({ length: 12 }, (_, i) => {
    const end = nextPeriodEnd(i + 1, today);
    return `<tr><td>End of ${show(lastDay(2026, i + 1), { month: 'long' })}</td><td>${show(end, long)}</td><td><b>${show(filingDeadline(end), long)}</b></td></tr>`;
  }).join('');
}
