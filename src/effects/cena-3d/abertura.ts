/*
 * Cena de abertura da lição (Fase 9): o caderno da sessão fechado na mesa.
 * No passo 1, o elástico sai, a capa se abre e a câmera desce até a página.
 * A página é uma cópia do palco plano (o mapa e a legenda, nos mesmos lugares),
 * então, quando o canvas some no fim, o palco plano aparece sem salto.
 */
import './cena-3d.css';
import * as THREE from 'three';
import {
  coresDosTokens,
  criarPalco3d,
  esperarFontes,
  imagemDaEstampa,
  suave,
  svgComoImagem,
  texturaDeListras,
  texturaDeSombra,
  trecho,
  type Cores,
} from './base';
import type { Cena3d } from './laco';

export interface OpcoesAbertura {
  /** O palco da abertura: o canvas o cobre inteiro. */
  alvo: HTMLElement;
  sessao: number;
  titulo: string;
  /**
   * O cartão do palco plano (a figura "você está aqui", com a fita, a legenda
   * e o mapa), copiado na página no mesmo lugar e com a mesma inclinação.
   */
  cartao?: HTMLElement | null;
  aoTerminar?: () => void;
}

/** Quanto dura a abertura inteira, até o canvas começar a sumir. */
export const DURACAO_ABERTURA_LICAO = 2900;

const H = 3;
const ESP_CAPA = 0.04;
const ESP_FOLHAS = 0.18;
const TOPO_FOLHAS = ESP_CAPA + ESP_FOLHAS;
const FOV = 30;

/** Uma caixa em px de CSS: o centro, o tamanho sem girar e o ângulo. */
interface Caixa {
  cx: number;
  cy: number;
  w: number;
  h: number;
  angulo: number;
}

const anguloDe = (el: Element) => {
  const t = getComputedStyle(el).transform;
  if (!t || t === 'none') return 0;
  const m = new DOMMatrix(t);
  return Math.atan2(m.b, m.a);
};

/** A caixa de `el` relativa a `origem` (um ponto em px da tela). */
function caixaDe(el: Element, ox: number, oy: number): Caixa {
  const r = el.getBoundingClientRect();
  const html = el as HTMLElement;
  return {
    cx: r.left + r.width / 2 - ox,
    cy: r.top + r.height / 2 - oy,
    w: html.offsetWidth ?? r.width,
    h: html.offsetHeight ?? r.height,
    angulo: anguloDe(el),
  };
}

function quebrar(ctx: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const linhas: string[] = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && atual) {
      linhas.push(atual);
      atual = palavra;
    } else atual = teste;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/** A capa: a estampa e a etiqueta pautada com o Atlas, a sessão e o título. */
function desenharCapa(c: Cores, estampa: HTMLImageElement, o: OpcoesAbertura, aspecto: number) {
  const tela = document.createElement('canvas');
  tela.width = 1800;
  tela.height = Math.round(1800 / aspecto);
  const ctx = tela.getContext('2d')!;
  const { width: X, height: Y } = tela;
  ctx.fillStyle = c.lilasClaro;
  ctx.fillRect(0, 0, X, Y);
  ctx.globalAlpha = 0.45;
  ctx.drawImage(estampa, 0, -X * 0.25, X, X * (1600 / 1144));
  ctx.globalAlpha = 1;

  const u = Y / 100; // uma unidade: 1% da altura
  const ew = X * 0.55;
  ctx.font = `700 ${u * 7}px Caveat, cursive`;
  const titulo = quebrar(ctx, o.titulo, ew * 0.86);
  const eh = u * (32 + titulo.length * 8);
  ctx.save();
  ctx.translate(X * 0.16 + ew / 2, u * 18 + eh / 2);
  ctx.rotate(0.02);
  ctx.translate(-ew / 2, -eh / 2);
  ctx.shadowColor = 'rgba(43,33,64,0.25)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = c.papelFolha;
  ctx.beginPath();
  ctx.roundRect(0, 0, ew, eh, 22);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = c.pauta;
  ctx.lineWidth = 3;
  for (let y = u * 13; y < eh - 10; y += u * 8) {
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(ew - 12, y);
    ctx.stroke();
  }
  ctx.strokeStyle = c.lilas;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(0, 0, ew, eh, 22);
  ctx.stroke();

  ctx.fillStyle = c.folhaTinta;
  ctx.font = `700 ${u * 3}px "Source Sans 3", sans-serif`;
  ctx.letterSpacing = `${u * 0.4}px`;
  ctx.fillText('ATLAS DE DADOS', ew * 0.07, u * 9);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = c.roxo;
  ctx.font = `700 ${u * 10}px Caveat, cursive`;
  ctx.fillText(`Sessão ${o.sessao}`, ew * 0.07, u * 21);
  ctx.font = `700 ${u * 7}px Caveat, cursive`;
  titulo.forEach((l, i) => ctx.fillText(l, ew * 0.07, u * (29 + i * 8)));
  ctx.restore();
  return tela;
}

