// UI for /next-steps/: renders the recommended procedures with textContent only (no HTML injection).
import { nextSteps } from './claims.js';

const $ = (id) => document.getElementById(id);

function render() {
  const { routes, notes } = nextSteps({
    you: $('you').value, client: $('client').value, amount: Number($('amount').value) || 0, disputed: $('disputed').checked,
  });
  const out = $('result');
  out.replaceChildren();
  for (const r of routes) {
    const card = Object.assign(document.createElement('div'), { className: 'card' });
    card.append(Object.assign(document.createElement('h3'), { textContent: r.name, style: 'margin-top:0' }),
      Object.assign(document.createElement('p'), { textContent: r.what }));
    if (r.url) card.append(Object.assign(document.createElement('a'), { href: r.url, textContent: 'Official information →', rel: 'noopener' }));
    out.append(card);
  }
  for (const n of notes) out.append(Object.assign(document.createElement('p'), { textContent: n }));
}

for (const id of ['you', 'client', 'amount', 'disputed']) $(id).addEventListener('input', render);
render();
