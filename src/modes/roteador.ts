import { caderno, sessaoDaJornada } from '../content/cadernos';
import { caminhoDe, type Rota } from '../lib/rotas';
import { paginaCaderno } from './caderno';
import { paginaCapa } from './capa';
import { paginaApresentadorDaLicao } from './licao/apresentador';
import { paginaLicao } from './licao/pagina';
import { paginaNaoEncontrada } from './nao-encontrada';
import type { Pagina } from './pagina';

/**
 * Os endereços do antigo modo estudo e do deck (até a Fase 7) levam à lição,
 * sem criar entrada no histórico. Do estudo, `#bloco-<id>` vira `#<id>.1`;
 * do deck, a lição abre no começo.
 */
function levarParaALicao(sessao: number): void {
  const bloco = /^#bloco-([a-z0-9-]+)$/.exec(location.hash)?.[1];
  history.replaceState(
    history.state,
    '',
    caminhoDe({ pagina: 'sessao', sessao, modo: 'licao' }) + (bloco ? `#${bloco}.1` : ''),
  );
}

/** Escolhe a página de cada rota, conferindo se o caderno ou a sessão existem. */
export function paginaDe(rota: Rota): Pagina {
  switch (rota.pagina) {
    case 'capa':
      return paginaCapa();
    case 'caderno': {
      const c = caderno(rota.caderno);
      return c ? paginaCaderno(c) : paginaNaoEncontrada();
    }
    case 'sessao': {
      const s = sessaoDaJornada(rota.sessao);
      if (!s) return paginaNaoEncontrada();
      if (!s.conteudo) return paginaNaoEncontrada(s.numero);
      switch (rota.modo) {
        case 'estudo':
        case 'apresentacao':
          levarParaALicao(s.numero);
          return paginaLicao(s, s.conteudo);
        case 'apresentador':
          return paginaApresentadorDaLicao(s, s.conteudo);
        case 'licao':
          return paginaLicao(s, s.conteudo);
      }
    }
    case 'nao-encontrada':
      return paginaNaoEncontrada();
  }
}
