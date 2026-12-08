/**
 * Os exemplos narrados da sessão 1. Cada um tem uma cena desenhada à mão (SVG)
 * com peças em HTML por cima (post-its, ficha, tabela), e um roteiro por passo.
 * O estado vem de `src/lib/simulacao/`: o roteiro só decide a ordem e o ritmo.
 */
import { casoVendas } from '../../content/caso-vendas';
import type { Cenario, Exemplo } from '../../content/types';
import {
  NOME,
  avancar,
  formatar,
  novaDisputa,
  type EstadoDisputa,
  type Estrategia,
  type Quem,
} from '../../lib/simulacao/concorrencia';
import {
  AVISO_ILUSTRATIVO,
  PICO,
  VOLUMES,
  formatarTempo,
  linhasLidas,
  linhasPorExtenso,
  proporcaoLog,
} from '../../lib/simulacao/consultas';
import {
  PEDIDO_NOVO,
  cair,
  commit,
  executar,
  novaTransacao,
  rollback,
  visaoDaSessao,
  visaoDasOutras,
  type EstadoTransacao,
  type Modo,
  type Visao,
} from '../../lib/simulacao/transacao';
import { quebrarLinhas } from '../../components/mapa';
import { rotulosDoMapa, type EtapaDoMapa } from '../../content/mapa';
import { escapar, textoParaHtml as t } from '../../lib/texto';
import type { Cena, Momento, PassoLicao, TipoPacote } from './modelo';
import { experimente, passoExperimente, type Montagem } from './montagem';
import { estadoFinal } from './motor';

// ---------- Peças comuns ----------

const LEGENDA: Record<TipoPacote, string> = {
  pedido: 'pedido',
  comando: 'comando sem COMMIT',
  leitura: 'leitura',
  confirma: 'confirmação',
  desfaz: 'desfazer',
  previsao: 'previsão',
  bloco: 'bloco do arquivo',
  tarefa: 'tarefa',
  parcial: 'resultado parcial',
  metadado: 'metadados',
  total: 'total agregado',
  campo: 'campo do cliente',
  chave: 'chave substituta',
};

/** O SVG da cena: traço tremido, ponta de seta à mão e a camada dos pacotes. */
export function svg(desenho: string, rotulos: string, viewBox = '0 0 900 620'): string {
  return `<svg class="cena__svg" data-cena viewBox="${viewBox}" aria-hidden="true">
    <defs>
      <filter id="rabisco"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
      <marker id="ponta" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="9" markerHeight="9" orient="auto"><path d="M1 1 L10 6 L1 11" fill="none" stroke="#2b2140" stroke-width="2" stroke-linecap="round"/></marker>
    </defs>
    <g class="cena__traco" filter="url(#rabisco)">${desenho}</g>
    <g class="cena__rotulos">${rotulos}</g>
    <g data-pacotes></g>
  </svg>`;
}

/** Seta desenhada (com id, para os pacotes andarem por ela). */
export const seta = (id: string, d: string, tracejada = false) =>
  `<path id="${id}" d="${d}" fill="none" marker-end="url(#ponta)"${tracejada ? ' stroke-dasharray="7 6"' : ''}/>`;

