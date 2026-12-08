/**
 * Os exemplos narrados da sessão 4 (Fase 14): a estrela de vendas montada a
 * partir do grão, e a pergunta do painel respondida subindo e descendo nas
 * hierarquias. Como nas Fases 12 e 13, as peças são HTML e o desenho só tem
 * as setas; as peças vêm de `estrela-pecas`, que o "Experimente" também usa.
 */
import type { Exemplo } from '../../content/types';
import { NIVEIS_DA_PERGUNTA, NIVEIS_DO_MES, type Niveis } from '../../lib/simulacao/dimensional';
import { mostrarPartes, passosNarrados } from './canonico';
import {
  MES_CONFERIDO,
  agregadoHtml,
  conferenciaHtml,
  dimensaoHtml,
  fatoHtml,
  fatoListaHtml,
  graoHtml,
  niveisHtml,
} from './estrela-pecas';
import {
  carimbar,
  cenaAte,
  cenario,
  explicacaoFinal,
  peca,
  preencher,
  quadro,
  selo,
  sentencas,
  seta,
  svg,
  texto,
  type Selo,
} from './exemplos';
import type { Cena, Momento } from './modelo';
import { experimente, passoExperimente, type Montagem } from './montagem';

const mostrar =
  <E extends { partes: string[] }>(...partes: string[]) =>
  (e: E) =>
    void e.partes.push(...partes);

/* ------------------------------------------------------ A estrela de vendas */

export interface EstadoEstrela {
  partes: string[];
  selo: Selo | null;
}

const VAZIO_ESTRELA: EstadoEstrela = { partes: [], selo: null };

function palcoDaEstrela(n: number, livre: string): string {
  const desenho = svg(
    `<g data-mostra="data">${seta('ar-data', 'M318 300 C 296 300, 276 300, 256 300')}</g>
     <g data-mostra="produto">${seta('ar-produto', 'M582 300 C 604 300, 624 300, 644 300')}</g>
     <g data-mostra="cliente">${seta('ar-cliente', 'M450 362 C 450 392, 450 422, 450 452')}</g>
     <g data-mostra="fato">${seta('ar-grao', 'M450 150 C 450 162, 450 172, 450 184')}</g>`,
    '',
  );
  const pecas = [
    peca(290, 20, 320, graoHtml(), 'cena__contexto cena__grao', ' data-peca="grao" hidden'),
    peca(
      10,
      200,
      244,
      dimensaoHtml('data'),
      'cena__contexto cena__dim',
      ' data-peca="data" hidden',
    ),
    peca(
      646,
      200,
      244,
      dimensaoHtml('produto'),
      'cena__contexto cena__dim',
      ' data-peca="produto" hidden',
    ),
    peca(
      320,
      456,
      260,
      dimensaoHtml('cliente'),
      'cena__contexto cena__dim',
      ' data-peca="cliente" hidden',
    ),
    peca(
      320,
      188,
      260,
      fatoHtml(),
      'cena__contexto cena__contexto--canonico',
      ' data-peca="fato" hidden',
    ),
    selo(690, 470),
  ].join('');
  return `${cenaAte(n, quadro(`${desenho}${pecas}`, ['pedido', 'chave']))}${livre}`;
}

function desenharEstrela(raiz: HTMLElement, e: EstadoEstrela, animar: boolean): void {
  const cena = raiz.querySelector<HTMLElement>('.cena__narrada') ?? raiz;
  mostrarPartes(cena, e.partes, animar);
  carimbar(raiz, e.selo, animar);
}

export function estrelaDeVendas(b: Exemplo): Montagem {
  const ultima = (id: string) => sentencas(cenario(b, id).explicacao).length;
  const roteiros: Record<string, Momento<EstadoEstrela>[]> = {
    grao: [
      { frase: 1, pausa: 400, depois: mostrar('grao') },
      {
        frase: ultima('grao'),
        pausa: 600,
        depois: (e) => {
          e.selo = { texto: 'grão primeiro', tipo: 'aberto' };
        },
      },
    ],
    dimensoes: [
      {
        frase: 1,
        pausa: 400,
        depois: (e) => {
          e.selo = null;
          mostrar('data', 'produto')(e);
        },
      },
      { frase: ultima('dimensoes'), pausa: 600, depois: mostrar('cliente') },
    ],
    fato: [
      {
        frase: 1,
        pacote: { caminho: 'ar-grao', rotulo: 'PED-0004', tipo: 'pedido' },
        depois: mostrar('fato', 'chaves'),
      },
      {
        frase: 1,
        pacote: { caminho: 'ar-data', rotulo: 'sk', tipo: 'chave' },
      },
      {
        frase: 1,
        pacote: { caminho: 'ar-produto', rotulo: 'sk', tipo: 'chave' },
      },
      {
        frase: 1,
        pacote: { caminho: 'ar-cliente', rotulo: 'sk', tipo: 'chave' },
      },
      {
        frase: ultima('fato'),
        pausa: 600,
        depois: (e) => {
          mostrar('medidas')(e);
          e.selo = { texto: 'três chaves, duas medidas', tipo: 'ok' };
        },
      },
    ],
    hierarquias: [
      {
        frase: 1,
        pausa: 500,
        depois: (e) => {
          e.selo = null;
          mostrar('hier-data')(e);
        },
      },
      { frase: 2, pausa: 500, depois: mostrar('hier-produto') },
      { frase: 3, pausa: 500, depois: mostrar('hier-cliente') },
      explicacaoFinal(ultima('hierarquias')),
    ],
  };
  const passos = passosNarrados(b, VAZIO_ESTRELA, roteiros, {
    grao: 'o que é uma linha?',
    fato: 'chave substituta',
  });
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: palcoDaEstrela(n, experimente(b, n + 1)),
    passos: [...passos, passoExperimente(b)],
    cena: { desenhar: desenharEstrela } as Cena,
  };
}

