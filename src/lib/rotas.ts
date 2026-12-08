/**
 * `licao` é o modo lição (Fase 7). `apresentador` é a janela do apresentador,
 * aberta ao lado da lição. `estudo` e `apresentacao` são os modos antigos
 * (até a Fase 7): continuam no endereço só para levar à lição.
 */
export type Modo = 'estudo' | 'apresentacao' | 'apresentador' | 'licao';

export type Rota =
  | { pagina: 'capa' }
  | { pagina: 'caderno'; caderno: number }
  | { pagina: 'sessao'; sessao: number; modo: Modo }
  | { pagina: 'nao-encontrada'; caminho: string };

/**
 * Onde o site está publicado: `/` no servidor local e `/<repositório>/` no
 * GitHub Pages (vem do `base` do Vite). Sempre termina em barra.
 */
export const BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

/** Tira a base do começo do caminho: `/atlas-dados/caderno-1` → `/caderno-1`. */
export function semBase(caminho: string, base = BASE): string {
  if (base === '/') return caminho;
  if (caminho === base.slice(0, -1)) return '/';
  return caminho.startsWith(base) ? `/${caminho.slice(base.length)}` : caminho;
}

/** Põe a base no começo de um caminho do app: `/caderno-1` → `/atlas-dados/caderno-1`. */
export function comBase(caminho: string, base = BASE): string {
  return base === '/' ? caminho : `${base.slice(0, -1)}${caminho}`;
}

const NUMERO = '(0|[1-9]\\d*)';
const CADERNO = new RegExp(`^/caderno-${NUMERO}$`);
const SESSAO = new RegExp(`^/sessao-${NUMERO}/(estudo|apresentacao|apresentador|licao)$`);

/**
 * Transforma o caminho da URL numa rota. Ignora `?` e `#` e aceita barra no fim.
 * Não sabe quais cadernos e sessões existem: isso é conferido pelo app.
 */
export function resolverRota(endereco: string): Rota {
  const caminho = semBase(endereco.split(/[?#]/)[0] || '/');
  const limpo = caminho.length > 1 ? caminho.replace(/\/+$/, '') : caminho;

  if (limpo === '/' || limpo === '') return { pagina: 'capa' };

  const caderno = CADERNO.exec(limpo);
  if (caderno) return { pagina: 'caderno', caderno: Number(caderno[1]) };

  const sessao = SESSAO.exec(limpo);
  if (sessao) {
    return { pagina: 'sessao', sessao: Number(sessao[1]), modo: sessao[2] as Modo };
  }

  return { pagina: 'nao-encontrada', caminho: limpo };
}

/** O caminho de uma rota, já com a base. É o inverso de `resolverRota`. */
export function caminhoDe(rota: Rota): string {
  return comBase(caminhoSemBase(rota));
}

function caminhoSemBase(rota: Rota): string {
  switch (rota.pagina) {
    case 'capa':
      return '/';
    case 'caderno':
      return `/caderno-${rota.caderno}`;
    case 'sessao':
      return `/sessao-${rota.sessao}/${rota.modo}`;
    case 'nao-encontrada':
      return rota.caminho;
  }
}
