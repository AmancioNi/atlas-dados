/**
 * Caso contínuo do Atlas: vendas de uma distribuidora fictícia de
 * equipamentos de escritório. Pedidos e produtos vêm do ERP; clientes vêm do
 * ERP (cadastro de faturamento) e do CRM (cadastro comercial, com cidade e
 * região).
 *
 * Os dados são fictícios. Os documentos usam um formato próprio (DOC-0000),
 * que não imita CPF nem CNPJ.
 *
 * Há defeitos de propósito, listados em `defeitos`. Os testes conferem que
 * cada um existe e que não há outros.
 */

export interface Produto {
  id: string;
  nome: string;
  categoria: 'Computadores' | 'Periféricos' | 'Áudio e vídeo';
  precoUnitario: number;
  estoque: number;
}

export interface ClienteErp {
  id: string;
  nome: string;
  documento: string;
}

export interface ClienteCrm {
  id: string;
  nome: string;
  documento: string;
  cidade: string;
  regiao: 'Sudeste' | 'Sul' | 'Nordeste' | 'Centro-Oeste';
}

export interface Pedido {
  id: string;
  /** AAAA-MM-DD. */
  data: string;
  clienteId: string;
  produtoId: string;
  quantidade: number;
  situacao: 'confirmado' | 'enviado' | 'entregue';
  /** Por onde a venda entrou. A coluna só existe no arquivo a partir do lote 2 (sessão 2). */
  canalVenda?: 'loja' | 'site' | 'telefone';
}

/**
 * Um lote do arquivo de pedidos que o ERP exporta e a área RAW guarda como
 * chegou (sessão 2). Os pedidos são os de `erp.pedidos`, na mesma ordem.
 */
export interface LoteDePedidos {
  numero: number;
  arquivo: string;
  origem: 'erp';
  /** Quando o arquivo entrou na RAW, AAAA-MM-DD HH:MM. */
  ingeridoEm: string;
  /** As colunas do arquivo, na ordem do cabeçalho. */
  colunas: string[];
  pedidos: Pedido[];
}

/**
 * O arquivo de pedidos de um ano, ampliado para as cenas da segunda metade da
 * sessão 2 (HDFS, Spark, Parquet e Iceberg). O tamanho e o número de linhas
 * são ilustrativos; o tamanho do bloco e o número de cópias são os padrões do
 * HDFS (`dfs.blocksize` e `dfs.replication`). Na tela, cada bloco mostra como
 * amostra uma fatia dos pedidos reais do caso.
 */
export interface ArquivoDoAno {
  arquivo: string;
  tamanhoMb: number;
  linhas: number;
  tamanhoDoBlocoMb: number;
  copias: number;
  maquinas: string[];
  /** A amostra de pedidos que cada bloco mostra, na ordem do arquivo. */
  blocos: Pedido[][];
}

/** As colunas do arquivo de pedidos antes de `canal_venda`. */
export const COLUNAS_DO_PEDIDO = [
  'id',
  'data',
  'cliente_id',
  'produto_id',
  'quantidade',
  'situacao',
] as const;

export interface Defeito {
  id: 'pedido-data-invalida' | 'pedido-sem-id' | 'cliente-documento-divergente' | 'ultimo-item';
  descricao: string;
  /** Onde está: `erp.pedidos`, `erp.produtos` ou `erp.clientes × crm.clientes`. */
  onde: string;
  /** Como achar o registro: id, posição ou documento. */
  registro: string;
  /** Sessão do Atlas que usa o defeito. */
  sessao: number;
}

const produtos: Produto[] = [
  { id: 'P01', nome: 'Notebook 14"', categoria: 'Computadores', precoUnitario: 4200, estoque: 18 },
  { id: 'P02', nome: 'Monitor 24"', categoria: 'Periféricos', precoUnitario: 950, estoque: 32 },
  { id: 'P03', nome: 'Teclado sem fio', categoria: 'Periféricos', precoUnitario: 180, estoque: 75 },
  { id: 'P04', nome: 'Mouse sem fio', categoria: 'Periféricos', precoUnitario: 95, estoque: 120 },
  { id: 'P05', nome: 'Headset', categoria: 'Áudio e vídeo', precoUnitario: 320, estoque: 40 },
  { id: 'P06', nome: 'Webcam Full HD', categoria: 'Áudio e vídeo', precoUnitario: 410, estoque: 1 },
];

const clientesErp: ClienteErp[] = [
  { id: 'E-101', nome: 'Papelaria Ponto Azul', documento: 'DOC-0001' },
  { id: 'E-102', nome: 'Café Bom Grão', documento: 'DOC-0002' },
  { id: 'E-103', nome: 'Escritório Horizonte', documento: 'DOC-0003' },
  { id: 'E-104', nome: 'Studio Lúmen', documento: 'DOC-0004' },
  { id: 'E-105', nome: 'Loja Vila Verde', documento: 'DOC-0005' },
];

