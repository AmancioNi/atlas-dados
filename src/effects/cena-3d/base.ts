/*
 * A base das cenas 3D: o renderizador, a luz de estúdio, as cores dos tokens,
 * as texturas de papel e o laço que pausa fora da tela. Só é carregada por
 * import() dinâmico, junto com o three.js, quando uma cena vai aparecer.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { estampa } from '../../components/capa-fichario';
import { Descarte, criarLaco, type Laco } from './laco';

/** As cores do tema, lidas de tokens.css, para a cena combinar com a página. */
export function coresDosTokens() {
  const css = getComputedStyle(document.documentElement);
  const v = (nome: string) => css.getPropertyValue(`--${nome}`).trim() || '#888888';
  return {
    papel: v('papel'),
    papel2: v('papel-2'),
    capa: v('papel-capa'),
    papelFolha: v('papel-folha'),
    pauta: v('pauta'),
    margem: v('margem'),
    linha: v('linha'),
    lilas: v('lilas'),
    lilasClaro: v('lilas-claro'),
    roxo: v('roxo'),
    folha: v('folha'),
    folhaTinta: v('folha-tinta'),
    mostarda: v('mostarda'),
    tinta: v('tinta'),
    tintaSuave: v('tinta-suave'),
  };
}

export type Cores = ReturnType<typeof coresDosTokens>;

