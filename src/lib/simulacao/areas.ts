/**
 * O caso de vendas passando pelas áreas lógicas (sessão 3, primeira metade).
 * Só o que o exemplo ensina:
 *
 * - **Bronze**: cada linha fica como veio, com origem, lote e data de ingestão.
 * - **Silver**: o pedido com ID e data válidos ganha tipos e é ligado ao
 *   cliente do CRM pelo documento normalizado; o resto fica separado.
 * - **Gold**: os pedidos válidos viram vendas por mês, produto e região, e o
 *   total de um mês precisa bater com o da Silver.
 *
 * E o que a segunda metade acrescenta:
 *
 * - **Cliente canônico**: o cliente do ERP e o do CRM traduzidos para um
 *   formato comum, com a chave pelo documento normalizado.
 * - **Reprocessar**: as regras da Silver podem ser ligadas e desligadas, e o
 *   lote de correção do ERP substitui as linhas separadas.
 */
import {
  casoVendas,
  dataValida,
  linhaDoArquivo,
  normalizarDocumento,
  type ClienteCrm,
  type Pedido,
} from '../../content/caso-vendas';

const { erp, crm } = casoVendas;

/* ---------------------------------------------------------------- Bronze */

export interface RegistroNaBronze {
  origem: 'erp' | 'crm';
  arquivo: string;
  lote: number;
  ingeridoEm: string;
  colunas: string[];
  /** A linha como veio, em texto. */
  linha: string;
}

/**
 * A exportação de clientes do CRM, no mesmo dia do lote 1 de pedidos. O caso
 * só registra os lotes do ERP; este é o equivalente do CRM, para a cena.
 */
export const EXPORTACAO_DO_CRM = {
  arquivo: 'clientes_2026-03-31.csv',
  lote: 1,
  ingeridoEm: '2026-04-01 03:05',
  colunas: ['id', 'nome', 'documento', 'cidade', 'regiao'],
} as const;

/** Como um pedido fica na Bronze: a linha do lote em que chegou. */
export function pedidoNaBronze(id: string): RegistroNaBronze {
  const lote = erp.lotes.find((l) => l.pedidos.some((p) => p.id === id));
  if (!lote) throw new Error(`Pedido fora dos lotes: ${id}`);
  const pedido = lote.pedidos.find((p) => p.id === id)!;
  return {
    origem: 'erp',
    arquivo: lote.arquivo,
    lote: lote.numero,
    ingeridoEm: lote.ingeridoEm,
    colunas: lote.colunas,
    linha: linhaDoArquivo(pedido, lote.colunas),
  };
}

/** Como um cliente do CRM fica na Bronze: a linha da exportação, sem correção. */
export function clienteNaBronze(id: string): RegistroNaBronze {
  const c = crm.clientes.find((x) => x.id === id);
  if (!c) throw new Error(`Cliente fora do CRM: ${id}`);
  const e = EXPORTACAO_DO_CRM;
  return {
    origem: 'crm',
    arquivo: e.arquivo,
    lote: e.lote,
    ingeridoEm: e.ingeridoEm,
    colunas: [...e.colunas],
    linha: [c.id, c.nome, c.documento, c.cidade, c.regiao].join(','),
  };
}

/* ---------------------------------------------------------------- Silver */

export interface PedidoIntegrado {
  id: string;
  data: string;
  /** AAAA-MM */
  mes: string;
  /** O id do cliente no ERP e o do mesmo cliente no CRM. */
  clienteErp: string;
  clienteCrm: string;
  documento: string;
  cliente: string;
  cidade: string;
  regiao: ClienteCrm['regiao'];
  produtoId: string;
  produto: string;
  quantidade: number;
  valor: number;
  /** O lote da Bronze de onde a linha veio. */
  lote: number;
}

export interface PedidoSeparado {
  /** Posição no arquivo, a partir de 1, porque um deles não tem ID. */
  posicao: number;
  id: string;
  motivo: string;
}

/** O cliente do CRM com o mesmo documento, depois de normalizar os dois. */
export function clienteDoCrm(clienteErp: string): ClienteCrm | undefined {
  const e = erp.clientes.find((c) => c.id === clienteErp);
  if (!e) return undefined;
  const doc = normalizarDocumento(e.documento);
  return crm.clientes.find((c) => normalizarDocumento(c.documento) === doc);
}

