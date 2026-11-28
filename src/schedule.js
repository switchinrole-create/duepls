// Escalating reminder plan: which letter to send when, with figures as of that day.
import { calculate, buildLetter } from './core.js';

const STEPS = [['friendly', 3], ['firm', 14], ['final', 30]]; // days after the due date
const DAY_MS = 86_400_000;
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** Saturday/Sunday → following Monday: reminders land when the client's office is open. */
export function nextWorkday(iso) {
  const dow = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return dow === 6 ? addDays(iso, 2) : dow === 0 ? addDays(iso, 1) : iso;
}

/**
 * Returns [{ date, tone, subject, body }] for reminders on or after `today`.
 * If every step is already past, a single final notice is planned for today.
 * `letterVars(result, date)` maps a calculation to the letter placeholders.
 */
export function buildSchedule({ amount, dueDate, today, jurisdiction, letterVars }) {
  let steps = STEPS.map(([tone, offset]) => ({ tone, date: nextWorkday(addDays(dueDate, offset)) })).filter((s) => s.date >= today);
  if (steps.length === 0) steps = [{ tone: 'final', date: today }];

  return steps.map(({ tone, date }) => {
    let asOf = date;
    let result;
    try {
      result = calculate({ amount, dueDate, asOf, jurisdiction });
    } catch {
      // Official rate for that future period isn't published yet: use today's figures.
      asOf = today;
      result = calculate({ amount, dueDate, asOf, jurisdiction });
    }
    return { date, tone, asOf, ...buildLetter(tone, letterVars(result, asOf)) };
  });
}
