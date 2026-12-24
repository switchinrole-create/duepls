// Pure calculation logic (no DOM) so it is testable in Node.
import { REFERENCE_RATES } from './jurisdictions.js';

const DAY_MS = 86_400_000;
const round2 = (n) => Math.round(n * 100) / 100;

function toUtcDay(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Invalid date: ${iso}`);
  return Date.UTC(y, m - 1, d);
}
const toIso = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Today's date as YYYY-MM-DD in the user's own time zone (not UTC). */
export function localIsoDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function daysLate(dueDate, asOf) {
  return Math.max(0, Math.round((toUtcDay(asOf) - toUtcDay(dueDate)) / DAY_MS));
}

/** Row of the reference-rate table in force on `day`; throws if the table doesn't cover it. */
function referenceRowOn(refKey, day) {
  const { rows, name } = REFERENCE_RATES[refKey];
  const t = toUtcDay(day);
  const row = rows.findLast(([from]) => toUtcDay(from) <= t);
  const [y, m] = rows.at(-1)[0].split('-').map(Number);
  const coveredUntil = Date.UTC(y, m - 1 + 6, 1); // each row covers six months
  if (!row || t >= coveredUntil) {
    throw new Error(`No ${name} on file for ${day}. Enter the rate manually.`);
  }
  return row;
}

export const referenceRateOn = (refKey, day) => referenceRowOn(refKey, day)[1];

/** Caveat for a rate that is not formally published yet, or '' if there is none. */
export function rateNoteOn(jurisdiction, day) {
  try {
    return referenceRowOn(jurisdiction.ref, day)[2] ?? '';
  } catch {
    return '';
  }
}

/** Statutory annual rate (%) for `jurisdiction` on `day`, or null if no verified reference rate is on file. */
export function statutoryRateOn(jurisdiction, day) {
  try {
    return round2(referenceRateOn(jurisdiction.ref, day) + jurisdiction.margin);
  } catch {
    return null;
  }
}

/**
 * Statutory simple interest. Each late day earns principal × rate / 365.
 * `overrideRate` (optional) replaces the reference rate for every day.
 * Returns per-rate segments so the user can see exactly how it was built.
 */
export function calculate({ amount, dueDate, asOf, jurisdiction, overrideRate }) {
  const principal = Number(amount);
  if (!(principal > 0)) throw new Error('Amount must be positive');
  const hasOverride = overrideRate !== undefined && overrideRate !== '';
  if (hasOverride && !Number.isFinite(Number(overrideRate))) throw new Error('Rate must be a number');

  const days = daysLate(dueDate, asOf);
  const firstLate = toIso(toUtcDay(dueDate) + DAY_MS);
  const rateFor = (day) => {
    if (hasOverride) return Number(overrideRate);
    return referenceRateOn(jurisdiction.ref, jurisdiction.mode === 'fixed' ? firstLate : day);
  };

  const segments = [];
  for (let i = 1; i <= days; i++) {
    const day = toIso(toUtcDay(dueDate) + i * DAY_MS);
    const annualRate = round2(rateFor(day) + jurisdiction.margin);
    const last = segments.at(-1);
    if (last && last.annualRate === annualRate) last.days++;
    else segments.push({ from: day, days: 1, annualRate });
  }
  for (const s of segments) s.interest = round2((principal * s.annualRate * s.days) / 36500);

  const currentRate = days > 0 ? segments.at(-1).annualRate : round2(rateFor(firstLate) + jurisdiction.margin);
  const interest = round2(segments.reduce((sum, s) => sum + s.interest, 0));
  const compensation = days > 0 ? jurisdiction.compensation(principal) : 0;
  return {
    days, segments, interest, compensation, currentRate,
    dailyInterest: round2((principal * currentRate) / 36500),
    total: round2(principal + interest + compensation),
  };
}

export function formatMoney(n, currency) {
  return new Intl.NumberFormat('en', { style: 'currency', currency }).format(n);
}

const TONES = {
  friendly: {
    subject: 'Friendly reminder: invoice {inv} is overdue',
    body: `Hi {client},

I hope you're well. A quick reminder that invoice {inv} for {amount} was due on {due} and is now {days} days overdue.

Could you let me know when payment will be made? If it's already on its way, please ignore this message.

Thanks,
{me}`,
  },
  firm: {
    subject: 'Invoice {inv} – {days} days overdue, statutory interest now accruing',
    body: `Dear {client},

Invoice {inv} for {amount} was due on {due} and remains unpaid ({days} days overdue).

Under {law}, statutory interest is accruing on this debt (currently {rate}% per year, {daily} per day), and I am entitled to fixed compensation of {comp}.

As of {asOf}, the amount owed is {total} (principal {amount} + interest {interest} + compensation {comp}).

Please settle within 7 days.

Regards,
{me}`,
  },
  final: {
    subject: 'Final notice before further action: invoice {inv}',
    body: `Dear {client},

Despite previous reminders, invoice {inv} for {amount} (due {due}) remains unpaid after {days} days.

Under {law}, the total now owed is {total}, made up of principal {amount}, statutory interest {interest} (currently {rate}% per year, continuing at {daily} per day) and fixed compensation {comp}.

If full payment is not received within 7 days of this notice, I intend to pursue recovery through the appropriate channels without further notice.

Regards,
{me}`,
  },
};

export function buildLetter(tone, vars) {
  const t = TONES[tone];
  if (!t) throw new Error(`Unknown tone: ${tone}`);
  const fill = (s) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return { subject: fill(t.subject), body: fill(t.body) };
}

export const TONE_NAMES = Object.keys(TONES);