/** A estampa SVG do Atlas como imagem, com as cores dos tokens já resolvidas. */
export function imagemDaEstampa(
  c: Cores,
  largura = 1144,
  altura = 1600,
): Promise<HTMLImageElement> {
  const estilo = `
    .f-lilas{fill:${c.lilas}}.f-lilas-claro{fill:${c.lilasClaro}}.f-roxo{fill:${c.roxo}}
    .f-mostarda{fill:${c.mostarda}}.f-papel{fill:${c.papel}}.f-folha{fill:${c.folha}}
    .f-nervura{fill:none;stroke:${c.folhaTinta};stroke-width:1.2;opacity:.6}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 0 286 400" width="${largura}" height="${altura}" preserveAspectRatio="xMidYMid slice"><style>${estilo}</style><rect x="0" y="0" width="300" height="400" fill="${c.capa}"/>${estampa()}</svg>`;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

/** Listras finas: bordas das folhas, tecido do elástico, pauta. */
export function texturaDeListras(fundo: string, linha: string, n: number, girar = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = linha;
  for (let i = 0; i < n; i++) {
    const p = (i / n) * 256;
    if (girar) ctx.fillRect(0, p, 256, 1);
    else ctx.fillRect(p, 0, 1, 256);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Sombra suave, para pôr atrás ou embaixo de um objeto. */
export function texturaDeSombra() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 64);
  g.addColorStop(0, 'rgba(43,33,64,0.35)');
  g.addColorStop(1, 'rgba(43,33,64,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/** Espera as fontes que as texturas desenham (Caveat e Source Sans 3). */
export function esperarFontes(): Promise<unknown> {
  return Promise.all([
    document.fonts.load(`700 64px Caveat`),
    document.fonts.load(`700 32px "Source Sans 3"`),
    document.fonts.load(`600 32px "Source Sans 3"`),
  ]);
}

const PROPRIEDADES_DO_SVG = [
  'fill',
  'fill-opacity',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-opacity',
  'stroke-linejoin',
  'paint-order',
  'letter-spacing',
  'opacity',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-anchor',
  'dominant-baseline',
] as const;

let fontesEmbutidas: Promise<string> | null = null;

/**
 * As @font-face do site com os arquivos embutidos (data:), para um SVG virado
 * imagem desenhar com as mesmas letras da página. Uma imagem SVG não carrega
 * nada de fora, então as fontes têm de ir dentro dela. Lido uma vez só.
 */
export function fontesDoSite(): Promise<string> {
  fontesEmbutidas ??= (async () => {
    const regras: CSSFontFaceRule[] = [];
    for (const folha of document.styleSheets) {
      try {
        for (const r of folha.cssRules) if (r instanceof CSSFontFaceRule) regras.push(r);
      } catch {
        // folha de outra origem: não dá para ler
      }
    }
    const comoDados = async (url: string) => {
      const blob = await (await fetch(url)).blob();
      return new Promise<string>((resolve) => {
        const leitor = new FileReader();
        leitor.onload = () => resolve(String(leitor.result));
        leitor.readAsDataURL(blob);
      });
    };
    const textos = await Promise.all(
      regras.map(async (r) => {
        const url = /url\(["']?([^"')]+\.woff2[^"')]*)["']?\)/.exec(
          r.style.getPropertyValue('src'),
        )?.[1];
        if (!url) return '';
        try {
          const dados = await comoDados(
            new URL(url, r.parentStyleSheet?.href ?? location.href).href,
          );
          const s = r.style;
          return `@font-face{font-family:${s.getPropertyValue('font-family')};font-weight:${s.getPropertyValue('font-weight') || 'normal'};font-style:${s.getPropertyValue('font-style') || 'normal'};src:url(${dados}) format("woff2")}`;
        } catch {
          return '';
        }
      }),
    );
    return textos.join('');
  })();
  return fontesEmbutidas;
}

/**
 * Um SVG da página (o mapa, por exemplo) como imagem, para virar textura.
 * As cores e fontes vêm do CSS, então são copiadas para dentro de cada elemento.
 */
export async function svgComoImagem(
  svg: SVGSVGElement,
  largura: number,
): Promise<HTMLImageElement> {
  const fontes = await fontesDoSite();
  const copia = svg.cloneNode(true) as SVGSVGElement;
  const originais = [svg, ...svg.querySelectorAll('*')];
  const copias = [copia, ...copia.querySelectorAll('*')];
  originais.forEach((el, i) => {
    const estilo = getComputedStyle(el);
    const alvo = copias[i] as SVGElement;
    for (const p of PROPRIEDADES_DO_SVG) alvo.style.setProperty(p, estilo.getPropertyValue(p));
    if (estilo.display === 'none' || estilo.visibility === 'hidden') alvo.style.display = 'none';
  });
  const caixa = svg.viewBox.baseVal;
  const altura = caixa?.width ? Math.round((largura * caixa.height) / caixa.width) : largura;
  copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copia.setAttribute('width', String(largura));
  copia.setAttribute('height', String(altura));
  if (fontes) {
    const estilo = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    estilo.textContent = fontes;
    copia.prepend(estilo);
  }
  const texto = new XMLSerializer().serializeToString(copia);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(texto)}`;
  });
}

export { suave, trecho } from './laco';

export interface OpcoesPalco3d {
  /** Onde o canvas entra. Também é o que se observa para pausar fora da tela. */
  alvo: HTMLElement;
  /** Classe do canvas, para o CSS posicionar. */
  classe: string;
  camera: THREE.PerspectiveCamera;
  /** Força da luz de estúdio refletida (0 a 1). */
  ambiente?: number;
}

export interface Palco3d {
  renderer: THREE.WebGLRenderer;
  cena: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  descarte: Descarte;
  laco: Laco;
  /** Põe o canvas no alvo e começa a desenhar. */
  iniciar(): void;
  /** Ajusta o tamanho do desenho ao do canvas, se mudou. */
  ajustarTamanho(): void;
  descartar(): void;
}

/**
 * Cria o renderizador, a cena com a luz de estúdio e o laço de quadros.
 * `desenhar` roda a cada quadro, antes do render, enquanto a cena está na tela.
 */
export function criarPalco3d(o: OpcoesPalco3d, desenhar: (agora: number) => void): Palco3d {
  const descarte = new Descarte();
  const canvas = document.createElement('canvas');
  canvas.className = o.classe;
  canvas.setAttribute('aria-hidden', 'true');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.95;
  descarte.aoDescartar(() => {
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  });

  const cena = new THREE.Scene();
  const pmrem = descarte.guardar(new THREE.PMREMGenerator(renderer));
  cena.environment = descarte.guardar(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
  cena.environmentIntensity = o.ambiente ?? 0.3;

  const { camera } = o;
  let largura = 0;
  let altura = 0;
  function ajustarTamanho() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || (w === largura && h === altura)) return;
    largura = w;
    altura = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const laco = criarLaco((agora) => {
    ajustarTamanho();
    desenhar(agora);
    renderer.render(cena, camera);
  });
  descarte.aoDescartar(() => laco.parar());

  const observador = new IntersectionObserver(([e]) =>
    laco.definirNaTela(e?.isIntersecting ?? true),
  );
  observador.observe(o.alvo);
  descarte.aoDescartar(() => observador.disconnect());

  const aoMudarAba = () => laco.definirAbaVisivel(!document.hidden);
  document.addEventListener('visibilitychange', aoMudarAba);
  descarte.aoDescartar(() => document.removeEventListener('visibilitychange', aoMudarAba));

  return {
    renderer,
    cena,
    camera,
    canvas,
    descarte,
    laco,
    iniciar() {
      o.alvo.append(canvas);
      ajustarTamanho();
      desenhar(performance.now());
      renderer.render(cena, camera);
      laco.iniciar();
    },
    ajustarTamanho,
    descartar: () => descarte.descartar(),
  };
}
