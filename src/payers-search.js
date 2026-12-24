// Client-side company search for /payers/ (index.json rows: [companyNumber, name, avgDays]).
const input = document.getElementById('q');
const out = document.getElementById('results');
let rows = [];

function show(query) {
  const q = query.trim().toLowerCase();
  out.replaceChildren();
  if (q.length < 2) return;
  for (const [num, name, days] of rows.filter((r) => r[1].toLowerCase().includes(q)).slice(0, 20)) {
    const a = Object.assign(document.createElement('a'), { href: `${num}/`, textContent: name });
    const li = document.createElement('li');
    li.append(a, days === null ? ' · see report' : ` · ${days} days`);
    out.append(li);
  }
  if (!out.children.length) out.append(Object.assign(document.createElement('li'), { textContent: 'No reporting company found. Only large UK companies must report.' }));
}

fetch('index.json').then((r) => r.json()).then((data) => { rows = data; show(input.value); })
  .catch(() => { out.textContent = 'Search is unavailable right now.'; });
input.addEventListener('input', () => show(input.value));
