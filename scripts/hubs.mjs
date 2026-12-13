import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import {
  BASE,
  IRMA_URL,
  L2D_URL,
  NCS_URL,
  SITE_URL,
  altFoto,
  jsonLdArtigo,
  jsonLdColecao,
  jsonLdPaginaSimples,
  rodapeInstitucionalHtml,
} from './seo-jsonld.mjs';

const DISTRITOS_OFICIAIS = [
  { id: 'sede', nome: 'Distrito Sede (Londrina)', resumo: 'Núcleo urbano histórico, Centro, Lagos Igapó, Zerão, UEL, zonas Norte, Sul, Leste e Oeste.', lugarId: 'museu-historico' },
  { id: 'espirito-santo', nome: 'Espírito Santo', resumo: 'Território rural ao sul pela PR-538, lar da Capela Divino Espírito Santo e da memória negra da Venda dos Pretos.', lugarId: 'espirito-santo' },
  { id: 'guaravera', nome: 'Guaravera', resumo: 'Distrito no Terceiro Planalto paranaense, referência rural histórica da região sul de Londrina.', lugarId: 'guaravera' },
  { id: 'irere', nome: 'Irerê', resumo: 'Distrito de tradição agrícola e comunitária, ligado às estradas históricas do sul do município.', lugarId: 'irere' },
  { id: 'lerroville', nome: 'Lerroville', resumo: 'Distrito mais ao sul de Londrina, cercado por estradas de terra roxa e caminho para a bacia do Apucaraninha.', lugarId: 'lerroville' },
  { id: 'maravilha', nome: 'Maravilha', resumo: 'Distrito rural do eixo sul com paisagens de várzea, café e pequenas propriedades familiares.', lugarId: 'maravilha' },
  { id: 'paiquere', nome: 'Paiquerê', resumo: 'Comunidade rural do sul londrinense com patrimônio religioso, comércio local e paisagens abertas.', lugarId: 'paiquere' },
  { id: 'sao-luiz', nome: 'São Luiz', resumo: 'Distrito no eixo da PR-538 próximo à Mata dos Godoy, combinando agricultura familiar e conservação ambiental.', lugarId: 'sao-luiz' },
  { id: 'warta', nome: 'Warta', resumo: 'Distrito ao norte de Londrina com forte herança polonesa e café rural, vizinho ao patrimônio histórico do Heimtal.', lugarId: 'warta' },
];

function cssHub() {
  const conteudo = readFileSync('src/styles/hub.css', 'utf8');
  const caminho = '/assets/hub-' + createHash('sha256').update(conteudo).digest('hex').slice(0, 12) + '.css';
  writeFileSync('dist' + caminho, conteudo);
  return BASE + caminho;
}

function topoHub() {
  return `<nav class="hub-topo" aria-label="Navegação do Te Amo Londrina">
    <a href="${BASE}/">← Te Amo Londrina</a>
    <div class="hub-topo-links">
      <a href="${BASE}/lugares/">Lugares</a>
      <a href="${BASE}/passeios/">Passeios</a>
      <a href="${BASE}/bussola/">Bússola</a>
      <a href="${BASE}/escola/">Escola</a>
      <a href="${BASE}/agenda-2030/">Agenda 2030</a>
      <a href="${BASE}/sobre/">Sobre</a>
    </div>
  </nav>`;
}

function cardLugar(a, foto, h) {
  return `<article class="hub-card">
    ${foto ? `<img loading="lazy" decoding="async" src="${BASE}/${h(foto.arquivo)}" alt="${h(altFoto(foto, a))}" width="${foto.largura}" height="${foto.altura}" />` : ''}
    <small>${h(a.subtipo || a.acesso)} · ${h(a.anoMarco)}</small>
    <h3>${h(a.nome)}</h3>
    <p>${h(a.resumo)}</p>
    <a class="hub-card-link" href="${BASE}/lugar/${h(a.id)}/">Conhecer ${h(a.nomeCurto)} →</a>
  </article>`;
}