const pessoa = (x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="20" fill="#d9cbef"/><path d="M${x - 40} ${y + 66} q40 -56 80 0 z" fill="#d9cbef"/>`;

const tela = (x: number, y: number) =>
  `<rect x="${x}" y="${y}" width="150" height="104" rx="10" fill="#fdfaf6"/>
   <path d="M${x + 50} ${y + 104} l-10 24 h70 l-10 -24" fill="#fdfaf6"/>
   <rect x="${x + 14}" y="${y + 14}" width="122" height="15" rx="4" fill="#d9cbef"/>
   <path d="M${x + 16} ${y + 46} h84 M${x + 16} ${y + 64} h104 M${x + 16} ${y + 82} h64" stroke-width="2" stroke="#a58bd3"/>`;

const banco = (x: number, y: number, w = 160, h = 120) =>
  `<path class="cena__banco" d="M${x} ${y} v${h} a${w / 2} 22 0 0 0 ${w} 0 v-${h}" fill="#d9cbef"/>
   <ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="22" fill="#f6e7e6"/>
   <path d="M${x} ${y + 36} a${w / 2} 22 0 0 0 ${w} 0" fill="none" stroke-width="1.6"/>`;

export const caixa = (x: number, y: number, w: number, h: number, tracejada = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#fdfaf6"${tracejada ? ' stroke-dasharray="8 6"' : ''}/>`;

export const texto = (x: number, y: number, conteudo: string, classe = '', ancora = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${ancora}" class="${classe}">${escapar(conteudo)}</text>`;

/** Peça em HTML sobre a cena, posicionada em % do quadro (900 × 620). */
export const peca = (
  x: number,
  y: number,
  w: number,
  conteudo: string,
  classe: string,
  extra = '',
) =>
  `<div class="cena__peca ${classe}" style="left:${((x / 900) * 100).toFixed(2)}%;top:${((y / 620) * 100).toFixed(2)}%;width:${((w / 900) * 100).toFixed(2)}%"${extra}>${conteudo}</div>`;

const postitCampo = (campo: string, rotulo: string, cor: string, x: number, y: number, w = 200) =>
  peca(
    x,
    y,
    w,
    `<small>${escapar(rotulo)}</small><span data-campo="${campo}"></span>`,
    `postit postit--${cor} cena__postit`,
  );

export const selo = (x: number, y: number) =>
  peca(x, y, 170, '<span data-selo></span>', 'cena__selo', ' hidden');

const legenda = (tipos: TipoPacote[]) =>
  `<p class="cena__legenda mao">${tipos
    .map((tp) => `<span><i class="cena__bolinha cena__bolinha--${tp}"></i>${LEGENDA[tp]}</span>`)
    .join('')}</p>`;

/** Quadro da cena: o SVG e as peças por cima, na mesma proporção. */
export const quadro = (conteudo: string, tipos: TipoPacote[], aviso = '') =>
  `<div class="cena__narrada">${conteudo}${legenda(tipos)}${aviso}</div>`;

/** Troca o conteúdo de um campo e, se mudou e `animar`, balança a peça. */
export function preencher(raiz: HTMLElement, campo: string, html: string, animar: boolean): void {
  const el = raiz.querySelector<HTMLElement>(`[data-campo="${campo}"]`);
  if (!el || el.innerHTML === html) return;
  el.innerHTML = html;
  const peca = el.closest<HTMLElement>('.cena__peca');
  if (animar && peca) {
    peca.classList.remove('cena__peca--mudou');
    void peca.offsetWidth;
    peca.classList.add('cena__peca--mudou');
  }
}

function cutucar(raiz: HTMLElement, campo: string): void {
  const peca = raiz.querySelector(`[data-campo="${campo}"]`)?.closest<HTMLElement>('.cena__peca');
  if (!peca) return;
  peca.classList.remove('cena__peca--mudou');
  void peca.offsetWidth;
  peca.classList.add('cena__peca--mudou');
}

export type TipoSelo = 'aberto' | 'ok' | 'problema' | 'desfeito';
export interface Selo {
  texto: string;
  tipo: TipoSelo;
}

export function carimbar(raiz: HTMLElement, s: Selo | null, animar: boolean): void {
  const el = raiz.querySelector<HTMLElement>('.cena__selo');
  if (!el) return;
  const span = el.querySelector('[data-selo]')!;
  el.hidden = !s;
  if (!s || span.textContent === s.texto) return;
  span.textContent = s.texto;
  el.dataset['tipo'] = s.tipo;
  if (animar) {
    el.classList.remove('cena__selo--entra');
    void el.offsetWidth;
    el.classList.add('cena__selo--entra');
  }
}

/** A ficha com os comandos e uma marca à mão em cada linha. */
type Marca = '' | 'feito' | 'ainda' | 'desfeito' | 'nao-rodou' | 'proximo';
const MARCAS: Record<Marca, string> = {
  '': '',
  proximo: '…',
  feito: '✓ feito',
  ainda: '← ainda não',
  desfeito: '✗ desfeito',
  'nao-rodou': '✗ não rodou',
};
const ficha = (titulo: string, linhas: string[], x = 14, y = 470, w = 330) =>
  peca(
    x,
    y,
    w,
    `<p class="cena__ficha-titulo mao">${escapar(titulo)}</p>${linhas
      .map(
        (l, i) =>
          `<p class="cena__ficha-linha" data-linha="${i}"><code>${escapar(l)}</code><span class="mao" data-marca></span></p>`,
      )
      .join('')}`,
    'cena__ficha-sql',
  );

function marcarFicha(raiz: HTMLElement, marcas: Marca[], animar: boolean): void {
  raiz.querySelectorAll<HTMLElement>('[data-linha]').forEach((l, i) => {
    const m = marcas[i] ?? '';
    const span = l.querySelector<HTMLElement>('[data-marca]')!;
    l.dataset['marca'] = m;
    if (span.textContent === MARCAS[m]) return;
    span.textContent = MARCAS[m];
    if (animar && m) {
      span.classList.remove('cena__escreve');
      void span.offsetWidth;
      span.classList.add('cena__escreve');
    }
  });
}

const visao = (v: Visao) =>
  `${v.pedidoGravado ? `${PEDIDO_NOVO} ✓` : `sem ${PEDIDO_NOVO}`}<br>estoque <b>${v.estoque}</b>`;

export const cenario = (b: Exemplo, id: string): Cenario => b.cenarios.find((c) => c.id === id)!;

const comPassoFinal = (b: Exemplo, passos: PassoLicao[]): PassoLicao[] => [
  ...passos,
  passoExperimente(b),
];

const seloIlustrativo = (b: Exemplo) => (b.ilustrativo ? { selo: 'Números ilustrativos' } : {});
const aviso = (b: Exemplo) =>
  b.ilustrativo ? `<p class="cena__aviso">${escapar(AVISO_ILUSTRATIVO)}</p>` : '';

/** O último momento: destaca a explicação do conteúdo, que fecha o passo. */
export const explicacaoFinal = <E>(frase: number): Momento<E> => ({ frase, pausa: 900 });

/** Os passos narrados ficam escondidos no "Experimente", e vice-versa. */
export const cenaAte = (n: number, conteudo: string) =>
  `<div data-de="1" data-ate="${n}" class="cena__ate">${conteudo}</div>`;

// ---------- 1. A transação do pedido ----------

export interface EstadoTransacaoNaCena {
  tx: EstadoTransacao;
  ficha: Marca[];
  selo: Selo | null;
  cutuca?: 'outros';
}

const ABERTA: Selo = { texto: 'transação aberta', tipo: 'aberto' };

const CENA_ERP = (fichaHtml: string, comOutros = true) =>
  svg(
    `${pessoa(120, 250)}
     ${tela(300, 220)}
     ${banco(670, 226)}
     ${seta('m-pedido', 'M172 290 C 210 274, 250 276, 288 280')}
     ${seta('m-comando', 'M462 284 C 530 266, 600 268, 660 280')}
     ${comOutros ? `${caixa(675, 470, 150, 58, true)}${seta('m-leitura', 'M750 466 C 744 440, 754 412, 750 382', true)}` : ''}`,
    `${texto(120, 352, 'vendedor', 'cena__nome')}
     ${texto(375, 380, 'ERP', 'cena__nome cena__nome--roxo')}
     ${texto(750, 336, 'banco Oracle', 'cena__nome')}
     ${comOutros ? texto(750, 506, 'outras sessões', 'cena__nome cena__nome--menor') : ''}`,
  ) + fichaHtml;

function desenharTransacao(raiz: HTMLElement, e: EstadoTransacaoNaCena, animar: boolean): void {
  preencher(raiz, 'vendedor', visao(visaoDaSessao(e.tx)), animar);
  preencher(raiz, 'outros', visao(visaoDasOutras(e.tx)), animar);
  if (e.cutuca && animar) cutucar(raiz, e.cutuca);
  marcarFicha(raiz, e.ficha, animar);
  carimbar(raiz, e.selo, animar);
}

export function transacao(b: Exemplo): Montagem {
  const antes = cenario(b, 'antes-do-commit');
  const depois = cenario(b, 'depois-do-commit');
  const inicio: EstadoTransacaoNaCena = { tx: novaTransacao(), ficha: ['', '', ''], selo: null };
  const aberta: EstadoTransacaoNaCena = {
    tx: executar(executar(novaTransacao(), 'insert'), 'update'),
    ficha: ['feito', 'feito', 'ainda'],
    selo: ABERTA,
  };
  const passos: PassoLicao<EstadoTransacaoNaCena>[] = [
    {
      titulo: 'O pedido chega',
      frases: [
        'O vendedor registra a venda de 1 monitor para o Café Bom Grão.',
        'Para o banco, isso são **dois comandos**: gravar o pedido (`INSERT`) e baixar o estoque (`UPDATE`).',
      ],
      nota: 'os dois têm que acontecer juntos!',
      pergunta: 'O que pode dar errado?',
      inicio,
      roteiro: [
        { frase: 0, pacote: { caminho: 'm-pedido', rotulo: 'venda', tipo: 'pedido' } },
        { frase: 1, pausa: 400, depois: (e) => void (e.ficha = ['proximo', 'proximo', '']) },
      ],
      ...(b.codigo
        ? { extra: `<pre class="licao__codigo"><code>${escapar(b.codigo)}</code></pre>` }
        : {}),
    },
    {
      titulo: antes.rotulo,
      frases: [
        'O ERP manda o `INSERT`: o banco abre uma transação e grava o PED-0013.',
        'Depois manda o `UPDATE`: o estoque vai para 31. O vendedor já vê tudo isso.',
        'Mas quando as outras sessões perguntam, a resposta é **32, sem PED-0013**: para elas, nada aconteceu.',
        antes.explicacao,
      ],
      nota: antes.titulo,
      pergunta: 'E se o servidor cair agora?',
      inicio: { ...inicio, ficha: ['proximo', 'proximo', ''] },
      roteiro: [
        {
          frase: 0,
          pacote: { caminho: 'm-comando', rotulo: 'INSERT', tipo: 'comando' },
          depois: (e) => {
            e.tx = executar(e.tx, 'insert');
            e.ficha[0] = 'feito';
            e.selo = ABERTA;
          },
        },
        {
          frase: 1,
          pacote: { caminho: 'm-comando', rotulo: 'UPDATE', tipo: 'comando' },
          depois: (e) => {
            e.tx = executar(e.tx, 'update');
            e.ficha[1] = 'feito';
          },
        },
        { frase: 2, pacote: { caminho: 'm-leitura', rotulo: 'SELECT', tipo: 'leitura' } },
        {
          frase: 2,
          pacote: {
            caminho: 'm-leitura',
            rotulo: String(visaoDasOutras(aberta.tx).estoque),
            tipo: 'leitura',
            volta: true,
          },
          depois: (e) => {
            e.ficha[2] = 'ainda';
            e.cutuca = 'outros';
          },
        },
        explicacaoFinal(3),
      ],
    },
    {
      titulo: depois.rotulo,
      frases: [
        'O ERP manda o `COMMIT`: as duas mudanças passam a valer **ao mesmo tempo**.',
        'Agora, quando as outras sessões perguntam, a resposta é **31, com o PED-0013**.',
        depois.explicacao,
      ],
      nota: depois.titulo,
      pergunta: 'E se o vendedor desistisse antes do COMMIT?',
      inicio: aberta,
      roteiro: [
        {
          frase: 0,
          pacote: { caminho: 'm-comando', rotulo: 'COMMIT', tipo: 'confirma' },
          depois: (e) => {
            e.tx = commit(e.tx);
            e.ficha[2] = 'feito';
            e.selo = { texto: 'confirmado ✓', tipo: 'ok' };
          },
        },
        { frase: 1, pacote: { caminho: 'm-leitura', rotulo: 'SELECT', tipo: 'leitura' } },
        {
          frase: 1,
          pacote: {
            caminho: 'm-leitura',
            rotulo: String(visaoDasOutras(commit(aberta.tx)).estoque),
            tipo: 'leitura',
            volta: true,
          },
          depois: (e) => void (e.cutuca = 'outros'),
        },
        explicacaoFinal(2),
      ],
    },
    {
      titulo: 'E se desistir? ROLLBACK',
      frases: [
        'Volte ao momento antes do `COMMIT`: o vendedor vê 31, os outros veem 32.',
        'O ERP manda `ROLLBACK`: o banco desfaz o `INSERT` e o `UPDATE`.',
        'O vendedor volta a ver 32, sem o pedido. Os outros nunca chegaram a ver nada.',
      ],
      nota: 'ou tudo, ou nada.',
      pergunta: 'Onde mais você já viu "tudo ou nada"?',
      inicio: aberta,
      roteiro: [
        { frase: 0, pausa: 900 },
        {
          frase: 1,
          pacote: { caminho: 'm-comando', rotulo: 'ROLLBACK', tipo: 'desfaz' },
          depois: (e) => {
            e.tx = rollback(e.tx);
            e.ficha = ['desfeito', 'desfeito', ''];
            e.selo = { texto: 'desfeito ↺', tipo: 'desfeito' };
          },
        },
        {
          frase: 2,
          pacote: { caminho: 'm-comando', rotulo: 'desfeito', tipo: 'desfaz', volta: true },
          depois: (e) => void (e.cutuca = 'outros'),
        },
      ],
    },
  ];

  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: `${cenaAte(
      n,
      quadro(
        CENA_ERP(
          `${postitCampo('vendedor', 'o vendedor vê', 'amarelo', 640, 10)}
           ${postitCampo('outros', 'os outros veem', 'rosa', 400, 420, 190)}
           ${selo(560, 150)}
           ${ficha('a transação', ['INSERT PED-0013', 'UPDATE estoque P02', 'COMMIT'])}`,
        ),
        ['pedido', 'comando', 'leitura', 'confirma', 'desfaz'],
      ),
    )}${experimente(b, n + 1)}`,
    passos: comPassoFinal(b, passos as PassoLicao[]),
    cena: { desenhar: desenharTransacao } as Cena,
  };
}

// ---------- 2. A queda no meio ----------

export interface EstadoQueda {
  tx: EstadoTransacao;
  ficha: Marca[];
  selo: Selo | null;
  raio: boolean;
}

function desenharQueda(raiz: HTMLElement, e: EstadoQueda, animar: boolean): void {
  preencher(raiz, 'banco', visao(e.tx.confirmado), animar);
  marcarFicha(raiz, e.ficha, animar);
  carimbar(raiz, e.selo, animar);
  const raio = raiz.querySelector<HTMLElement>('.cena__raio')!;
  if (raio.hidden === e.raio) {
    raio.hidden = !e.raio;
    if (animar && e.raio) {
      raio.classList.remove('cena__raio--cai');
      void raio.offsetWidth;
      raio.classList.add('cena__raio--cai');
    }
  }
}

const MODO_DO_CENARIO: Record<string, Modo> = {
  'sem-transacao': 'sozinho',
  'com-transacao': 'transacao',
};

export function queda(b: Exemplo): Montagem {
  const passoDoModo = (c: Cenario): PassoLicao<EstadoQueda> => {
    const modo = MODO_DO_CENARIO[c.id]!;
    const sozinho = modo === 'sozinho';
    return {
      titulo: c.rotulo,
      frases: [
        sozinho
          ? 'O ERP manda o `INSERT`. Sem transação, ele é **confirmado na hora**.'
          : 'O ERP manda o `INSERT`, dentro de uma transação, **sem COMMIT** ainda.',
        'Antes do `UPDATE`, o servidor reinicia.',
        c.explicacao,
      ],
      nota: c.titulo,
      inicio: { tx: novaTransacao(modo), ficha: ['proximo', 'proximo'], selo: null, raio: false },
      roteiro: [
        {
          frase: 0,
          pacote: {
            caminho: 'm-comando',
            rotulo: 'INSERT',
            tipo: sozinho ? 'confirma' : 'comando',
          },
          depois: (e) => {
            e.tx = executar(e.tx, 'insert');
            e.ficha[0] = 'feito';
            if (!sozinho) e.selo = ABERTA;
          },
        },
        {
          frase: 1,
          pausa: 500,
          depois: (e) => {
            e.raio = true;
            e.ficha[1] = 'nao-rodou';
          },
        },
        {
          frase: 2,
          pausa: 900,
          depois: (e) => {
            e.tx = cair(e.tx);
            if (!sozinho) e.ficha[0] = 'desfeito';
            e.selo = sozinho
              ? { texto: c.titulo.toLowerCase(), tipo: 'problema' }
              : { texto: c.titulo.toLowerCase(), tipo: 'ok' };
          },
        },
      ],
    };
  };
  const passos = b.cenarios.map(passoDoModo);
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: `${cenaAte(
      n,
      quadro(
        CENA_ERP(
          `${postitCampo('banco', 'confirmado no banco', 'amarelo', 640, 10)}
           ${selo(560, 150)}
           ${peca(250, 60, 140, '<span class="mao">⚡ o servidor reinicia</span>', 'cena__raio', ' hidden')}
           ${ficha('os comandos', ['INSERT PED-0013', 'UPDATE estoque P02'])}`,
          false,
        ),
        ['comando', 'confirma'],
      ),
    )}${experimente(b, n + 1)}`,
    passos: comPassoFinal(b, passos as PassoLicao[]),
    cena: { desenhar: desenharQueda } as Cena,
  };
}

