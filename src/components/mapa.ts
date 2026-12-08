import './mapa.css';
import { rotulosDoMapa, type EtapaDoMapa, type LugarNoMapa } from '../content/mapa';
import { escapar } from '../lib/texto';

/** Uma sessão marcada no mapa da jornada. Com `href`, a marca é um link. */
export interface MarcaDaJornada {
  sessao: number;
  lugar: LugarNoMapa;
  rotulo: string;
  href?: string;
}

export interface OpcoesMapa {
  /** Etapa em evidência. */
  destaque?: EtapaDoMapa;
  /**
   * Etapas que acendem por passo (etapa → passo). Cada forma recebe
   * `data-de` e `data-acende`, lidos por `aplicarPasso`.
   */
  passos?: Partial<Record<EtapaDoMapa, number>>;
  /** Etapas sempre acesas, para mostrar um trecho do mapa (sem passos). */
  acesas?: EtapaDoMapa[];
  /** As sessões marcadas onde acontecem. */
  jornada?: MarcaDaJornada[];
  /** O marcador "você está aqui". */
  aqui?: LugarNoMapa;
  tamanho?: 'grande' | 'pequeno';
  /** Nome acessível; sem ele, uma descrição padrão do mapa. */
  rotulo?: string;
}

interface Forma {
  etapa: EtapaDoMapa;
  x: number;
  y: number;
  w: number;
  h: number;
  vertical?: boolean;
  tamanhoTexto?: number;
}

/** O arranjo de specs/assets/arquitetura.png, num quadro de 1000 × 560. */
const FORMAS: Forma[] = [
  { etapa: 'seguranca', x: 154, y: 10, w: 836, h: 46 },
  { etapa: 'seguranca', x: 934, y: 10, w: 56, h: 540, vertical: true },
  { etapa: 'origens', x: 10, y: 80, w: 120, h: 380 },
  { etapa: 'aquisicao-transformacao', x: 154, y: 80, w: 80, h: 380, vertical: true },
  { etapa: 'aquisicao-transformacao', x: 258, y: 80, w: 452, h: 60 },
  { etapa: 'armazenamento', x: 258, y: 164, w: 452, h: 190, tamanhoTexto: 34 },
  { etapa: 'ai-gen-ai-ml', x: 258, y: 378, w: 452, h: 82 },
  { etapa: 'acesso-disponibilizacao', x: 734, y: 80, w: 176, h: 380 },
  { etapa: 'governanca', x: 154, y: 484, w: 756, h: 66 },
];

/** Setas do desenho: [x1, y1, x2, y2, dois sentidos]. */
const SETAS: [number, number, number, number, boolean][] = [
  [130, 270, 154, 270, false],
  [234, 260, 258, 260, false],
  [484, 140, 484, 164, true],
  [484, 354, 484, 378, true],
  [710, 259, 734, 259, false],
];

/** Onde fica cada lugar das sessões. */
const LUGARES: Record<LugarNoMapa, { x: number; y: number }> = {
  mapa: { x: 70, y: 42 },
  'origens-armazenamento': { x: 246, y: 318 },
  'armazenamento-entrada': { x: 330, y: 282 },
  'armazenamento-meio': { x: 484, y: 282 },
  'armazenamento-saida': { x: 638, y: 282 },
};

const TRANSVERSAIS: EtapaDoMapa[] = ['governanca', 'seguranca'];

let contador = 0;