export async function gerarHubs({ ler, h, fotos, lugares, publicar }) {
  const estilo = cssHub();
  const atrativos = ler('atrativos');
  const regioes = ler('regioes');
  const categorias = ler('categorias');
  const roteiros = ler('roteiros');
  const ods = ler('ods');
  const fontes = ler('fontes');
  const travessia = ler('travessia');
  const olhares = ler('olhares');
  const fotoPrincipal = a => (a.fotoPrincipal ? fotos.get(a.fotoPrincipal) : undefined);

  // 1. 7 Hubs por Região (/regiao/<id>/)
  for (const r of regioes) {
    const lista = atrativos.filter(a => a.regiao === r.id);
    const capa = lista.map(fotoPrincipal).find(Boolean);
    const url = `${SITE_URL}/regiao/${r.id}/`;
    const desc = `${r.resumo} Confira ${lista.length} lugares em ${r.nomeCurto}, Londrina, com fotos abertas e rotas gratuitas.`;
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">Região de Londrina · ${lista.length} lugares</span>
        <h1>${h(r.nome)}</h1>
        <p class="hub-lead">${h(r.resumo)}</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${BASE}/?regiao=${h(r.id)}">Abrir ${h(r.nomeCurto)} no mapa</a>
          <a class="hub-btn-sec" href="${BASE}/lugares/">Ver todos os 121 lugares</a>
        </div>
      </header>
      <section aria-label="Lugares em ${h(r.nomeCurto)}">
        <h2>Lugares mapeados em ${h(r.nomeCurto)}</h2>
        <div class="hub-grid">${lista.map(a => cardLugar(a, fotoPrincipal(a), h)).join('')}</div>
      </section>
      <section aria-label="Outras regiões de Londrina">
        <h2>Explorar outras regiões</h2>
        <div class="hub-rodape-links">${regioes.filter(x => x.id !== r.id).map(x => `<a href="${BASE}/regiao/${h(x.id)}/">${h(x.nomeCurto)}</a>`).join('')}</div>
      </section>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdColecao({
      titulo: `${r.nomeCurto} em Londrina`,
      descricao: desc,
      url,
      secaoPai: ['Lugares', `${SITE_URL}/lugares/`],
      itens: lista.map(a => ({ nome: a.nome, url: `${SITE_URL}/lugar/${a.id}/` })),
    });
    await publicar('regiao', r.id, 'Regiões  /  Londrina', `${r.nomeCurto}: o que ver em Londrina`, desc, `${lista.length} lugares`, capa, { html, estilo, jsonLd, chamada: r.nomeCurto });
  }

  // 2. 7 Hubs por Categoria (/o-que-fazer/<cat>/)
  for (const c of categorias) {
    const lista = atrativos.filter(a => a.categoria === c.id);
    const capa = lista.map(fotoPrincipal).find(Boolean);
    const url = `${SITE_URL}/o-que-fazer/${c.id}/`;
    const desc = `${c.descricao} Descubra ${lista.length} opções de ${c.nome.toLowerCase()} em Londrina no guia gratuito da NCS.`;
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">O que fazer em Londrina · ${lista.length} lugares</span>
        <h1>${h(c.nome)}</h1>
        <p class="hub-lead">${h(c.descricao)}</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${BASE}/?mapa=1">Abrir no mapa interativo</a>
          <a class="hub-btn-sec" href="${BASE}/passeios/">Ver roteiros prontos</a>
        </div>
      </header>
      <section aria-label="${h(c.nome)} em Londrina">
        <h2>${lista.length} lugares em ${h(c.nome)}</h2>
        <div class="hub-grid">${lista.map(a => cardLugar(a, fotoPrincipal(a), h)).join('')}</div>
      </section>
      <section aria-label="Outras categorias">
        <h2>Mais temas em Londrina</h2>
        <div class="hub-rodape-links">${categorias.filter(x => x.id !== c.id).map(x => `<a href="${BASE}/o-que-fazer/${h(x.id)}/">${h(x.nome)}</a>`).join('')}</div>
      </section>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdColecao({
      titulo: `${c.nome} em Londrina`,
      descricao: desc,
      url,
      secaoPai: ['Lugares', `${SITE_URL}/lugares/`],
      itens: lista.map(a => ({ nome: a.nome, url: `${SITE_URL}/lugar/${a.id}/` })),
    });
    await publicar('o-que-fazer', c.id, 'O que fazer  /  Londrina', `${c.nome} em Londrina`, desc, `${lista.length} lugares`, capa, { html, estilo, jsonLd, chamada: c.nomeCurto });
  }

  // 3. Hub /distritos/ (Lei Municipal 13.718 / IPPUL)
  {
    const url = `${SITE_URL}/distritos/`;
    const rurais = atrativos.filter(a => a.regiao === 'distritos-rurais');
    const capa = fotos.get('warta-igreja-2026-coelho') || fotos.get('lerroville-estrada-2026-coelho');
    const desc = 'Conheça os 9 distritos oficiais de Londrina segundo a Lei Municipal 13.718 (IPPUL): Sede, Espírito Santo, Guaravera, Irerê, Lerroville, Maravilha, Paiquerê, São Luiz e Warta.';
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">Território Oficial · Lei Municipal nº 13.718 / IPPUL</span>
        <h1>Os 9 distritos de Londrina</h1>
        <p class="hub-lead">Londrina vai muito além do anel central. Conheça o distrito sede e os oito distritos rurais com estradas de terra roxa, capelas históricas, patrimônio imigrante, cultura negra e conservação ambiental.</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${BASE}/?regiao=distritos-rurais">Ver distritos no mapa</a>
          <a class="hub-btn-sec" href="${L2D_URL}">Explorar distritos no Londrina 2D ↗</a>
        </div>
      </header>
      <section aria-label="Lista dos 9 distritos de Londrina">
        <h2>Divisão distrital oficial</h2>
        <div class="hub-grid">
          ${DISTRITOS_OFICIAIS.map(d => {
            const a = lugares.get(d.lugarId);
            const f = a ? fotoPrincipal(a) : undefined;
            return `<article class="hub-card" style="--card-cor:#4B612A">
              ${f ? `<img loading="lazy" decoding="async" src="${BASE}/${h(f.arquivo)}" alt="${h(altFoto(f, a))}" width="${f.largura}" height="${f.altura}" />` : ''}
              <small>Distrito oficial · Lei 13.718</small>
              <h3>${h(d.nome)}</h3>
              <p>${h(d.resumo)}</p>
              ${a ? `<a class="hub-card-link" href="${BASE}/lugar/${h(a.id)}/">Abrir ficha de ${h(a.nomeCurto)} →</a>` : ''}
            </article>`;
          }).join('')}
        </div>
      </section>
      <section aria-label="Todos os registros dos distritos rurais">
        <h2>Mais lugares nos distritos e patrimônio rural (${rurais.length})</h2>
        <ul class="hub-lista">
          ${rurais.map(a => `<li><a href="${BASE}/lugar/${h(a.id)}/">${h(a.nome)}</a><span>${h(a.resumo)}</span></li>`).join('')}
        </ul>
      </section>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdColecao({
      titulo: 'Os 9 Distritos de Londrina',
      descricao: desc,
      url,
      itens: DISTRITOS_OFICIAIS.map(d => ({ nome: d.nome, url: `${SITE_URL}/lugar/${d.lugarId}/` })),
    });
    await publicar('distritos', '', 'Território  /  Londrina', 'Os 9 Distritos de Londrina', desc, 'Lei 13.718 · IPPUL', capa, { html, estilo, jsonLd });
  }

  // 4. Hub /escola/ (ODS 4 + Rota Negra e Indígena + Londrina 2D + SME)
  {
    const url = `${SITE_URL}/escola/`;
    const comL2d = atrativos.filter(a => a.linkLondrina2D);
    const comSme = atrativos.filter(a => a.linkConhecerLondrina);
    const rotaNegra = roteiros.find(r => r.id === 'rota-negra-e-indigena');
    const capa = fotos.get('museu-historico-2026-prado');
    const desc = 'Materiais gratuitos para aulas sobre Londrina (ODS 4): Rota Negra e Indígena, 47 pontes com o Londrina 2D em três épocas, 9 referências da SME e Caderno do 4º ano.';
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">Educação Pública · ODS 4 · Estudo da Cidade</span>
        <h1>Para a escola: Londrina em aula</h1>
        <p class="hub-lead">Fichas históricas sem anúncios, fotografias sob licença aberta (TASL) e roteiros de estudo alinhados à curadoria da Prof.ª Eliane Aparecida Candoti, em ponte com o Londrina 2D e o Conhecer Londrina Digital (SME).</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${BASE}/passeios/rota-negra-e-indigena/">Rota Negra e Indígena (11 paradas)</a>
          <a class="hub-btn-sec" href="${L2D_URL}escola/">Materiais do Londrina 2D ↗</a>
          <a class="hub-btn-sec" href="${IRMA_URL}/escola/">Te Amo Paraná na Escola ↗</a>
        </div>
      </header>
      <section aria-label="Rota Negra e Indígena">
        <h2>Caminhos da Memória: Rota Negra e Indígena</h2>
        <p>${h(rotaNegra?.descricao || '')}</p>
        <p><strong>Nota ética de mediação:</strong> o registro do Salto do Apucaraninha permanece em modo somente leitura, sem indicação de visita livre em território indígena Kaingang.</p>
        <p><a class="hub-btn-sec" href="${BASE}/passeios/rota-negra-e-indigena/">Abrir roteiro completo e imprimível →</a></p>
      </section>
      <section aria-label="Referências Conhecer Londrina Digital (SME)">
        <h2>Ponte com o Conhecer Londrina Digital (SME) — ${comSme.length} fichas</h2>
        <ul class="hub-lista">
          ${comSme.map(a => `<li><a href="${BASE}/lugar/${h(a.id)}/">${h(a.nome)}</a><span>${h(a.resumo)} · <a href="${h(a.linkConhecerLondrina)}" target="_blank" rel="noopener">Abrir no Conhecer Londrina (SME) ↗</a></span></li>`).join('')}
        </ul>
      </section>
      <section aria-label="Ponte com o Londrina 2D">
        <h2>Ver Londrina em três épocas (1934, 1950 e atual) — ${comL2d.length} lugares conectados</h2>
        <p>Os ${comL2d.length} lugares abaixo abrem diretamente na cena equivalente do jogo educativo <a href="${L2D_URL}">Londrina 2D</a>, permitindo comparar o mapa atual com a memória urbana ilustrada.</p>
        <div class="hub-rodape-links">
          ${comL2d.map(a => `<a href="${BASE}/lugar/${h(a.id)}/">${h(a.nomeCurto)}</a>`).join('')}
        </div>
      </section>
      <section aria-label="Caderno do 4º ano e Memórias">
        <h2>Memórias de Londrina e Caderno do 4º Ano</h2>
        <p>Use as 6 narrativas de <a href="${BASE}/memoria/estacao/">Memórias de Londrina</a> (Estação, Rodoviária, Ouro Verde, Calçadão, AROL e Memorial do Pioneiro) junto com as atividades do <a href="${IRMA_URL}/quarto-ano/rotulo/">Caderno do 4º Ano no Te Amo Paraná ↗</a>.</p>
      </section>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdPaginaSimples({
      titulo: 'Para a Escola — Estudo da Cidade de Londrina',
      descricao: desc,
      url,
      tipo: 'LearningResource',
    });
    await publicar('escola', '', 'Educação  /  ODS 4', 'Para a escola: Londrina em aula', desc, 'ODS 4 · Estudo da Cidade', capa, { html, estilo, jsonLd, chamada: 'Londrina em aula' });
  }

  // 5. Hub /agenda-2030/ (7 ODS incluindo ODS 4 e ODS 17)
  {
    const url = `${SITE_URL}/agenda-2030/`;
    const capa = fotos.get('jardim-botanico-trilha-2026-coelho') || fotos.get('lago-igapo-entardecer-2026-prado');
    const desc = 'Como o guia Te Amo Londrina articula os ODS 4, 8, 10, 11, 12, 15 e 17 da Agenda 2030 da ONU em parceria com a Nossa Comunidade Sustentável (NCS).';
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">Agenda 2030 da ONU · Impacto Territorial NCS</span>
        <h1>Agenda 2030 em Londrina</h1>
        <p class="hub-lead">Cada lugar, roteiro e atividade escolar do Te Amo Londrina conecta patrimônio, educação pública, economia criativa, biodiversidade e transparência institucional aos Objetivos de Desenvolvimento Sustentável.</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${NCS_URL}agenda-2030">Agenda 2030 no portal da NCS ↗</a>
          <a class="hub-btn-sec" href="${NCS_URL}relato-de-impacto">Relato público de impacto ↗</a>
        </div>
      </header>
      <section aria-label="Objetivos de Desenvolvimento Sustentável mapeados">
        <h2>7 ODS estruturantes do guia</h2>
        <div class="hub-grid">
          ${ods.map(o => {
            const relacionados = atrativos.filter(a => a.ods.includes(o.codigo));
            const notaQtd = o.codigo === 'ODS4'
              ? 'Presente no hub Para a Escola, nas 6 Memórias e na Rota Negra e Indígena'
              : o.codigo === 'ODS17'
                ? 'Base da cessão gratuita Simprax → NCS e da rede aberta de anfitriões'
                : `${relacionados.length} lugares mapeados em Londrina`;
            return `<article class="hub-card" id="ods-${o.numero}" style="--card-cor:${h(o.cor)}">
              <span class="hub-ods-badge" style="background:${h(o.cor)}">ODS ${o.numero}</span>
              <h3>${h(o.titulo)}</h3>
              <small>${h(o.metaTurismo)}</small>
              <p>${h(o.descricaoCurta)}</p>
              <p><strong>${h(notaQtd)}</strong></p>
              ${relacionados.length ? `<a class="hub-card-link" href="${BASE}/lugar/${h(relacionados[0].id)}/">Exemplo: ${h(relacionados[0].nomeCurto)} →</a>` : `<a class="hub-card-link" href="${BASE}/${o.codigo === 'ODS4' ? 'escola' : 'sobre'}/">Ver página dedicada →</a>`}
            </article>`;
          }).join('')}
        </div>
      </section>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdPaginaSimples({
      titulo: 'Agenda 2030 em Londrina — ODS e Impacto NCS',
      descricao: desc,
      url,
    });
    await publicar('agenda-2030', '', 'Agenda 2030  /  NCS', 'Agenda 2030 em Londrina', desc, 'ODS 4, 8, 10, 11, 12, 15 e 17', capa, { html, estilo, jsonLd });
  }

  // 6. Hub /sobre/ (Governança, cessão Simprax -> NCS, neutralidade, fontes, privacidade)
  {
    const url = `${SITE_URL}/sobre/`;
    const capa = fotos.get('museu-de-arte-2026-nakai') || fotos.get('lago-igapo-entardecer-2026-prado');
    const desc = 'Te Amo Londrina é um produto da Simprax cedido gratuitamente à Nossa Comunidade Sustentável (NCS), com curadoria da Prof.ª Eliane Candoti e código aberto.';
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">Bem Público Digital · Licença Aberta · Zero Rastreamento</span>
        <h1>Sobre o Te Amo Londrina</h1>
        <p class="hub-lead">Um produto da <strong>Simprax</strong> cedido gratuitamente à <strong>Nossa Comunidade Sustentável (NCS)</strong>, construído para ser acessado direto no navegador por moradores, turistas, professores e estudantes — sem aplicativo, sem login e sem anúncios.</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${NCS_URL}">Conhecer a NCS ↗</a>
          <a class="hub-btn-sec" href="${NCS_URL}transparencia">Transparência e Estatuto ↗</a>
          <a class="hub-btn-sec" href="mailto:contato@ncs.org.br">contato@ncs.org.br</a>
        </div>
      </header>
      <section aria-label="Quem realiza o guia">
        <h2>Realização e curadoria</h2>
        <div class="hub-grid">
          <article class="hub-card" style="--card-cor:#244acb">
            <small>OSC · Interesse Público &amp; Agenda 2030</small>
            <h3>Nossa Comunidade Sustentável (NCS)</h3>
            <p>Organização da Sociedade Civil sediada em Londrina (CNPJ 57.498.583/0001-40) que recebe o guia gratuitamente, mantém a publicação em <code>ncs.org.br</code> e presta contas no relato público de impacto.</p>
            <a class="hub-card-link" href="${NCS_URL}sobre">Conheça a NCS →</a>
          </article>
          <article class="hub-card" style="--card-cor:#7a2b1b">
            <small>Tecnologia &amp; Cartografia Aberta</small>
            <h3>Simprax</h3>
            <p>Responsável pela engenharia de software, cartografia aberta sobre OpenStreetMap, desempenho em redes móveis e cessão gratuita contínua do código (licença MIT) para a NCS.</p>
            <a class="hub-card-link" href="https://github.com/CS-Hub-Tecnologia-de-Validacao-LTDA/te-amo-londrina" target="_blank" rel="noopener">Código aberto no GitHub ↗</a>
          </article>
          <article class="hub-card" style="--card-cor:#115346">
            <small>Curadoria Territorial &amp; Patrimônio</small>
            <h3>Prof.ª Eliane Aparecida Candoti</h3>
            <p>Historiadora, educadora, coautora de <em>História e Geografia — Londrina</em> e conselheira do COMTUR. Curadoria patrimonial, Estudo da Cidade e autoria da Rota Negra e Indígena.</p>
            <a class="hub-card-link" href="${BASE}/escola/">Ver frentes educacionais →</a>
          </article>
        </div>
      </section>
      <section aria-label="Neutralidade editorial e privacidade">
        <h2>Neutralidade editorial e privacidade (LGPD)</h2>
        <p>O Te Amo Londrina não vende posições no mapa, não cobra taxa de inclusão e não exibe publicidade comportamental. Nenhuma instituição pública validou ou financiou formalmente esta versão.</p>
        <p>Os carimbos do Passaporte e lembranças ficam salvos apenas no navegador do visitante. Para prestar contas à sociedade no <a href="${NCS_URL}relato-de-impacto">Relato de Impacto da NCS</a>, o guia envia apenas contagens agregadas de eventos de uso sem cookies, sem contas e sem armazenamento de endereço IP ou dados pessoais.</p>
      </section>
      <section aria-label="Fontes e licenças">
        <h2>Fontes e referências (${fontes.length})</h2>
        <ul class="hub-lista">
          ${fontes.map(f => `<li><strong>${h(f.titulo)}</strong><span>${h(f.autoria)} — ${h(f.descricao)}${f.url ? ` <a href="${h(f.url)}" target="_blank" rel="noopener">Fonte ↗</a>` : ''}</span></li>`).join('')}
        </ul>
      </section>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdPaginaSimples({
      titulo: 'Sobre o Te Amo Londrina — Produto Simprax cedido à NCS',
      descricao: desc,
      url,
      tipo: 'AboutPage',
    });
    await publicar('sobre', '', 'Institucional  /  NCS', 'Sobre o Te Amo Londrina', desc, 'Simprax cedido à NCS', capa, { html, estilo, jsonLd });
  }

  // 7. Promover /viagem/<slug>/ (8) e /viagem/<slug>/verso/ (6) de stubs para SSG completos!
  for (const [idx, e] of travessia.entries()) {
    const prox = travessia[(idx + 1) % travessia.length];
    const ant = travessia[(idx - 1 + travessia.length) % travessia.length];
    for (const id of [e.foto, e.outra].filter(Boolean)) {
      const verso = id !== e.foto;
      const f = fotos.get(id);
      const a = lugares.get(f.espaco);
      const assunto = verso ? a.nomeCurto : e.assunto;
      const titulo = `${e.titulo || a.nomeCurto} · ${assunto}`;
      const texto = verso ? e.reverso : e.texto;
      const pathRel = `/viagem/${e.slug}/${verso ? 'verso/' : ''}`;
      const url = SITE_URL + pathRel;
      const outroLado = e.outra
        ? (verso
            ? `<a class="hub-btn-sec" href="${BASE}/viagem/${h(e.slug)}/">${h(e.depois || 'Ver primeira foto')}</a>`
            : `<a class="hub-btn-sec" href="${BASE}/viagem/${h(e.slug)}/verso/">${h(e.antes || 'Virar fotografia')}</a>`)
        : '';
      const html = `<main id="edicao" class="hub-ncs">
        ${topoHub()}
        <header class="hub-cabeca">
          <span class="hub-selo">Viagem fotográfica · ${String(idx + 1).padStart(2, '0')} / ${String(travessia.length).padStart(2, '0')} · Da estação à terra roxa</span>
          <h1>${h(titulo)}</h1>
          <p class="hub-lead">${h(texto)}</p>
          <div class="hub-acoes">
            <a class="hub-btn" href="${BASE}/?viagem=${h(e.slug)}${verso ? '&verso=1' : ''}">Abrir em tela cheia com trilha sonora</a>
            <a class="hub-btn-sec" href="${BASE}/lugar/${h(a.id)}/">Ver ficha de ${h(a.nomeCurto)}</a>
            ${outroLado}
          </div>
        </header>
        <figure class="hub-foto-grande">
          <img fetchpriority="high" src="${BASE}/${h(f.arquivo)}" alt="${h(altFoto(f, a))}" width="${f.largura}" height="${f.altura}" />
          <figcaption><strong>${h(f.dataTexto)}</strong> · ${h(f.legenda)} · <a href="${h(f.origem)}" target="_blank" rel="noopener">${h(f.autor)}</a> · <a href="${h(f.licencaUrl)}" target="_blank" rel="noopener">${h(f.licenca)}</a> · ${h(f.alterada)}</figcaption>
        </figure>
        <nav class="hub-nav-seq" aria-label="Sequência da viagem fotográfica">
          <a href="${BASE}/viagem/${h(ant.slug)}/">← ${h(ant.titulo)}</a>
          <a href="${BASE}/viagem/${h(prox.slug)}/">${h(prox.titulo)} →</a>
        </nav>
        ${rodapeInstitucionalHtml()}
      </main>`;
      const jsonLd = jsonLdArtigo({
        titulo,
        descricao: texto,
        url,
        secaoNome: 'Viagem fotográfica',
        secaoUrl: `${SITE_URL}/viagem/${travessia[0].slug}/`,
        foto: f,
        lugar: a,
      });
      await publicar('viagem', e.slug, 'Da estação à terra roxa', titulo, texto, assunto, f, { verso, html, estilo, jsonLd, chamada: e.titulo || a.nomeCurto });
    }
  }

  // 8. Promover /olhares/<slug>/ (8) de stubs para dípticos SSG completos!
  for (const [idx, par] of olhares.entries()) {
    const prox = olhares[(idx + 1) % olhares.length];
    const ant = olhares[(idx - 1 + olhares.length) % olhares.length];
    const [imgPr, imgLd] = par.imagens;
    const fLd = fotos.get(imgLd.id);
    const aLd = lugares.get(fLd.espaco);
    const url = `${SITE_URL}/olhares/${par.slug}/`;
    const desc = `${par.pergunta} Compare fotografias abertas de ${imgPr.cidade} e ${imgLd.cidade} no ensaio Dois Olhares (Te Amo Londrina e Te Amo Paraná).`;
    const html = `<main id="edicao" class="hub-ncs">
      ${topoHub()}
      <header class="hub-cabeca">
        <span class="hub-selo">Dois olhares · ${String(idx + 1).padStart(2, '0')} / ${String(olhares.length).padStart(2, '0')} · ${h(imgPr.cidade)} e ${h(imgLd.cidade)}</span>
        <h1>${h(par.titulo)}</h1>
        <p class="hub-lead">${h(par.pergunta)}</p>
        <div class="hub-acoes">
          <a class="hub-btn" href="${BASE}/?olhares=${h(par.slug)}">Abrir díptico na galeria</a>
          <a class="hub-btn-sec" href="${IRMA_URL}/olhares/${h(par.slug)}/">Ver no Te Amo Paraná ↗</a>
        </div>
      </header>
      <div class="hub-diptico">
        <figure>
          <a href="${BASE}/lugar/${h(imgLd.espaco)}/"><img fetchpriority="high" src="${BASE}/${h(imgLd.arquivo)}" alt="${h(altFoto(fLd, aLd))}" /></a>
          <figcaption><strong>${h(imgLd.cidade)} · <a href="${BASE}/lugar/${h(imgLd.espaco)}/">${h(imgLd.nome)}</a></strong><br />${h(imgLd.legenda)}<br /><a href="${h(imgLd.origem)}" target="_blank" rel="noopener">${h(imgLd.autor)}</a> · <a href="${h(imgLd.licencaUrl)}" target="_blank" rel="noopener">${h(imgLd.licenca)}</a></figcaption>
        </figure>
        <figure>
          <a href="${IRMA_URL}/lugar/${h(imgPr.espaco)}/"><img loading="lazy" src="${IRMA_URL}/${h(imgPr.arquivo)}" alt="${h(imgPr.legenda)}" /></a>
          <figcaption><strong>${h(imgPr.cidade)} · <a href="${IRMA_URL}/lugar/${h(imgPr.espaco)}/">${h(imgPr.nome)} ↗</a></strong><br />${h(imgPr.legenda)}<br /><a href="${h(imgPr.origem)}" target="_blank" rel="noopener">${h(imgPr.autor)}</a> · <a href="${h(imgPr.licencaUrl)}" target="_blank" rel="noopener">${h(imgPr.licenca)}</a></figcaption>
        </figure>
      </div>
      <nav class="hub-nav-seq" aria-label="Mais dípticos Dois Olhares">
        <a href="${BASE}/olhares/${h(ant.slug)}/">← ${h(ant.titulo)}</a>
        <a href="${BASE}/olhares/${h(prox.slug)}/">${h(prox.titulo)} →</a>
      </nav>
      ${rodapeInstitucionalHtml()}
    </main>`;
    const jsonLd = jsonLdArtigo({
      titulo: par.titulo,
      descricao: desc,
      url,
      secaoNome: 'Dois olhares',
      secaoUrl: `${SITE_URL}/olhares/${olhares[0].slug}/`,
      foto: fLd,
      lugar: aLd,
    });
    await publicar('olhares', par.slug, 'Dois olhares', par.titulo, desc, `${imgPr.cidade} e ${imgLd.cidade}`, fLd, { html, estilo, jsonLd });
  }
}
