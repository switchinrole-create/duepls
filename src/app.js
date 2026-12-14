import { calculate, buildLetter, formatMoney, localIsoDate, TONE_NAMES } from './core.js';
import { JURISDICTIONS, REFERENCE_RATES, RATES_CHECKED, rateFormula } from './jurisdictions.js';
import { buildSchedule } from './schedule.js';
import { PRO_URL, KIT_URL, KIT_PRICE } from './config.js';
import { shareUrl, readShareParams } from './share.js';
import { toIcs } from './ics.js';


const $ = (id) => document.getElementById(id);
const fmtDate = (s) => new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let tone = 'firm';

function init() {
  $('jur').innerHTML = Object.entries(JURISDICTIONS)
    .map(([k, j]) => `<option value="${k}">${j.name}</option>`).join('');
  const preset = document.querySelector('main').dataset.country;
  if (Object.hasOwn(JURISDICTIONS, preset ?? '')) $('jur').value = preset;
  $('asof').value = localIsoDate();
  $('due').value = localIsoDate(new Date(Date.now() - 45 * 86_400_000));
  // A shared link (from a reminder letter) reopens that exact calculation.
  const shared = readShareParams(location.search, JURISDICTIONS);
  if (shared.country) $('jur').value = shared.country;
  if (shared.amount) $('amount').value = shared.amount;
  if (shared.due) $('due').value = shared.due;
  if (shared.asOf) $('asof').value = shared.asOf;
  if (shared.amount && shared.due) {
    $('sharedNote').hidden = false;
    $('sharedNote').textContent = 'This calculation was shared with you. It uses the official statutory rate for each period; change any field to check it yourself.';
  }
  $('tones').innerHTML = TONE_NAMES
    .map((t) => `<button type="button" data-tone="${t}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('');
  if (KIT_URL) { $('kitLink').href = KIT_URL; $('kitSection').hidden = false; }
  if (PRO_URL) { $('proLink').href = PRO_URL; $('proLink').hidden = false; $('proSoon').hidden = true; }

  $('jur').addEventListener('change', render);
  $('schedule').addEventListener('click', downloadSchedule);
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

function letterVars(j, r, asOf) {
  const m = (n) => formatMoney(n, j.currency);
  return {
    client: $('client').value, inv: $('inv').value, me: $('me').value,
    amount: m(Number($('amount').value)), due: fmtDate($('due').value), asOf: fmtDate(asOf),
    days: r.days, law: j.law, rate: r.currentRate.toFixed(2), daily: m(r.dailyInterest),
    interest: m(r.interest), comp: m(r.compensation), total: m(r.total),
  };
}

function downloadSchedule() {
  const j = JURISDICTIONS[$('jur').value];
  try {
    const plan = buildSchedule({
      amount: $('amount').value, dueDate: $('due').value, today: localIsoDate(), jurisdiction: j,
      letterVars: (r, asOf) => letterVars(j, r, asOf),
    });
    const inv = /^\s*(\[|$)/.test($('inv').value) ? 'invoice' : $('inv').value;
    const events = plan.map((e) => ({
      uid: `${inv}-${e.tone}-${e.date}@duepls`.replace(/[^\w@.-]/g, '-'),
      date: e.date,
      summary: `Send ${e.tone} reminder: ${inv} (${$('client').value})`,
      description: `Copy into an email to your client. Figures as of ${fmtDate(e.asOf)}; recalculate on the day at ${location.href}\n\nSubject: ${e.subject}\n\n${e.body}`,
    }));
    const url = URL.createObjectURL(new Blob([toIcs(events)], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `duepls-${inv}.ics` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('scheduleNote').textContent = `${events.length} reminder${events.length > 1 ? 's' : ''} saved: ${plan.map((e) => `${e.tone} on ${fmtDate(e.date)}`).join(', ')}.`;
  } catch (e) {
    $('scheduleNote').textContent = e.message;
  }
}

function render() {
  const j = JURISDICTIONS[$('jur').value];
  const ref = REFERENCE_RATES[j.ref];
  const m = (n) => formatMoney(n, j.currency);
  $('refNote').innerHTML = `Statutory rate = ${esc(rateFormula(j))}, using the official figure for each period (table last checked ${RATES_CHECKED}). `
    + `<a href="${ref.source}" target="_blank" rel="noopener">Official source</a>. Enter a rate only if your contract sets one.`
    + (j.caveat ? ` <b>⚠️ ${esc(j.caveat)}</b>` : '');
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
    <p class="small">Legal basis: ${esc(j.law)}</p>
    ${KIT_URL && r.days > 0 ? `<p class="small">Stop it happening with the next client: <a href="${KIT_URL}" target="_blank" rel="noopener">get the contract clause for ${esc(j.name === 'Other EU country' ? 'your country' : j.name)} (${KIT_PRICE})</a>, which makes clients agree to late-payment interest before you start.</p>` : ''}`;

  document.querySelectorAll('#tones button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tone === tone)));
  const letter = buildLetter(tone, letterVars(j, r, $('asof').value));
  // Firm and final letters can carry a link that lets the client verify the figures.
  if (tone !== 'friendly' && $('verify').checked) {
    const link = shareUrl(location.origin + location.pathname, { country: $('jur').value, amount: $('amount').value, due: $('due').value, asOf: $('asof').value });
    letter.body += `\n\nP.S. You can check this calculation, based on official statutory rates: ${link}`;
  }
  $('letter').value = `Subject: ${letter.subject}\n\n${letter.body}`;
  $('mail').href = `mailto:?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`;
}

init();
