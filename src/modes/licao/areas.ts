/**
 * O exemplo narrado da primeira metade da sessão 3 (Fase 12): o PED-0004 sai
 * do ERP e do CRM e passa pela Bronze, pela Silver e pela Gold até o painel.
 * As áreas são peças em HTML, e o desenho só tem as setas, como nas cenas da
 * Fase 11. As peças vêm de `areas-pecas`, que o "Experimente" também usa.
 */
import type { Exemplo } from '../../content/types';
import {
  AREAS,
  CLIENTE_CRM,
  MES,
  NOME_DA_AREA,
  PEDIDO,
  cartaoHtml,
  fontesHtml,
  htmlDaArea,
  mesCurto,
  painelHtml,
  type Area,
} from './areas-pecas';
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

/** As partes que aparecem aos poucos (`data-peca` e `data-parte`). */
export type ParteDaCena =
  | 'erp'
  | 'crm'
  | 'bronze-pedido'
  | 'bronze-cliente'
  | 'silver-tipos'
  | 'silver-cliente'
  | 'silver-separados'
  | 'gold-total'
  | 'gold-conferencia'
  | 'painel';

export interface EstadoAreas {
  partes: ParteDaCena[];
  /** A área em que o pedido está agora. */
  atual: Area | 'fontes' | 'consumo' | null;
  /** A área cujo cartão está aberto. */
  cartao: Area | null;
  selo: Selo | null;
}

const VAZIO: EstadoAreas = { partes: [], atual: null, cartao: null, selo: null };

/** Onde fica cada área no quadro de 900 × 620. */
const AREA_X: Record<Area, number> = { bronze: 146, silver: 398, gold: 670 };
const AREA_W: Record<Area, number> = { bronze: 234, silver: 254, gold: 220 };
const AREA_Y = 46;

function desenho(): string {
  const centro = (a: Area) => AREA_X[a] + AREA_W[a] / 2;
  return svg(
    `${seta('ar-erp', 'M120 96 C 128 96, 134 96, 142 96')}
     ${seta('ar-crm', 'M120 250 C 132 236, 134 180, 142 160')}
     ${seta('ar-silver', `M${centro('bronze') + 30} 42 C ${centro('bronze') + 70} 6, ${centro('silver') - 70} 6, ${centro('silver') - 30} 42`)}
     ${seta('ar-gold', `M${centro('silver') + 30} 42 C ${centro('silver') + 70} 6, ${centro('gold') - 70} 6, ${centro('gold') - 30} 42`)}
     <g data-mostra="painel">${seta('ar-painel', `M${centro('gold') - 40} 300 C ${centro('gold') - 60} 360, 700 390, 672 418`)}</g>`,
    `${texto((centro('bronze') + centro('silver')) / 2, 22, 'validar · integrar', 'cena__nome cena__nome--menor')}
     ${texto((centro('silver') + centro('gold')) / 2, 22, 'modelar · agregar', 'cena__nome cena__nome--menor')}`,
  );
}

function palco(n: number, livre = ''): string {
  const areas = AREAS.map((a) =>
    peca(
      AREA_X[a],
      AREA_Y,
      AREA_W[a],
      `<p class="cena__area-nome"><span class="mao">${NOME_DA_AREA[a].nome}</span> <small>${NOME_DA_AREA[a].objetivo}</small></p>
       <div class="cena__area-corpo">${htmlDaArea[a]()}</div>`,
      `cena__area cena__area--${a}`,
      ` data-area="${a}"`,
    ),
  ).join('');
  const pecas = [
    peca(6, 56, 112, fontesHtml.erp, 'cena__fonte', ' data-peca="erp" hidden'),
    peca(6, 214, 112, fontesHtml.crm, 'cena__fonte', ' data-peca="crm" hidden'),
    areas,
    peca(
      250,
      334,
      290,
      '<p><span class="mao">Staging</span> <small>(opcional) · apoio da carga</small></p>',
      'cena__staging',
    ),
    peca(
      10,
      398,
      880,
      '<div data-campo="cartao"></div>',
      'cena__cartao-area',
      ' data-peca="cartao" hidden',
    ),
    peca(196, 420, 470, painelHtml(), 'cena__painel', ' data-peca="painel" hidden'),
    selo(700, 312),
  ].join('');
  return `${cenaAte(n, quadro(`${desenho()}${pecas}`, ['pedido', 'total', 'leitura']))}${livre}`;
}

