import { BASE, IRMA_URL, L2D_URL, NCS_URL, ORIGEM, SITE_URL } from '../src/lib/rotas.ts';

export const NCS_ID = 'https://ncs.org.br/#ncs';
export const SIMPRAX_ID = 'https://www.simprax.ai/#organization';
export const WEBSITE_ID = SITE_URL + '/#website';

export function normalizarTitulo(titulo, sufixo = 'Te Amo Londrina') {
  const limpo = String(titulo).replace(/\s+/g, ' ').trim();
  const completo = `${limpo} — ${sufixo}`;
  if (completo.length <= 60) return completo;
  const curto = `${limpo} | ${sufixo}`;
  if (curto.length <= 60) return curto;
  const mini = `${limpo} — Londrina`;
  if (mini.length <= 60) return mini;
  if (limpo.length <= 60) return limpo;
  return limpo.slice(0, 59).replace(/\s+\S*$/, '') + '…';
}

export function normalizarDescricao(desc, complemento = 'Guia gratuito Te Amo Londrina, produto da Simprax cedido à NCS.') {
  let texto = String(desc || '').replace(/\s+/g, ' ').trim();
  if (texto.length < 90) {
    const sep = /[.!?]$/.test(texto) ? ' ' : '. ';
    texto = `${texto}${sep}${complemento}`;
  }
  if (texto.length > 160) {
    texto = texto.slice(0, 156).replace(/\s+\S*$/, '') + '…';
  }
  return texto;
}

export function altFoto(f, a) {
  if (!f) return '';
  const base = String(f.legenda || '').trim();
  if (base.length >= 25) return base;
  const nome = a ? (a.nome || a.nomeCurto) : 'Londrina';
  return `${base} — ${nome}, Londrina (PR)`;
}

export function tipoLugarSchema(a) {
  const txt = `${a.id} ${a.nome} ${a.subtipo || ''}`.toLowerCase();
  if (/\b(museu|mctl|memorial|acervo)\b/.test(txt)) return 'Museum';
  if (/\b(catedral|igreja|capela|santu[aá]rio|mesquita|templo|par[oó]quia)\b/.test(txt)) return 'PlaceOfWorship';
  if (/\b(parque|bosque|jardim bot[aâ]nico|mata|lago|aterro|zer[aã]o|salto)\b/.test(txt)) return 'Park';
  if (/\b(caf[eé]|cafeteria|padaria|confeitaria)\b/.test(txt)) return 'CafeOrCoffeeShop';
  if (a.categoria === 'boemia' || /\b(bar|boteco|cervejaria|pub|choperia)\b/.test(txt)) return 'BarOrPub';
  if (a.categoria === 'sabores' || /\b(restaurante|mercado|mercad[aã]o|feira|pastel|cozinha|churrascaria|cantina)\b/.test(txt)) return 'Restaurant';
  if (/\b(teatro|cine|concha|vila cultural|planet[aá]rio)\b/.test(txt)) return 'PerformingArtsTheater';
  if (/\b(est[aá]dio|aut[oó]dromo|moring[aã]o|gin[aá]sio)\b/.test(txt)) return 'StadiumOrArena';
  if (/\b(campus|uel|universidade)\b/.test(txt)) return 'CollegeOrUniversity';
  if (a.categoria === 'patrimonio') return 'LandmarksOrHistoricalBuildings';
  return 'TouristAttraction';
}

export function entidadesBase() {
  return [
    {
      '@type': ['NGO', 'Organization'],
      '@id': NCS_ID,
      name: 'Nossa Comunidade Sustentável (NCS)',
      alternateName: 'NCS',
      url: NCS_URL,
      email: 'contato@ncs.org.br',
      taxID: '57.498.583/0001-40',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Londrina',
        addressRegion: 'PR',
        addressCountry: 'BR',
      },
      sameAs: ['https://ncs.org.br/sobre', 'https://ncs.org.br/transparencia'],
    },
    {
      '@type': 'Organization',
      '@id': SIMPRAX_ID,
      name: 'Simprax',
      url: 'https://www.simprax.ai/',
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: 'Te Amo Londrina',
      url: SITE_URL + '/',
      inLanguage: 'pt-BR',
      description: 'Guia cultural e turístico gratuito de Londrina com 121 lugares, 13 roteiros, 93 fotos abertas e 9 distritos. Produto da Simprax cedido gratuitamente à NCS.',
      publisher: { '@id': NCS_ID },
      creator: { '@id': SIMPRAX_ID },
      isPartOf: { '@type': 'WebSite', url: NCS_URL, name: 'Nossa Comunidade Sustentável (NCS)' },
    },
  ];
}