// ---------- 3. A última webcam ----------

export interface EstadoWebcam {
  d: EstadoDisputa;
}

function situacao(e: EstadoDisputa, q: Quem): string {
  const s = e.sessoes[q];
  if (s.vendeu) return 'vendeu ✓';
  if (s.semEstoque) return 'sem estoque';
  if (s.esperando) return 'esperando…';
  if (s.bloqueou) return 'bloqueou o P06';
  if (s.lido !== undefined) return `leu ${s.lido}`;
  return '—';
}

function desenharWebcam(raiz: HTMLElement, e: EstadoWebcam, animar: boolean): void {
  preencher(raiz, 'estoque', `<b>${formatar(e.d.estoque)}</b>`, animar);
  preencher(raiz, 'loja', situacao(e.d, 'loja'), animar);
  preencher(raiz, 'site', situacao(e.d, 'site'), animar);
  const bloqueado = Object.values(e.d.sessoes).some((s) => s.bloqueou);
  raiz.querySelector<HTMLElement>('.cena__cadeado')!.hidden = !bloqueado;
  raiz
    .querySelector<HTMLElement>('[data-campo="estoque"]')!
    .closest('.cena__peca')!
    .classList.toggle('cena__peca--negativa', e.d.estoque < 0);
}

const CAMINHO_DE: Record<Quem, string> = { loja: 'm-loja', site: 'm-site' };