/** O cartão do palco medido sem a inclinação; as caixas de dentro são relativas ao centro dele. */
interface CartaoDoPalco {
  caixa: Caixa;
  fundo: string;
  fita: { caixa: Caixa; cor: string } | null;
  legenda: {
    texto: string;
    caixa: Caixa;
    fonte: string;
    cor: string;
    alturaLinha: number;
  } | null;
  mapa: { imagem: HTMLImageElement; caixa: Caixa } | null;
}

interface PaginaDoPalco {
  /** Tamanho do palco em px de CSS. */
  largura: number;
  altura: number;
  /** Quantos px da textura valem 1 px de CSS do palco. */
  escala: number;
  fundo: string;
  grade: { cor: string; passo: number };
  cartao: CartaoDoPalco | null;
}

/** Desenha `desenho` com a origem no centro da caixa e girado como ela. */
function naCaixa(ctx: CanvasRenderingContext2D, k: Caixa, desenho: () => void) {
  ctx.save();
  ctx.translate(k.cx, k.cy);
  ctx.rotate(k.angulo);
  desenho();
  ctx.restore();
}

/** A primeira página: o quadriculado do palco e o cartão, nos lugares do palco plano. */
function desenharPagina(p: PaginaDoPalco) {
  const tela = document.createElement('canvas');
  tela.width = Math.round(p.largura * p.escala);
  tela.height = Math.round(p.altura * p.escala);
  const ctx = tela.getContext('2d')!;
  const s = p.escala;
  ctx.fillStyle = p.fundo;
  ctx.fillRect(0, 0, tela.width, tela.height);
  ctx.fillStyle = p.grade.cor;
  for (let x = 0; x < p.largura; x += p.grade.passo) ctx.fillRect(x * s, 0, s, tela.height);
  for (let y = 0; y < p.altura; y += p.grade.passo) ctx.fillRect(0, y * s, tela.width, s);

  const k = p.cartao;
  if (!k) return tela;
  ctx.scale(s, s); // daqui em diante, px de CSS
  naCaixa(ctx, k.caixa, () => {
    const { w, h } = k.caixa;
    ctx.save();
    ctx.shadowColor = 'rgba(43,33,64,0.12)';
    ctx.shadowBlur = 24 * s;
    ctx.shadowOffsetY = 8 * s;
    ctx.fillStyle = k.fundo;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    if (k.mapa) {
      const m = k.mapa.caixa;
      ctx.drawImage(k.mapa.imagem, m.cx - m.w / 2, m.cy - m.h / 2, m.w, m.h);
    }
    if (k.legenda) {
      const l = k.legenda;
      ctx.font = l.fonte;
      ctx.fillStyle = l.cor;
      ctx.textBaseline = 'middle';
      const linhas = quebrar(ctx, l.texto, l.caixa.w + 1);
      const topo = l.caixa.cy - l.caixa.h / 2;
      linhas.forEach((linha, i) =>
        ctx.fillText(linha, l.caixa.cx - l.caixa.w / 2, topo + (i + 0.5) * l.alturaLinha),
      );
    }
    if (k.fita) {
      const f = k.fita;
      naCaixa(ctx, f.caixa, () => {
        ctx.fillStyle = f.cor;
        ctx.fillRect(-f.caixa.w / 2, -f.caixa.h / 2, f.caixa.w, f.caixa.h);
      });
    }
  });
  return tela;
}