function desenhar(raiz: HTMLElement, e: EstadoAreas, animar: boolean): void {
  const tem = (p: string) => e.partes.includes(p as ParteDaCena);
  // Só a cena: o "Experimente", no mesmo palco, mostra as partes todas.
  const cena = raiz.querySelector<HTMLElement>('.cena__narrada') ?? raiz;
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
    const p = el.dataset['peca']!;
    el.hidden = p === 'cartao' ? !e.cartao : !tem(p);
  });
  cena.querySelectorAll<HTMLElement>('[data-area]').forEach((el) => {
    const a = el.dataset['area'] as Area;
    el.toggleAttribute('data-atual', e.atual === a);
    el.toggleAttribute('data-vazia', !e.partes.some((p) => p.startsWith(a)));
  });
  preencher(raiz, 'cartao', e.cartao ? cartaoHtml(e.cartao) : '', animar);
  cena.querySelectorAll<SVGElement>('[data-mostra]').forEach((g) => {
    g.style.visibility = tem(g.dataset['mostra']!) ? 'visible' : 'hidden';
  });
  carimbar(raiz, e.selo, animar);
}

export function umPedidoPelasAreas(b: Exemplo): Montagem {
  const ultima = (id: string) => sentencas(cenario(b, id).explicacao).length;
  const mostrar =
    (...partes: ParteDaCena[]) =>
    (e: EstadoAreas) =>
      void e.partes.push(...partes);
  const roteiros: Record<string, Momento<EstadoAreas>[]> = {
    origem: [
      {
        frase: 1,
        pausa: 400,
        depois: (e) => {
          e.atual = 'fontes';
          mostrar('erp')(e);
        },
      },
      { frase: ultima('origem'), pausa: 600, depois: mostrar('crm') },
    ],
    bronze: [
      {
        frase: 1,
        pacote: { caminho: 'ar-erp', rotulo: PEDIDO, tipo: 'pedido' },
        depois: (e) => {
          e.atual = 'bronze';
          mostrar('bronze-pedido')(e);
        },
      },
      {
        frase: ultima('bronze'),
        pacote: { caminho: 'ar-crm', rotulo: CLIENTE_CRM, tipo: 'pedido' },
        depois: (e) => {
          mostrar('bronze-cliente')(e);
          e.cartao = 'bronze';
        },
      },
    ],
    silver: [
      {
        frase: 1,
        pacote: { caminho: 'ar-silver', rotulo: PEDIDO, tipo: 'pedido' },
        depois: (e) => {
          e.atual = 'silver';
          mostrar('silver-tipos')(e);
        },
      },
      { frase: 2, pausa: 700, depois: mostrar('silver-cliente') },
      {
        frase: ultima('silver'),
        pausa: 700,
        depois: (e) => {
          mostrar('silver-separados')(e);
          e.cartao = 'silver';
        },
      },
    ],
    gold: [
      {
        frase: 1,
        pacote: { caminho: 'ar-gold', rotulo: `Σ ${mesCurto(MES)}`, tipo: 'total' },
        depois: (e) => {
          e.atual = 'gold';
          mostrar('gold-total')(e);
        },
      },
      {
        frase: ultima('gold'),
        pausa: 700,
        depois: (e) => {
          mostrar('gold-conferencia')(e);
          e.cartao = 'gold';
          e.selo = { texto: 'os totais conferem', tipo: 'ok' };
        },
      },
    ],
    consumo: [
      {
        frase: 1,
        pacote: { caminho: 'ar-painel', rotulo: mesCurto(MES), tipo: 'leitura' },
        depois: (e) => {
          e.atual = 'consumo';
          e.selo = null;
          e.cartao = null;
          mostrar('painel')(e);
        },
      },
      explicacaoFinal(ultima('consumo')),
    ],
  };

  let estado = structuredClone(VAZIO);
  const notas: Record<string, string> = {
    bronze: 'como veio',
    silver: 'conferido e integrado',
    gold: 'pronto para uma pergunta',
  };
  const passos = b.cenarios.map((c) => {
    const passo: PassoLicao<EstadoAreas> = {
      titulo: c.rotulo,
      frases: [c.titulo, ...sentencas(c.explicacao)],
      inicio: structuredClone(estado),
      roteiro: roteiros[c.id] ?? [],
      ...(notas[c.id] ? { nota: notas[c.id] } : {}),
    };
    estado = estadoFinal(passo);
    return passo;
  });
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: palco(n, experimente(b, n + 1)),
    passos: [...(passos as PassoLicao[]), passoExperimente(b)],
    cena: { desenhar } as Cena,
  };
}

export const NARRADOS_DAS_AREAS: Partial<Record<Exemplo['interacao'], (b: Exemplo) => Montagem>> = {
  'areas-pedido': umPedidoPelasAreas,
};