/** Os momentos de uma ordem de passos: um pacote por passo de cada sessão. */
function momentosDaDisputa(estrategia: Estrategia, ordem: Quem[]): Momento<EstadoWebcam>[] {
  const momentos: Momento<EstadoWebcam>[] = [];
  let d = novaDisputa(estrategia);
  let frase = 0;
  for (const q of ordem) {
    const passoDaSessao = d.sessoes[q].passo;
    const rotulo =
      estrategia === 'ler-depois-gravar'
        ? passoDaSessao === 0
          ? 'SELECT'
          : 'UPDATE + COMMIT'
        : passoDaSessao === 0
          ? 'UPDATE … >= 1'
          : 'COMMIT';
    const antes = d.registro.length;
    const proximo = avancar(d, q);
    const novas = proximo.registro.length - antes;
    momentos.push({
      frase,
      pacote: {
        caminho: CAMINHO_DE[q],
        rotulo,
        tipo: rotulo === 'SELECT' ? 'leitura' : 'comando',
      },
      depois: (e) => void (e.d = avancar(e.d, q)),
    });
    if (estrategia === 'ler-depois-gravar' && passoDaSessao === 0) {
      momentos.push({
        frase,
        pacote: {
          caminho: CAMINHO_DE[q],
          rotulo: String(proximo.sessoes[q].lido),
          tipo: 'leitura',
          volta: true,
        },
      });
    }
    // A outra sessão retomou no mesmo passo (estratégia com condição): mais uma frase.
    if (novas > 1) {
      const outra: Quem = q === 'loja' ? 'site' : 'loja';
      momentos.push({
        frase: frase + 1,
        pausa: 700,
        pacote: { caminho: CAMINHO_DE[outra], rotulo: '0 linhas', tipo: 'leitura', volta: true },
      });
    }
    frase += novas;
    d = proximo;
  }
  return momentos;
}

export const ORDEM_DA_NARRACAO: Record<Estrategia, Quem[]> = {
  'ler-depois-gravar': ['loja', 'site', 'loja', 'site'],
  'gravar-com-condicao': ['loja', 'site', 'loja'],
};

export function ultimoItem(b: Exemplo): Montagem {
  const passos = b.cenarios.map((c): PassoLicao<EstadoWebcam> => ({
    titulo: c.rotulo,
    // Os passos do cenário, um por pacote, e a explicação do conteúdo no fim.
    frases: [...(c.passos ?? []), c.explicacao],
    nota: c.titulo,
    ...(c.id === 'ler-depois-gravar'
      ? { pergunta: 'Onde está o erro?' }
      : { extra: `<pre class="licao__codigo"><code>${escapar(c.codigo ?? '')}</code></pre>` }),
    inicio: { d: novaDisputa(c.id as Estrategia) },
    roteiro: [
      ...momentosDaDisputa(c.id as Estrategia, ORDEM_DA_NARRACAO[c.id as Estrategia]),
      explicacaoFinal((c.passos ?? []).length),
    ],
  }));
  const n = passos.length;
  const desenho = svg(
    `${caixa(60, 90, 170, 110)}${caixa(60, 380, 170, 110)}
     ${banco(640, 210, 170, 130)}
     ${seta('m-loja', 'M240 150 C 400 140, 540 180, 630 250')}
     ${seta('m-site', 'M240 440 C 400 450, 540 400, 630 320')}`,
    `${texto(145, 160, NOME.loja, 'cena__nome')}${texto(145, 450, NOME.site, 'cena__nome')}
     ${texto(725, 330, 'banco Oracle', 'cena__nome cena__nome--menor')}`,
  );
  return {
    enunciado: b.enunciado,
    palco: `${cenaAte(
      n,
      quadro(
        `${desenho}
         ${peca(655, 250, 140, '<small>estoque do P06</small><span data-campo="estoque"></span>', 'cena__visor')}
         ${peca(770, 170, 60, '<span aria-hidden="true">🔒</span><span class="sr-only">linha bloqueada</span>', 'cena__cadeado', ' hidden')}
         ${postitCampo('loja', 'a loja', 'amarelo', 250, 40, 150)}
         ${postitCampo('site', 'o site', 'rosa', 250, 500, 150)}`,
        ['leitura', 'comando'],
      ),
    )}${experimente(b, n + 1)}`,
    passos: comPassoFinal(b, passos as PassoLicao[]),
    cena: { desenhar: desenharWebcam } as Cena,
  };
}

