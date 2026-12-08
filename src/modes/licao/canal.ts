/** O canal que liga a lição e a janela do apresentador de uma sessão. */
import type { Posicao } from './modelo';

export type MensagemDaLicao = { tipo: 'ir'; posicao: Posicao } | { tipo: 'onde' };

export const nomeDoCanal = (sessao: number) => `atlas-licao-sessao-${sessao}`;

export function abrirCanal(sessao: number): BroadcastChannel | null {
  return typeof BroadcastChannel === 'function' ? new BroadcastChannel(nomeDoCanal(sessao)) : null;
}
