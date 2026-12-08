/**
 * O arquivo de pedidos de um ano passando pelo HDFS, pelo Spark, pelo Parquet e
 * pelo Iceberg (sessão 2, segunda metade). Só o que os exemplos ensinam:
 *
 * - **HDFS**: o arquivo vira blocos de tamanho fixo, e cada bloco fica em
 *   `copias` máquinas diferentes. Uma máquina parada só tira de cena as cópias
 *   que estavam nela; o NameNode manda copiar de novo nas que sobraram.
 * - **Spark**: uma tarefa por bloco, na máquina que já tem o bloco; cada tarefa
 *   soma a sua parte, e os parciais se juntam no fim.
 * - **Parquet**: os valores de cada coluna ficam juntos, então a leitura pega só
 *   as colunas da consulta; o menor e o maior valor de cada grupo de linhas
 *   deixam pular grupos inteiros num filtro.
 * - **Iceberg**: a tabela é uma sequência de metadados; cada um aponta para um
 *   schema e um snapshot, e cada snapshot lista arquivos de dados.
 *
 * Os blocos mostram como amostra os pedidos do caso (`arquivoDoAno.blocos`).
 */
import { casoVendas, dataValida, linhaDoArquivo, type Pedido } from '../../content/caso-vendas';

const ano = casoVendas.erp.arquivoDoAno;
const [lote1, lote2] = casoVendas.erp.lotes;

/* ------------------------------------------------------------------ HDFS */

export interface BlocoHdfs {
  /** 1, 2, 3… */
  numero: number;
  tamanhoMb: number;
  /** Índices em `arquivoDoAno.maquinas`, na ordem em que as cópias foram feitas. */
  maquinas: number[];
  /** A amostra de pedidos do bloco. */
  pedidos: Pedido[];
}

/** Os tamanhos dos blocos de um arquivo: todos iguais, menos o último. */
export function tamanhosDosBlocos(tamanhoMb: number, blocoMb: number): number[] {
  const n = Math.ceil(tamanhoMb / blocoMb);
  return Array.from({ length: n }, (_, i) => Math.min(blocoMb, tamanhoMb - i * blocoMb));
}

/**
 * Onde fica cada cópia: o bloco `i` começa na máquina `i` e segue para as
 * vizinhas. É só uma regra que espalha as cópias por máquinas diferentes; a
 * regra real do HDFS também olha os racks.
 */
export function distribuir(blocos: number, maquinas: number, copias: number): number[][] {
  return Array.from({ length: blocos }, (_, i) =>
    Array.from({ length: copias }, (_, k) => (i + k) % maquinas),
  );
}

export const BLOCOS: BlocoHdfs[] = (() => {
  const tamanhos = tamanhosDosBlocos(ano.tamanhoMb, ano.tamanhoDoBlocoMb);
  const lugares = distribuir(tamanhos.length, ano.maquinas.length, ano.copias);
  return tamanhos.map((tamanhoMb, i) => ({
    numero: i + 1,
    tamanhoMb,
    maquinas: lugares[i]!,
    pedidos: ano.blocos[i] ?? [],
  }));
})();

export interface Disponibilidade {
  numero: number;
  /** Máquinas ligadas que têm uma cópia do bloco. */
  vivas: number[];
  disponivel: boolean;
}

/** Que blocos ainda podem ser lidos com estas máquinas paradas. */
export function disponiveis(
  paradas: ReadonlySet<number>,
  blocos: readonly BlocoHdfs[] = BLOCOS,
): Disponibilidade[] {
  return blocos.map((b) => {
    const vivas = b.maquinas.filter((m) => !paradas.has(m));
    return { numero: b.numero, vivas, disponivel: vivas.length > 0 };
  });
}

/**
 * O NameNode completa as cópias que faltam: cada bloco que perdeu cópias ganha
 * outras nas máquinas ligadas que ainda não o têm, as menos ocupadas primeiro.
 * Devolve os blocos com as máquinas novas no fim da lista.
 */