// ---------- 4. As duas consultas ----------

export interface EstadoConsultas {
  lidas: number[];
}

function desenharConsultas(raiz: HTMLElement, e: EstadoConsultas, animar: boolean): void {
  raiz.querySelectorAll<HTMLElement>('[data-pedido]').forEach((tr) => {
    const lida = e.lidas.includes(Number(tr.dataset['pedido']));
    if (animar && lida && !tr.classList.contains('cena__lida'))
      tr.classList.add('cena__lida--agora');
    tr.classList.toggle('cena__lida', lida);
  });
  preencher(raiz, 'contagem', `${e.lidas.length} de ${casoVendas.erp.pedidos.length}`, animar);
}

export function duasConsultas(b: Exemplo): Montagem {
  const pedidos = [...casoVendas.erp.pedidos];
  const passoDe = (c: Cenario, quem: 'vendedor' | 'diretoria'): PassoLicao<EstadoConsultas> => {
    const lidas = linhasLidas(quem === 'vendedor' ? 'pontual' : 'analitica', pedidos);
    const caminho = `m-${quem}`;
    const roteiro: Momento<EstadoConsultas>[] = [
      { frase: 0, pacote: { caminho, rotulo: 'SELECT', tipo: 'leitura' } },
      // Uma linha por vez: a analítica percorre todas.
      ...lidas.map((i): Momento<EstadoConsultas> => ({
        frase: 1,
        pausa: quem === 'vendedor' ? 300 : 110,
        depois: (e) => void e.lidas.push(i),
      })),
      {
        frase: 1,
        pacote: {
          caminho,
          rotulo: quem === 'vendedor' ? pedidos[lidas[0]!]!.situacao : 'por categoria e mês',
          tipo: 'leitura',
          volta: true,
        },
      },
    ];
    return {
      titulo: c.rotulo,
      frases: [c.titulo, c.explicacao],
      nota: linhasPorExtenso(lidas.length),
      ...(c.codigo
        ? { extra: `<pre class="licao__codigo"><code>${escapar(c.codigo)}</code></pre>` }
        : {}),
      inicio: { lidas: [] },
      roteiro,
    };
  };
  const passos = [
    passoDe(cenario(b, 'consulta-oltp'), 'vendedor'),
    passoDe(cenario(b, 'consulta-olap'), 'diretoria'),
  ];
  const n = passos.length;
  const tabela = `<p class="cena__tabela-titulo mao">pedido · <span data-campo="contagem"></span> linhas lidas</p>
    <table class="cena__mini-tabela"><tbody>${pedidos
      .map(
        (p, i) =>
          `<tr data-pedido="${i}"><td>${escapar(p.id) || '—'}</td><td>${escapar(p.produtoId)}</td><td>${p.quantidade}</td></tr>`,
      )
      .join('')}</tbody></table>`;
  const desenho = svg(
    `${pessoa(110, 120)}${pessoa(110, 420)}
     ${seta('m-vendedor', 'M170 170 C 300 170, 420 220, 520 270')}
     ${seta('m-diretoria', 'M170 470 C 300 470, 420 390, 520 330')}`,
    `${texto(110, 220, 'vendedor', 'cena__nome')}${texto(110, 520, 'diretoria', 'cena__nome')}`,
  );
  return {
    enunciado: b.enunciado,
    palco: `${cenaAte(
      n,
      quadro(`${desenho}${peca(530, 40, 340, tabela, 'cena__tabela-pedidos')}`, ['leitura']),
    )}${experimente(b, n + 1)}`,
    passos: comPassoFinal(b, passos as PassoLicao[]),
    cena: { desenhar: desenharConsultas } as Cena,
  };
}

// ---------- 5. O volume ----------

export interface EstadoVolume {
  indice: number;
}

const MAXIMO_VOLUME = Math.max(...VOLUMES.map((v) => v.pedidos));
const tempoOuNaHora = (ms: number | null) =>
  ms === null ? 'na hora' : `cerca de ${formatarTempo(ms)}`;

function desenharVolume(raiz: HTMLElement, e: EstadoVolume, animar: boolean): void {
  const v = VOLUMES[e.indice]!;
  const barra = (chave: string, linhas: number, ms: number | null) => {
    const el = raiz.querySelector<HTMLElement>(`[data-barra="${chave}"]`)!;
    el.style.setProperty('--proporcao', String(proporcaoLog(linhas, MAXIMO_VOLUME)));
    preencher(raiz, `valor-${chave}`, `${linhasPorExtenso(linhas)}, ${tempoOuNaHora(ms)}`, animar);
  };
  preencher(
    raiz,
    'tamanho',
    escapar(`${linhasPorExtenso(v.pedidos).replace('linha', 'pedido')}`),
    animar,
  );
  barra('oltp', 1, v.msOltp);
  barra('olap', v.pedidos, v.msOlap);
}

export function volume(b: Exemplo): Montagem {
  const passos = VOLUMES.map((v, i): PassoLicao<EstadoVolume> => {
    const c = cenario(b, v.id);
    return {
      titulo: c.rotulo,
      frases: [c.titulo, c.explicacao],
      inicio: { indice: Math.max(0, i - 1) },
      roteiro: [{ frase: 0, pausa: 300, depois: (e) => void (e.indice = i) }],
    };
  });
  const n = passos.length;
  const barra = (chave: string, rotulo: string) => `<div class="cena__barra-linha">
      <p class="mao"><strong>${rotulo}</strong> <span data-campo="valor-${chave}"></span></p>
      <div class="cena__barra"><div data-barra="${chave}"></div></div>
    </div>`;
  return {
    enunciado: b.enunciado,
    ...seloIlustrativo(b),
    palco: `${cenaAte(
      n,
      `<div class="cena__volume">
        <p class="cena__termo cena__termo--menor mao">tabela de <span data-campo="tamanho"></span></p>
        ${barra('oltp', 'vendedor · OLTP:')}
        ${barra('olap', 'diretoria · OLAP:')}
        ${aviso(b)}
      </div>`,
    )}${experimente(b, n + 1)}`,
    passos: comPassoFinal(b, passos as PassoLicao[]),
    cena: { desenhar: desenharVolume } as Cena,
  };
}

// ---------- 6. A Black Friday ----------