export function breadcrumb(itens) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: itens.map(([name, item], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item,
    })),
  };
}

export function imageObject(f, a, baseUrl = SITE_URL) {
  if (!f) return null;
  const contentUrl = `${baseUrl}/${f.arquivo}`;
  return {
    '@type': 'ImageObject',
    contentUrl,
    url: contentUrl,
    width: f.largura,
    height: f.altura,
    caption: altFoto(f, a),
    creditText: `${f.autor} · ${f.acervo} · ${f.licenca}`,
    creator: { '@type': 'Person', name: f.autor },
    license: f.licencaUrl,
    acquireLicensePage: f.origem,
  };
}

export function jsonLdHome() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...entidadesBase(),
      {
        '@type': 'WebPage',
        '@id': SITE_URL + '/#webpage',
        url: SITE_URL + '/',
        name: 'Te Amo Londrina — Guia Cultural e Turístico',
        description: 'Guia gratuito de Londrina com 121 lugares, 13 roteiros, 93 fotos abertas e 9 distritos. Produto da Simprax cedido à Nossa Comunidade Sustentável (NCS).',
        inLanguage: 'pt-BR',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@type': 'City', name: 'Londrina', containedInPlace: { '@type': 'State', name: 'Paraná' } },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: SITE_URL + '/og-visite-londrina.png?v=20261213',
          width: 1200,
          height: 630,
        },
        relatedLink: [NCS_URL, L2D_URL, IRMA_URL + '/'],
      },
      breadcrumb([
        ['NCS', NCS_URL],
        ['Te Amo Londrina', SITE_URL + '/'],
      ]),
    ],
  };
}

export function jsonLdLugar({ a, d, estudo, fotosAqui, url, regiao, categoria }) {
  const imagens = fotosAqui.map(f => imageObject(f, a)).filter(Boolean);
  const lugar = {
    '@type': tipoLugarSchema(a),
    '@id': url + '#place',
    name: a.nome,
    description: a.resumo,
    url,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.endereco,
      addressLocality: 'Londrina',
      addressRegion: 'PR',
      addressCountry: 'BR',
    },
    isAccessibleForFree: a.acesso === 'Gratuito',
    publicAccess: !estudo,
  };
  if (!estudo && Array.isArray(a.coords)) {
    lugar.geo = { '@type': 'GeoCoordinates', latitude: a.coords[1], longitude: a.coords[0] };
  }
  if (imagens.length) lugar.image = imagens.length === 1 ? imagens[0] : imagens;
  if (a.linkOficial && /^https:\/\//.test(a.linkOficial)) lugar.sameAs = [a.linkOficial];
  if (a.faixaPreco && a.faixaPreco !== 'Gratuito') lugar.priceRange = a.faixaPreco;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...entidadesBase(),
      lugar,
      {
        '@type': 'WebPage',
        '@id': url + '#webpage',
        url,
        name: normalizarTitulo(a.nome),
        description: normalizarDescricao(a.resumo),
        inLanguage: 'pt-BR',
        isPartOf: { '@id': WEBSITE_ID },
        mainEntity: { '@id': url + '#place' },
        about: [regiao, categoria],
      },
      breadcrumb([
        ['NCS', NCS_URL],
        ['Te Amo Londrina', SITE_URL + '/'],
        ['Lugares', SITE_URL + '/lugares/'],
        [a.nomeCurto, url],
      ]),
    ],
  };
}

export function jsonLdPasseio({ r, x, pontos, foto, url }) {
  const trip = {
    '@type': 'TouristTrip',
    '@id': url + '#trip',
    name: x.titulo,
    description: x.convite,
    url,
    touristType: r.perfil,
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: pontos.length,
      itemListElement: pontos.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.nome,
        url: `${SITE_URL}/lugar/${p.id}/`,
      })),
    },
    provider: { '@id': NCS_ID },
  };
  if (foto) trip.image = imageObject(foto, pontos[0]);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...entidadesBase(),
      trip,
      breadcrumb([
        ['NCS', NCS_URL],
        ['Te Amo Londrina', SITE_URL + '/'],
        ['Passeios', SITE_URL + '/passeios/'],
        [x.titulo, url],
      ]),
    ],
  };
}

