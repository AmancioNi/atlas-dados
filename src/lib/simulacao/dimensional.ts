/**
 * A estrela de vendas da sessão 4: os pedidos válidos da Silver reprocessada
 * (com o lote de correção) viram uma fato no grão do pedido, ligada a três
 * dimensões com chave substituta. Só o que o exemplo ensina:
 *
 * - **Grão**: uma linha por pedido (no caso, um pedido tem um produto só).
 * - **Dimensões**: Data (dia → mês → ano), Produto (produto → categoria) e
 *   Cliente (cidade → região). A Data tem só os dias com pedido.
 * - **Agregar**: subir na hierarquia junta linhas, e o total não muda.
 * - **Trocar o grão**: um grão mais grosso tem menos linhas e responde a
 *   menos perguntas.
 */
import { casoVendas } from '../../content/caso-vendas';
import { naSilver, reconciliar, type PedidoIntegrado } from './areas';

/** As regras da Silver depois do reprocessamento da sessão 3. */
export const REGRAS_DA_ESTRELA = { correcao: true } as const;

const MESES = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

/** "2026-02" → "fev/2026". */
export const mesLegivel = (mes: string) =>
  `${MESES[Number(mes.slice(5, 7)) - 1]}/${mes.slice(0, 4)}`;
/** "2026-02-03" → "03/02/2026". */
export const diaLegivel = (dia: string) =>
  `${dia.slice(8, 10)}/${dia.slice(5, 7)}/${dia.slice(0, 4)}`;

/* ------------------------------------------------------------ Dimensões */

export interface LinhaDimData {
  sk: number;
  dia: string;
  mes: string;
  ano: string;
}

export interface LinhaDimProduto {
  sk: number;
  /** O id do produto no ERP. */
  id: string;
  produto: string;
  categoria: string;
}

export interface LinhaDimCliente {
  sk: number;
  /** A chave do Cliente canônico. */
  chave: string;
  cliente: string;
  cidade: string;
  regiao: string;
}

export interface LinhaFato {
  skData: number;
  skProduto: number;
  skCliente: number;
  /** O pedido de origem, guardado na própria fato. */
  pedido: string;
  quantidade: number;
  valor: number;
}

export interface Estrela {
  data: LinhaDimData[];
  produto: LinhaDimProduto[];
  cliente: LinhaDimCliente[];
  fato: LinhaFato[];
}

/** Os pedidos válidos que a estrela usa, em ordem de data. */
export function pedidosDaEstrela(): PedidoIntegrado[] {
  return [...naSilver(REGRAS_DA_ESTRELA).validos].sort(
    (a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id),
  );
}

/** Monta as dimensões e a fato. As chaves substitutas seguem a ordem da primeira aparição. */
export function montarEstrela(): Estrela {
  const pedidos = pedidosDaEstrela();
  const data: LinhaDimData[] = [];
  const produto: LinhaDimProduto[] = [];
  const cliente: LinhaDimCliente[] = [];

  const chaveDe = <T extends { sk: number }>(
    lista: T[],
    achar: (x: T) => boolean,
    nova: () => Omit<T, 'sk'>,
  ) => {
    const existente = lista.find(achar);
    if (existente) return existente.sk;
    const linha = { sk: lista.length + 1, ...nova() } as T;
    lista.push(linha);
    return linha.sk;
  };

  const fato = pedidos.map((p): LinhaFato => {
    const prod = casoVendas.erp.produtos.find((x) => x.id === p.produtoId)!;
    return {
      skData: chaveDe(
        data,
        (d) => d.dia === p.data,
        () => ({ dia: p.data, mes: p.mes, ano: p.data.slice(0, 4) }),
      ),
      skProduto: chaveDe(
        produto,
        (d) => d.id === p.produtoId,
        () => ({ id: prod.id, produto: prod.nome, categoria: prod.categoria }),
      ),
      skCliente: chaveDe(
        cliente,
        (d) => d.chave === p.documento,
        () => ({ chave: p.documento, cliente: p.cliente, cidade: p.cidade, regiao: p.regiao }),
      ),
      pedido: p.id,
      quantidade: p.quantidade,
      valor: p.valor,
    };
  });

  return { data, produto, cliente, fato };
}

/** A linha da fato de um pedido, com os atributos das três dimensões. */
export function linhaDoPedido(id: string) {
  const e = montarEstrela();
  const f = e.fato.find((x) => x.pedido === id);
  if (!f) throw new Error(`Pedido fora da fato: ${id}`);
  return {
    fato: f,
    data: e.data.find((d) => d.sk === f.skData)!,
    produto: e.produto.find((d) => d.sk === f.skProduto)!,
    cliente: e.cliente.find((d) => d.sk === f.skCliente)!,
  };
}

/* ---------------------------------------------------------- Hierarquias */

export type NivelTempo = 'dia' | 'mes' | 'ano';
export type NivelProduto = 'produto' | 'categoria' | 'todos';
export type NivelLocal = 'cidade' | 'regiao' | 'todos';

export interface Niveis {
  tempo: NivelTempo;
  produto: NivelProduto;
  local: NivelLocal;
}

/** Os caminhos de cada hierarquia, do mais detalhado ao mais agregado. */
export const HIERARQUIAS = {
  tempo: ['dia', 'mes', 'ano'],
  produto: ['produto', 'categoria', 'todos'],
  local: ['cidade', 'regiao', 'todos'],
} as const satisfies Record<keyof Niveis, readonly string[]>;

/** O topo de cada hierarquia junta tudo; o nome depende da hierarquia. */
export const TODOS: Record<'produto' | 'local', string> = {
  produto: 'todos os produtos',
  local: 'todos os lugares',
};

