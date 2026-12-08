import { JORNADA } from '../content/cadernos';
import { caminhoDe } from '../lib/rotas';
import type { MarcaDaJornada } from './mapa';

/**
 * As sessões marcadas no mapa. Com `comLinks`, as sessões disponíveis viram
 * links para a lição. `sessoes` limita quais aparecem (todas, sem ele).
 */
export function marcasDaJornada(comLinks: boolean, sessoes?: number[]): MarcaDaJornada[] {
  return JORNADA.filter((s) => !sessoes || sessoes.includes(s.numero)).map((s) => ({
    sessao: s.numero,
    lugar: s.lugar,
    rotulo: s.noMapa,
    ...(comLinks && s.conteudo
      ? { href: caminhoDe({ pagina: 'sessao', sessao: s.numero, modo: 'licao' }) }
      : {}),
  }));
}
