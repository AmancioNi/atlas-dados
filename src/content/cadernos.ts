import type { LugarNoMapa } from './mapa';
import { sessao0 } from './sessao-0';
import { sessao1 } from './sessao-1';
import { sessao2 } from './sessao-2';
import { sessao3 } from './sessao-3';
import { sessao4 } from './sessao-4';
import type { Sessao } from './types';

/** Uma sessão da jornada. Sem `conteudo`, ela ainda está "em breve". */
export interface SessaoDaJornada {
  numero: number;
  titulo: string;
  /** Data do encontro do time, AAAA-MM-DD. */
  encontro: string;
  caderno: number;
  /** Onde a sessão acontece no mapa da arquitetura. */
  lugar: LugarNoMapa;
  /** O que a sessão trata, em poucas palavras, para o mapa. */
  noMapa: string;
  conteudo?: Sessao;
}

export interface Caderno {
  numero: number;
  titulo: string;
  descricao: string;
  /** Os temas, em poucas palavras, para o índice da capa. */
  temas: string[];
  sessoes: number[];
}

/** Os cadernos, como em specs/mission.md, seção "Os cadernos". */
export const CADERNOS: Caderno[] = [
  {
    numero: 1,
    titulo: 'Fundacional',
    descricao:
      'A base: onde o armazenamento fica na arquitetura, o que são OLTP e OLAP, para que servem e o que resolvem.',
    temas: ['Arquitetura de dados', 'OLTP × OLAP'],
    sessoes: [0, 1],
  },
  {
    numero: 2,
    titulo: 'Camada de armazenamento',
    descricao:
      'O que acontece dentro do armazenamento: o dado bruto e seus formatos, as áreas da arquitetura medalhão, o modelo canônico, DDD e a modelagem dimensional.',
    temas: ['RAW e formatos', 'Medalhão', 'Modelo canônico e DDD', 'Modelagem dimensional'],
    sessoes: [2, 3, 4],
  },
];

/** As cinco sessões, na ordem dos encontros. */
export const JORNADA: SessaoDaJornada[] = [
  {
    numero: 0,
    titulo: sessao0.titulo,
    encontro: sessao0.encontro,
    caderno: 1,
    lugar: 'mapa',
    noMapa: 'Onde fica o armazenamento',
    conteudo: sessao0,
  },
  {
    numero: 1,
    titulo: sessao1.titulo,
    encontro: sessao1.encontro,
    caderno: 1,
    lugar: 'origens-armazenamento',
    noMapa: 'Por que a análise ganha um lugar próprio',
    conteudo: sessao1,
  },
  {
    numero: 2,
    titulo: sessao2.titulo,
    encontro: sessao2.encontro,
    caderno: 2,
    lugar: 'armazenamento-entrada',
    noMapa: 'O dado bruto (RAW)',
    conteudo: sessao2,
  },
  {
    numero: 3,
    titulo: sessao3.titulo,
    encontro: sessao3.encontro,
    caderno: 2,
    lugar: 'armazenamento-meio',
    noMapa: 'As áreas lógicas',
    conteudo: sessao3,
  },
  {
    numero: 4,
    titulo: sessao4.titulo,
    encontro: sessao4.encontro,
    caderno: 2,
    lugar: 'armazenamento-saida',
    noMapa: 'A modelagem para o negócio',
    conteudo: sessao4,
  },
];

export function caderno(numero: number): Caderno | undefined {
  return CADERNOS.find((c) => c.numero === numero);
}

export function sessaoDaJornada(numero: number): SessaoDaJornada | undefined {
  return JORNADA.find((s) => s.numero === numero);
}

export function sessoesDoCaderno(c: Caderno): SessaoDaJornada[] {
  return c.sessoes.map((n) => sessaoDaJornada(n)).filter((s) => s !== undefined);
}

/** Um caderno está "em breve" enquanto nenhuma sessão dele tem conteúdo. */
export function emBreve(c: Caderno): boolean {
  return sessoesDoCaderno(c).every((s) => !s.conteudo);
}

/** "2026-10-13" → "13/10". */
export function dataCurta(iso: string): string {
  const [, mes, dia] = iso.split('-');
  return `${dia}/${mes}`;
}
