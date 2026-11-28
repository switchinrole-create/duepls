import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextSteps } from '../src/claims.js';

const names = (r) => r.routes.map((x) => x.name);

test('cross-border EU, undisputed, small: payment order and small claims', () => {
  assert.deepEqual(names(nextSteps({ you: 'de', client: 'fr', amount: 3000, disputed: false })),
    ['European Payment Order', 'European Small Claims Procedure']);
});

test('cross-border EU, disputed: small claims only up to €5,000, otherwise ordinary court advice', () => {
  assert.deepEqual(names(nextSteps({ you: 'nl', client: 'it', amount: 4000, disputed: true })), ['European Small Claims Procedure']);
  const big = nextSteps({ you: 'nl', client: 'it', amount: 9000, disputed: true });
  assert.deepEqual(names(big), []);
  assert.match(big.notes[0], /ordinary court claim/);
});

test('domestic: national procedure, with a warning if disputed', () => {
  assert.deepEqual(names(nextSteps({ you: 'uk', client: 'uk', amount: 800, disputed: false })), ['Money Claim Online (England and Wales)']);
  assert.match(nextSteps({ you: 'de', client: 'de', amount: 800, disputed: true }).notes[0], /undisputed/);
});

test('UK ↔ EU: no EU procedures after Brexit, claim in the client country', () => {
  const r = nextSteps({ you: 'uk', client: 'de', amount: 2000, disputed: false });
  assert.match(r.notes[0], /Brexit/);
  assert.deepEqual(names(r), ['Mahnverfahren (court payment order)']);
  assert.deepEqual(names(nextSteps({ you: 'fr', client: 'uk', amount: 2000, disputed: false })), ['Money Claim Online (England and Wales)']);
});

test('Denmark and non-EU clients get no EU route', () => {
  assert.match(nextSteps({ you: 'de', client: 'dk', amount: 100, disputed: false }).notes[0], /Denmark does not take part/);
  assert.deepEqual(names(nextSteps({ you: 'es', client: 'other', amount: 100, disputed: false })), []);
});

test('every route link is an https URL', () => {
  for (const you of ['uk', 'de', 'fr', 'eu']) for (const client of ['uk', 'de', 'fr', 'eu', 'dk']) {
    for (const r of nextSteps({ you, client, amount: 1000, disputed: false }).routes) if (r.url) assert.match(r.url, /^https:\/\//);
  }
});
