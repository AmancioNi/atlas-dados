import './capa-fichario.css';

/*
 * A capa de fichário, desenhada para o Atlas em SVG.
 * Referência de paleta e clima: o fichário floral de specs/fontes.md, seção 7.
 * Não copia a estampa, a composição das flores nem a marca da referência.
 * As cores vêm dos tokens, pelas classes `f-*` de capa-fichario.css.
 */

type Cor = 'lilas' | 'lilas-claro' | 'roxo' | 'mostarda' | 'papel';

const r = (n: number) => Math.round(n * 10) / 10;

/** Flor de pétalas ovais em volta de um miolo. */
function flor(x: number, y: number, raio: number, petalas: number, cor: Cor, miolo: Cor, giro = 0) {
  const ps = Array.from(
    { length: petalas },
    (_, i) =>
      `<ellipse cx="0" cy="${r(-raio * 0.55)}" rx="${r(raio * 0.3)}" ry="${r(raio * 0.55)}" transform="rotate(${r((360 / petalas) * i)})"/>`,
  ).join('');
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><g class="f-${cor}">${ps}</g><circle r="${r(raio * 0.22)}" class="f-${miolo}"/></g>`;
}

/** Flor de três pétalas largas, com um "rosto" escuro no centro. */
function florDeTres(x: number, y: number, raio: number, giro = 0) {
  const petala = (a: number, cor: Cor) =>
    `<ellipse cx="0" cy="${r(-raio * 0.5)}" rx="${r(raio * 0.48)}" ry="${r(raio * 0.55)}" transform="rotate(${a})" class="f-${cor}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${giro})">${petala(-60, 'roxo')}${petala(60, 'roxo')}${petala(180, 'lilas')}<circle r="${r(raio * 0.18)}" class="f-mostarda"/></g>`;
}

/** Folha alongada com o caule. */
function folha(x: number, y: number, comprimento: number, giro: number) {
  return `<g transform="translate(${x} ${y}) rotate(${giro})"><path d="M0 0 Q ${r(comprimento * 0.35)} ${r(-comprimento * 0.5)} 0 ${-comprimento} Q ${r(-comprimento * 0.35)} ${r(-comprimento * 0.5)} 0 0Z" class="f-folha"/><path d="M0 0 L0 ${r(-comprimento * 0.9)}" class="f-nervura"/></g>`;
}

// Composição própria do Atlas: posições fixas, para a capa ser sempre a mesma.
const FOLHAS: [number, number, number, number][] = [
  [52, 92, 46, -35],
  [70, 98, 40, 25],
  [176, 60, 44, 40],
  [150, 150, 38, -20],
  [214, 128, 40, 30],
  [48, 220, 44, 20],
  [92, 300, 42, -40],
  [120, 300, 36, 35],
  [196, 262, 44, -25],
  [214, 352, 40, 20],
  [64, 386, 40, -15],
  [268, 214, 36, -30],
  [276, 92, 34, 25],
];

const FLORES = [
  flor(70, 64, 46, 6, 'lilas', 'roxo', 10),
  flor(184, 40, 34, 12, 'mostarda', 'roxo'),
  florDeTres(130, 120, 34, -10),
  flor(214, 160, 40, 6, 'lilas-claro', 'roxo', 25),
  florDeTres(44, 172, 28, 15),
  flor(80, 262, 36, 12, 'mostarda', 'roxo', 8),
  flor(170, 232, 48, 6, 'lilas', 'roxo', -12),
  florDeTres(212, 316, 32, 8),
  flor(118, 352, 40, 6, 'lilas-claro', 'roxo', 30),
  flor(46, 340, 26, 12, 'mostarda', 'roxo'),
  flor(278, 300, 30, 6, 'lilas', 'roxo', -20),
  flor(282, 150, 26, 12, 'mostarda', 'roxo'),
];

const ARGOLAS = [64, 150, 250, 336]
  .map(
    (y) =>
      `<rect x="2" y="${y - 7}" width="26" height="14" rx="7" class="f-argola"/><rect x="8" y="${y - 3}" width="14" height="6" rx="3" class="f-papel"/>`,
  )
  .join('');

/** Só a estampa (folhas e flores), no espaço 0 0 300 400. Usada também pela textura 3D. */
export function estampa(): string {
  return FOLHAS.map(([x, y, c, g]) => folha(x, y, c, g)).join('') + FLORES.join('');
}

/** Desenho da capa. Decorativo: o nome do caderno fica no texto do link. */
export function capaFichario(numero: number): string {
  const recorte = `capa-recorte-${numero}`;
  return `
    <svg class="capa-fichario" viewBox="0 0 300 400" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="${recorte}"><rect x="14" y="0" width="286" height="400" rx="14"/></clipPath>
      </defs>
      <rect x="10" y="4" width="290" height="396" rx="16" class="f-sombra"/>
      <rect x="14" y="0" width="286" height="400" rx="14" class="f-capa"/>
      <g clip-path="url(#${recorte})">
        ${estampa()}
        <rect x="236" y="0" width="22" height="400" class="f-elastico"/>
        <path d="M240 0V400M254 0V400" class="f-costura"/>
      </g>
      <rect x="14" y="0" width="12" height="400" rx="4" class="f-lombada"/>
      ${ARGOLAS}
    </svg>`;
}
