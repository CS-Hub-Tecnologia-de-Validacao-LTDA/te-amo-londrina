// Pré-renderização dos links. Executar depois do Vite, sem servidor, API ou fetch externo.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { lugaresDaEdicao } from './lugares.mjs';
import { miniaturas } from './miniaturas.mjs';
import { atlas } from './atlas.mjs';
import { passeios } from './passeios.mjs';
import { gerarHubs } from './hubs.mjs';
import { imprimir } from './gravura.mjs';
import {
  BASE,
  IRMA_URL,
  L2D_URL,
  NCS_URL,
  SITE_URL,
  altFoto,
  jsonLdHome,
  normalizarDescricao,
  normalizarTitulo,
  scriptJsonLd,
} from './seo-jsonld.mjs';
import assert from 'node:assert/strict';

const ler = n => JSON.parse(readFileSync('src/data/'+n+'.json','utf8'));
const h = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const xmlEsc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const pagina = readFileSync('dist/index.html','utf8');
const ld = pagina.includes('data-atlas="londrina"');
const local = ld ? 'Londrina' : 'Paraná';
const dominio = SITE_URL;
const fotos = new Map(ler('fotos').fotos.map(f=>[f.id,f]));
const lugares = new Map(ler('atrativos').map(a=>[a.id,a]));
const links = new Set(['/']);
const indexaveis = new Set(['/']);
const modelo = pagina.replace(/<main id="edicao">[\s\S]*?<\/main>/,'')
  .replace('<head>', `<head>\n    <base href="${BASE}/" />`);
const raiz = 'dist/previas';
mkdirSync(raiz,{recursive:true});

// Injeta JSON-LD estruturado na capa (dist/index.html)
const capaComJsonLd = pagina.replace('</head>', () => `    ${scriptJsonLd(jsonLdHome())}\n  </head>`);
writeFileSync('dist/index.html', capaComJsonLd);

async function publicar(
  tipo,
  slug,
  serie,
  titulo,
  descricao,
  etiqueta,
  foto,
  { verso = false, html = '', estilo = '', chamada = titulo, jsonLd = null, noindex = false, canonicalUrl = null } = {},
) {
  const indice = ['passeios','atlas','lugares','bussola','distritos','escola','agenda-2030','sobre'].includes(tipo) && slug === '';
  if (!indice) assert.match(slug,/^[a-z0-9_-]+$/);
  assert(titulo && descricao && etiqueta, [tipo,slug,titulo,descricao,etiqueta].join(' '));
  const path = indice ? '/'+tipo+'/' : '/'+tipo+'/'+slug+(verso?'/verso/':'/');
  assert(!links.has(path),path);
  links.add(path);
  if (!noindex) indexaveis.add(path);
  const destino = tipo+'='+slug+(verso?'&verso=1':'');
  const imagem = await imprimir({local, foto, serie, etiqueta, titulo:chamada});
  assert(imagem[0]===255 && imagem[1]===216 && imagem.length < 1024*1024,path);
  const hash = createHash('sha256').update(imagem).digest('hex').slice(0,14);
  writeFileSync(raiz+'/'+hash+'.jpg',imagem);
  const url = dominio+path;
  const canon = canonicalUrl || url;
  const arte = dominio+'/previas/'+hash+'.jpg';
  const alt = foto ? foto.legenda+' · '+foto.autor+' · '+foto.licenca+' · recorte' : 'Carimbo ilustrado do Te Amo '+local+' · '+titulo;
  const nome = normalizarTitulo(titulo, 'Te Amo '+local);
  const resumo = normalizarDescricao(descricao);
  const campos = {
    description:resumo, 'og:description':resumo,'twitter:description':resumo,
    'og:title':nome,'twitter:title':nome,'og:type':'article','og:url':canon,
    'og:image':arte,'og:image:secure_url':arte,'twitter:image':arte,'og:image:type':'image/jpeg',
    'og:image:alt':alt,'twitter:image:alt':alt,
  };
  let doc = modelo.replace(/<title>.*?<\/title>/,()=>'<title>'+h(nome)+'</title>')
    .replace(/<link rel="canonical" href="[^"]*"/,'<link rel="canonical" href="'+canon+'"')
    .replace(/<link rel="alternate" hreflang="pt-BR" href="[^"]*"/,'<link rel="alternate" hreflang="pt-BR" href="'+canon+'"')
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*"/,'<link rel="alternate" hreflang="x-default" href="'+canon+'"')
    .replace(/(<meta (?:property|name)="([^"]+)" content=")[^"]*"/g,
      (tag,antes,k)=>Object.hasOwn(campos,k) ? antes+h(campos[k])+'"' : tag);
  if (noindex) {
    doc = doc.replace('</head>', () => `    <meta name="robots" content="noindex, follow" />\n  </head>`);
  }
  if (foto) doc = doc.replace('</head>',()=>`    <link rel="license" href="${h(foto.licencaUrl)}" />
    <meta name="credit" content="${h(foto.autor+' · '+foto.origem)}" />
  </head>`);
  // Em todas as páginas SSG completas, removemos <base> para preservar fragmentos SVG locais (#id).
  if (html) {
    doc = doc.replace(`<base href="${BASE}/" />`, '').replaceAll('href="./', `href="${BASE}/`).replaceAll('src="./', `src="${BASE}/`);
    assert(!doc.includes('<base '), 'A página SSG não deve usar <base> para preservar fragmentos SVG');
  }
  if (estilo) doc=doc.replace('</head>',()=>`    <link rel="stylesheet" href="${h(estilo)}" />\n  </head>`);
  if (jsonLd) doc=doc.replace('</head>',()=>`    ${scriptJsonLd(jsonLd)}\n  </head>`);
  if (html) {
    doc = doc.replace(/<body>[\s\S]*?<\/body>/,()=>'<body>'+html+'</body>');
    assert(!doc.includes('id="app"'));
  } else {
    doc = doc.replace('</head>',`    <meta name="destino" content="${h(destino)}" />\n  </head>`)
      .replace('<body>',()=>`<body><noscript><h1>${h(titulo)}</h1><p>${h(descricao)}</p>
        ${foto?`<p><img src="${BASE}/${h(foto.arquivo)}" width="310" alt="${h(foto.legenda)}"><br><a href="${h(foto.origem)}">${h(foto.autor)}</a> · <a href="${h(foto.licencaUrl)}">${h(foto.licenca)}</a></p>`:''}
        <p>Ative o JavaScript para abrir o mapa. <a href="${BASE}/">Voltar à capa</a></p></noscript>`);
  }
  assert(doc.includes('property="og:image" content="'+arte+'"') && doc.includes('href="'+canon+'"') && !doc.includes('class="frontispicio"'),path);
  mkdirSync('dist'+path,{recursive:true});
  writeFileSync('dist'+path+'index.html',doc);
}