/* --------------------------------------------------- Subir e descer */

export interface EstadoSubida {
  partes: string[];
  niveis: Niveis | null;
  conferir: boolean;
  selo: Selo | null;
}

const VAZIO_SUBIDA: EstadoSubida = { partes: [], niveis: null, conferir: false, selo: null };

function palcoDaSubida(n: number, livre: string): string {
  const desenho = svg(
    `${seta('ar-subir', 'M348 200 C 354 200, 358 200, 364 200')}`,
    texto(356, 180, 'somar', 'cena__nome cena__nome--menor'),
  );
  const pecas = [
    peca(10, 20, 336, fatoListaHtml(), 'cena__contexto cena__fato-lista'),
    peca(
      368,
      20,
      522,
      `<div data-campo="niveis"></div><div data-campo="agregado"></div><div data-campo="conferencia"></div>`,
      'cena__contexto cena__contexto--canonico cena__subida',
      ' data-peca="resultado" hidden',
    ),
    selo(60, 520),
  ].join('');
  return `${cenaAte(n, quadro(`${desenho}${pecas}`, ['total']))}${livre}`;
}

function desenharSubida(raiz: HTMLElement, e: EstadoSubida, animar: boolean): void {
  const cena = raiz.querySelector<HTMLElement>('.cena__narrada') ?? raiz;
  mostrarPartes(cena, e.partes, animar);
  const n = e.niveis;
  preencher(cena, 'niveis', n ? niveisHtml(n) : '', animar);
  preencher(
    cena,
    'agregado',
    n ? agregadoHtml(n, e.conferir ? MES_CONFERIDO : undefined) : '',
    animar,
  );
  preencher(cena, 'conferencia', e.conferir ? conferenciaHtml() : '', animar);
  cena
    .querySelectorAll<HTMLElement>('.cena__fato-lista tr[data-mes]')
    .forEach((tr) =>
      tr.toggleAttribute('data-realce', e.conferir && tr.dataset['mes'] === MES_CONFERIDO),
    );
  carimbar(raiz, e.selo, animar);
}

export function subirEDescer(b: Exemplo): Montagem {
  const ultima = (id: string) => sentencas(cenario(b, id).explicacao).length;
  const roteiros: Record<string, Momento<EstadoSubida>[]> = {
    pergunta: [
      { frase: 1, pausa: 500 },
      {
        frase: ultima('pergunta'),
        pausa: 500,
        depois: (e) => {
          e.selo = { texto: 'uma linha por pedido', tipo: 'aberto' };
        },
      },
    ],
    tempo: [
      {
        frase: 1,
        pacote: { caminho: 'ar-subir', rotulo: 'dia → mês', tipo: 'total' },
        depois: (e) => {
          e.selo = null;
          e.niveis = { ...NIVEIS_DO_MES };
          mostrar('resultado')(e);
        },
      },
      {
        frase: ultima('tempo'),
        pausa: 600,
        depois: (e) => {
          e.selo = { texto: 'o total não muda', tipo: 'ok' };
        },
      },
    ],
    'produto-local': [
      {
        frase: 1,
        pacote: { caminho: 'ar-subir', rotulo: 'categoria e região', tipo: 'total' },
        depois: (e) => {
          e.selo = null;
          e.niveis = { ...NIVEIS_DA_PERGUNTA };
        },
      },
      explicacaoFinal(ultima('produto-local')),
    ],
    confere: [
      {
        frase: 1,
        pausa: 500,
        depois: (e) => {
          e.conferir = true;
        },
      },
      {
        frase: ultima('confere'),
        pausa: 600,
        depois: (e) => {
          e.selo = { texto: 'confere com a sessão 3', tipo: 'ok' };
        },
      },
    ],
  };
  const passos = passosNarrados(b, VAZIO_SUBIDA, roteiros, {
    tempo: 'subir junta linhas',
    'produto-local': 'a pergunta do painel',
  });
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: palcoDaSubida(n, experimente(b, n + 1)),
    passos: [...passos, passoExperimente(b)],
    cena: { desenhar: desenharSubida } as Cena,
  };
}

export const NARRADOS_DA_ESTRELA: Partial<Record<Exemplo['interacao'], (b: Exemplo) => Montagem>> =
  {
    'estrela-grao': estrelaDeVendas,
    'subir-descer': subirEDescer,
  };
