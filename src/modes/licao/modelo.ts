/**
 * O modelo do modo lição, sem DOM: a sessão vira uma lista de lições
 * (a abertura e uma por bloco) e cada lição, uma lista de passos.
 */
import type { SessaoDaJornada } from '../../content/cadernos';
import type { Bloco, FonteRef, Sessao, Texto } from '../../content/types';
import type { Cena3d } from '../../effects/cena-3d/laco';

/** O tipo de cada pacote define a cor e entra na legenda. */
export type TipoPacote =
  | 'pedido'
  | 'comando'
  | 'leitura'
  | 'confirma'
  | 'desfaz'
  | 'previsao'
  | 'bloco'
  | 'tarefa'
  | 'parcial'
  | 'metadado'
  | 'total'
  | 'campo'
  | 'chave';

/** Um pacote que anda por uma seta do palco (um `<path id>` do SVG da cena). */
export interface Pacote {
  caminho: string;
  rotulo: string;
  tipo: TipoPacote;
  /** Anda do fim para o começo da seta (uma resposta). */
  volta?: boolean;
  /** Duração em ms; o padrão é 1300. */
  duracao?: number;
}

/**
 * Um momento do roteiro: destaca uma frase da folha, pode mover um pacote
 * e, ao terminar, muda o estado da cena.
 */
export interface Momento<E = unknown> {
  /** Índice da frase da folha que explica o momento. */
  frase: number;
  pacote?: Pacote;
  /** Espera antes de mudar o estado, em ms. */
  pausa?: number;
  depois?: (estado: E) => void;
}

export interface PassoLicao<E = unknown> {
  titulo: Texto;
  frases: Texto[];
  /** Anotação à mão na margem da folha. */
  nota?: Texto;
  /** Pergunta para a turma, em destaque. */
  pergunta?: Texto;
  /** HTML extra na folha, depois das frases (as alternativas do quiz, por exemplo). */
  extra?: string;
  /** Exemplos narrados: o estado no começo do passo e o roteiro. */
  inicio?: E;
  roteiro?: Momento<E>[];
  /** O passo "Experimente": o palco vira a simulação livre. */
  experimente?: boolean;
}

/** A cena de um exemplo narrado: sabe desenhar um estado no palco. */
export interface Cena<E = unknown> {
  desenhar(palco: HTMLElement, estado: E, animar: boolean): void;
}

export interface Licao {
  /** Id do bloco, ou "abertura". Vai no endereço: `#id.passo`. */
  id: string;
  tipo: Bloco['tipo'] | 'abertura';
  /** Título da parte (ou "Abertura"). */
  parte: string;
  /** "Definição", "Exemplo", "Teste"... */
  etiqueta: string;
  titulo: Texto;
  enunciado?: Texto;
  /** Selo ao lado do título (números ilustrativos). */
  selo?: string;
  /** HTML do palco. Elementos com `data-de`/`data-ate` aparecem nos seus passos. */
  palco: string;
  passos: PassoLicao[];
  notas?: Texto;
  fontes: FonteRef[];
  cena?: Cena;
  /**
   * Uma cena 3D sobre o palco (Fase 9). Carrega o three.js só quando é chamada;
   * sem WebGL ou com movimento reduzido, não é chamada e fica o palco plano.
   */
  cena3d?: {
    /** O passo que anima. Enquanto a cena carrega nele, o palco plano espera escondido. */
    passo: number;
    montar: (palco: HTMLElement) => Promise<Cena3d>;
  };
}

/** Uma posição na sessão: a lição (índice) e o passo (de 1 a N). */
export interface Posicao {
  licao: number;
  passo: number;
}

export function proximaPosicao(licoes: Licao[], p: Posicao): Posicao {
  const total = licoes[p.licao]!.passos.length;
  if (p.passo < total) return { licao: p.licao, passo: p.passo + 1 };
  if (p.licao < licoes.length - 1) return { licao: p.licao + 1, passo: 1 };
  return p;
}

export function posicaoAnterior(licoes: Licao[], p: Posicao): Posicao {
  if (p.passo > 1) return { licao: p.licao, passo: p.passo - 1 };
  if (p.licao > 0) return { licao: p.licao - 1, passo: licoes[p.licao - 1]!.passos.length };
  return p;
}

/** `#transacao-do-pedido.2` → a posição; sem passo, o 1; desconhecido, null. */
export function posicaoDoHash(hash: string, licoes: Licao[]): Posicao | null {
  const m = /^#?([a-z0-9-]+)(?:\.(\d+))?$/.exec(decodeURIComponent(hash));
  if (!m) return null;
  const licao = licoes.findIndex((l) => l.id === m[1]);
  if (licao < 0) return null;
  const total = licoes[licao]!.passos.length;
  const passo = Math.min(Math.max(Number(m[2] ?? 1), 1), total);
  return { licao, passo };
}

export const hashDaPosicao = (licoes: Licao[], p: Posicao) => `#${licoes[p.licao]!.id}.${p.passo}`;

/** As lições em grupos, para o índice. */
export function licoesPorParte(licoes: Licao[]): { parte: string; licoes: [Licao, number][] }[] {
  const grupos: { parte: string; licoes: [Licao, number][] }[] = [];
  licoes.forEach((l, i) => {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo?.parte === l.parte) ultimo.licoes.push([l, i]);
    else grupos.push({ parte: l.parte, licoes: [[l, i]] });
  });
  return grupos;
}

/** O que monta a lição de um bloco (palcos.ts). Injetado para o modelo não depender do DOM. */
export type MontarLicao = (bloco: Bloco, parte: string) => Licao;
export type MontarAbertura = (s: SessaoDaJornada, sessao: Sessao) => Licao;

/** Quantas lições a sessão tem, sem montar nenhuma: a abertura e uma por bloco. */
export function contarLicoes(sessao: Sessao): number {
  return 1 + sessao.partes.reduce((total, p) => total + p.blocos.length, 0);
}

export function licoesDaSessao(
  s: SessaoDaJornada,
  sessao: Sessao,
  abertura: MontarAbertura,
  doBloco: MontarLicao,
): Licao[] {
  return [
    abertura(s, sessao),
    ...sessao.partes.flatMap((p) => p.blocos.map((b) => doBloco(b, p.titulo))),
  ];
}