const clientesCrm: ClienteCrm[] = [
  {
    id: 'C-01',
    nome: 'Papelaria Ponto Azul',
    documento: 'DOC-0001',
    cidade: 'Campinas',
    regiao: 'Sudeste',
  },
  {
    id: 'C-02',
    nome: 'Café Bom Grão',
    documento: 'DOC-0002',
    cidade: 'Curitiba',
    regiao: 'Sul',
  },
  {
    id: 'C-03',
    nome: 'Escritório Horizonte',
    documento: 'DOC-0003',
    cidade: 'Recife',
    regiao: 'Nordeste',
  },
  {
    id: 'C-04',
    nome: 'Studio Lumen',
    documento: 'doc 0004',
    cidade: 'Goiânia',
    regiao: 'Centro-Oeste',
  },
  {
    id: 'C-05',
    nome: 'Loja Vila Verde',
    documento: 'DOC-0005',
    cidade: 'Belo Horizonte',
    regiao: 'Sudeste',
  },
];

const pedidos: Pedido[] = [
  {
    id: 'PED-0001',
    data: '2026-01-08',
    clienteId: 'E-101',
    produtoId: 'P02',
    quantidade: 2,
    situacao: 'entregue',
  },
  {
    id: 'PED-0002',
    data: '2026-01-15',
    clienteId: 'E-102',
    produtoId: 'P04',
    quantidade: 5,
    situacao: 'entregue',
  },
  {
    id: 'PED-0003',
    data: '2026-01-22',
    clienteId: 'E-103',
    produtoId: 'P01',
    quantidade: 3,
    situacao: 'entregue',
  },
  {
    id: 'PED-0004',
    data: '2026-02-03',
    clienteId: 'E-104',
    produtoId: 'P05',
    quantidade: 4,
    situacao: 'entregue',
  },
  {
    id: 'PED-0005',
    data: '2026-02-17',
    clienteId: 'E-105',
    produtoId: 'P03',
    quantidade: 6,
    situacao: 'entregue',
  },
  {
    id: 'PED-0006',
    data: '2026-02-30',
    clienteId: 'E-101',
    produtoId: 'P04',
    quantidade: 3,
    situacao: 'entregue',
  },
  {
    id: 'PED-0007',
    data: '2026-03-04',
    clienteId: 'E-102',
    produtoId: 'P06',
    quantidade: 1,
    situacao: 'entregue',
  },
  {
    id: '',
    data: '2026-03-12',
    clienteId: 'E-103',
    produtoId: 'P02',
    quantidade: 1,
    situacao: 'enviado',
  },
  {
    id: 'PED-0009',
    data: '2026-03-26',
    clienteId: 'E-104',
    produtoId: 'P01',
    quantidade: 1,
    situacao: 'enviado',
  },
  {
    id: 'PED-0010',
    data: '2026-04-02',
    clienteId: 'E-105',
    produtoId: 'P05',
    quantidade: 2,
    situacao: 'enviado',
    canalVenda: 'site',
  },
  {
    id: 'PED-0011',
    data: '2026-04-09',
    clienteId: 'E-101',
    produtoId: 'P03',
    quantidade: 4,
    situacao: 'confirmado',
    canalVenda: 'loja',
  },
  {
    id: 'PED-0012',
    data: '2026-04-16',
    clienteId: 'E-103',
    produtoId: 'P05',
    quantidade: 2,
    situacao: 'confirmado',
    canalVenda: 'telefone',
  },
];

/**
 * Os dois lotes do arquivo de pedidos: até março, com as colunas de sempre, e
 * abril, quando o ERP passa a mandar `canal_venda`. A comparação de datas é
 * por texto, para que o PED-0006 (30/02, que não existe) caia no lote 1.
 */
const lotes: LoteDePedidos[] = [
  {
    numero: 1,
    arquivo: 'pedidos_2026-03-31.csv',
    origem: 'erp',
    ingeridoEm: '2026-04-01 03:00',
    colunas: [...COLUNAS_DO_PEDIDO],
    pedidos: pedidos.filter((p) => p.data <= '2026-03-31'),
  },
  {
    numero: 2,
    arquivo: 'pedidos_2026-04-30.csv',
    origem: 'erp',
    ingeridoEm: '2026-05-01 03:00',
    colunas: [...COLUNAS_DO_PEDIDO, 'canal_venda'],
    pedidos: pedidos.filter((p) => p.data > '2026-03-31'),
  },
];

