// Telemetria agregada, sem cookies e sem dados pessoais para o relato público da NCS.
// Envia apenas o nome do evento em mesma origem quando servido sob https://ncs.org.br.

export type EventoUsoNcs =
  | 'abriu'
  | 'explorou_mapa'
  | 'lugar'
  | 'passeio'
  | 'bussola'
  | 'carimbo'
  | 'rota_gps'
  | 'display_qr'
  | 'postal'
  | 'escola'
  | 'plano_aula_impresso'
  | 'compartilhou'
  | 'visitou_ncs';

const ENDPOINT = '/uso-externo/te-amo-londrina';
const CHAVE_PREFIXO = 'ncs:uso:te-amo-londrina:';

export function registrarUsoNcs(evento: EventoUsoNcs, deduplicarChave?: string): void {
  if (typeof window === 'undefined' || window.location.hostname !== 'ncs.org.br') return;

  if (deduplicarChave) {
    const chave = CHAVE_PREFIXO + evento + ':' + deduplicarChave;
    try {
      if (window.sessionStorage.getItem(chave) === '1') return;
      window.sessionStorage.setItem(chave, '1');
    } catch {
      // Sem sessionStorage: envia mesmo assim sem quebrar a navegação.
    }
  }

  const corpo = JSON.stringify({ evento });
  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([corpo], { type: 'text/plain' });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
    void fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: corpo,
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {});
  } catch {
    // Telemetria nunca interrompe a experiência do visitante.
  }
}
