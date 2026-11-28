// Pure calculation logic (no DOM) so it is testable in Node.
const DAY_MS = 86_400_000;

function toUtcDay(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Invalid date: ${iso}`);
  return Date.UTC(y, m - 1, d);
}

export function daysLate(dueDate, asOf) {
  return Math.max(0, Math.round((toUtcDay(asOf) - toUtcDay(dueDate)) / DAY_MS));
}

const round2 = (n) => Math.round(n * 100) / 100;

/** Simple statutory interest: principal × annual rate × days / 365. */
export function calculate({ amount, dueDate, asOf, refRate, jurisdiction }) {
  const principal = Number(amount);
  if (!(principal > 0)) throw new Error('Amount must be positive');
  const ref = Number(refRate);
  if (!Number.isFinite(ref)) throw new Error('Reference rate must be a number');

  const days = daysLate(dueDate, asOf);
  const annualRate = ref + jurisdiction.margin;
  const dailyInterest = round2((principal * annualRate) / 100 / 365);
  const interest = round2((principal * annualRate * days) / 100 / 365);
  const compensation = days > 0 ? jurisdiction.compensation(principal) : 0;
  return {
    days, annualRate, dailyInterest, interest, compensation,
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

Under {law}, statutory interest of {rate}% per year ({daily} per day) is accruing on this debt, and I am entitled to fixed compensation of {comp}.

As of {asOf}, the amount owed is {total} (principal {amount} + interest {interest} + compensation {comp}).

Please settle within 7 days.

Regards,
{me}`,
  },
  final: {
    subject: 'Final notice before further action: invoice {inv}',
    body: `Dear {client},

Despite previous reminders, invoice {inv} for {amount} (due {due}) remains unpaid after {days} days.

Under {law}, the total now owed is {total}, made up of principal {amount}, statutory interest {interest} (at {rate}% per year, continuing at {daily} per day) and fixed compensation {comp}.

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
