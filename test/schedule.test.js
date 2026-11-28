import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildSchedule, nextWorkday } from '../src/schedule.js';
import { toIcs, foldLine } from '../src/ics.js';
import { JURISDICTIONS } from '../src/jurisdictions.js';

const letterVars = (r, asOf) => ({ total: r.total, days: r.days, asOf });
const base = { amount: 1000, jurisdiction: JURISDICTIONS.es, letterVars };

test('plans the three escalating reminders after the due date', () => {
  const s = buildSchedule({ ...base, dueDate: '2026-11-20', today: '2026-11-20' });
  assert.deepEqual(s.map((e) => [e.tone, e.date]), [['friendly', '2026-11-23'], ['firm', '2026-12-04'], ['final', '2026-12-21']]); // 20 Dec is a Sunday
  assert.match(s[1].body, /14 days overdue/);
});

test('skips past steps, and falls back to a final notice today when all are past', () => {
  assert.deepEqual(buildSchedule({ ...base, dueDate: '2026-11-10', today: '2026-11-28' }).map((e) => e.tone), ['final']);
  const late = buildSchedule({ ...base, dueDate: '2026-09-01', today: '2026-11-28' });
  assert.deepEqual(late.map((e) => [e.tone, e.date]), [['final', '2026-11-28']]);
});

test('uses today\'s figures when the future period has no official rate yet', () => {
  const s = buildSchedule({ ...base, dueDate: '2026-12-20', today: '2026-11-28' });
  const final = s.find((e) => e.tone === 'final');
  assert.equal(final.date, '2027-01-19');
  assert.equal(final.asOf, '2026-11-28');
});

test('ics escapes text, folds long lines and uses CRLF', () => {
  const ics = toIcs([{ uid: 'a@duepls', date: '2026-12-04', summary: 'Send firm reminder, invoice; #7', description: 'Line 1\nLine 2 ' + 'x'.repeat(200) }],
    new Date('2026-11-28T10:00:00Z'));
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /DTSTART;VALUE=DATE:20261204\r\n/);
  assert.match(ics, /SUMMARY:Send firm reminder\\, invoice\\; #7/);
  assert.match(ics, /Line 1\\nLine 2/);
  for (const line of ics.split('\r\n')) assert.ok(new TextEncoder().encode(line).length <= 75, line);
});

test('foldLine never splits multi-byte characters', () => {
  const folded = foldLine('€'.repeat(60));
  assert.equal(folded.replace(/\r\n /g, ''), '€'.repeat(60));
});

test('nextWorkday moves weekends to Monday', () => {
  assert.equal(nextWorkday('2026-11-28'), '2026-11-30'); // Sat
  assert.equal(nextWorkday('2026-11-29'), '2026-11-30'); // Sun
  assert.equal(nextWorkday('2026-11-30'), '2026-11-30'); // Mon
});