await miniaturas(fotos.values());
await lugaresDaEdicao({ler,h,fotos,lugares,publicar,ld,dominio,local});

// Páginas /foto/<id>/ preservadas para compartilhamento social/QR, mas com noindex + canonical para /lugar/<espaco>/ (excluídas do sitemap.xml)
for (const f of fotos.values()) {
  const a = lugares.get(f.espaco);
  await publicar(
    'foto',
    f.id,
    'Fotografias  /  '+(a.cidade || local),
    f.legenda,
    f.legenda+' · '+f.autor+' · '+f.dataTexto,
    f.dataTexto,
    f,
    { chamada: a.nomeCurto || a.nome, noindex: true, canonicalUrl: `${dominio}/lugar/${a.id}/` },
  );
}

if (ld) {
  const { memorias } = await import('./memorias.mjs');
  await memorias({ler,h,fotos,lugares,publicar});
}

await atlas({ler,h,fotos,lugares,publicar,ld,dominio,local});
await passeios({ler,h,fotos,lugares,publicar,ld,dominio,local});
await gerarHubs({ler,h,fotos,lugares,publicar});

// Verifica links internos da capa
const regexCapa = new RegExp(`href="${BASE}(\\/[a-z-]+\\/[^"]*)"`, 'g');
for (const m of pagina.matchAll(regexCapa)) {
  const path = m[1].split('?')[0].split('#')[0];
  assert(links.has(path) || existsSync('dist'+path), 'Link ausente na capa '+path);
}

const lastmod = new Date().toISOString().slice(0, 10);

