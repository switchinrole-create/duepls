// Tells IndexNow search engines (Bing, Yandex, Seznam, …) about every URL in dist/sitemap.xml.
// Runs in CI after deploy; never fails the build.
import { readFileSync } from 'node:fs';
import { INDEXNOW_KEY } from '../src/config.js';

export function payload(sitemapXml, key) {
  const urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (urlList.length === 0) throw new Error('sitemap has no URLs');
  const root = urlList[0];
  return { host: new URL(root).host, key, keyLocation: `${root}${key}.txt`, urlList: urlList.slice(0, 10000) };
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