export interface EstadoPico {
  cenario: string | null;
}

function desenharPico(raiz: HTMLElement, e: EstadoPico, animar: boolean): void {
  const ms = e.cenario ? PICO[e.cenario]! : null;
  preencher(raiz, 'tempo', ms === null ? '—' : `<b>${formatarTempo(ms)}</b> por pedido`, animar);
  raiz
    .querySelector<HTMLElement>('[data-campo="tempo"]')!
    .closest('.cena__peca')!
    .classList.toggle('cena__peca--negativa', (ms ?? 0) > 100);
}

/** A primeira frase de cada cenário da Black Friday: onde o relatório roda. */
const ONDE_RODA: Record<string, string> = {
  'sem-relatorio': 'Só os pedidos do site chegam ao banco do ERP.',
  'mesmo-banco': 'A diretoria roda o relatório no próprio banco do ERP, junto com os pedidos.',
  'no-dw': 'A diretoria roda o relatório no Data Warehouse; o ERP só recebe os pedidos.',
};

/** Duração do pacote de um pedido: mais lento quando o banco está disputado. */
const duracaoDoPedido = (ms: number) => (ms > 100 ? 2600 : 700);

export function pico(b: Exemplo): Montagem {
  const passos = b.cenarios.map((c): PassoLicao<EstadoPico> => {
    const ms = PICO[c.id]!;
    const relatorio: Momento<EstadoPico>[] =
      c.id === 'mesmo-banco'
        ? [
            {
              frase: 0,
              pacote: {
                caminho: 'm-relatorio-erp',
                rotulo: 'relatório',
                tipo: 'leitura',
                duracao: 1600,
              },
            },
          ]
        : c.id === 'no-dw'
          ? [
              {
                frase: 0,
                pacote: {
                  caminho: 'm-relatorio-dw',
                  rotulo: 'relatório',
                  tipo: 'leitura',
                  duracao: 1600,
                },
              },
            ]
          : [];
    const pedido = (i: number): Momento<EstadoPico> => ({
      frase: 1,
      pacote: {
        caminho: 'm-pedidos',
        rotulo: `pedido ${i}`,
        tipo: 'pedido',
        duracao: duracaoDoPedido(ms),
      },
    });
    return {
      titulo: c.rotulo,
      frases: [ONDE_RODA[c.id] ?? c.rotulo, `${c.titulo}. ${c.explicacao}`],
      nota: c.titulo,
      inicio: { cenario: null },
      roteiro: [
        ...relatorio,
        pedido(1),
        pedido(2),
        { frase: 1, depois: (e) => void (e.cenario = c.id) },
      ],
    };
  });
  const n = passos.length;
  const desenho = svg(
    `${caixa(40, 240, 150, 90)}
     ${banco(380, 220, 160, 120)}
     ${caixa(720, 70, 150, 90)}
     ${banco(720, 420, 150, 90)}
     ${seta('m-pedidos', 'M200 285 C 260 280, 320 282, 370 290')}
     ${seta('m-relatorio-erp', 'M790 170 C 700 200, 600 230, 550 260')}
     ${seta('m-relatorio-dw', 'M795 170 C 800 260, 800 330, 795 400')}`,
    `${texto(115, 292, 'site', 'cena__nome')}
     ${texto(460, 340, 'banco do ERP', 'cena__nome cena__nome--menor')}
     ${texto(795, 122, 'diretoria', 'cena__nome cena__nome--menor')}
     ${texto(795, 520, 'Data Warehouse', 'cena__nome cena__nome--menor')}`,
  );
  return {
    enunciado: b.enunciado,
    ...seloIlustrativo(b),
    palco: `${cenaAte(
      n,
      quadro(
        `${desenho}${peca(360, 400, 220, '<small>cada pedido demora</small><span data-campo="tempo"></span>', 'cena__visor')}`,
        ['pedido', 'leitura'],
        aviso(b),
      ),
    )}${experimente(b, n + 1)}`,
    passos: comPassoFinal(b, passos as PassoLicao[]),
    cena: { desenhar: desenharPico } as Cena,
  };
}

// ---------- 7. O caminho de um pedido pelo mapa (sessão 0) ----------

/** As etapas do exemplo, na ordem do caminho. */
export const ETAPAS_DO_CAMINHO = [
  'origens',
  'aquisicao-transformacao',
  'armazenamento',
  'ai-gen-ai-ml',
  'acesso-disponibilizacao',
] as const satisfies readonly EtapaDoMapa[];
type EtapaDoCaminho = (typeof ETAPAS_DO_CAMINHO)[number];

/** As peças que aparecem no mapa conforme o pedido anda. */
export type PecaDoCaminho = 'erp' | 'crm' | 'chegou' | 'validado' | 'total' | 'previsao' | 'painel';

export interface EstadoCaminho {
  atual: EtapaDoCaminho | null;
  vistas: EtapaDoCaminho[];
  pecas: PecaDoCaminho[];
  /** O que a ficha diz sobre o pedido agora. */
  ficha: string;
}

/** Os dados do pedido, lidos do caso de vendas (o roteiro não inventa códigos). */
export function dadosDoCaminho() {
  const pedido = casoVendas.erp.pedidos[0]!;
  const produto = casoVendas.erp.produtos.find((p) => p.id === pedido.produtoId)!;
  const clienteErp = casoVendas.erp.clientes.find((c) => c.id === pedido.clienteId)!;
  const clienteCrm = casoVendas.crm.clientes.find((c) => c.documento === clienteErp.documento)!;
  const [ano, mes, dia] = pedido.data.split('-');
  const MESES = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];
  const nomeDoMes = MESES[Number(mes) - 1]!;
  return {
    pedido,
    produto,
    clienteErp,
    clienteCrm,
    data: `${dia}/${mes}/${ano}`,
    mes: nomeDoMes,
    ano,
  };
}

/** A ficha do pedido em cada momento do caminho. */
export function fichasDoCaminho(): Record<
  'origens' | 'aquisicao' | 'chegou' | 'validado' | 'total' | 'previsao' | 'painel',
  string
> {
  const { pedido, produto, clienteErp, clienteCrm, data, mes, ano } = dadosDoCaminho();
  return {
    origens: `No ERP: ${pedido.id}, cliente ${clienteErp.id}, ${pedido.quantidade} × ${produto.nome} (${produto.id}), em ${data}. No CRM, o mesmo cliente é ${clienteCrm.id}, de ${clienteCrm.cidade} (${clienteCrm.regiao}).`,
    aquisicao: `Cópia do dia: ${pedido.id} (do ERP) e ${clienteCrm.id} (do CRM) a caminho do ambiente analítico.`,
    chegou: `Como chegou: ${pedido.id} · ${clienteErp.id} · ${pedido.quantidade} × ${produto.id}.`,
    validado: `Validado: ${pedido.id} ligado a ${clienteCrm.id} · ${clienteCrm.cidade} · ${clienteCrm.regiao}.`,
    total: `No total: vendas de ${mes} de ${ano} da região ${clienteCrm.regiao}, com o ${pedido.id} somado.`,
    previsao: `O modelo leu o histórico de pedidos do ${produto.nome} (${produto.id}) e gravou, no armazenamento, a previsão de vendas para o próximo mês.`,
    painel: `No painel: vendas por região. ${clienteCrm.regiao}, ${mes} de ${ano}, com o ${pedido.id} somado aos outros pedidos.`,
  };
}