/**
 * Mede o cartão do palco: tira a inclinação por um instante (sem pintar
 * nada na tela), mede o que tem dentro e devolve tudo relativo ao centro.
 */
function medirCartao(cartao: HTMLElement, origem: DOMRect) {
  const caixa = caixaDe(cartao, origem.left, origem.top);
  const anterior = cartao.style.transform;
  cartao.style.transform = 'none';
  const r = cartao.getBoundingClientRect();
  const ox = r.left + r.width / 2;
  const oy = r.top + r.height / 2;
  const dentro = (sel: string) => {
    const el = cartao.querySelector(sel);
    return el ? { el, caixa: caixaDe(el, ox, oy) } : null;
  };
  const fita = dentro('.fita');
  const legenda = dentro('figcaption');
  const mapa = dentro('svg');
  cartao.style.transform = anterior;
  return { caixa, fita, legenda, mapa };
}

/** Monta a cena com o caderno fechado na mesa. */
export async function montarAbertura(o: OpcoesAbertura): Promise<Cena3d> {
  const c = coresDosTokens();
  const caixaAlvo = o.alvo.getBoundingClientRect();
  const aspecto = caixaAlvo.width && caixaAlvo.height ? caixaAlvo.width / caixaAlvo.height : 1.6;
  const W = H * aspecto;
  const largura = caixaAlvo.width || 1024;
  const altura = caixaAlvo.height || largura / aspecto;
  const escala = Math.min(2048 / largura, 3);

  const estiloAlvo = getComputedStyle(o.alvo);
  const passoGrade = parseFloat(estiloAlvo.backgroundSize) || 24;
  const medida = o.cartao ? medirCartao(o.cartao, caixaAlvo) : null;

  await esperarFontes();
  const [estampa, imagemDoMapa] = await Promise.all([
    imagemDaEstampa(c),
    medida?.mapa
      ? svgComoImagem(
          medida.mapa.el as SVGSVGElement,
          Math.round(medida.mapa.caixa.w * escala),
        ).catch(() => null)
      : Promise.resolve(null),
  ]);

  let cartao: CartaoDoPalco | null = null;
  if (o.cartao && medida) {
    const { fita, legenda, mapa } = medida;
    const estiloLegenda = legenda ? getComputedStyle(legenda.el) : null;
    cartao = {
      caixa: medida.caixa,
      fundo: getComputedStyle(o.cartao).backgroundColor,
      fita: fita ? { caixa: fita.caixa, cor: getComputedStyle(fita.el).backgroundColor } : null,
      legenda:
        legenda && estiloLegenda
          ? {
              texto: legenda.el.textContent?.trim() ?? '',
              caixa: legenda.caixa,
              fonte: `${estiloLegenda.fontWeight} ${estiloLegenda.fontSize} ${estiloLegenda.fontFamily}`,
              cor: estiloLegenda.color,
              alturaLinha:
                parseFloat(estiloLegenda.lineHeight) || parseFloat(estiloLegenda.fontSize) * 1.25,
            }
          : null,
      mapa: imagemDoMapa && mapa ? { imagem: imagemDoMapa, caixa: mapa.caixa } : null,
    };
  }
  const pagina: PaginaDoPalco = {
    largura,
    altura,
    escala,
    fundo: estiloAlvo.backgroundColor || c.papelFolha,
    grade: {
      cor: estiloAlvo.getPropertyValue('--quadriculado').trim() || c.linha,
      passo: passoGrade,
    },
    cartao,
  };

  const camera = new THREE.PerspectiveCamera(FOV, aspecto, 0.1, 80);
  const palco = criarPalco3d({ alvo: o.alvo, classe: 'cena-3d', camera, ambiente: 0.35 }, quadro);
  const { renderer, cena, descarte, canvas } = palco;
  const guardar = <T extends { dispose(): void }>(x: T) => descarte.guardar(x);
  renderer.setClearColor(c.papel, 1);

  const luz = new THREE.DirectionalLight(0xffffff, 1.25);
  luz.position.set(-4, 3, 9);
  cena.add(luz, new THREE.AmbientLight(0xffffff, 0.18));

  // Mesa e sombra
  const mesa = new THREE.Mesh(
    guardar(new THREE.PlaneGeometry(80, 50)),
    guardar(new THREE.MeshStandardMaterial({ color: c.papel, roughness: 1 })),
  );
  const sombra = new THREE.Mesh(
    guardar(new THREE.PlaneGeometry(W * 1.3, H * 1.45)),
    guardar(
      new THREE.MeshBasicMaterial({
        map: guardar(texturaDeSombra()),
        transparent: true,
        depthWrite: false,
      }),
    ),
  );
  sombra.position.set(0.15, -0.2, 0.002);
  cena.add(mesa, sombra);

  // Texturas
  const texCapa = guardar(new THREE.CanvasTexture(desenharCapa(c, estampa, o, aspecto)));
  const texPagina = guardar(new THREE.CanvasTexture(desenharPagina(pagina)));
  for (const t of [texCapa, texPagina]) {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  const matCapa = guardar(new THREE.MeshStandardMaterial({ map: texCapa, roughness: 0.6 }));
  const matDentro = guardar(
    new THREE.MeshStandardMaterial({ color: c.lilasClaro, roughness: 0.8 }),
  );
  const matBorda = guardar(new THREE.MeshStandardMaterial({ color: c.lilas, roughness: 0.7 }));
  // A página não recebe luz: assim fica com as mesmas cores do palco plano.
  const matPagina = guardar(new THREE.MeshBasicMaterial({ map: texPagina, toneMapped: false }));
  const matFolhasLado = guardar(
    new THREE.MeshBasicMaterial({
      map: guardar(texturaDeListras(c.papelFolha, c.linha, 40, true)),
    }),
  );
  const matArame = guardar(
    new THREE.MeshStandardMaterial({ color: c.tintaSuave, metalness: 0.8, roughness: 0.3 }),
  );
  const matElastico = guardar(
    new THREE.MeshStandardMaterial({ color: c.roxo, roughness: 0.8, transparent: true }),
  );

  const caderno = new THREE.Group();
  cena.add(caderno);

  // Capa de trás e bloco de folhas
  const geoCapa = guardar(new THREE.BoxGeometry(W, H, ESP_CAPA));
  const tras = new THREE.Mesh(geoCapa, matBorda);
  tras.position.z = ESP_CAPA / 2;
  const folhas = new THREE.Mesh(guardar(new THREE.BoxGeometry(W, H, ESP_FOLHAS)), [
    matFolhasLado,
    matFolhasLado,
    matFolhasLado,
    matFolhasLado,
    matPagina,
    matPagina,
  ]);
  folhas.position.set(0, 0, ESP_CAPA + ESP_FOLHAS / 2);
  caderno.add(tras, folhas);

  // Capa da frente, articulada na borda da espiral
  const dobradica = new THREE.Group();
  const zDobradica = TOPO_FOLHAS + ESP_CAPA / 2;
  dobradica.position.set(-W / 2, 0, zDobradica);
  const frente = new THREE.Mesh(geoCapa, [
    matBorda,
    matBorda,
    matBorda,
    matBorda,
    matCapa,
    matDentro,
  ]);
  frente.position.x = W / 2;
  dobradica.add(frente);
  caderno.add(dobradica);

  // Espiral, por fora da borda esquerda (no enquadramento final, fica fora da tela)
  const geoAro = guardar(new THREE.TorusGeometry(0.15, 0.016, 10, 28));
  for (let i = 0; i < 15; i++) {
    const aro = new THREE.Mesh(geoAro, matArame);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(-W / 2 - 0.15, -H / 2 + 0.16 + (i * (H - 0.32)) / 14, TOPO_FOLHAS / 2 + 0.03);
    caderno.add(aro);
  }

  // Elástico, por cima da capa
  const elastico = new THREE.Mesh(
    guardar(new THREE.BoxGeometry(0.16, H + 0.04, 0.02)),
    matElastico,
  );
  const xElastico = W / 2 - 0.5;
  const zElastico = TOPO_FOLHAS + ESP_CAPA + 0.012;
  elastico.position.set(xElastico, 0, zElastico);
  caderno.add(elastico);

  // Câmera: de lado, olhando o caderno na mesa; no fim, de cima, com a página enchendo o palco.
  const tg = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const olharInicio = new THREE.Vector3(0.2, 0.1, 0);
  const posInicio = new THREE.Vector3(1.2, -7.2, 7.8);
  const olharFim = new THREE.Vector3(0, 0, TOPO_FOLHAS);
  const posFim = new THREE.Vector3(0, 0, TOPO_FOLHAS + H / (2 * tg));
  const olhar = new THREE.Vector3();

  function pose(t: number) {
    // 0–0,6 s: o elástico escorrega; 0,4–1,7 s: a capa abre; 0,9–2,9 s: a câmera desce.
    const e = suave(trecho(t, 0, 600));
    elastico.position.x = xElastico + e * 1.1;
    elastico.position.z = zElastico - e * 0.02;
    matElastico.opacity = 1 - trecho(t, 300, 600);
    elastico.visible = matElastico.opacity > 0.01;

    const a = suave(trecho(t, 400, 1700));
    dobradica.rotation.y = -Math.PI * a;
    dobradica.position.z = zDobradica - (zDobradica - ESP_CAPA / 2) * a;

    const k = suave(trecho(t, 900, DURACAO_ABERTURA_LICAO));
    camera.position.lerpVectors(posInicio, posFim, k);
    olhar.lerpVectors(olharInicio, olharFim, k);
    camera.lookAt(olhar);
  }

  let inicio = -1; // -1: parado em `parado`
  let parado = 0; // o instante desenhado quando parado: 0 é o caderno fechado
  let terminou = false;

  function quadro(agora: number) {
    if (inicio < 0) return pose(parado);
    const t = agora - inicio;
    pose(t);
    if (t >= DURACAO_ABERTURA_LICAO && !terminou) terminar();
  }

  function terminar() {
    terminou = true;
    inicio = -1;
    parado = DURACAO_ABERTURA_LICAO;
    canvas.classList.add('cena-3d--fim');
    window.setTimeout(() => {
      if (terminou) palco.laco.parar();
    }, 500);
    o.aoTerminar?.();
  }

  function desenharParado(t: number) {
    inicio = -1;
    parado = t;
    palco.ajustarTamanho();
    pose(t);
    renderer.render(cena, camera);
  }

  palco.iniciar();
  palco.laco.parar();

  return {
    irPara(passo, animar) {
      if (passo === 1 && animar) {
        terminou = false;
        canvas.classList.remove('cena-3d--fim');
        inicio = performance.now();
        palco.laco.iniciar();
      } else {
        // Fora do passo 1, ou sem animar: o caderno já está aberto, e fica o palco plano.
        terminou = true;
        palco.laco.parar();
        desenharParado(DURACAO_ABERTURA_LICAO);
        canvas.classList.add('cena-3d--fim');
      }
    },
    quadroEm(ms) {
      terminou = true;
      palco.laco.parar();
      canvas.classList.remove('cena-3d--fim');
      desenharParado(ms);
    },
    descartar: () => palco.descartar(),
  };
}
