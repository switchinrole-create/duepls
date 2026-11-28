// Compact calculator for third-party sites: <iframe src=".../embed/?c=de">.
import { calculate, formatMoney } from './core.js';
import { JURISDICTIONS } from './jurisdictions.js';

const $ = (id) => document.getElementById(id);
const preset = new URLSearchParams(location.search).get('c');

$('jur').innerHTML = Object.entries(JURISDICTIONS)
  .map(([k, j]) => `<option value="${k}">${j.name}</option>`).join('');
if (preset in JURISDICTIONS) $('jur').value = preset;
$('due').value = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);

function render() {
  const code = $('jur').value;
  const j = JURISDICTIONS[code];
  const m = (n) => formatMoney(n, j.currency);
  $('more').href = `../${code}/`;
  $('err').textContent = '';
  try {
    const r = calculate({ amount: $('amount').value, dueDate: $('due').value, asOf: new Date().toISOString().slice(0, 10), jurisdiction: j });
    $('total').textContent = `${m(r.total)} owed today`;
    $('detail').textContent = `${r.days} days late · interest ${m(r.interest)} at ${r.currentRate.toFixed(2)}%/yr · compensation ${m(r.compensation)}`;
  } catch (e) {
    $('total').textContent = ''; $('detail').textContent = ''; $('err').textContent = e.message;
  }
}

document.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', render));
render();