/** Quebra o texto em linhas de até `max` caracteres, sem cortar palavras. */
export function quebrarLinhas(texto: string, max: number): string[] {
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of texto.split(/\s+/)) {
    if (atual && (atual + ' ' + palavra).length > max) {
      linhas.push(atual);
      atual = palavra;
    } else {
      atual = atual ? `${atual} ${palavra}` : palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function textoDaForma(f: Forma, rotulo: string, escala: number): string {
  const tamanho = (f.tamanhoTexto ?? 20) * escala;
  const cx = f.x + f.w / 2;
  const cy = f.y + f.h / 2;
  const largura = f.vertical ? f.h : f.w;
  const linhas = quebrarLinhas(rotulo, Math.max(6, Math.floor((largura - 16) / (tamanho * 0.56))));
  const altura = tamanho * 1.15;
  const inicio = -((linhas.length - 1) * altura) / 2;
  // Para o armazenamento, o nome fica no alto, para deixar lugar às marcas das sessões.
  const y = f.etapa === 'armazenamento' ? f.y + 22 + tamanho : cy;
  const giro = f.vertical ? ` transform="rotate(-90 ${cx} ${y})"` : '';
  const tspans = linhas
    .map((l, i) => `<tspan x="${cx}" dy="${i === 0 ? inicio : altura}">${escapar(l)}</tspan>`)
    .join('');
  return `<text class="mapa__texto${f.etapa === 'armazenamento' ? ' mapa__texto--forte' : ''}" x="${cx}" y="${y}" font-size="${tamanho.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"${giro}>${tspans}</text>`;
}

function marca(m: MarcaDaJornada, grande: boolean): string {
  const { x, y } = LUGARES[m.lugar];
  const conteudo = `
    <circle class="mapa__marca" cx="${x}" cy="${y}" r="20"/>
    <text class="mapa__marca-numero" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="22">${m.sessao}</text>
    ${
      grande && m.lugar !== 'mapa' && m.lugar !== 'origens-armazenamento'
        ? quebrarLinhas(m.rotulo, 16)
            .map(
              (l, i) =>
                `<text class="mapa__marca-rotulo" x="${x}" y="${y + 38 + i * 17}" text-anchor="middle" font-size="15">${escapar(l)}</text>`,
            )
            .join('')
        : ''
    }`;
  const nome = `Sessão ${m.sessao}: ${m.rotulo}`;
  return m.href
    ? `<a class="mapa__link" href="${escapar(m.href)}" aria-label="${escapar(nome)}">${conteudo}</a>`
    : `<g class="mapa__marca-grupo${m.href ? '' : ' mapa__marca-grupo--breve'}"><title>${escapar(nome)}</title>${conteudo}</g>`;
}

/**
 * Onde fica o "você está aqui". A sessão 0 é o mapa inteiro, mas o marcador
 * vai no armazenamento: é a pergunta da sessão ("onde fica o armazenamento?").
 */
const AQUI: Record<LugarNoMapa, { x: number; y: number }> = {
  ...LUGARES,
  mapa: { x: 484, y: 268 },
};

function aqui(lugar: LugarNoMapa): string {
  const { x, y } = AQUI[lugar];
  // A sessão 1 fica na borda do armazenamento: o texto vai para dentro dele.
  const tx = lugar === 'origens-armazenamento' ? x + 128 : x;
  return `<g class="mapa__aqui">
    <circle cx="${x}" cy="${y}" r="24" class="mapa__aqui-anel"/>
    <circle cx="${x}" cy="${y}" r="12" class="mapa__aqui-ponto"/>
    <text x="${tx}" y="${y + 54}" text-anchor="middle" dominant-baseline="middle" font-size="30" class="mapa__aqui-texto">Você está aqui</text>
  </g>`;
}

/**
 * O mapa da arquitetura em SVG, no arranjo do desenho do time.
 * Os rótulos vêm do conteúdo (fluxo da sessão 0); as cores, dos tokens.
 */
export function mapaDaArquitetura(o: OpcoesMapa = {}): string {
  const rotulos = rotulosDoMapa();
  const id = `mapa-${++contador}`;
  const grande = (o.tamanho ?? 'grande') === 'grande';
  const escala = grande ? 1 : 1.15;

  const formas = FORMAS.map((f) => {
    const classes = ['mapa__bloco'];
    if (TRANSVERSAIS.includes(f.etapa)) classes.push('mapa__bloco--transversal');
    if (o.destaque === f.etapa) classes.push('mapa__bloco--destaque');
    if (o.acesas?.includes(f.etapa)) classes.push('mapa__bloco--acesa');
    const passo = o.passos?.[f.etapa];
    const dados = passo !== undefined ? ` data-de="${passo}" data-acende` : '';
    return `<g class="${classes.join(' ')}" data-etapa="${f.etapa}"${dados}>
      <rect x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}" rx="10"/>
      ${textoDaForma(f, rotulos[f.etapa], escala)}
    </g>`;
  }).join('');

  const setas = SETAS.map(
    ([x1, y1, x2, y2, dois]) =>
      `<line class="mapa__seta" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#${id}-ponta)"${dois ? ` marker-start="url(#${id}-ponta)"` : ''}/>`,
  ).join('');

  const marcas = (o.jornada ?? []).map((m) => marca(m, grande)).join('');
  const nome =
    o.rotulo ??
    'Mapa da arquitetura de dados: origens, aquisição e transformação, armazenamento no centro, AI + Gen AI + ML, acesso e disponibilização, com governança e segurança em volta de tudo.';
  const temLinks = (o.jornada ?? []).some((m) => m.href);
  const papel = temLinks ? 'group' : 'img';

  return `<svg class="mapa mapa--${grande ? 'grande' : 'pequeno'}" viewBox="0 0 1000 560" role="${papel}" aria-label="${escapar(nome)}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="${id}-ponta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" class="mapa__ponta"/>
      </marker>
    </defs>
    ${formas}${setas}${marcas}${o.aqui ? aqui(o.aqui) : ''}
  </svg>`;
}