/**
 * O lote de correção que o ERP manda depois que a Silver separa os dois
 * pedidos com defeito (sessão 3): o PED-0006 com a data certa e o pedido sem
 * ID, que recebe o PED-0008. Fica fora de `lotes`, que é o arquivo da sessão 2.
 */
const loteDeCorrecao: LoteDePedidos = {
  numero: 3,
  arquivo: 'pedidos_2026-03-31_correcao.csv',
  origem: 'erp',
  ingeridoEm: '2026-04-02 03:00',
  colunas: [...COLUNAS_DO_PEDIDO],
  pedidos: [
    {
      id: 'PED-0006',
      data: '2026-02-28',
      clienteId: 'E-101',
      produtoId: 'P04',
      quantidade: 3,
      situacao: 'entregue',
    },
    {
      id: 'PED-0008',
      data: '2026-03-12',
      clienteId: 'E-103',
      produtoId: 'P02',
      quantidade: 1,
      situacao: 'enviado',
    },
  ],
};

const TAMANHO_DO_ARQUIVO_MB = 512;
const TAMANHO_DO_BLOCO_MB = 128;
const NUMERO_DE_BLOCOS = Math.ceil(TAMANHO_DO_ARQUIVO_MB / TAMANHO_DO_BLOCO_MB);
const POR_BLOCO = Math.ceil(pedidos.length / NUMERO_DE_BLOCOS);

const arquivoDoAno: ArquivoDoAno = {
  arquivo: 'pedidos_2026.csv',
  tamanhoMb: TAMANHO_DO_ARQUIVO_MB,
  linhas: 12_000_000,
  tamanhoDoBlocoMb: TAMANHO_DO_BLOCO_MB,
  copias: 3,
  maquinas: ['máquina 1', 'máquina 2', 'máquina 3', 'máquina 4', 'máquina 5'],
  blocos: Array.from({ length: NUMERO_DE_BLOCOS }, (_, i) =>
    pedidos.slice(i * POR_BLOCO, (i + 1) * POR_BLOCO),
  ),
};

export const casoVendas = {
  erp: { produtos, clientes: clientesErp, pedidos, lotes, loteDeCorrecao, arquivoDoAno },
  crm: { clientes: clientesCrm },
} as const;

/** Uma linha do arquivo de pedidos, com as colunas do lote, separadas por vírgula. */
export function linhaDoArquivo(p: Pedido, colunas: readonly string[]): string {
  const valor: Record<string, string> = {
    id: p.id,
    data: p.data,
    cliente_id: p.clienteId,
    produto_id: p.produtoId,
    quantidade: String(p.quantidade),
    situacao: p.situacao,
    canal_venda: p.canalVenda ?? '',
  };
  return colunas.map((c) => valor[c] ?? '').join(',');
}

export const defeitos: Defeito[] = [
  {
    id: 'pedido-data-invalida',
    descricao: 'O pedido PED-0006 tem a data 30/02/2026, que não existe.',
    onde: 'erp.pedidos',
    registro: 'PED-0006',
    sessao: 3,
  },
  {
    id: 'pedido-sem-id',
    descricao: 'O oitavo pedido chegou sem ID.',
    onde: 'erp.pedidos',
    registro: 'posição 8',
    sessao: 3,
  },
  {
    id: 'cliente-documento-divergente',
    descricao:
      'O cliente E-104 do ERP e o C-04 do CRM são o mesmo, mas o documento está escrito de jeitos diferentes (DOC-0004 e doc 0004) e o nome também (Studio Lúmen e Studio Lumen).',
    onde: 'erp.clientes × crm.clientes',
    registro: 'DOC-0004',
    sessao: 3,
  },
  {
    id: 'ultimo-item',
    descricao: 'Resta só 1 unidade da Webcam Full HD (P06) em estoque.',
    onde: 'erp.produtos',
    registro: 'P06',
    sessao: 1,
  },
];

/** Todos os ids do caso que o conteúdo pode citar. */
export function idsDoCaso(): Set<string> {
  return new Set(
    [
      ...produtos.map((p) => p.id),
      ...clientesErp.map((c) => c.id),
      ...clientesCrm.map((c) => c.id),
      ...pedidos.map((p) => p.id),
      ...loteDeCorrecao.pedidos.map((p) => p.id),
    ].filter((id) => id !== ''),
  );
}

/** Normaliza um documento para comparar ERP e CRM: só letras maiúsculas e dígitos. */
export function normalizarDocumento(documento: string): string {
  return documento.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** true se a data AAAA-MM-DD existe no calendário. */
export function dataValida(data: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  if (!m) return false;
  const [ano, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}
