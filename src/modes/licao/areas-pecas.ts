/**
 * Como o PED-0004 aparece em cada área (sessão 3), em HTML. A cena narrada e o
 * "Experimente" usam as mesmas peças; os números vêm de
 * `src/lib/simulacao/areas`, e o cartão de cada área vem da definição dela.
 */
import { casoVendas } from '../../content/caso-vendas';
import { sessao3 } from '../../content/sessao-3';
import type { Definicao } from '../../content/types';
import {
  clienteNaBronze,
  naGold,
  naSilver,
  pedidoNaBronze,
  reais,
  reconciliar,
  vendasPorRegiao,
} from '../../lib/simulacao/areas';
import { escapar, textoParaHtml as t } from '../../lib/texto';

export type Area = 'bronze' | 'silver' | 'gold';
export const AREAS: Area[] = ['bronze', 'silver', 'gold'];

export const PEDIDO = 'PED-0004';
const pedido = casoVendas.erp.pedidos.find((p) => p.id === PEDIDO)!;
const clienteErp = casoVendas.erp.clientes.find((c) => c.id === pedido.clienteId)!;
export const CLIENTE_CRM = 'C-04';
const clienteCrm = casoVendas.crm.clientes.find((c) => c.id === CLIENTE_CRM)!;
export const MES = pedido.data.slice(0, 7);

const NOMES_DOS_MESES = [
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
];
export const mesCurto = (mes: string) =>
  `${NOMES_DOS_MESES[Number(mes.slice(5, 7)) - 1]}/${mes.slice(0, 4)}`;
const dataBr = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const ingestao = (quando: string) => `${dataBr(quando.slice(0, 10))} ${quando.slice(11)}`;

/** O nome descritivo de cada área, como no desenho do time. */
export const NOME_DA_AREA: Record<Area, { nome: string; objetivo: string }> = {
  bronze: { nome: 'Bronze', objetivo: 'preservar' },
  silver: { nome: 'Silver', objetivo: 'validar e integrar' },
  gold: { nome: 'Gold', objetivo: 'preparar para análise' },
};

/** O cartão da área: os quatro itens da definição, como no desenho do time. */
export function cartaoDaArea(area: Area): { titulo: string; detalhe: string }[] {
  const d = sessao3.partes
    .flatMap((p) => p.blocos)
    .find((b): b is Definicao => b.tipo === 'definicao' && b.id === area);
  if (!d) throw new Error(`Sem definição para a área ${area}`);
  return d.caracteristicas.map((c) => ({ titulo: c.titulo, detalhe: c.detalhe }));
}

export function cartaoHtml(area: Area): string {
  const { nome, objetivo } = NOME_DA_AREA[area];
  return `<p class="cena__ficha-titulo mao">cartão da ${nome} · ${objetivo}</p>
    <dl class="cena__cartao-itens">${cartaoDaArea(area)
      .map((i) => `<div><dt>${t(i.titulo)}</dt><dd>${t(i.detalhe)}</dd></div>`)
      .join('')}</dl>`;
}

/* As partes de cada área. Na cena, `data-parte` diz quando cada uma aparece. */

const registro = (parte: string, r: ReturnType<typeof pedidoNaBronze>) =>
  `<div class="cena__registro" data-parte="${parte}">
    <code>${escapar(r.linha)}</code>
    <small>${r.origem} · lote ${r.lote} · ${ingestao(r.ingeridoEm)}</small>
  </div>`;

export function bronzeHtml(): string {
  return `${registro('bronze-pedido', pedidoNaBronze(PEDIDO))}${registro('bronze-cliente', clienteNaBronze(CLIENTE_CRM))}`;
}

const campo = (rotulo: string, valor: string, parte: string) =>
  `<div data-parte="${parte}"><dt>${escapar(rotulo)}</dt><dd>${valor}</dd></div>`;

