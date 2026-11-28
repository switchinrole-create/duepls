import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../scripts/build.js';
import { JURISDICTIONS } from '../src/jurisdictions.js';

test('build emits a page per jurisdiction with no unfilled placeholders', () => {
  assert.equal(build(), Object.keys(JURISDICTIONS).length * 2 + 2); // + home + rates
  for (const code of ['', ...Object.keys(JURISDICTIONS).map((c) => `${c}/`)]) {
    const html = readFileSync(new URL(`../dist/${code}index.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /\{\{\w+\}\}/, code);
    assert.match(html, /<link rel="canonical"/);
    const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    assert.equal(JSON.parse(ld[1])['@type'], 'FAQPage', code);
    assert.match(html, /embed\/\?c=/, code);
  }
});

test('embed widget is built and not indexed', () => {
  build();
  const html = readFileSync(new URL('../dist/embed/index.html', import.meta.url), 'utf8');
  assert.match(html, /noindex/);
  assert.match(html, /src\/embed\.js/);
});

test('letter pages contain all three tones and no unfilled placeholders', () => {
  build();
  for (const code of Object.keys(JURISDICTIONS)) {
    const html = readFileSync(new URL(`../dist/${code}/late-payment-letter/index.html`, import.meta.url), 'utf8');
    assert.doesNotMatch(html, /\{\{?\w+\}\}?/, code);
    assert.equal(html.match(/<pre class="letter">/g).length, 3, code);
  }
});

test('IndexNow key file and payload cover every sitemap URL under the site root', async () => {
  build();
  const { INDEXNOW_KEY } = await import('../src/config.js');
  const { payload } = await import('../scripts/indexnow.js');
  assert.equal(readFileSync(new URL(`../dist/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8'), INDEXNOW_KEY);
  const p = payload(readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8'), INDEXNOW_KEY);
  assert.equal(p.host, 'switchinrole-create.github.io');
  assert.ok(p.urlList.every((u) => u.startsWith(p.keyLocation.replace(/[^/]+\.txt$/, ''))));
});

test('rates table, rates.json and llms.txt list every jurisdiction with a verified rate', () => {
  build();
  const read = (f) => readFileSync(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  const data = JSON.parse(read('rates.json'));
  assert.equal(data.jurisdictions.length, Object.keys(JURISDICTIONS).length);
  for (const r of data.jurisdictions) {
    assert.ok(r.source.startsWith('https://'), r.code);
    assert.match(read('llms.txt'), new RegExp(r.name));
  }
  const html = read('rates/index.html');
  assert.doesNotMatch(html, /\{\{\w+\}\}/);
  assert.equal(html.match(/<tr><td>/g).length, data.jurisdictions.length);
});