/* ------------------------------------------------------ Cliente canônico */

/** O cliente no formato comum da Silver: nem o do ERP, nem o do CRM. */
export interface ClienteCanonico {
  /** O documento sem pontuação e em maiúsculas. */
  chave: string;
  nome: string;
  cidade: string;
  regiao: ClienteCrm['regiao'];
  /** Os ids do mesmo cliente em cada contexto. */
  origens: { erp: string; crm: string };
}

/** Traduz o cliente do ERP e o do CRM para o Cliente canônico. */
export function clienteCanonico(clienteErp: string): ClienteCanonico {
  const e = erp.clientes.find((c) => c.id === clienteErp);
  const c = clienteDoCrm(clienteErp);
  if (!e || !c) throw new Error(`Cliente sem par no CRM: ${clienteErp}`);
  return {
    chave: normalizarDocumento(e.documento),
    nome: e.nome,
    cidade: c.cidade,
    regiao: c.regiao,
    origens: { erp: e.id, crm: c.id },
  };
}

export type CampoCanonico = 'chave' | 'nome' | 'regiao' | 'origens';

/**
 * De onde vem cada campo do Cliente canônico e com qual regra. A regra do nome
 * é uma proposta do exemplo, e não uma regra do DDD.
 */
export const TRADUCAO_DO_CLIENTE: Record<
  CampoCanonico,
  { rotulo: string; vemDe: 'ERP' | 'CRM' | 'ERP e CRM'; regra: string }
> = {
  chave: {
    rotulo: 'Chave',
    vemDe: 'ERP e CRM',
    regra: 'O documento dos dois lados, sem pontuação e em maiúsculas.',
  },
  nome: {
    rotulo: 'Nome',
    vemDe: 'ERP',
    regra: 'O nome do ERP, que fatura. É uma proposta do exemplo.',
  },
  regiao: {
    rotulo: 'Cidade e região',
    vemDe: 'CRM',
    regra: 'A cidade e a região do CRM, que atende o cliente.',
  },
  origens: {
    rotulo: 'Ids de origem',
    vemDe: 'ERP e CRM',
    regra: 'O id de cada contexto, guardado para voltar à origem.',
  },
};

/* ------------------------------------------------------ Regras da Silver */

/** As regras da Silver e a correção, que o "Experimente" liga e desliga. */
export interface RegrasDaSilver {
  idObrigatorio: boolean;
  dataValida: boolean;
  /** Lê também o lote de correção do ERP. */
  correcao: boolean;
}

/** A Silver da primeira metade: as duas regras ligadas, ainda sem a correção. */
export const REGRAS_PADRAO: RegrasDaSilver = {
  idObrigatorio: true,
  dataValida: true,
  correcao: false,
};

function motivo(p: Pedido, r: RegrasDaSilver): string | null {
  if (r.idObrigatorio && p.id === '') return 'sem ID';
  if (r.dataValida && !dataValida(p.data)) return 'data inválida';
  return null;
}

/** A linha de correção que substitui a original: o mesmo ID ou, sem ID, os mesmos dados. */
function corrige(original: Pedido, correcao: Pedido): boolean {
  if (original.id !== '') return original.id === correcao.id;
  return (
    original.data === correcao.data &&
    original.clienteId === correcao.clienteId &&
    original.produtoId === correcao.produtoId &&
    original.quantidade === correcao.quantidade
  );
}

interface LinhaLida {
  pedido: Pedido;
  lote: number;
}

/** O que a Silver lê da Bronze. Com a correção, vale a ingestão mais recente. */
function lerDaBronze(r: RegrasDaSilver): LinhaLida[] {
  const linhas = erp.lotes.flatMap((l) => l.pedidos.map((pedido) => ({ pedido, lote: l.numero })));
  if (!r.correcao) return linhas;
  const c = erp.loteDeCorrecao;
  return linhas.map((l) => {
    const nova = c.pedidos.find((p) => corrige(l.pedido, p));
    return nova ? { pedido: nova, lote: c.numero } : l;
  });
}

