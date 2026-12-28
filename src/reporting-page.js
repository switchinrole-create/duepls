// /payment-practices-report/: reads a CSV in the browser and shows the figures the online service asks for.
import { parseCsv } from './csv.js';
import { reportFigures, parseDate, parseAmount, parseYes, guessColumns, filingDeadline, periodEndFrom, percentFaster } from './reporting.js';
import { localIsoDate } from './core.js';

const $ = (id) => document.getElementById(id);
const FIELDS = {
  received: 'Date invoice received *', paid: 'Date supplier was paid *', due: 'Due date *', amount: 'Amount *',
  disputed: 'Disputed? (yes/no)', ref: 'Invoice number',
};
const SAMPLE = [['Invoice no', 'Date received', 'Date paid', 'Due date', 'Amount', 'Disputed']];
let table = null;
let peerDays = [];

const fmtDate = (s) => new Date(`${s}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

/** Half-year that ended most recently (January–June or July–December): the most common reporting periods. */
function defaultStart() {
  const [y, m] = localIsoDate().split('-').map(Number);
  if (m === 12) return `${y}-07-01`;
  return m <= 6 ? `${y - 1}-07-01` : `${y}-01-01`;
}

function load(text) {
  const firstLine = text.slice(0, text.search(/\r?\n|$/));
  const delimiter = ['\t', ';', ','].find((d) => firstLine.includes(d)) ?? ',';
  const rows = [...parseCsv(text, delimiter)].filter((r) => r.some((c) => c.trim() !== ''));
  if (rows.length < 2) throw new Error('This file needs a heading row and at least one invoice.');
  table = { header: rows[0], rows: rows.slice(1) };
  const guess = guessColumns(table.header);
  $('columns').replaceChildren(...Object.entries(FIELDS).map(([key, label]) => {
    const select = el('select', { id: `col-${key}` }, el('option', { value: '-1', textContent: 'Not in my file' }),
      ...table.header.map((h, i) => el('option', { value: String(i), textContent: h || `Column ${i + 1}` })));
    select.value = String(guess[key]);
    select.addEventListener('change', render);
    return el('div', {}, el('label', { htmlFor: select.id, textContent: label }), select);
  }));
  $('mapping').hidden = false;
  render();
}

function invoices() {
  const col = Object.fromEntries(Object.keys(FIELDS).map((k) => [k, Number($(`col-${k}`).value)]));
  if (['received', 'paid', 'due', 'amount'].some((k) => col[k] < 0)) throw new Error('Choose the column for each field marked *.');
  const cell = (r, k) => (col[k] < 0 ? '' : r[col[k]] ?? '');
  return table.rows.map((r, i) => ({
    line: i + 2, ref: cell(r, 'ref').trim(), received: parseDate(cell(r, 'received')), paid: parseDate(cell(r, 'paid')),
    due: parseDate(cell(r, 'due')), amount: parseAmount(cell(r, 'amount')), disputed: parseYes(cell(r, 'disputed')),
  }));
}

const row = (label, value) => el('div', { className: 'row' }, el('span', { textContent: label }), el('b', { textContent: value }));
const pounds = (n) => `£${n.toLocaleString('en-GB')}`;
const pct = (n) => (n === null ? 'nothing to report' : `${n}%`);

function lineList(title, items) {
  if (!items.length) return '';
  const shown = items.slice(0, 200).map((x) => el('li', { textContent: `Line ${x.line}${x.ref ? ` (${x.ref})` : ''}: ${x.reason}` }));
  if (items.length > 200) shown.push(el('li', { textContent: `and ${(items.length - 200).toLocaleString('en-GB')} more` }));
  return el('details', { className: 'more' }, el('summary', { textContent: `${title}: ${items.length.toLocaleString('en-GB')}` }), el('ul', { className: 'small' }, ...shown));
}

function render() {
  const [start, end] = [$('start').value, $('end').value];
  $('deadline').textContent = end ? `Publish by ${fmtDate(filingDeadline(end))} (30 days after the period ends).` : '';
  $('err').textContent = '';
  $('figures').replaceChildren();
  if (!table) return;
  try {
    const f = reportFigures(invoices(), { start, end });
    const notes = [];
    if (end > localIsoDate()) notes.push('This period has not ended yet, so these figures are provisional.');
    const receivedHeading = table.header[Number($('col-received').value)] ?? '';
    if (!/recei/i.test(receivedHeading)) notes.push(`You chose "${receivedHeading}" as the date received. The clock starts when the invoice reached your business, not on the date printed on it or the date it was keyed in.`);
    const faster = f.averageDays !== null && peerDays.length ? percentFaster(peerDays, f.averageDays) : null;
    $('figures').append(
      el('h2', { textContent: 'Your figures' }),
      el('section', { className: 'card' },
        row('Average time to pay', f.averageDays === null ? 'no payments' : `${f.averageDays} days`),
        row('Paid within 30 days', `${f.bandPercent[0]}% · ${pounds(f.bandValue[0])}`),
        row('Paid in 31 to 60 days', `${f.bandPercent[1]}% · ${pounds(f.bandValue[1])}`),
        row('Paid in 61 days or more', `${f.bandPercent[2]}% · ${pounds(f.bandValue[2])}`),
        row('Due in the period but not paid within terms', `${pct(f.latePercent)} · ${pounds(f.lateValue)}`),
        row('Of those, late because of a dispute', pct(f.disputePercent)),
        el('p', { className: 'small', textContent: `Based on ${f.paidCount.toLocaleString('en-GB')} payments made and ${f.dueCount.toLocaleString('en-GB')} payments due in the period. Whole numbers, as the online service requires.` }),
        faster === null ? '' : el('p', { textContent: `${faster}% of the ${peerDays.length.toLocaleString('en-GB')} large UK companies in the latest reports pay faster on average.` }),
        ...notes.map((n) => el('p', { className: 'small', textContent: `⚠️ ${n}` })),
        lineList('Lines left out', f.excluded), lineList('Lines to check', f.check)),
    );
    $('pack').hidden = !$('pack').dataset.url;
  } catch (e) {
    $('err').textContent = e.message;
  }
}

/** Made-up invoices inside the chosen period, so people can see the result before using their own file. */
function sampleCsv() {
  const day = (n) => new Date(Date.parse(`${$('start').value}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
  const taken = [12, 18, 24, 27, 29, 30, 33, 41, 52, 66];
  const lines = Array.from({ length: 40 }, (_, i) => {
    const at = i * 3;
    return [`S-${i + 1}`, day(at), day(at + taken[i % 10]), day(at + 30), 400 + i * 55, i % 10 === 9 ? 'yes' : 'no'];
  });
  return [...SAMPLE, ...lines].map((r) => r.join(',')).join('\n');
}

const attempt = (f) => { try { f(); } catch (e) { $('mapping').hidden = true; table = null; $('figures').replaceChildren(); $('err').textContent = e.message; } };

$('start').value = defaultStart();
$('end').value = periodEndFrom($('start').value);
$('start').addEventListener('input', () => { if ($('start').value) $('end').value = periodEndFrom($('start').value); render(); });
$('end').addEventListener('input', render);
$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  if (!file) return;
  const text = await file.text();
  attempt(() => {
    if (text.startsWith('PK')) throw new Error('That is an Excel file. In Excel, choose File > Save As > CSV, then select the CSV file here.');
    load(text);
  });
});
$('sample').addEventListener('click', () => attempt(() => load(sampleCsv())));
render();
fetch('../payers/index.json').then((r) => r.json()).then((rows) => { peerDays = rows.map((r) => r[2]).filter((d) => d !== null); render(); })
  .catch(() => {}); // the comparison is optional