// 1. sitemap.xml — apenas páginas ricas e indexáveis (zero stubs SPA)
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    [...indexaveis].map(k => `  <url><loc>${dominio}${k}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n') +
    '\n</urlset>\n',
);

// 2. sitemap-imagens.xml — todas as 93 fotos abertas ligadas às fichas canônicas /lugar/<id>/
const fotosPorLugar = new Map();
for (const f of fotos.values()) {
  if (!fotosPorLugar.has(f.espaco)) fotosPorLugar.set(f.espaco, []);
  fotosPorLugar.get(f.espaco).push(f);
}
const blocosImagem = [...fotosPorLugar.entries()].map(([espaco, listaFotos]) => {
  const a = lugares.get(espaco);
  const imgs = listaFotos.map(f => `    <image:image>
      <image:loc>${xmlEsc(dominio + '/' + f.arquivo)}</image:loc>
      <image:title>${xmlEsc(a.nome)}</image:title>
      <image:caption>${xmlEsc(altFoto(f, a))} (${xmlEsc(f.autor)} · ${xmlEsc(f.licenca)})</image:caption>
      <image:license>${xmlEsc(f.licencaUrl)}</image:license>
    </image:image>`).join('\n');
  return `  <url>\n    <loc>${dominio}/lugar/${espaco}/</loc>\n${imgs}\n  </url>`;
});
writeFileSync(
  'dist/sitemap-imagens.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    blocosImagem.join('\n') +
    '\n</urlset>\n',
);

// 3. robots.txt
writeFileSync(
  'dist/robots.txt',
  `User-agent: *\nAllow: /\nSitemap: ${dominio}/sitemap.xml\nSitemap: ${dominio}/sitemap-imagens.xml\n`,
);

// 4. llms.txt e llms-full.txt (descoberta semântica para motores de IA)
const atrativos = ler('atrativos');
const roteiros = ler('roteiros');
const regioes = ler('regioes');
const categorias = ler('categorias');
const ods = ler('ods');

writeFileSync(
  'dist/llms.txt',
  `# Te Amo Londrina

> Guia cultural, histórico e turístico gratuito de Londrina (PR), com ${atrativos.length} lugares, ${roteiros.length} roteiros prontos, ${fotos.size} fotografias sob licença aberta (TASL) e os 9 distritos oficiais (Lei Municipal 13.718). Produto da Simprax cedido gratuitamente à Organização da Sociedade Civil Nossa Comunidade Sustentável (NCS, CNPJ 57.498.583/0001-40), com curadoria territorial da Prof.ª Eliane Aparecida Candoti.

## Endereços principais
- Capa e mapa interativo: ${dominio}/
- Todos os ${atrativos.length} lugares: ${dominio}/lugares/
- ${roteiros.length} passeios e roteiros imprimíveis: ${dominio}/passeios/
- Bússola de viagem (120 pontos de partida): ${dominio}/bussola/
- Atlas fotográfico (${fotos.size} imagens abertas): ${dominio}/atlas/
- Os 9 distritos de Londrina (Lei 13.718): ${dominio}/distritos/
- Para a escola (ODS 4, Rota Negra e Indígena, ponte SME e Londrina 2D): ${dominio}/escola/
- Agenda 2030 em Londrina (ODS 4, 8, 10, 11, 12, 15 e 17): ${dominio}/agenda-2030/
- Sobre o guia, governança e neutralidade editorial: ${dominio}/sobre/

## Regiões de Londrina
${regioes.map(r => `- [${r.nome}](${dominio}/regiao/${r.id}/): ${r.resumo}`).join('\n')}

## O que fazer por tema
${categorias.map(c => `- [${c.nome}](${dominio}/o-que-fazer/${c.id}/): ${c.descricao}`).join('\n')}

## Ecossistema Nossa Comunidade Sustentável (NCS)
- Portal institucional NCS: ${NCS_URL}
- Relato público de impacto: ${NCS_URL}relato-de-impacto
- Londrina 2D (passeio histórico em 3 épocas): ${L2D_URL}
- Te Amo Paraná (guia estadual com 399 municípios): ${IRMA_URL}/
`,
);

writeFileSync(
  'dist/llms-full.txt',
  `# Te Amo Londrina — Catálogo Completo

Produto da Simprax cedido gratuitamente à Nossa Comunidade Sustentável (NCS — CNPJ 57.498.583/0001-40).
URL canônica: ${dominio}/
Contato institucional: contato@ncs.org.br

## Agenda 2030 (ODS)
${ods.map(o => `- ODS ${o.numero} — ${o.titulo}: ${o.descricaoCurta}`).join('\n')}

## Roteiros (${roteiros.length})
${roteiros.map(r => `- ${r.nome} (${r.duracao}, ${r.distanciaAprox}, ${r.paradas.length} paradas): ${r.subtitulo} — ${dominio}/passeios/${r.id}/`).join('\n')}

## Lugares mapeados (${atrativos.length})
${atrativos.map(a => `- ${a.nome} (${a.regiao} · ${a.categoria} · ${a.acesso}): ${a.resumo} — ${dominio}/lugar/${a.id}/`).join('\n')}
`,
);

console.log(`${indexaveis.size} páginas indexáveis (${links.size} totais) e ${fotos.size} fotos em sitemap-imagens.xml em ${local}`);
