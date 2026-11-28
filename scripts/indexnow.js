// Tells IndexNow search engines (Bing, Yandex, Seznam, …) about the core URLs in dist/sitemap.xml.
// Per-company /payers/<number>/ pages are left to sitemap discovery: re-pinging thousands of
// unchanged URLs on every deploy looks like spam.
// Runs in CI after deploy; never fails the build.
import { readFileSync } from 'node:fs';
import { INDEXNOW_KEY } from '../src/config.js';

export function payload(sitemapXml, key) {
  const urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    .filter((u) => !/\/payers\/[A-Z0-9]{8}\/$/.test(u));
  if (urlList.length === 0) throw new Error('sitemap has no URLs');
  const root = urlList[0];
  return { host: new URL(root).host, key, keyLocation: `${root}${key}.txt`, urlList };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const body = payload(readFileSync(new URL('../dist/sitemap.xml', import.meta.url), 'utf8'), INDEXNOW_KEY);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(body),
    });
    console.log(`IndexNow: HTTP ${res.status} for ${body.urlList.length} URLs`);
  } catch (e) {
    console.log(`IndexNow skipped: ${e.message}`);
  }
}