export function recompor(
  paradas: ReadonlySet<number>,
  blocos: readonly BlocoHdfs[] = BLOCOS,
  copias = ano.copias,
  maquinas = ano.maquinas.length,
): BlocoHdfs[] {
  const ligadas = Array.from({ length: maquinas }, (_, m) => m).filter((m) => !paradas.has(m));
  const carga = new Map(ligadas.map((m) => [m, 0]));
  const vivos = blocos.map((b) => b.maquinas.filter((m) => !paradas.has(m)));
  for (const v of vivos) for (const m of v) carga.set(m, (carga.get(m) ?? 0) + 1);
  return blocos.map((b, i) => {
    const novas = [...vivos[i]!];
    if (novas.length === 0) return { ...b, maquinas: novas };
    while (novas.length < copias) {
      const livre = ligadas
        .filter((m) => !novas.includes(m))
        .sort((x, y) => carga.get(x)! - carga.get(y)! || x - y)[0];
      if (livre === undefined) break;
      novas.push(livre);
      carga.set(livre, carga.get(livre)! + 1);
    }
    return { ...b, maquinas: novas };
  });
}

/* ----------------------------------------------------------------- Spark */

export type Situacao = Pedido['situacao'];
export const SITUACOES: readonly Situacao[] = ['confirmado', 'enviado', 'entregue'];
export type Totais = Partial<Record<Situacao, number>>;

/** Unidades por situação de um conjunto de pedidos: o que uma tarefa devolve. */
export function somarPorSituacao(pedidos: readonly Pedido[]): Totais {
  const t: Totais = {};
  for (const p of pedidos) t[p.situacao] = (t[p.situacao] ?? 0) + p.quantidade;
  return t;
}

/** Junta os parciais: os da mesma situação se encontram e se somam. */
export function juntar(parciais: readonly Totais[]): Totais {
  const t: Totais = {};
  for (const parcial of parciais)
    for (const s of SITUACOES) if (parcial[s] !== undefined) t[s] = (t[s] ?? 0) + parcial[s]!;
  return t;
}

export interface Tarefa {
  bloco: number;
  /** Máquina em que a tarefa roda: uma que já tem o bloco, sem repetir se der. */
  maquina: number;
  parcial: Totais;
}

/** Uma tarefa por bloco, cada uma numa máquina que tem o bloco. */
export function planejarTarefas(blocos: readonly BlocoHdfs[] = BLOCOS): Tarefa[] {
  const usadas = new Set<number>();
  return blocos.map((b) => {
    const maquina = b.maquinas.find((m) => !usadas.has(m)) ?? b.maquinas[0]!;
    usadas.add(maquina);
    return { bloco: b.numero, maquina, parcial: somarPorSituacao(b.pedidos) };
  });
}

/** "entregue 10 · enviado 2" na ordem de `SITUACOES`, só com as que aparecem. */
export function descreverTotais(t: Totais): string {
  return [...SITUACOES]
    .reverse()
    .filter((s) => t[s] !== undefined)
    .map((s) => `${s} ${t[s]}`)
    .join(' · ');
}

/* --------------------------------------------------------------- Parquet */

/** As 7 colunas do arquivo a partir do lote 2. */
export const COLUNAS: readonly string[] = lote2!.colunas;

/** Bytes de cada coluna na amostra, como texto, sem compressão. */
export function bytesPorColuna(pedidos: readonly Pedido[] = casoVendas.erp.pedidos) {
  const total: Record<string, number> = Object.fromEntries(COLUNAS.map((c) => [c, 0]));
  for (const p of pedidos)
    for (const c of COLUNAS) total[c] = total[c]! + linhaDoArquivo(p, [c]).length;
  return total;
}

export interface Leitura {
  /** Bytes lidos no CSV: as linhas inteiras, com vírgulas e quebras. */
  csv: number;
  /** Bytes lidos no Parquet: só os pedaços das colunas pedidas. */
  parquet: number;
  /** O arquivo inteiro, para a proporção. */
  total: number;
}

/** Quanto cada formato lê para uma consulta que usa estas colunas. */
export function lerColunas(
  colunas: readonly string[],
  pedidos: readonly Pedido[] = casoVendas.erp.pedidos,
): Leitura {
  const total = pedidos.reduce((s, p) => s + linhaDoArquivo(p, COLUNAS).length + 1, 0);
  const bytes = bytesPorColuna(pedidos);
  const parquet = colunas.reduce((s, c) => s + (bytes[c] ?? 0), 0);
  return { csv: total, parquet, total };
}

