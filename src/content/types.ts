import type { FonteId } from './fontes';
import type { EtapaDoMapa } from './mapa';

/**
 * Texto com marcação mínima: `**negrito**`, `` `código` `` e `[texto](url)`.
 * Convertido para HTML por `textoParaHtml` (src/lib/texto.ts).
 */
export type Texto = string;

/** Referência a uma fonte do registro (src/content/fontes.ts). */
export interface FonteRef {
  id: FonteId;
  /** Onde, na fonte, está a afirmação: seção, página ou trecho resumido. */
  trecho?: Texto;
}

/** Ids das interações implementadas nas Fases 5 a 7 e 10 a 14. */
export type InteracaoId =
  | 'mapa-caminho'
  | 'oltp-transacao'
  | 'oltp-queda'
  | 'oltp-ultimo-item'
  | 'olap-consultas'
  | 'olap-volume'
  | 'olap-pico'
  | 'schema-dois-caminhos'
  | 'schema-campo-novo'
  | 'hdfs-blocos'
  | 'spark-tarefas'
  | 'parquet-colunas'
  | 'iceberg-snapshots'
  | 'areas-pedido'
  | 'traducao-canonica'
  | 'reprocessar'
  | 'estrela-grao'
  | 'subir-descer';

interface BlocoBase {
  /** Único dentro da sessão. */
  id: string;
  fontes: FonteRef[];
  /** Notas do apresentador (tecla N no modo apresentação). */
  notas?: Texto;
  /** Parágrafos extras, mostrados no passo "Para aprofundar" da lição. */
  aprofundamento?: Texto[];
}

export interface Item {
  titulo: Texto;
  detalhe: Texto;
}

export interface Definicao extends BlocoBase {
  tipo: 'definicao';
  termo: string;
  sigla?: string;
  /** A sigla por extenso, no idioma original. */
  expansao?: string;
  /** A expansão em português. */
  traducao?: string;
  /** Uma frase só, terminada em ponto, sem ressalvas. */
  frase: Texto;
  caracteristicas: Item[];
  exemplos: string[];
}

export interface LadoContraste {
  rotulo: string;
  pergunta: Texto;
  itens: Texto[];
}

export interface Contraste extends BlocoBase {
  tipo: 'contraste';
  titulo: Texto;
  lados: [LadoContraste, LadoContraste];
  conclusao?: Texto;
}

export interface Comparacao extends BlocoBase {
  tipo: 'comparacao';
  titulo: Texto;
  colunas: [string, string];
  linhas: { aspecto: string; valores: [Texto, Texto] }[];
  conclusao?: Texto;
}

export interface EtapaFluxo {
  id: string;
  rotulo: string;
  detalhe: Texto;
}

export interface Fluxo extends BlocoBase {
  tipo: 'fluxo';
  titulo: Texto;
  /** Em ordem, da origem ao consumo. */
  etapas: EtapaFluxo[];
  /** Ligações entre etapas que não seguem só a ordem (por exemplo, nos dois sentidos). */
  ligacoes?: { de: string; para: string; rotulo: Texto; doisSentidos?: boolean }[];
  /** Preocupações que atravessam todas as etapas. */
  transversais: EtapaFluxo[];
  /** Id da etapa em destaque. */
  destaque?: string;
  /** Motivos mostrados em ordem depois do fluxo (um por passo na apresentação). */
  motivos?: { titulo: Texto; detalhe: Texto }[];
  /** Etapas do mapa da arquitetura que se acendem no fim, para situar o fluxo. */
  noMapa?: EtapaDoMapa[];
  /**
   * Um passo logo depois do fluxo em que uma forma vira outra (Fase 9): na
   * lição, o banco da operação vira o armazenamento analítico.
   */
  transformacao?: { titulo: Texto; frases: Texto[]; de: string; para: string };
  conclusao?: Texto;
}

/**
 * Analogia do dia a dia, contada como história, para um conceito já definido.
 * Vem depois da definição e antes dos exemplos (princípio 1 da missão).
 */
export interface Analogia extends BlocoBase {
  tipo: 'analogia';
  /** `termo` de uma `definicao` que aparece antes na sessão. */
  conceito: string;
  /** O que a coluna "no conceito" mostra, quando a analogia cobre mais de um conceito. */
  rotulo?: string;
  titulo: Texto;
  /** A história, em parágrafos curtos. */
  historia: Texto[];
  /** O que cada elemento da história representa no conceito. */
  correspondencias: { naHistoria: Texto; noConceito: Texto }[];
  conclusao?: Texto;
}

/** O mapa da arquitetura com as sessões marcadas onde acontecem. */
export interface Jornada extends BlocoBase {
  tipo: 'jornada';
  titulo: Texto;
  /** Uma frase por sessão marcada no mapa. */
  itens: { sessao: number; texto: Texto }[];
  conclusao?: Texto;
}

export interface Cenario {
  id: string;
  /** Texto do botão que escolhe o cenário. */
  rotulo: string;
  resultado: 'ok' | 'problema' | 'neutro';
  titulo: Texto;
  explicacao: Texto;
  passos?: Texto[];
  /** SQL ou outro código mostrado no cenário. */
  codigo?: string;
}

export interface Exemplo extends BlocoBase {
  tipo: 'exemplo';
  titulo: Texto;
  enunciado: Texto;
  interacao: InteracaoId;
  /** true quando há números (tempos, linhas lidas) que são só ilustrativos. */
  ilustrativo: boolean;
  /** Código mostrado antes de qualquer cenário. */
  codigo?: string;
  cenarios: Cenario[];
  /** Ids do caso de vendas usados no exemplo. */
  refsCaso: string[];
  conclusao?: Texto;
}

export interface SituacaoQuiz {
  texto: Texto;
  /** Índice em `alternativas`. */
  correta: number;
  explicacao: Texto;
}

export interface Quiz extends BlocoBase {
  tipo: 'quiz';
  titulo: Texto;
  instrucao: Texto;
  alternativas: string[];
  situacoes: SituacaoQuiz[];
  /** Prática curta no meio da sessão, e não o teste do fim. Muda só a etiqueta. */
  exercicio?: boolean;
}

export interface Cuidado extends BlocoBase {
  tipo: 'cuidado';
  itens: Texto[];
}

export interface ParaLevar extends BlocoBase {
  tipo: 'paraLevar';
  itens: Texto[];
  proxima?: Texto;
}

export type Bloco =
  | Definicao
  | Contraste
  | Comparacao
  | Fluxo
  | Jornada
  | Analogia
  | Exemplo
  | Quiz
  | Cuidado
  | ParaLevar;

export type TipoBloco = Bloco['tipo'];

export interface Parte {
  id: string;
  titulo: string;
  tipo:
    'conceitos' | 'comparacao' | 'analogias' | 'contexto' | 'exemplos' | 'teste' | 'encerramento';
  blocos: Bloco[];
}

export interface Sessao {
  id: number;
  slug: string;
  titulo: string;
  subtitulo: Texto;
  /** Data do encontro do time, AAAA-MM-DD. */
  encontro: string;
  duracaoMin: number;
  objetivos: Texto[];
  /** O que a sessão ainda vai ganhar, enquanto está pela metade (Fase 10). */
  continua?: Texto;
  partes: Parte[];
}
