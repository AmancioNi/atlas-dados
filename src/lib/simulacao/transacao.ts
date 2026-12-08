/**
 * A transação do PED-0013: gravar o pedido e baixar o estoque do monitor (P02).
 * Só o que o exemplo ensina: o que cada sessão vê antes e depois do COMMIT,
 * o ROLLBACK e a queda do servidor no meio.
 */

export const PEDIDO_NOVO = 'PED-0013';
export const ESTOQUE_INICIAL = 32;

/** O que uma sessão enxerga do banco. */
export interface Visao {
  pedidoGravado: boolean;
  estoque: number;
}

export type Comando = 'insert' | 'update';

/** `transacao`: os comandos esperam o COMMIT. `sozinho`: cada comando é confirmado na hora. */
export type Modo = 'transacao' | 'sozinho';

export interface EstadoTransacao {
  modo: Modo;
  /** O que está confirmado no banco: o que as outras sessões veem. */
  confirmado: Visao;
  /** As mudanças ainda não confirmadas, visíveis só para a própria sessão. */
  pendente: Visao | null;
  executados: Comando[];
  /** O servidor caiu e voltou. */
  caiu: boolean;
}

export function novaTransacao(modo: Modo = 'transacao'): EstadoTransacao {
  return {
    modo,
    confirmado: { pedidoGravado: false, estoque: ESTOQUE_INICIAL },
    pendente: null,
    executados: [],
    caiu: false,
  };
}

/** O que a sessão do vendedor vê: as próprias mudanças, mesmo sem COMMIT. */
export const visaoDaSessao = (e: EstadoTransacao): Visao => e.pendente ?? e.confirmado;

/** O que as outras sessões veem: só o que foi confirmado. */
export const visaoDasOutras = (e: EstadoTransacao): Visao => e.confirmado;

/** O próximo comando na ordem do exemplo (INSERT, depois UPDATE), ou null. */
export function proximoComando(e: EstadoTransacao): Comando | null {
  if (e.caiu) return null;
  if (!e.executados.includes('insert')) return 'insert';
  if (!e.executados.includes('update')) return 'update';
  return null;
}

export function executar(e: EstadoTransacao, comando: Comando): EstadoTransacao {
  if (proximoComando(e) !== comando) return e;
  const antes = visaoDaSessao(e);
  const depois: Visao =
    comando === 'insert'
      ? { ...antes, pedidoGravado: true }
      : { ...antes, estoque: antes.estoque - 1 };
  const executados = [...e.executados, comando];
  return e.modo === 'sozinho'
    ? { ...e, confirmado: depois, pendente: null, executados }
    : { ...e, pendente: depois, executados };
}

export const podeConfirmar = (e: EstadoTransacao) => !e.caiu && e.pendente !== null;

/** COMMIT: as mudanças pendentes passam a valer para todos. */
export function commit(e: EstadoTransacao): EstadoTransacao {
  if (!podeConfirmar(e)) return e;
  return { ...e, confirmado: e.pendente!, pendente: null };
}

/** ROLLBACK: as mudanças pendentes são desfeitas; o confirmado fica. */
export function rollback(e: EstadoTransacao): EstadoTransacao {
  if (!podeConfirmar(e)) return e;
  return { ...e, pendente: null, executados: [] };
}

/** O servidor cai e volta: o banco desfaz o que não foi confirmado. */
export function cair(e: EstadoTransacao): EstadoTransacao {
  return { ...e, pendente: null, caiu: true };
}

/** Depois da queda, o banco ficou coerente? (pedido gravado e estoque baixado andam juntos) */
export function coerente(v: Visao): boolean {
  return v.pedidoGravado === (v.estoque === ESTOQUE_INICIAL - 1);
}
