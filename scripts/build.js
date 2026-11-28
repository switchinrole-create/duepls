// Builds static pages into dist/: a global page plus one SEO page per jurisdiction.
// Usage: SITE_URL=https://example.com/ node scripts/build.js
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { JURISDICTIONS, REFERENCE_RATES } from '../src/jurisdictions.js';
import { referenceRateOn, formatMoney } from '../src/core.js';

const SITE_URL = (process.env.SITE_URL || 'https://duepls.example/').replace(/\/?$/, '/');
const OUT = new URL('../dist/', import.meta.url);
const template = readFileSync(new URL('../site/template.html', import.meta.url), 'utf8');
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function countryCopy(code, j) {
  let rateText = '';
  try {
    const rate = (referenceRateOn(j.ref, today) + j.margin).toFixed(2);
    rateText = ` The statutory rate today is ${rate}% a year (${REFERENCE_RATES[j.ref].name} + ${j.margin} points).`;
  } catch { /* table not yet updated for this period: omit the figure rather than guess */ }
  const comp = code === 'uk' ? '£40, £70 or £100 depending on the invoice amount'
    : `${formatMoney(j.compensation(0), j.currency)} per invoice`;
  return {
    title: `Late Payment Interest Calculator: ${j.name} | DuePls`,
    description: `Work out statutory late-payment interest and compensation under ${j.law}, then send a reminder letter that cites the law. Free.`,
    h1: `Late payment interest calculator: ${j.name}`,
    lede: `When a business client pays late, ${j.law} gives you interest plus fixed compensation of ${comp}.${rateText} Work out what you're owed, then send a reminder that cites the law.`,
  };
}

const GLOBAL = {
  title: 'DuePls · Late Payment Interest Calculator for Freelancers',
  description: 'Free late payment interest calculator for freelancers in the UK and EU. Work out statutory interest and fixed compensation, then generate a reminder letter that cites the law.',
  h1: 'Late client? Work out exactly what they owe you.',
  lede: 'In the UK and EU the law lets you add interest and fixed compensation when a business client pays late, whether or not your contract mentions it. Work out the amount here, then send a reminder that cites the law.',
};

function render(copy, { country, base, path }) {
  const nav = Object.entries(JURISDICTIONS)
    .map(([c, j]) => `<a href="${base}${c}/">${esc(j.name)}</a>`).join(' · ');
  const vars = { ...copy, country, base, nav, canonical: SITE_URL + path };
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Missing template var: ${k}`);
    return k === 'nav' ? vars[k] : esc(vars[k]);
  });
}

export function build() {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  cpSync(new URL('../src/', import.meta.url), new URL('src/', OUT), { recursive: true });
  writeFileSync(new URL('index.html', OUT), render(GLOBAL, { country: 'uk', base: '', path: '' }));
  const urls = [SITE_URL];
  for (const [code, j] of Object.entries(JURISDICTIONS)) {
    mkdirSync(new URL(`${code}/`, OUT), { recursive: true });
    writeFileSync(new URL(`${code}/index.html`, OUT), render(countryCopy(code, j), { country: code, base: '../', path: `${code}/` }));
    urls.push(`${SITE_URL}${code}/`);
  }
  writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  writeFileSync(new URL('robots.txt', OUT), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
  return urls.length;
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(`Built ${build()} pages into dist/`);
