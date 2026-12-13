// Notifica o IndexNow (Bing, Yandex, Seznam, Naver) com todas as URLs canônicas do sitemap.xml.
import { readFileSync } from 'node:fs';

const HOST = 'ncs.org.br';
const KEY = 'ncs20261129a7f4e91c3b82d506f0e1b';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const xml = readFileSync('dist/sitemap.xml', 'utf8');
const urlList = [...xml.matchAll(/<loc>(https:\/\/ncs\.org\.br\/te-amo-londrina\/[^<]*)<\/loc>/g)].map(m => m[1]);

if (urlList.length === 0) {
  console.error('Nenhuma URL encontrada em dist/sitemap.xml. Execute pnpm build antes.');
  process.exit(1);
}

const payload = { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList };
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

console.log(`IndexNow Te Amo Londrina: HTTP ${res.status} (${urlList.length} URLs enviadas)`);
if (!res.ok && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