export interface GrupoDeLinhas {
  numero: number;
  pedidos: Pedido[];
  /** Menor e maior `data` válida do grupo (a inválida fica nula e não conta). */
  min: string;
  max: string;
}

/** Os grupos de linhas do Parquet: um por bloco da amostra. */
export const GRUPOS: GrupoDeLinhas[] = BLOCOS.map((b) => {
  const datas = b.pedidos
    .map((p) => p.data)
    .filter(dataValida)
    .sort();
  return { numero: b.numero, pedidos: b.pedidos, min: datas[0]!, max: datas.at(-1)! };
});

/** Os grupos que um filtro `data >= desde` precisa abrir. */
export function gruposLidos(desde: string, grupos: readonly GrupoDeLinhas[] = GRUPOS): number[] {
  return grupos.filter((g) => g.max >= desde).map((g) => g.numero);
}

/** Unidades por produto: a resposta da consulta, igual nos dois formatos. */
export function unidadesPorProduto(pedidos: readonly Pedido[]): Record<string, number> {
  const t: Record<string, number> = {};
  for (const p of pedidos) t[p.produtoId] = (t[p.produtoId] ?? 0) + p.quantidade;
  return t;
}

/* --------------------------------------------------------------- Iceberg */

export interface Snapshot {
  id: number;
  /** Os arquivos Parquet que formam a tabela nesta versão. */
  arquivos: string[];
  /** As colunas do schema em vigor quando o snapshot foi gravado. */
  colunas: readonly string[];
  pedidos: Pedido[];
}

export interface Metadado {
  versao: number;
  /** O que mudou nesta versão dos metadados. */
  mudanca: string;
  colunas: readonly string[];
  snapshot: number;
}

export const SNAPSHOTS: Snapshot[] = [
  {
    id: 1,
    arquivos: ['lote-1.parquet'],
    colunas: lote1!.colunas,
    pedidos: lote1!.pedidos,
  },
  {
    id: 2,
    arquivos: ['lote-1.parquet', 'lote-2.parquet'],
    colunas: lote2!.colunas,
    pedidos: [...lote1!.pedidos, ...lote2!.pedidos],
  },
];

/** As versões dos metadados: a coluna nova não cria snapshot; o lote 2, sim. */
export const METADADOS: Metadado[] = [
  { versao: 1, mudanca: 'lote 1 gravado', colunas: lote1!.colunas, snapshot: 1 },
  { versao: 2, mudanca: 'coluna canal_venda', colunas: lote2!.colunas, snapshot: 1 },
  { versao: 3, mudanca: 'lote 2 gravado', colunas: lote2!.colunas, snapshot: 2 },
];

export type LinhaDaTabela = Record<string, string | number | null>;

function valor(p: Pedido, coluna: string): string | number | null {
  switch (coluna) {
    case 'id':
      return p.id === '' ? null : p.id;
    case 'data':
      return dataValida(p.data) ? p.data : null;
    case 'quantidade':
      return p.quantidade;
    case 'canal_venda':
      // Arquivo sem a coluna: sem `initial-default`, o valor é nulo.
      return p.canalVenda ?? null;
    default:
      return linhaDoArquivo(p, [coluna]);
  }
}

/**
 * Lê a tabela num snapshot. Sem `snapshot`, lê o atual com o schema atual; com
 * `snapshot` (`VERSION AS OF`), usa o schema daquele snapshot.
 */
export function lerTabela(snapshot?: number): {
  colunas: readonly string[];
  linhas: LinhaDaTabela[];
} {
  const atual = METADADOS.at(-1)!;
  const s = SNAPSHOTS.find((x) => x.id === (snapshot ?? atual.snapshot))!;
  const colunas = snapshot === undefined ? atual.colunas : s.colunas;
  return {
    colunas,
    linhas: s.pedidos.map((p) => Object.fromEntries(colunas.map((c) => [c, valor(p, c)]))),
  };
}