export function silverHtml(): string {
  const { validos, separados } = naSilver();
  const p = validos.find((x) => x.id === PEDIDO)!;
  return `<dl class="cena__campos">
      ${campo('id', escapar(p.id), 'silver-tipos')}
      ${campo('data', `${dataBr(p.data)} <small>data</small>`, 'silver-tipos')}
      ${campo('quantidade', `${p.quantidade} <small>número</small>`, 'silver-tipos')}
      ${campo('cliente', `${escapar(p.clienteCrm)} <small>(${escapar(p.clienteErp)})</small>`, 'silver-cliente')}
      ${campo('documento', escapar(p.documento), 'silver-cliente')}
      ${campo('região', escapar(p.regiao), 'silver-cliente')}
      ${campo('valor', reais(p.valor), 'silver-cliente')}
    </dl>
    <div class="cena__separados" data-parte="silver-separados">
      <p class="mao">separados para análise</p>
      <ul>${separados
        .map(
          (s) =>
            `<li><b>${escapar(s.id || `posição ${s.posicao}`)}</b> · ${escapar(s.motivo)}</li>`,
        )
        .join('')}</ul>
    </div>`;
}

export function goldHtml(): string {
  const produto = casoVendas.erp.produtos.find((x) => x.id === pedido.produtoId)!;
  const g = naGold().find(
    (x) => x.mes === MES && x.regiao === clienteCrm.regiao && x.produto === produto.nome,
  )!;
  const r = reconciliar(MES);
  return `<div data-parte="gold-total">
      <p class="cena__mart mao">data mart de vendas</p>
      <dl class="cena__campos">
        <div><dt>mês</dt><dd>${mesCurto(g.mes)}</dd></div>
        <div><dt>produto</dt><dd>${escapar(g.produto)}</dd></div>
        <div><dt>região</dt><dd>${escapar(g.regiao)}</dd></div>
        <div><dt>valor</dt><dd>${reais(g.valor)}</dd></div>
      </dl>
    </div>
    <p class="cena__conferencia" data-parte="gold-conferencia">
      conferência de ${mesCurto(MES)}: Silver ${reais(r.silver)} = Gold ${reais(r.gold)} ${r.bate ? '✓' : '✗'}
    </p>`;
}

export const htmlDaArea: Record<Area, () => string> = {
  bronze: bronzeHtml,
  silver: silverHtml,
  gold: goldHtml,
};

/** O painel: vendas do mês por região, com a do pedido em destaque. */
export function painelHtml(): string {
  const linhas = vendasPorRegiao(MES);
  const maior = Math.max(...linhas.map((l) => l.valor));
  return `<p class="cena__ficha-titulo mao">painel · vendas de ${mesCurto(MES)}</p>
    <ul class="cena__barras">${linhas
      .map(
        (l) =>
          `<li${l.regiao === clienteCrm.regiao ? ' data-destaque' : ''}><span>${escapar(l.regiao)}</span><span class="cena__barra-trilho"><i style="width:${maior ? ((l.valor / maior) * 100).toFixed(1) : 0}%"></i></span><span>${reais(l.valor)}</span></li>`,
      )
      .join('')}</ul>
    <p class="cena__no-painel mao">o ${PEDIDO} está na barra do ${escapar(clienteCrm.regiao)}</p>`;
}

export const fontesHtml = {
  erp: `<p class="cena__ficha-titulo mao">ERP</p><p><b>${PEDIDO}</b></p><p>${escapar(clienteErp.id)}</p><p>${escapar(clienteErp.documento)}</p>`,
  crm: `<p class="cena__ficha-titulo mao">CRM</p><p><b>${escapar(clienteCrm.id)}</b></p><p>${escapar(clienteCrm.documento)}</p>`,
};

/** A escolha do "Experimente": como o pedido está guardado na área. */
export function areaEscolhida(area: Area): string {
  return `<div class="cena__area cena__area--${area} cena__area--livre">
      <p class="cena__area-nome"><span class="mao">${NOME_DA_AREA[area].nome}</span> <small>${NOME_DA_AREA[area].objetivo}</small></p>
      <div class="cena__area-corpo">${htmlDaArea[area]()}</div>
    </div>
    <div class="cena__cartao-area">${cartaoHtml(area)}</div>`;
}
