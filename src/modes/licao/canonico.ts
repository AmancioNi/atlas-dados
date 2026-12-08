/**
 * Os exemplos narrados da segunda metade da sessão 3 (Fase 13): a tradução do
 * Studio Lúmen para o Cliente canônico e o pedido inválido separado, corrigido
 * na origem e reprocessado. Como na Fase 12, as peças são HTML e o desenho só
 * tem as setas; as peças vêm de `canonico-pecas`, que o "Experimente" também usa.
 */
import type { Exemplo } from '../../content/types';
import type { CampoCanonico } from '../../lib/simulacao/areas';
import { mesCurto } from './areas-pecas';
import {
  MES_DA_CORRECAO,
  bronzeDoReprocessoHtml,
  contextoHtml,
  fichaCanonicaHtml,
  goldDoReprocessoHtml,
  lojaOnlineHtml,
  normalizacaoHtml,
  origemDoCampo,
  pendenciasHtml,
  silverDoReprocessoHtml,
} from './canonico-pecas';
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
import type { Cena, Momento, PassoLicao } from './modelo';
import { experimente, passoExperimente, type Montagem } from './montagem';
import { estadoFinal } from './motor';

/** Mostra e esconde as partes (`data-parte`), as peças (`data-peca`) e as setas (`data-mostra`). */
export function mostrarPartes(cena: HTMLElement, partes: string[], animar: boolean): void {
  const tem = (p: string) => partes.includes(p);
  cena.querySelectorAll<HTMLElement>('[data-parte]').forEach((el) => {
    const mostrar = tem(el.dataset['parte']!);
    if (mostrar && el.hidden && animar) {
      el.classList.remove('cena__escreve');
      void el.offsetWidth;
      el.classList.add('cena__escreve');
    }
    el.hidden = !mostrar;
  });
  cena.querySelectorAll<HTMLElement>('[data-peca]').forEach((el) => {
    el.hidden = !tem(el.dataset['peca']!);
  });
  cena.querySelectorAll<SVGElement>('[data-mostra]').forEach((g) => {
    g.style.visibility = tem(g.dataset['mostra']!) ? 'visible' : 'hidden';
  });
}

/** Monta os passos narrados a partir dos cenários, com o estado de cada um. */
export function passosNarrados<E>(
  b: Exemplo,
  vazio: E,
  roteiros: Record<string, Momento<E>[]>,
  notas: Record<string, string> = {},
): PassoLicao[] {
  let estado = structuredClone(vazio);
  return b.cenarios.map((c) => {
    const passo: PassoLicao<E> = {
      titulo: c.rotulo,
      frases: [c.titulo, ...sentencas(c.explicacao)],
      inicio: structuredClone(estado),
      roteiro: roteiros[c.id] ?? [],
      ...(notas[c.id] ? { nota: notas[c.id] } : {}),
    };
    estado = estadoFinal(passo);
    return passo as PassoLicao;
  });
}

const mostrar =
  <E extends { partes: string[] }>(...partes: string[]) =>
  (e: E) =>
    void e.partes.push(...partes);

/* ------------------------------------------------------ A tradução canônica */

export interface EstadoTraducao {
  partes: string[];
  /** O campo do canônico em destaque, com os campos de origem. */
  realce: CampoCanonico | null;
  selo: Selo | null;
}

const VAZIO_TRADUCAO: EstadoTraducao = { partes: [], realce: null, selo: null };

function palcoDaTraducao(n: number, livre: string): string {
  const desenho = svg(
    `${seta('ar-erp', 'M244 128 C 264 128, 280 128, 296 128')}
     ${seta('ar-crm', 'M656 128 C 636 128, 620 128, 604 128')}
     <g data-mostra="loja">${seta('ar-loja', 'M450 476 C 450 462, 450 452, 450 440', true)}</g>`,
    texto(450, 40, 'traduzir para o formato comum', 'cena__nome cena__nome--menor'),
  );
  const pecas = [
    peca(
      10,
      60,
      232,
      contextoHtml('erp'),
      'cena__contexto cena__contexto--erp',
      ' data-peca="erp" hidden',
    ),
    peca(
      658,
      60,
      232,
      contextoHtml('crm'),
      'cena__contexto cena__contexto--crm',
      ' data-peca="crm" hidden',
    ),
    peca(300, 60, 300, fichaCanonicaHtml(), 'cena__contexto cena__contexto--canonico'),
    peca(300, 352, 300, normalizacaoHtml(), 'cena__normaliza', ' data-peca="chave" hidden'),
    peca(
      320,
      480,
      260,
      lojaOnlineHtml(),
      'cena__contexto cena__contexto--loja',
      ' data-peca="loja" hidden',
    ),
    selo(680, 470),
  ].join('');
  return `${cenaAte(n, quadro(`${desenho}${pecas}`, ['campo']))}${livre}`;
}

