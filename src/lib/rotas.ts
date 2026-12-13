export const BASE = '/te-amo-londrina';
export const ORIGEM = 'https://ncs.org.br';
export const SITE_URL = ORIGEM + BASE;
export const IRMA_BASE = '/te-amo-parana';
export const IRMA_URL = ORIGEM + IRMA_BASE;
export const L2D_URL = ORIGEM + '/londrina-2d/';
export const NCS_URL = ORIGEM + '/';

export function rota(caminho = '/'): string {
  if (!caminho || caminho === '/') return BASE + '/';
  if (caminho === BASE || caminho.startsWith(BASE + '/')) return caminho;
  if (caminho.startsWith('?')) return BASE + '/' + caminho;
  return BASE + (caminho.startsWith('/') ? caminho : '/' + caminho);
}

export function semBase(pathname: string): string {
  if (pathname === BASE) return '/';
  if (pathname.startsWith(BASE + '/')) return pathname.slice(BASE.length) || '/';
  return pathname || '/';
}
