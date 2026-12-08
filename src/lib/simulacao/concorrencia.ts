/**
 * A última webcam (P06): a loja e o site tentam vender a única unidade.
 * Cada sessão avança um passo de cada vez, na ordem que o estudante escolher.
 *
 * - `ler-depois-gravar`: lê o estoque, decide e depois grava `estoque - 1` (com COMMIT).
 * - `gravar-com-condicao`: um UPDATE com `estoque >= 1` bloqueia a linha até o COMMIT;
 *   quem chega depois espera e, quando o bloqueio sai, reavalia a condição.
 */

export type Estrategia = 'ler-depois-gravar' | 'gravar-com-condicao';
export type Quem = 'loja' | 'site';
export const QUEM: Quem[] = ['loja', 'site'];
export const NOME: Record<Quem, string> = { loja: 'Loja', site: 'Site' };

export const ESTOQUE_DA_WEBCAM = 1;

export interface EstadoSessao {
  /** Quantos passos a sessão já deu (0, 1 ou 2). */
  passo: number;
  /** O que leu no SELECT (só em ler-depois-gravar). */
  lido?: number;
  /** Esperando o bloqueio da linha do P06. */
  esperando: boolean;
  /** Bloqueou a linha e ainda não fez COMMIT. */
  bloqueou: boolean;
  vendeu: boolean;
  semEstoque: boolean;
  fim: boolean;
}

export interface EstadoDisputa {
  estrategia: Estrategia;
  /** Estoque confirmado no banco. */
  estoque: number;
  sessoes: Record<Quem, EstadoSessao>;
  /** O que aconteceu, em ordem, para mostrar e anunciar. */
  registro: string[];
}

const sessaoNova = (): EstadoSessao => ({
  passo: 0,
  esperando: false,
  bloqueou: false,
  vendeu: false,
  semEstoque: false,
  fim: false,
});

export function novaDisputa(estrategia: Estrategia): EstadoDisputa {
  return {
    estrategia,
    estoque: ESTOQUE_DA_WEBCAM,
    sessoes: { loja: sessaoNova(), site: sessaoNova() },
    registro: [],
  };
}

const outra = (q: Quem): Quem => (q === 'loja' ? 'site' : 'loja');

export const podeAvancar = (e: EstadoDisputa, q: Quem) =>
  !e.sessoes[q].fim && !e.sessoes[q].esperando;

export const terminou = (e: EstadoDisputa) => QUEM.every((q) => e.sessoes[q].fim);

/** O texto do próximo passo de uma sessão, para o botão. */
export function proximoPasso(e: EstadoDisputa, q: Quem): string {
  const s = e.sessoes[q];
  if (s.fim) return 'terminou';
  if (s.esperando) return 'esperando o bloqueio';
  if (e.estrategia === 'ler-depois-gravar') {
    return s.passo === 0 ? 'ler o estoque' : 'gravar o pedido e baixar o estoque';
  }
  return s.passo === 0 ? 'UPDATE com a condição' : 'gravar o pedido e fazer COMMIT';
}

export function avancar(e: EstadoDisputa, q: Quem): EstadoDisputa {
  if (!podeAvancar(e, q)) return e;
  const novo: EstadoDisputa = structuredClone(e);
  const s = novo.sessoes[q];
  const nome = NOME[q];

  if (novo.estrategia === 'ler-depois-gravar') {
    if (s.passo === 0) {
      s.lido = novo.estoque;
      novo.registro.push(
        `${nome}: SELECT estoque → ${s.lido}, ${s.lido >= 1 ? 'tem estoque' : 'sem estoque'}`,
      );
      if (s.lido < 1) {
        s.semEstoque = true;
        s.fim = true;
      }
    } else {
      // Decide com o que leu antes, mesmo que o estoque já tenha mudado.
      novo.estoque -= 1;
      s.vendeu = true;
      s.fim = true;
      novo.registro.push(
        `${nome}: grava o pedido e baixa o estoque → ${formatar(novo.estoque)}, COMMIT`,
      );
    }
    s.passo += 1;
    return novo;
  }

  // gravar-com-condicao
  const o = novo.sessoes[outra(q)];
  if (s.passo === 0) {
    if (o.bloqueou) {
      s.esperando = true;
      novo.registro.push(`${nome}: o mesmo UPDATE → espera o bloqueio`);
    } else if (novo.estoque >= 1) {
      s.bloqueou = true;
      novo.registro.push(`${nome}: UPDATE … estoque >= 1 → 1 linha, bloqueia a linha do P06`);
    } else {
      s.semEstoque = true;
      s.fim = true;
      novo.registro.push(`${nome}: UPDATE … estoque >= 1 → 0 linhas, "sem estoque"`);
    }
    s.passo += 1;
    return novo;
  }

  // Segundo passo de quem bloqueou: grava o pedido e confirma.
  novo.estoque -= 1;
  s.bloqueou = false;
  s.vendeu = true;
  s.fim = true;
  s.passo += 1;
  novo.registro.push(
    `${nome}: grava o pedido e faz COMMIT → estoque ${formatar(novo.estoque)}, libera o P06`,
  );
  if (o.esperando) {
    // A outra sessão retoma e reavalia a condição com o estoque novo.
    o.esperando = false;
    if (novo.estoque >= 1) {
      o.bloqueou = true;
      novo.registro.push(`${NOME[outra(q)]}: retoma, a condição vale → 1 linha, bloqueia o P06`);
    } else {
      o.semEstoque = true;
      o.fim = true;
      novo.registro.push(
        `${NOME[outra(q)]}: retoma, a condição agora é falsa → 0 linhas, "sem estoque"`,
      );
    }
  }
  return novo;
}

/** Número com o sinal de menos tipográfico. */
export const formatar = (n: number) => (n < 0 ? `−${Math.abs(n)}` : String(n));

/** Quantas unidades foram vendidas ao todo. */
export const vendidas = (e: EstadoDisputa) => QUEM.filter((q) => e.sessoes[q].vendeu).length;