export function jsonLdArtigo({ titulo, descricao, url, secaoNome, secaoUrl, foto, lugar }) {
  const art = {
    '@type': 'Article',
    '@id': url + '#article',
    headline: titulo,
    description: normalizarDescricao(descricao),
    url,
    inLanguage: 'pt-BR',
    author: { '@id': NCS_ID },
    publisher: { '@id': NCS_ID },
    isPartOf: { '@id': WEBSITE_ID },
  };
  if (foto) art.image = imageObject(foto, lugar);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...entidadesBase(),
      art,
      breadcrumb([
        ['NCS', NCS_URL],
        ['Te Amo Londrina', SITE_URL + '/'],
        [secaoNome, secaoUrl],
        [titulo, url],
      ]),
    ],
  };
}

export function jsonLdColecao({ titulo, descricao, url, itens, secaoPai, tipoPagina = 'CollectionPage' }) {
  const crumbs = [
    ['NCS', NCS_URL],
    ['Te Amo Londrina', SITE_URL + '/'],
  ];
  if (secaoPai) crumbs.push(secaoPai);
  crumbs.push([titulo, url]);

  const page = {
    '@type': tipoPagina,
    '@id': url + '#webpage',
    url,
    name: normalizarTitulo(titulo),
    description: normalizarDescricao(descricao),
    inLanguage: 'pt-BR',
    isPartOf: { '@id': WEBSITE_ID },
    publisher: { '@id': NCS_ID },
  };
  if (itens?.length) {
    page.mainEntity = {
      '@type': 'ItemList',
      numberOfItems: itens.length,
      itemListElement: itens.slice(0, 60).map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.nome,
        url: it.url,
      })),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [...entidadesBase(), page, breadcrumb(crumbs)],
  };
}

export function jsonLdPaginaSimples({ titulo, descricao, url, tipo = 'WebPage', secaoPai }) {
  const crumbs = [
    ['NCS', NCS_URL],
    ['Te Amo Londrina', SITE_URL + '/'],
  ];
  if (secaoPai) crumbs.push(secaoPai);
  crumbs.push([titulo, url]);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      ...entidadesBase(),
      {
        '@type': tipo,
        '@id': url + '#webpage',
        url,
        name: normalizarTitulo(titulo),
        description: normalizarDescricao(descricao),
        inLanguage: 'pt-BR',
        isPartOf: { '@id': WEBSITE_ID },
        publisher: { '@id': NCS_ID },
      },
      breadcrumb(crumbs),
    ],
  };
}

export function rodapeInstitucionalHtml(escuro = false) {
  const cls = escuro ? 'rt-ncs-rodape' : 'hub-rodape';
  return `<div class="${cls}">
    <p><strong>Te Amo Londrina</strong> — produto da <a href="https://www.simprax.ai/" target="_blank" rel="noopener">Simprax</a> cedido gratuitamente à <a href="${NCS_URL}">Nossa Comunidade Sustentável (NCS)</a> (CNPJ 57.498.583/0001-40), com curadoria territorial da Prof.ª Eliane Aparecida Candoti. Acesso público, sem cadastro e sem anúncios.</p>
    <div class="hub-rodape-links">
      <a href="${BASE}/sobre/">Sobre o Guia</a>
      <a href="${BASE}/agenda-2030/">Agenda 2030 (ODS)</a>
      <a href="${BASE}/escola/">Para a Escola</a>
      <a href="${BASE}/distritos/">9 Distritos</a>
      <a href="${L2D_URL}">Londrina 2D ↗</a>
      <a href="${IRMA_URL}/">Te Amo Paraná ↗</a>
      <a href="${NCS_URL}relato-de-impacto">Relato de Impacto NCS ↗</a>
    </div>
  </div>`;
}

export function scriptJsonLd(obj) {
  return `<script type="application/ld+json">${JSON.stringify(obj).replaceAll('<', '\\u003c')}</script>`;
}

export { BASE, IRMA_URL, L2D_URL, NCS_URL, ORIGEM, SITE_URL };