function desenharTraducao(raiz: HTMLElement, e: EstadoTraducao, animar: boolean): void {
  const cena = raiz.querySelector<HTMLElement>('.cena__narrada') ?? raiz;
  mostrarPartes(cena, e.partes, animar);
  const origem = e.realce ? origemDoCampo(e.realce) : { erp: [], crm: [] };
  for (const lado of ['erp', 'crm'] as const) {
    cena
      .querySelectorAll<HTMLElement>(`.cena__contexto--${lado} [data-origem]`)
      .forEach((el) =>
        el.toggleAttribute('data-realce', origem[lado].includes(el.dataset['origem']!)),
      );
  }
  cena
    .querySelectorAll<HTMLElement>('[data-campo-canonico]')
    .forEach((el) => el.toggleAttribute('data-realce', el.dataset['campoCanonico'] === e.realce));
  carimbar(raiz, e.selo, animar);
}

export function traducaoCanonica(b: Exemplo): Montagem {
  const ultima = (id: string) => sentencas(cenario(b, id).explicacao).length;
  const roteiros: Record<string, Momento<EstadoTraducao>[]> = {
    contextos: [
      { frase: 1, pausa: 400, depois: mostrar('erp') },
      { frase: 2, pausa: 600, depois: mostrar('crm') },
      {
        frase: ultima('contextos'),
        pausa: 600,
        depois: (e) => {
          e.selo = { texto: 'a mesma empresa', tipo: 'aberto' };
        },
      },
    ],
    chave: [
      {
        frase: 1,
        pacote: { caminho: 'ar-erp', rotulo: 'DOC-0004', tipo: 'campo' },
        depois: (e) => {
          e.selo = null;
          e.realce = 'chave';
          mostrar('chave')(e);
        },
      },
      {
        frase: ultima('chave'),
        pacote: { caminho: 'ar-crm', rotulo: 'doc 0004', tipo: 'campo' },
        depois: mostrar('canon-chave'),
      },
    ],
    campos: [
      {
        frase: 1,
        pausa: 600,
        depois: (e) => {
          e.realce = 'origens';
          mostrar('canon-origens')(e);
        },
      },
      {
        frase: 2,
        pacote: { caminho: 'ar-erp', rotulo: 'Studio Lúmen', tipo: 'campo' },
        depois: (e) => {
          e.realce = 'nome';
          mostrar('canon-nome')(e);
        },
      },
      {
        frase: 3,
        pacote: { caminho: 'ar-crm', rotulo: 'Centro-Oeste', tipo: 'campo' },
        depois: (e) => {
          e.realce = 'regiao';
          mostrar('canon-regiao')(e);
        },
      },
      {
        frase: ultima('campos'),
        pausa: 600,
        depois: (e) => {
          e.realce = 'nome';
          e.selo = { texto: 'proposta do exemplo', tipo: 'aberto' };
        },
      },
    ],
    'fonte-nova': [
      {
        frase: 1,
        pausa: 500,
        depois: (e) => {
          e.realce = null;
          e.selo = null;
          mostrar('loja')(e);
        },
      },
      {
        frase: 2,
        pacote: { caminho: 'ar-loja', rotulo: 'cliente', tipo: 'campo' },
        depois: (e) => {
          e.selo = { texto: 'só uma tradução nova', tipo: 'ok' };
        },
      },
      explicacaoFinal(ultima('fonte-nova')),
    ],
  };
  const passos = passosNarrados(b, VAZIO_TRADUCAO, roteiros, {
    chave: 'a chave comum',
    campos: 'cada campo tem dono',
  });
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: palcoDaTraducao(n, experimente(b, n + 1)),
    passos: [...passos, passoExperimente(b)],
    cena: { desenhar: desenharTraducao } as Cena,
  };
}

/* --------------------------------------------- Separar, corrigir, reprocessar */

export interface EstadoReprocesso {
  partes: string[];
  atual: 'bronze' | 'silver' | 'gold' | 'erp' | null;
  /** A Silver já releu a Bronze com o lote 3. */
  reprocessada: boolean;
  /** A Gold já foi refeita a partir da Silver reprocessada. */
  goldRefeita: boolean;
  selo: Selo | null;
}

const VAZIO_REPROCESSO: EstadoReprocesso = {
  partes: [],
  atual: null,
  reprocessada: false,
  goldRefeita: false,
  selo: null,
};

const area = (nome: string, objetivo: string, corpo: string) =>
  `<p class="cena__area-nome"><span class="mao">${nome}</span> <small>${objetivo}</small></p>
   <div class="cena__area-corpo">${corpo}</div>`;

