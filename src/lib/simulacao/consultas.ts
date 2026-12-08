/**
 * As consultas do vendedor e da diretoria, o volume e o horário de pico.
 * Os tempos são ilustrativos: mostram a ordem de grandeza, não uma medição.
 */
import type { Pedido } from '../../content/caso-vendas';

export type Consulta = 'pontual' | 'analitica';

/** Aviso mostrado abaixo dos números ilustrativos, nos dois modos. */
export const AVISO_ILUSTRATIVO =
  'Tempos ilustrativos: mostram a ordem de grandeza, não uma medição.';

/** O pedido que o vendedor procura no exemplo. */
export const PEDIDO_PROCURADO = 'PED-0001';

/** Posições (na tabela de pedidos) das linhas que cada consulta lê. */
export function linhasLidas(consulta: Consulta, pedidos: Pedido[]): number[] {
  if (consulta === 'analitica') return pedidos.map((_, i) => i);
  // Pelo índice da chave primária: vai direto à linha.
  const i = pedidos.findIndex((p) => p.id === PEDIDO_PROCURADO);
  return i >= 0 ? [i] : [];
}

export interface Volume {
  /** Id do cenário no conteúdo. */
  id: string;
  pedidos: number;
  /** Tempo da consulta analítica, em ms; null quando é instantâneo. */
  msOlap: number | null;
  /** Tempo da consulta pontual, em ms; null quando é instantâneo. */
  msOltp: number | null;
}

export const VOLUMES: Volume[] = [
  { id: 'v12', pedidos: 12, msOlap: null, msOltp: null },
  { id: 'v12-mil', pedidos: 12_000, msOlap: 10, msOltp: 1 },
  { id: 'v1-milhao', pedidos: 1_200_000, msOlap: 500, msOltp: 1 },
  { id: 'v12-milhoes', pedidos: 12_000_000, msOlap: 5_000, msOltp: 1 },
];

/** Tempo de cada pedido no horário de pico, em ms, por cenário do conteúdo. */
export const PICO: Record<string, number> = {
  'sem-relatorio': 1,
  'mesmo-banco': 900,
  'no-dw': 1,
};

/** "12", "12 mil", "1,2 milhão", "12 milhões". */
export function formatarLinhas(n: number): string {
  if (n >= 1_000_000) {
    const milhoes = n / 1_000_000;
    const texto = milhoes.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    return `${texto} ${milhoes < 2 ? 'milhão' : 'milhões'}`;
  }
  if (n >= 1_000) return `${(n / 1_000).toLocaleString('pt-BR')} mil`;
  return String(n);
}

/** "1 linha", "12 mil linhas", "1,2 milhão de linhas". */
export function linhasPorExtenso(n: number): string {
  if (n === 1) return '1 linha';
  return `${formatarLinhas(n)}${n >= 1_000_000 ? ' de' : ''} linhas`;
}

/** "1 ms", "900 ms", "0,5 s", "5 s": segundos quando o tempo é múltiplo de meio segundo. */
export function formatarTempo(ms: number): string {
  if (ms % 500 !== 0) return `${ms} ms`;
  return `${(ms / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`;
}

/**
 * Largura de uma barra (0 a 1) em escala logarítmica: 1 linha e 12 milhões
 * cabem no mesmo desenho.
 */
export function proporcaoLog(n: number, maximo: number): number {
  if (n <= 1) return 0.02;
  return Math.max(0.02, Math.log10(n) / Math.log10(maximo));
}