function integrar({ pedido: p, lote }: LinhaLida): PedidoIntegrado {
  const c = clienteCanonico(p.clienteId);
  const produto = erp.produtos.find((x) => x.id === p.produtoId);
  if (!produto) throw new Error(`Pedido sem produto: ${p.id}`);
  return {
    id: p.id,
    data: p.data,
    mes: p.data.slice(0, 7),
    clienteErp: c.origens.erp,
    clienteCrm: c.origens.crm,
    documento: c.chave,
    cliente: c.nome,
    cidade: c.cidade,
    regiao: c.regiao,
    produtoId: produto.id,
    produto: produto.nome,
    quantidade: p.quantidade,
    valor: p.quantidade * produto.precoUnitario,
    lote,
  };
}

export interface ResultadoDaSilver {
  validos: PedidoIntegrado[];
  separados: PedidoSeparado[];
  /** Pedidos que entraram como válidos com uma data que não existe (regra desligada). */
  avisos: PedidoSeparado[];
}

/** A Silver: os pedidos válidos integrados ao CRM e os separados para análise. */
export function naSilver(regras: Partial<RegrasDaSilver> = {}): ResultadoDaSilver {
  const r = { ...REGRAS_PADRAO, ...regras };
  const validos: PedidoIntegrado[] = [];
  const separados: PedidoSeparado[] = [];
  const avisos: PedidoSeparado[] = [];
  lerDaBronze(r).forEach((linha, i) => {
    const m = motivo(linha.pedido, r);
    if (m) {
      separados.push({ posicao: i + 1, id: linha.pedido.id, motivo: m });
      return;
    }
    validos.push(integrar(linha));
    if (!dataValida(linha.pedido.data))
      avisos.push({ posicao: i + 1, id: linha.pedido.id, motivo: 'data inexistente' });
  });
  return { validos, separados, avisos };
}

/* ------------------------------------------------------------------ Gold */

export interface VendaNaGold {
  mes: string;
  produto: string;
  regiao: ClienteCrm['regiao'];
  pedidos: number;
  quantidade: number;
  valor: number;
}

/** O data mart de vendas: os pedidos válidos somados por mês, produto e região. */
export function naGold(regras: Partial<RegrasDaSilver> = {}): VendaNaGold[] {
  const grupos = new Map<string, VendaNaGold>();
  for (const p of naSilver(regras).validos) {
    const chave = `${p.mes}|${p.produto}|${p.regiao}`;
    const g = grupos.get(chave) ?? {
      mes: p.mes,
      produto: p.produto,
      regiao: p.regiao,
      pedidos: 0,
      quantidade: 0,
      valor: 0,
    };
    g.pedidos += 1;
    g.quantidade += p.quantidade;
    g.valor += p.valor;
    grupos.set(chave, g);
  }
  return [...grupos.values()];
}

export type Regiao = ClienteCrm['regiao'];
export const REGIOES: Regiao[] = ['Sudeste', 'Sul', 'Nordeste', 'Centro-Oeste'];

/** As vendas de um mês por região, para o painel (regiões sem venda ficam com 0). */
export function vendasPorRegiao(
  mes: string,
  regras: Partial<RegrasDaSilver> = {},
): { regiao: Regiao; valor: number }[] {
  const linhas = naGold(regras).filter((g) => g.mes === mes);
  return REGIOES.map((regiao) => ({
    regiao,
    valor: linhas.filter((l) => l.regiao === regiao).reduce((s, l) => s + l.valor, 0),
  }));
}

/** A regra de qualidade da Gold: o total do mês bate com o dos pedidos válidos da Silver. */
export function reconciliar(
  mes: string,
  regras: Partial<RegrasDaSilver> = {},
): { silver: number; gold: number; bate: boolean } {
  const silver = naSilver(regras)
    .validos.filter((p) => p.mes === mes)
    .reduce((s, p) => s + p.valor, 0);
  const gold = naGold(regras)
    .filter((g) => g.mes === mes)
    .reduce((s, g) => s + g.valor, 0);
  return { silver, gold, bate: silver === gold };
}

/** "R$ 1.280" */
export const reais = (valor: number) => `R$ ${valor.toLocaleString('pt-BR')}`;
