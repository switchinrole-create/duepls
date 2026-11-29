import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shareUrl, readShareParams } from '../src/share.js';

const countries = { de: {}, uk: {} };

test('shareUrl round-trips through readShareParams', () => {
  const url = shareUrl('https://x.io/duepls/de/?old=1#frag', { country: 'de', amount: '2500', due: '2026-10-15', asOf: '2026-11-29' });
  assert.equal(url, 'https://x.io/duepls/de/?c=de&amount=2500&due=2026-10-15&asof=2026-11-29');
  assert.deepEqual(readShareParams(new URL(url).search, countries), { country: 'de', amount: 2500, due: '2026-10-15', asOf: '2026-11-29' });
});

test('readShareParams drops anything invalid or unknown', () => {
  assert.deepEqual(readShareParams('?c=toString&amount=-5&due=2026-13&asof=<script>', countries), {});
  assert.deepEqual(readShareParams('?amount=abc&due=2026-01-01', countries), { due: '2026-01-01' });
});
