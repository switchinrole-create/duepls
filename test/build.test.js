import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../scripts/build.js';
import { JURISDICTIONS } from '../src/jurisdictions.js';

test('build emits a page per jurisdiction with no unfilled placeholders', () => {
  assert.equal(build(), Object.keys(JURISDICTIONS).length + 1);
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
