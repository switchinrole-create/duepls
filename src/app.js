import { calculate, buildLetter, formatMoney, TONE_NAMES } from './core.js';
import { JURISDICTIONS, REFERENCE_RATES, RATES_CHECKED } from './jurisdictions.js';

// Waitlist/payment URL. Empty = hide the button (never link to a fake address).
const PRO_URL = 'https://tally.so/r/EqWN5B';

const $ = (id) => document.getElementById(id);
const iso = (d) => d.toISOString().slice(0, 10);
const fmtDate = (s) => new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let tone = 'firm';

function init() {
  $('jur').innerHTML = Object.entries(JURISDICTIONS)
    .map(([k, j]) => `<option value="${k}">${j.name}</option>`).join('');
  const preset = document.querySelector('main').dataset.country;
  if (preset in JURISDICTIONS) $('jur').value = preset;
  const today = new Date();
  $('asof').value = iso(today);
  $('due').value = iso(new Date(today.getTime() - 45 * 86_400_000));
  $('tones').innerHTML = TONE_NAMES
    .map((t) => `<button type="button" data-tone="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
  if (PRO_URL) { $('proLink').href = PRO_URL; $('proLink').hidden = false; $('proSoon').hidden = true; }

  $('jur').addEventListener('change', render);
  document.querySelectorAll('input').forEach((el) => el.addEventListener('input', render));
  $('tones').addEventListener('click', (e) => {
    if (e.target.dataset.tone) { tone = e.target.dataset.tone; render(); }
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('letter').value); $('copy').textContent = 'Copied ✓'; }
    catch { $('letter').select(); }
    setTimeout(() => { $('copy').textContent = 'Copy letter'; }, 1500);
  });
  render();
}

function render() {
  const j = JURISDICTIONS[$('jur').value];
  const ref = REFERENCE_RATES[j.ref];
  const m = (n) => formatMoney(n, j.currency);
  $('refNote').innerHTML = `Uses the official ${ref.name} for each period (table last checked ${RATES_CHECKED}) + ${j.margin} points. `
    + `<a href="${ref.source}" target="_blank" rel="noopener">Official source</a>. Enter a rate only if your contract sets one.`;
  $('err').textContent = '';

  let r;
  try {
    r = calculate({ amount: $('amount').value, dueDate: $('due').value, asOf: $('asof').value, overrideRate: $('ref').value, jurisdiction: j });
  } catch (e) {
    $('err').textContent = e.message; $('out').innerHTML = ''; $('letter').value = ''; return;
  }
  const periods = r.segments.length > 1
    ? r.segments.map((s) => `<div class="row small"><span>from ${fmtDate(s.from)}: ${s.days} days at ${s.annualRate.toFixed(2)}%</span><span>${m(s.interest)}</span></div>`).join('')
    : '';
  $('out').innerHTML = `
    <p class="small">Total you can claim today</p>
    <p class="total">${m(r.total)}</p>
    <div class="row"><span>Days late</span><span>${r.days}</span></div>
    <div class="row"><span>Statutory interest (${r.currentRate.toFixed(2)}%/yr)</span><span>${m(r.interest)}</span></div>
    ${periods}
    <div class="row"><span>Fixed compensation</span><span>${m(r.compensation)}</span></div>
    <div class="row"><span>Interest keeps growing by</span><span>${m(r.dailyInterest)}/day</span></div>
    <p class="small">Legal basis: ${esc(j.law)}</p>`;

  document.querySelectorAll('#tones button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
  const letter = buildLetter(tone, {
    client: $('client').value, inv: $('inv').value, me: $('me').value,
    amount: m(Number($('amount').value)), due: fmtDate($('due').value), asOf: fmtDate($('asof').value),
    days: r.days, law: j.law, rate: r.currentRate.toFixed(2), daily: m(r.dailyInterest),
    interest: m(r.interest), comp: m(r.compensation), total: m(r.total),
  });
  $('letter').value = `Subject: ${letter.subject}\n\n${letter.body}`;
  $('mail').href = `mailto:?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`;
}

init();