/** As frases de cada etapa: o título do cenário e, depois, uma frase por sentença da explicação. */
export const sentencas = (texto: string): string[] =>
  texto.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/u).filter(Boolean);

/** Onde fica cada etapa no desenho (quadro de 900 × 620). */
const CAIXAS: Record<EtapaDoMapa, [number, number, number, number]> = {
  seguranca: [156, 10, 734, 36],
  origens: [10, 60, 130, 342],
  'aquisicao-transformacao': [156, 60, 60, 342],
  armazenamento: [232, 126, 420, 190],
  'ai-gen-ai-ml': [232, 332, 420, 70],
  'acesso-disponibilizacao': [668, 60, 222, 342],
  governanca: [156, 418, 734, 40],
};

function desenhoDoMapa(): string {
  const r = rotulosDoMapa();
  const caixaDe = (e: EtapaDoMapa, extra = '') => {
    const [x, y, w, h] = CAIXAS[e];
    return `<rect class="cena__etapa" data-etapa="${e}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"${extra}/>`;
  };
  // A aquisição tem duas partes, como no desenho do time: a coluna e a faixa sobre o armazenamento.
  const formas = [
    caixaDe('seguranca', ' stroke-dasharray="8 6"'),
    caixaDe('governanca', ' stroke-dasharray="8 6"'),
    caixaDe('origens'),
    caixaDe('aquisicao-transformacao'),
    `<rect class="cena__etapa" data-etapa="aquisicao-transformacao" x="232" y="60" width="420" height="50" rx="12"/>`,
    caixaDe('armazenamento'),
    caixaDe('ai-gen-ai-ml'),
    caixaDe('acesso-disponibilizacao'),
  ].join('');
  const setas = [
    seta('p-origens', 'M75 64 C 75 96, 75 120, 75 150'),
    seta('p-aquisicao', 'M120 230 C 140 232, 160 232, 184 232'),
    seta('p-armazena', 'M206 236 C 236 236, 262 226, 300 214'),
    seta('p-valida', 'M318 240 C 360 262, 410 262, 438 240'),
    seta('p-soma', 'M458 240 C 500 262, 550 262, 578 240'),
    seta('p-modelo', 'M440 300 C 440 316, 440 334, 440 350'),
    seta('p-acesso', 'M612 200 C 640 180, 700 180, 742 196'),
  ].join('');
  const nome = (
    x: number,
    y: number,
    rotulo: string,
    max: number,
    classe = 'cena__nome cena__nome--mapa',
  ) =>
    `<text x="${x}" y="${y}" text-anchor="middle" class="${classe}">${quebrarLinhas(rotulo, max)
      .map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : '1.05em'}">${escapar(l)}</tspan>`)
      .join('')}</text>`;
  const rotulos = [
    nome(523, 34, r.seguranca, 60, 'cena__nome cena__nome--menor'),
    nome(523, 444, r.governanca, 60, 'cena__nome cena__nome--menor'),
    nome(75, 96, r.origens, 10),
    `<text x="186" y="330" text-anchor="middle" class="cena__nome cena__nome--menor" transform="rotate(-90 186 330)">aquisição</text>`,
    nome(442, 92, r['aquisicao-transformacao'], 40, 'cena__nome cena__nome--menor'),
    nome(442, 156, r.armazenamento, 30, 'cena__nome cena__nome--roxo'),
    nome(330, 374, r['ai-gen-ai-ml'], 20, 'cena__nome cena__nome--menor'),
    nome(779, 100, r['acesso-disponibilizacao'], 14, 'cena__nome cena__nome--menor'),
  ].join('');
  return svg(`${formas}${setas}`, rotulos);
}

function desenharCaminho(raiz: HTMLElement, e: EstadoCaminho, animar: boolean): void {
  raiz.querySelectorAll<SVGElement>('.cena__etapa').forEach((el) => {
    const etapa = el.dataset['etapa'] as EtapaDoCaminho;
    el.classList.toggle('cena__etapa--atual', etapa === e.atual);
    el.classList.toggle('cena__etapa--vista', e.vistas.includes(etapa) && etapa !== e.atual);
  });
  raiz.querySelectorAll<HTMLElement>('[data-peca]').forEach((el) => {
    const mostrar = e.pecas.includes(el.dataset['peca'] as PecaDoCaminho);
    if (mostrar && el.hidden && animar) {
      el.classList.remove('cena__peca--mudou');
      void el.offsetWidth;
      el.classList.add('cena__peca--mudou');
    }
    el.hidden = !mostrar;
  });
  preencher(raiz, 'ficha', e.ficha ? escapar(e.ficha) : '…', animar);
}

export function caminhoDoPedido(b: Exemplo): Montagem {
  const { pedido, clienteCrm, mes } = dadosDoCaminho();
  const fichas = fichasDoCaminho();
  const r = rotulosDoMapa();
  const c = (etapa: EtapaDoCaminho) => cenario(b, etapa);
  const entrar = (etapa: EtapaDoCaminho): Momento<EstadoCaminho> => ({
    frase: 0,
    depois: (e) => {
      e.atual = etapa;
      if (!e.vistas.includes(etapa)) e.vistas.push(etapa);
    },
  });
  const mostrar =
    (...pecas: PecaDoCaminho[]) =>
    (e: EstadoCaminho) =>
      void e.pecas.push(...pecas);
  const pacote = (caminho: string, rotulo: string, tipo: TipoPacote = 'pedido', volta = false) => ({
    caminho,
    rotulo,
    tipo,
    ...(volta ? { volta } : {}),
  });

  const roteiros: Record<EtapaDoCaminho, Momento<EstadoCaminho>[]> = {
    origens: [
      entrar('origens'),
      {
        frase: 1,
        pacote: pacote('p-origens', pedido.id),
        depois: (e) => {
          mostrar('erp')(e);
          e.ficha = fichas.origens;
        },
      },
      { frase: 2, pausa: 500, depois: mostrar('crm') },
    ],
    'aquisicao-transformacao': [
      entrar('aquisicao-transformacao'),
      { frase: 1, pacote: pacote('p-aquisicao', pedido.id) },
      {
        frase: 1,
        pacote: pacote('p-aquisicao', clienteCrm.id),
        depois: (e) => void (e.ficha = fichas.aquisicao),
      },
    ],
    armazenamento: [
      entrar('armazenamento'),
      {
        frase: 1,
        pacote: pacote('p-armazena', pedido.id),
        depois: (e) => {
          mostrar('chegou')(e);
          e.ficha = fichas.chegou;
        },
      },
      {
        frase: 2,
        pacote: pacote('p-valida', `+ ${clienteCrm.id}`),
        depois: (e) => {
          mostrar('validado')(e);
          e.ficha = fichas.validado;
        },
      },
      {
        frase: 3,
        pacote: pacote('p-soma', `Σ ${mes}`),
        depois: (e) => {
          mostrar('total')(e);
          e.ficha = fichas.total;
        },
      },
    ],
    'ai-gen-ai-ml': [
      entrar('ai-gen-ai-ml'),
      { frase: 1, pacote: pacote('p-modelo', 'histórico', 'leitura') },
      {
        frase: 1,
        pacote: pacote('p-modelo', 'previsão', 'previsao', true),
        depois: (e) => {
          mostrar('previsao')(e);
          e.ficha = fichas.previsao;
        },
      },
    ],
    'acesso-disponibilizacao': [
      entrar('acesso-disponibilizacao'),
      {
        frase: 1,
        pacote: pacote('p-acesso', `${clienteCrm.regiao} · ${mes}`, 'leitura'),
        depois: (e) => {
          mostrar('painel')(e);
          e.ficha = fichas.painel;
        },
      },
      ...(sentencas(c('acesso-disponibilizacao').explicacao).length > 1
        ? [explicacaoFinal<EstadoCaminho>(2)]
        : []),
    ],
  };

  // Cada passo começa onde o anterior terminou.
  let estado: EstadoCaminho = { atual: null, vistas: [], pecas: [], ficha: '' };
  const passos: PassoLicao<EstadoCaminho>[] = ETAPAS_DO_CAMINHO.map((etapa) => {
    const cen = c(etapa);
    const passo: PassoLicao<EstadoCaminho> = {
      titulo: cen.rotulo,
      frases: [cen.titulo, ...sentencas(cen.explicacao)],
      inicio: structuredClone(estado),
      roteiro: roteiros[etapa],
      ...(etapa === 'armazenamento' ? { nota: 'o mesmo pedido, em três versões' } : {}),
      ...(etapa === 'ai-gen-ai-ml' ? { nota: 'a previsão volta para o armazenamento' } : {}),
    };
    estado = estadoFinal(passo);
    return passo;
  });
  const n = passos.length;

  const postitNoMapa = (
    p: PecaDoCaminho,
    x: number,
    y: number,
    w: number,
    rotulo: string,
    valor: string,
    cor: string,
  ) =>
    peca(
      x,
      y,
      w,
      `<small>${escapar(rotulo)}</small><b>${escapar(valor)}</b>`,
      `postit postit--${cor} cena__postit cena__postit--mapa`,
      ` data-peca="${p}" hidden`,
    );
  const pecas = [
    postitNoMapa('erp', 18, 150, 114, 'ERP', pedido.id, 'amarelo'),
    postitNoMapa('crm', 18, 268, 114, 'CRM', clienteCrm.id, 'rosa'),
    postitNoMapa('chegou', 244, 176, 124, 'como chegou', pedido.id, 'amarelo'),
    postitNoMapa('validado', 384, 176, 124, 'validado', `+ ${clienteCrm.id}`, 'verde'),
    postitNoMapa('total', 524, 176, 120, 'no total', `${clienteCrm.regiao}`, 'lilas'),
    postitNoMapa('previsao', 470, 340, 170, 'previsão gravada', 'próximo mês', 'rosa'),
    postitNoMapa('painel', 690, 214, 180, 'painel', `${clienteCrm.regiao} · ${mes}`, 'verde'),
    peca(
      14,
      474,
      872,
      `<p class="cena__ficha-titulo mao">onde está o ${escapar(pedido.id)}</p><p data-campo="ficha"></p>`,
      'cena__ficha-caminho',
    ),
  ].join('');

  // "Experimente": uma etapa por botão de opção; a ficha da etapa escolhida aparece ao lado.
  const livre = `<div class="cena__experimente" data-de="${n + 1}">
      <fieldset class="caminho-livre" data-interacao="mapa-caminho">
        <legend class="mao">Escolha uma etapa e veja o ${escapar(pedido.id)} nela</legend>
        <div class="caminho-livre__etapas">${ETAPAS_DO_CAMINHO.map(
          (etapa, i) => `<label class="caminho-livre__etapa">
            <input type="radio" name="caminho-livre" value="${etapa}"${i === 0 ? ' checked' : ''}>
            <span>${escapar(r[etapa])}</span>
          </label>`,
        ).join('')}</div>
        ${ETAPAS_DO_CAMINHO.map((etapa) => {
          const cen = c(etapa);
          const linhas =
            etapa === 'origens'
              ? [fichas.origens]
              : etapa === 'aquisicao-transformacao'
                ? [fichas.aquisicao]
                : etapa === 'armazenamento'
                  ? [fichas.chegou, fichas.validado, fichas.total]
                  : etapa === 'ai-gen-ai-ml'
                    ? [fichas.previsao]
                    : [fichas.painel];
          return `<div class="caminho-livre__ficha" data-para="${etapa}">
            <p class="cena__termo cena__termo--menor mao">${t(cen.titulo)}</p>
            <ul>${linhas.map((l) => `<li>${escapar(l)}</li>`).join('')}</ul>
          </div>`;
        }).join('')}
      </fieldset>
    </div>`;

  return {
    enunciado: b.enunciado,
    palco: `${cenaAte(n, quadro(`${desenhoDoMapa()}${pecas}`, ['pedido', 'leitura', 'previsao']))}${livre}`,
    passos: [
      ...(passos as PassoLicao[]),
      {
        titulo: 'Experimente',
        frases: [
          'Agora é com você: escolha uma etapa ao lado e veja o que o pedido é nela.',
          ...(b.conclusao ? [b.conclusao] : []),
        ],
        experimente: true,
      },
    ],
    cena: { desenhar: desenharCaminho } as Cena,
  };
}

/** Os exemplos narrados, por interação. Os outros usam os cenários em passos. */
export const EXEMPLOS_NARRADOS: Partial<Record<Exemplo['interacao'], (b: Exemplo) => Montagem>> = {
  'mapa-caminho': caminhoDoPedido,
  'oltp-transacao': transacao,
  'oltp-queda': queda,
  'oltp-ultimo-item': ultimoItem,
  'olap-consultas': duasConsultas,
  'olap-volume': volume,
  'olap-pico': pico,
};
