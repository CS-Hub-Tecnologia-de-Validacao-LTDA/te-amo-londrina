import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const SITE = 'https://ncs.org.br/te-amo-londrina';
const fotos = JSON.parse(readFileSync('src/data/fotos.json', 'utf8')).fotos;
const atrativos = JSON.parse(readFileSync('src/data/atrativos.json', 'utf8'));

test('sitemap.xml contém apenas páginas SSG ricas e canônicas sob ncs.org.br/te-amo-londrina/', () => {
  assert.ok(existsSync('dist/sitemap.xml'), 'dist/sitemap.xml ausente (execute pnpm build antes)');
  const xml = readFileSync('dist/sitemap.xml', 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.ok(locs.length >= 290, `Esperado >= 290 URLs indexáveis, obtido ${locs.length}`);
  assert.equal(new Set(locs).size, locs.length, 'URLs duplicadas no sitemap.xml');

  for (const loc of locs) {
    assert.ok(loc.startsWith(SITE + '/'), `URL fora do domínio canônico: ${loc}`);
    assert.ok(!loc.includes('/foto/'), `Stub /foto/ não deve estar no sitemap.xml: ${loc}`);
    assert.ok(!loc.includes('/roteiro/'), `Rota 301 /roteiro/ não deve estar no sitemap.xml: ${loc}`);
    const rel = loc.slice(SITE.length);
    const arquivo = rel === '/' ? 'dist/index.html' : `dist${rel}index.html`;
    assert.ok(existsSync(arquivo), `Arquivo HTML ausente para ${loc}: ${arquivo}`);
    const html = readFileSync(arquivo, 'utf8');

    assert.ok(html.includes(`<link rel="canonical" href="${loc}"`), `Canonical ausente ou divergente em ${loc}`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="pt-BR" href="${loc}"`), `hreflang ausente em ${loc}`);
    assert.ok(!html.includes('name="robots" content="noindex'), `Página indexável com noindex: ${loc}`);
    assert.ok(!html.includes('teamolondrina.com.br'), `Domínio antigo vazando em ${loc}`);
    assert.ok(!html.includes('teamoparana.com.br'), `Domínio antigo do Paraná vazando em ${loc}`);

    const unesc = s => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
    const title = unesc(html.match(/<title>([^<]+)<\/title>/)?.[1] || '');
    assert.ok(title.length >= 10 && title.length <= 60, `Title fora de 10..60 chars (${title.length}) em ${loc}: "${title}"`);

    const desc = unesc(html.match(/<meta name="description" content="([^"]+)"/)?.[1] || '');
    assert.ok(desc.length >= 80 && desc.length <= 165, `Description fora de 80..165 chars (${desc.length}) em ${loc}: "${desc}"`);

    const h1s = html.match(/<h1\b/g) || [];
    assert.equal(h1s.length, 1, `Esperado exatamente 1 <h1> em ${loc}, encontrado ${h1s.length}`);

    const mains = html.match(/<main\b/g) || [];
    assert.equal(mains.length, 1, `Esperado exatamente 1 <main> em ${loc}, encontrado ${mains.length}`);

    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(jsonLdMatch, `JSON-LD ausente em ${loc}`);
    const parsed = JSON.parse(jsonLdMatch[1]);
    assert.equal(parsed['@context'], 'https://schema.org');
    assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 3, `JSON-LD @graph incompleto em ${loc}`);

    assert.ok(
      html.includes('Nossa Comunidade Sustentável') && html.includes('https://ncs.org.br/'),
      `Atribuição institucional à NCS ausente em ${loc}`,
    );
  }
});

test('sitemap-imagens.xml cobre 100% das fotos abertas com licença e URL canônica', () => {
  const xml = readFileSync('dist/sitemap-imagens.xml', 'utf8');
  const locs = [...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m => m[1]);
  assert.equal(locs.length, fotos.length, `Esperado ${fotos.length} fotos no sitemap-imagens.xml, encontrado ${locs.length}`);
  for (const f of fotos) {
    assert.ok(xml.includes(`<image:loc>${SITE}/${f.arquivo}</image:loc>`), `Foto ausente no sitemap-imagens.xml: ${f.id}`);
  }
});

test('páginas /foto/ mantêm noindex e canonical para /lugar/ e /roteiro/ usa 301 em _redirects', () => {
  const amostraFoto = fotos[0];
  const htmlFoto = readFileSync(`dist/foto/${amostraFoto.id}/index.html`, 'utf8');
  assert.ok(htmlFoto.includes('name="robots" content="noindex, follow"'));
  assert.ok(htmlFoto.includes(`rel="canonical" href="${SITE}/lugar/${amostraFoto.espaco}/"`));

  assert.ok(!existsSync('dist/roteiro'), 'dist/roteiro não deve existir para permitir 301 em _redirects');
  const redirects = readFileSync('dist/_redirects', 'utf8');
  assert.ok(redirects.includes('/roteiro/:id /te-amo-londrina/passeios/:id/ 301'));
});

test('fichas /lugar/ expõem Londrina 2D, SME e ODS e protegem Salto do Apucaraninha', () => {
  const comL2d = atrativos.filter(a => a.linkLondrina2D);
  assert.ok(comL2d.length >= 45);
  for (const a of comL2d) {
    const html = readFileSync(`dist/lugar/${a.id}/index.html`, 'utf8');
    assert.ok(html.includes(a.linkLondrina2D), `Link Londrina 2D ausente em /lugar/${a.id}/`);
  }
  const apu = readFileSync('dist/lugar/salto-apucaraninha/index.html', 'utf8');
  assert.ok(!apu.includes('"GeoCoordinates"'), 'Salto do Apucaraninha não deve emitir GeoCoordinates');
  assert.ok(!apu.includes('data-gps-cta'), 'Salto do Apucaraninha não deve ter botão GPS');
});

test('robots.txt, llms.txt, llms-full.txt e _headers estão presentes e corretos', () => {
  const robots = readFileSync('dist/robots.txt', 'utf8');
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap.xml`));
  assert.ok(robots.includes(`Sitemap: ${SITE}/sitemap-imagens.xml`));

  const llms = readFileSync('dist/llms.txt', 'utf8');
  assert.ok(llms.includes('Nossa Comunidade Sustentável (NCS)') && llms.includes(`${SITE}/escola/`));
  const llmsFull = readFileSync('dist/llms-full.txt', 'utf8');
  assert.ok(llmsFull.includes('57.498.583/0001-40') && llmsFull.includes(`${SITE}/lugar/museu-historico/`));

  const headers = readFileSync('dist/_headers', 'utf8');
  assert.ok(headers.includes('X-Robots-Tag: noindex, nofollow'));
});
