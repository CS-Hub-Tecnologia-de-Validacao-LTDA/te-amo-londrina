import { BASE, semBase } from './rotas.ts';

// Preserva inclusive a rota de recuperação usada em aparelhos sem WebGL.
const paginas = ['modo','mapa','viagem','lugar','regiao','roteiro','satelite','origem','cidade','olhares','foto','galeria','aula','escola','xr'];
export function abreAtlas(params: URLSearchParams) {
  return paginas.some(chave => params.has(chave));
}

// Internamente o guia continua usando os parâmetros das primeiras edições.
// A barra de endereço conserva a página ilustrada sob /te-amo-londrina/, inclusive ao passar de foto.
const rota = /^\/(lugar|roteiro|foto|viagem|olhares|aula)\/([a-z0-9_-]+)(\/verso)?\/?$/;
export function lerEndereco(href = location.href) {
  const url = new URL(href);
  const interno = semBase(url.pathname);
  const match = rota.exec(interno);
  if (match) {
    url.pathname = BASE + '/';
    url.searchParams.set(match[1], match[2]);
    if (match[1] === 'viagem' && match[3]) url.searchParams.set('verso','1');
  } else if (interno === '/') {
    url.pathname = BASE + '/';
  }
  return url;
}

export function linkDoGuia(estado: URL) {
  const url = new URL(estado.href);
  const params = url.searchParams;
  for (const chave of ['lugar','roteiro','olhares','foto','viagem']) {
    const id = params.get(chave);
    if (!id || !/^[a-z0-9_-]+$/.test(id)) continue;
    const verso = chave === 'viagem' && params.get('verso') === '1';
    url.pathname = BASE + '/' + chave + '/' + id + (verso ? '/verso/' : '/');
    params.delete(chave);
    if (verso) params.delete('verso');
    if (chave !== 'lugar') params.delete('mapa');
    return url;
  }
  url.pathname = BASE + '/';
  if (!abreAtlas(params)) params.set('mapa','1');
  return url;
}
