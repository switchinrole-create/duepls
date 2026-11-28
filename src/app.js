import { calculate, buildLetter, formatMoney, TONE_NAMES } from './core.js';
import { JURISDICTIONS, RATES_CHECKED } from './jurisdictions.js';

// Set once a payment/waitlist page exists (see STATE.md → human actions).
const PRO_URL = 'mailto:hello@duepls.example?subject=Autopilot%20founding%20list';

const $ = (id) => document.getElementById(id);
const iso = (d) => d.toISOString().slice(0, 10);
const fmtDate = (s) => new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
let tone = 'firm';

function init() {
  $('jur').innerHTML = Object.entries(JURISDICTIONS)
    .map(([k, j]) => `<option value="${k}">${j.name}</option>`).join('');
  const today = new Date();
  $('asof').value = iso(today);
  $('due').value = iso(new Date(today.getTime() - 45 * 86_400_000));
  $('tones').innerHTML = TONE_NAMES
    .map((t) => `<button type="button" data-tone="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
  $('proLink').href = PRO_URL;

  $('jur').addEventListener('change', () => { applyJurisdiction(); render(); });
  document.querySelectorAll('input').forEach((el) => el.addEventListener('input', render));
  $('tones').addEventListener('click', (e) => {
    if (e.target.dataset.tone) { tone = e.target.dataset.tone; render(); }
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('letter').value); $('copy').textContent = 'Copied ✓'; }
    catch { $('letter').select(); }
    setTimeout(() => { $('copy').textContent = 'Copy letter'; }, 1500);
  });
  applyJurisdiction();
  render();
}

function applyJurisdiction() {
  const j = JURISDICTIONS[$('jur').value];
  $('ref').value = j.defaultRef;
  $('refLabel').textContent = `${j.refName} (%)`;
  $('refNote').innerHTML = `Default last checked ${RATES_CHECKED}. Statutory rate = reference + ${j.margin} points. `
    + `<a href="${j.rateSource}" target="_blank" rel="noopener">Check the official rate</a>.`;
}

function render() {
  const j = JURISDICTIONS[$('jur').value];
  const m = (n) => formatMoney(n, j.currency);
  $('err').textContent = '';
  let r;
  try {
    r = calculate({ amount: $('amount').value, dueDate: $('due').value, asOf: $('asof').value, refRate: $('ref').value, jurisdiction: j });
  } catch (e) {
    $('err').textContent = e.message; $('out').innerHTML = ''; return;
  }
  $('out').innerHTML = `
    <p class="small">Total you can claim today</p>
    <p class="total">${m(r.total)}</p>
    <div class="row"><span>Days late</span><span>${r.days}</span></div>
    <div class="row"><span>Statutory interest (${r.annualRate.toFixed(2)}%/yr)</span><span>${m(r.interest)}</span></div>
    <div class="row"><span>Fixed compensation</span><span>${m(r.compensation)}</span></div>
    <div class="row"><span>Interest keeps growing by</span><span>${m(r.dailyInterest)}/day</span></div>
    <p class="small">Legal basis: ${j.law}</p>`;

  document.querySelectorAll('#tones button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
  const letter = buildLetter(tone, {
    client: $('client').value, inv: $('inv').value, me: $('me').value,
    amount: m(Number($('amount').value)), due: fmtDate($('due').value), asOf: fmtDate($('asof').value),
    days: r.days, law: j.law, rate: r.annualRate.toFixed(2), daily: m(r.dailyInterest),
    interest: m(r.interest), comp: m(r.compensation), total: m(r.total),
  });
  $('letter').value = `Subject: ${letter.subject}\n\n${letter.body}`;
  $('mail').href = `mailto:?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`;
}

init();