export const NOME_DO_NIVEL: Record<NivelTempo | NivelProduto | NivelLocal, string> = {
  dia: 'dia',
  mes: 'mês',
  ano: 'ano',
  produto: 'produto',
  categoria: 'categoria',
  cidade: 'cidade',
  regiao: 'região',
  todos: 'tudo',
};

export const NOME_DA_HIERARQUIA: Record<keyof Niveis, string> = {
  tempo: 'Tempo',
  produto: 'Produto',
  local: 'Local',
};

export const NIVEIS_DETALHADOS: Niveis = { tempo: 'dia', produto: 'produto', local: 'cidade' };
/** Só o mês: o primeiro passo da subida na cena. */
export const NIVEIS_DO_MES: Niveis = { tempo: 'mes', produto: 'todos', local: 'todos' };
/** Os níveis da pergunta da sessão 3: vendas por mês, categoria e região. */
export const NIVEIS_DA_PERGUNTA: Niveis = { tempo: 'mes', produto: 'categoria', local: 'regiao' };

export interface LinhaAgregada {
  tempo: string;
  produto: string;
  local: string;
  /** Quantas linhas da fato entraram na soma. */
  linhas: number;
  quantidade: number;
  valor: number;
}

/** Soma a fato nos níveis dados. As linhas saem em ordem de tempo, produto e local. */
export function agregar(niveis: Niveis, mes?: string): LinhaAgregada[] {
  const e = montarEstrela();
  const grupos = new Map<string, LinhaAgregada>();
  for (const f of e.fato) {
    const d = e.data.find((x) => x.sk === f.skData)!;
    if (mes && d.mes !== mes) continue;
    const p = e.produto.find((x) => x.sk === f.skProduto)!;
    const c = e.cliente.find((x) => x.sk === f.skCliente)!;
    const tempo = niveis.tempo === 'dia' ? d.dia : niveis.tempo === 'mes' ? d.mes : d.ano;
    const produto =
      niveis.produto === 'produto'
        ? p.produto
        : niveis.produto === 'categoria'
          ? p.categoria
          : TODOS.produto;
    const local =
      niveis.local === 'cidade' ? c.cidade : niveis.local === 'regiao' ? c.regiao : TODOS.local;
    const chave = `${tempo}|${produto}|${local}`;
    const g = grupos.get(chave) ?? { tempo, produto, local, linhas: 0, quantidade: 0, valor: 0 };
    g.linhas += 1;
    g.quantidade += f.quantidade;
    g.valor += f.valor;
    grupos.set(chave, g);
  }
  return [...grupos.values()].sort(
    (a, b) =>
      a.tempo.localeCompare(b.tempo) ||
      a.produto.localeCompare(b.produto, 'pt-BR') ||
      a.local.localeCompare(b.local, 'pt-BR'),
  );
}

export const totalDe = (linhas: { valor: number }[]) => linhas.reduce((t, l) => t + l.valor, 0);

/** O tempo de uma linha agregada, legível. */
export function tempoLegivel(nivel: NivelTempo, valor: string): string {
  if (nivel === 'dia') return diaLegivel(valor);
  if (nivel === 'mes') return mesLegivel(valor);
  return valor;
}

/** O total da estrela em um mês e o da Gold da sessão 3, com a mesma correção. */
export function conferirComGold(mes: string) {
  const estrela = totalDe(agregar(NIVEIS_DA_PERGUNTA, mes));
  const gold = reconciliar(mes, REGRAS_DA_ESTRELA).gold;
  return { estrela, gold, bate: estrela === gold };
}

/* -------------------------------------------------------------- O grão */

export type Grao = 'pedido' | 'mes-produto' | 'mes';

export const NOME_DO_GRAO: Record<Grao, string> = {
  pedido: 'um pedido',
  'mes-produto': 'mês e produto',
  mes: 'um mês',
};

export const GRAOS: Grao[] = ['pedido', 'mes-produto', 'mes'];

export interface Pergunta {
  id: 'dia' | 'cliente' | 'regiao' | 'categoria' | 'mes';
  texto: string;
}

export const PERGUNTAS: Pergunta[] = [
  { id: 'dia', texto: 'Quanto vendemos em 03/02?' },
  { id: 'cliente', texto: 'Quanto o Studio Lúmen comprou?' },
  { id: 'regiao', texto: 'Quanto vendemos no Centro-Oeste?' },
  { id: 'categoria', texto: 'Quanto vendemos de Áudio e vídeo?' },
  { id: 'mes', texto: 'Quanto vendemos em fevereiro?' },
];

/** Que detalhe cada grão guarda. Um grão responde a pergunta se guarda o detalhe dela. */
const GUARDA: Record<Grao, Pergunta['id'][]> = {
  pedido: ['dia', 'cliente', 'regiao', 'categoria', 'mes'],
  'mes-produto': ['categoria', 'mes'],
  mes: ['mes'],
};

export interface ResultadoDoGrao {
  grao: Grao;
  /** Quantas linhas a fato teria nesse grão. */
  linhas: number;
  respostas: { pergunta: Pergunta; responde: boolean }[];
}

export function trocarGrao(grao: Grao): ResultadoDoGrao {
  const e = montarEstrela();
  const mesDe = (f: LinhaFato) => e.data.find((d) => d.sk === f.skData)!.mes;
  const chave: Record<Grao, (f: LinhaFato) => string> = {
    pedido: (f) => f.pedido,
    'mes-produto': (f) => `${mesDe(f)}|${f.skProduto}`,
    mes: (f) => mesDe(f),
  };
  return {
    grao,
    linhas: new Set(e.fato.map(chave[grao])).size,
    respostas: PERGUNTAS.map((pergunta) => ({
      pergunta,
      responde: GUARDA[grao].includes(pergunta.id),
    })),
  };
}