function palcoDoReprocesso(n: number, livre: string): string {
  const desenho = svg(
    `${seta('ar-silver', 'M298 110 C 304 110, 308 110, 314 110')}
     ${seta('ar-gold', 'M598 110 C 604 110, 608 110, 614 110')}
     <g data-mostra="erp">${seta('ar-pendencia', 'M470 360 C 470 372, 470 384, 470 396', true)}</g>
     <g data-mostra="bronze-lote3">${seta('ar-correcao', 'M316 470 C 220 470, 150 440, 150 392')}</g>`,
    `${texto(306, 32, 'relê', 'cena__nome cena__nome--menor')}
     ${texto(606, 32, 'soma', 'cena__nome cena__nome--menor')}`,
  );
  const pecas = [
    peca(
      10,
      46,
      286,
      area('Bronze', 'preservar', bronzeDoReprocessoHtml()),
      'cena__area cena__area--bronze',
      ' data-area="bronze"',
    ),
    peca(
      316,
      46,
      280,
      area('Silver', 'validar e integrar', '<div data-campo="silver"></div>'),
      'cena__area cena__area--silver',
      ' data-area="silver"',
    ),
    peca(
      616,
      46,
      274,
      area('Gold', 'preparar para análise', '<div data-campo="gold"></div>'),
      'cena__area cena__area--gold',
      ' data-area="gold"',
    ),
    peca(
      316,
      400,
      280,
      pendenciasHtml(),
      'cena__contexto cena__contexto--erp',
      ' data-peca="erp" hidden',
    ),
    selo(680, 400),
  ].join('');
  return `${cenaAte(n, quadro(`${desenho}${pecas}`, ['pedido', 'total']))}${livre}`;
}

function desenharReprocesso(raiz: HTMLElement, e: EstadoReprocesso, animar: boolean): void {
  const cena = raiz.querySelector<HTMLElement>('.cena__narrada') ?? raiz;
  mostrarPartes(cena, e.partes, animar);
  cena.querySelectorAll<HTMLElement>('[data-area]').forEach((el) => {
    el.toggleAttribute('data-atual', e.atual === el.dataset['area']);
  });
  cena
    .querySelector<HTMLElement>('.cena__contexto--erp')
    ?.toggleAttribute('data-atual', e.atual === 'erp');
  preencher(cena, 'silver', silverDoReprocessoHtml({ correcao: e.reprocessada }), animar);
  preencher(cena, 'gold', goldDoReprocessoHtml({ correcao: e.goldRefeita }), animar);
  carimbar(raiz, e.selo, animar);
}

export function separarCorrigirReprocessar(b: Exemplo): Montagem {
  const ultima = (id: string) => sentencas(cenario(b, id).explicacao).length;
  const atual = (a: EstadoReprocesso['atual']) => (e: EstadoReprocesso) => {
    e.atual = a;
  };
  const roteiros: Record<string, Momento<EstadoReprocesso>[]> = {
    separados: [
      { frase: 1, pausa: 400, depois: atual('silver') },
      { frase: 2, pausa: 500 },
      {
        frase: ultima('separados'),
        pausa: 500,
        depois: (e) => {
          e.atual = 'gold';
          e.selo = { texto: '2 pedidos de fora', tipo: 'problema' };
        },
      },
    ],
    analise: [
      {
        frase: 1,
        pacote: { caminho: 'ar-pendencia', rotulo: 'PED-0006 · posição 8', tipo: 'pedido' },
        depois: (e) => {
          e.selo = null;
          e.atual = 'erp';
          mostrar('erp')(e);
        },
      },
      {
        frase: ultima('analise'),
        pausa: 600,
        depois: (e) => {
          e.selo = { texto: 'corrigir na origem', tipo: 'aberto' };
        },
      },
    ],
    correcao: [
      {
        frase: 1,
        pausa: 400,
        depois: (e) => {
          e.selo = null;
          mostrar('erp-corrigido', 'bronze-lote3')(e);
        },
      },
      {
        frase: ultima('correcao'),
        pacote: { caminho: 'ar-correcao', rotulo: 'lote 3', tipo: 'pedido' },
        depois: (e) => {
          e.atual = 'bronze';
          e.selo = { texto: 'nada foi alterado', tipo: 'ok' };
        },
      },
    ],
    reprocessar: [
      {
        frase: 1,
        pacote: { caminho: 'ar-silver', rotulo: 'lote 1 + lote 3', tipo: 'pedido' },
        depois: (e) => {
          e.selo = null;
          e.atual = 'silver';
          e.reprocessada = true;
        },
      },
      {
        frase: ultima('reprocessar'),
        pausa: 600,
        depois: (e) => {
          e.selo = { texto: 'nenhum separado', tipo: 'ok' };
        },
      },
    ],
    gold: [
      {
        frase: 1,
        pacote: { caminho: 'ar-gold', rotulo: `Σ ${mesCurto(MES_DA_CORRECAO)}`, tipo: 'total' },
        depois: (e) => {
          e.selo = null;
          e.atual = 'gold';
          e.goldRefeita = true;
        },
      },
      {
        frase: ultima('gold'),
        pausa: 700,
        depois: (e) => {
          e.selo = { texto: 'os totais conferem', tipo: 'ok' };
        },
      },
    ],
  };
  const passos = passosNarrados(b, VAZIO_REPROCESSO, roteiros, {
    analise: 'quem corrige é a origem',
    reprocessar: 'vale a ingestão mais recente',
  });
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: palcoDoReprocesso(n, experimente(b, n + 1)),
    passos: [...passos, passoExperimente(b)],
    cena: { desenhar: desenharReprocesso } as Cena,
  };
}

export const NARRADOS_DO_CANONICO: Partial<Record<Exemplo['interacao'], (b: Exemplo) => Montagem>> =
  {
    'traducao-canonica': traducaoCanonica,
    reprocessar: separarCorrigirReprocessar,
  };
