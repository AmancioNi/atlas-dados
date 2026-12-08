/*
 * Fichário 3D da capa (Fase 2). Carregado por import() dinâmico, só na capa.
 * Usa a base 3D compartilhada (cena-3d/base.ts) para o renderizador e o laço.
 * Capas com espessura, bloco de folhas, argolas metálicas, elástico e luz.
 * A textura da capa é a estampa própria do Atlas (capa-fichario.ts).
 */
import * as THREE from 'three';
import {
  coresDosTokens,
  criarPalco3d,
  esperarFontes,
  imagemDaEstampa,
  texturaDeListras,
  texturaDeSombra,
  type Cores,
} from './cena-3d/base';
import { DURACAO_GLITCH } from './glitch';

export interface OpcoesFichario {
  /** O link do caderno: o canvas entra dentro dele. */
  link: HTMLAnchorElement;
  numero: number;
  titulo: string;
  emBreve: boolean;
}

/** Tempo da capa abrindo antes de ir para o caderno. */
export const DURACAO_ABERTURA = 520;

// Medidas do fichário, em unidades da cena (proporção 3:4, como o desenho plano).
const L = 3;
const A = 4;
const ESP_CAPA = 0.05;
const ESP_FOLHAS = 0.3;
const Z_FRENTE = ESP_FOLHAS / 2 + ESP_CAPA / 2;
/** Margem do canvas em volta do fichário (6% de cada lado, ver capa.css). */
const FOLGA = 1.12;
/** Campo de visão estreito: pouca distorção de perspectiva. */
const FOV = 14;
/** Ângulo de repouso: quase de frente, só o bastante para notar a espessura. */
const REPOUSO_X = -0.03;
const REPOUSO_Y = 0.1;
/** Resolução extra do desenho: deixa a etiqueta nítida depois de reduzida. */
const SUPERAMOSTRA = 1.5;

function retanguloArredondado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Quebra o título em linhas que cabem na etiqueta. */
function linhas(ctx: CanvasRenderingContext2D, texto: string, largura: number): string[] {
  const saida: string[] = [];
  let atual = '';
  for (const palavra of texto.split(' ')) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (ctx.measureText(teste).width > largura && atual) {
      saida.push(atual);
      atual = palavra;
    } else {
      atual = teste;
    }
  }
  if (atual) saida.push(atual);
  return saida;
}

/** Desenha a capa: estampa e etiqueta. Com `tremor`, desenha a etiqueta com glitch. */
function desenharCapa(
  ctx: CanvasRenderingContext2D,
  base: HTMLImageElement,
  c: Cores,
  o: OpcoesFichario,
  tremor = 0,
) {
  const { width: W, height: H } = ctx.canvas;
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(base, 0, 0, W, H);

  // Etiqueta de papel, na mesma posição do desenho plano
  const ex = W * 0.1;
  const ew = W * 0.66;
  const ey = H * 0.34;
  ctx.font = `700 ${W * 0.1}px Caveat, cursive`;
  const titulo = linhas(ctx, o.titulo, ew * 0.88);
  const eh = H * (0.12 + titulo.length * 0.068 + (o.emBreve ? 0.06 : 0));

  ctx.save();
  ctx.shadowColor = 'rgba(43,33,64,0.22)';
  ctx.shadowBlur = W * 0.03;
  ctx.shadowOffsetY = W * 0.008;
  ctx.fillStyle = c.papel;
  retanguloArredondado(ctx, ex, ey, ew, eh, W * 0.02);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = c.linha;
  ctx.lineWidth = W * 0.003;
  retanguloArredondado(ctx, ex, ey, ew, eh, W * 0.02);
  ctx.stroke();

  const cx = ex + ew / 2;
  const camadas: { cor: string; dx: number; dy: number; corte?: [number, number] }[] = [];
  if (tremor > 0) {
    for (const cor of [c.lilas, c.folha]) {
      if (Math.random() < 0.15 + 0.75 * tremor) {
        const topo = Math.random() * 0.7;
        camadas.push({
          cor,
          dx: (Math.random() * 2 - 1) * W * 0.03 * tremor,
          dy: (Math.random() * 2 - 1) * W * 0.008 * tremor,
          corte: [topo, topo + 0.1 + Math.random() * 0.3],
        });
      }
    }
  }

  const textos = (cor: string, corTitulo: string, dx: number, dy: number) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = cor;
    ctx.font = `700 ${W * 0.042}px "Source Sans 3", sans-serif`;
    ctx.letterSpacing = `${W * 0.005}px`;
    ctx.fillText(`CADERNO ${o.numero}`, cx + dx, ey + H * 0.062 + dy);
    ctx.letterSpacing = '0px';
    ctx.fillStyle = corTitulo;
    ctx.font = `700 ${W * 0.1}px Caveat, cursive`;
    titulo.forEach((l, i) => ctx.fillText(l, cx + dx, ey + H * (0.135 + i * 0.068) + dy));
  };

  for (const camada of camadas) {
    ctx.save();
    if (camada.corte) {
      ctx.beginPath();
      ctx.rect(ex, ey + eh * camada.corte[0], ew, eh * (camada.corte[1] - camada.corte[0]));
      ctx.clip();
    }
    ctx.globalCompositeOperation = 'multiply';
    textos(camada.cor, camada.cor, camada.dx, camada.dy);
    ctx.restore();
  }
  textos(
    c.folhaTinta,
    c.roxo,
    tremor > 0 && Math.random() < 0.3 ? (Math.random() * 2 - 1) * W * 0.006 : 0,
    0,
  );

  if (o.emBreve) {
    ctx.font = `600 ${W * 0.03}px "Source Sans 3", sans-serif`;
    const rotulo = 'Em breve';
    const pw = ctx.measureText(rotulo).width + W * 0.05;
    const ph = W * 0.05;
    const py = ey + H * (0.135 + (titulo.length - 1) * 0.068) + H * 0.03;
    ctx.strokeStyle = c.roxo;
    ctx.lineWidth = W * 0.003;
    retanguloArredondado(ctx, cx - pw / 2, py, pw, ph, ph / 2);
    ctx.stroke();
    ctx.fillStyle = c.roxo;
    ctx.textBaseline = 'middle';
    ctx.fillText(rotulo, cx, py + ph / 2);
  }
}

/**
 * Monta o fichário 3D dentro do link. Resolve com a função de limpeza
 * quando o fichário já está desenhado; rejeita se algo falhar (o SVG fica).
 */
export async function montarFichario3d(o: OpcoesFichario): Promise<() => void> {
  const c = coresDosTokens();
  const corDetalhe = o.numero === 2 ? c.folha : c.lilas;

  await esperarFontes();
  const base = await imagemDaEstampa(c);

  // Canvas da textura da capa
  const telaCapa = document.createElement('canvas');
  telaCapa.width = 2048;
  telaCapa.height = Math.round((2048 * A) / L);
  const ctxCapa = telaCapa.getContext('2d')!;
  desenharCapa(ctxCapa, base, c, o);

  const camera = new THREE.PerspectiveCamera(FOV, L / A, 0.1, 50);
  camera.position.set(0, 0, (A * FOLGA) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))));

  const { link } = o;
  const palco = criarPalco3d({ alvo: link, classe: 'fichario__3d', camera }, desenharQuadro);
  const { renderer, cena, descarte } = palco;
  // Desenha acima da densidade da tela e deixa o navegador reduzir: a etiqueta não borra.
  renderer.setPixelRatio(Math.min((window.devicePixelRatio || 1) * SUPERAMOSTRA, 3));
  const guardar = <T extends { dispose(): void }>(x: T) => descarte.guardar(x);

  const luz = new THREE.DirectionalLight(0xffffff, 1.0);
  luz.position.set(-2, 3, 9);
  cena.add(luz, new THREE.AmbientLight(0xffffff, 0.55));

  // Materiais
  const texturaCapa = guardar(new THREE.CanvasTexture(telaCapa));
  texturaCapa.colorSpace = THREE.SRGBColorSpace;
  texturaCapa.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const matCapa = guardar(
    new THREE.MeshPhysicalMaterial({
      map: texturaCapa,
      roughness: 0.5,
      clearcoat: 0.12,
      clearcoatRoughness: 0.5,
    }),
  );
  const matBorda = guardar(new THREE.MeshStandardMaterial({ color: c.capa, roughness: 0.7 }));
  const matVerso = guardar(new THREE.MeshStandardMaterial({ color: corDetalhe, roughness: 0.6 }));
  const matLombada = guardar(
    new THREE.MeshStandardMaterial({ color: corDetalhe, roughness: 0.55 }),
  );
  const listrasLado = guardar(texturaDeListras(c.papel, c.linha, 48));
  const listrasTopo = guardar(texturaDeListras(c.papel, c.linha, 48, true));
  const matFolhaLado = guardar(
    new THREE.MeshStandardMaterial({ map: listrasLado, roughness: 0.9 }),
  );
  const matFolhaTopo = guardar(
    new THREE.MeshStandardMaterial({ map: listrasTopo, roughness: 0.9 }),
  );
  const matFolha = guardar(new THREE.MeshStandardMaterial({ color: c.papel, roughness: 0.9 }));
  const tecido = guardar(texturaDeListras(corDetalhe, 'rgba(255,255,255,0.18)', 64, true));
  tecido.wrapT = THREE.RepeatWrapping;
  tecido.repeat.set(1, 6);
  const matElastico = guardar(new THREE.MeshStandardMaterial({ map: tecido, roughness: 0.85 }));
  const matArgola = guardar(
    new THREE.MeshStandardMaterial({ color: c.lilas, metalness: 0.85, roughness: 0.22 }),
  );

  // Geometrias
  const geoCapa = guardar(new THREE.BoxGeometry(L, A, ESP_CAPA));
  const geoFolhas = guardar(new THREE.BoxGeometry(L - 0.14, A - 0.14, ESP_FOLHAS));
  const geoLombada = guardar(new THREE.BoxGeometry(0.08, A, ESP_FOLHAS + ESP_CAPA * 2));
  const geoArgola = guardar(new THREE.TorusGeometry(0.2, 0.04, 16, 48));
  const geoFaixa = guardar(new THREE.BoxGeometry(0.22, A + 0.02, 0.014));
  const geoVolta = guardar(new THREE.BoxGeometry(0.22, 0.014, ESP_FOLHAS + ESP_CAPA * 2 + 0.03));
  const geoSombra = guardar(new THREE.PlaneGeometry(L * 1.25, A * 1.2));
  const texSombra = guardar(texturaDeSombra());
  const matSombra = guardar(
    new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }),
  );

  const fichario = new THREE.Group();
  cena.add(fichario);

  const sombra = new THREE.Mesh(geoSombra, matSombra);
  sombra.position.set(0.12, -0.18, -0.6);
  fichario.add(sombra);

  // Capa de trás e bloco de folhas
  const tras = new THREE.Mesh(geoCapa, [
    matBorda,
    matBorda,
    matBorda,
    matBorda,
    matVerso,
    matVerso,
  ]);
  tras.position.z = -Z_FRENTE;
  const folhas = new THREE.Mesh(geoFolhas, [
    matFolhaLado,
    matFolhaLado,
    matFolhaTopo,
    matFolhaTopo,
    matFolha,
    matFolha,
  ]);
  folhas.position.x = 0.04;
  const lombada = new THREE.Mesh(geoLombada, matLombada);
  lombada.position.x = -L / 2 + 0.02;
  fichario.add(tras, folhas, lombada);

  // Capa da frente, articulada na lombada
  const dobradica = new THREE.Group();
  dobradica.position.set(-L / 2, 0, Z_FRENTE);
  const frente = new THREE.Mesh(geoCapa, [
    matBorda,
    matBorda,
    matBorda,
    matBorda,
    matCapa,
    matVerso,
  ]);
  frente.position.x = L / 2;
  dobradica.add(frente);
  fichario.add(dobradica);

  // Argolas atravessando as capas e as folhas
  for (const y of [-1.45, -0.5, 0.5, 1.45]) {
    const argola = new THREE.Mesh(geoArgola, matArgola);
    argola.rotation.x = Math.PI / 2;
    argola.position.set(-L / 2 + 0.16, y, 0);
    fichario.add(argola);
  }

  // Elástico: faixa na frente, voltas em cima e embaixo, faixa atrás
  const elastico = new THREE.Group();
  const xElastico = -L / 2 + L * 0.815;
  const frenteElastico = new THREE.Mesh(geoFaixa, matElastico);
  frenteElastico.position.set(0, 0, Z_FRENTE + ESP_CAPA / 2 + 0.008);
  const trasElastico = new THREE.Mesh(geoFaixa, matElastico);
  trasElastico.position.set(0, 0, -Z_FRENTE - ESP_CAPA / 2 - 0.008);
  const voltaCima = new THREE.Mesh(geoVolta, matElastico);
  voltaCima.position.set(0, A / 2 + 0.008, 0);
  const voltaBaixo = new THREE.Mesh(geoVolta, matElastico);
  voltaBaixo.position.set(0, -A / 2 - 0.008, 0);
  elastico.add(frenteElastico, trasElastico, voltaCima, voltaBaixo);
  elastico.position.x = xElastico;
  fichario.add(elastico);

  // Estado da interação
  const estado = {
    alvoX: REPOUSO_X,
    alvoY: REPOUSO_Y,
    rotX: REPOUSO_X,
    rotY: REPOUSO_Y,
    alvoLevante: 0,
    levante: 0,
    abrindo: 0 as number, // 0 a 1
    inicioAbertura: 0,
    tremorAte: 0,
  };
  const inicio = performance.now();
  /** Pousado na mesa: cada caderno levemente torto, para um lado. */
  const pouso = o.numero % 2 ? -0.03 : 0.025;

  let ultimoTremor = 0;
  function desenharQuadro(agora: number) {
    const t = (agora - inicio) / 1000;
    estado.rotX += (estado.alvoX - estado.rotX) * 0.08;
    estado.rotY += (estado.alvoY - estado.rotY) * 0.08;
    estado.levante += (estado.alvoLevante - estado.levante) * 0.12;

    fichario.rotation.x = estado.rotX + Math.sin(t * 0.7) * 0.015;
    fichario.rotation.y = estado.rotY + Math.sin(t * 0.5 + o.numero) * 0.025;
    fichario.rotation.z = pouso * (1 - estado.levante);
    fichario.position.z = estado.levante * 0.2;
    fichario.position.y = Math.sin(t * 0.9 + o.numero) * 0.03 + estado.levante * 0.05;
    sombra.position.set(
      0.12 - estado.rotY * 0.4,
      -0.18 + estado.rotX * 0.4,
      -0.6 - estado.levante * 0.4,
    );
    matSombra.opacity = 1 - estado.levante * 0.25;

    if (estado.abrindo > 0) {
      const p = Math.min(1, (agora - estado.inicioAbertura) / DURACAO_ABERTURA);
      const suave = 1 - (1 - p) ** 3;
      elastico.position.x = xElastico + Math.min(1, suave * 2.2) * 0.9;
      elastico.position.z = Math.min(1, suave * 2.2) * 0.2;
      dobradica.rotation.y = -Math.max(0, suave * 1.4 - 0.25) * 1.9;
    }

    if (agora < estado.tremorAte) {
      if (agora - ultimoTremor > 45) {
        ultimoTremor = agora;
        desenharCapa(ctxCapa, base, c, o, (estado.tremorAte - agora) / DURACAO_GLITCH);
        texturaCapa.needsUpdate = true;
      }
    } else if (ultimoTremor) {
      ultimoTremor = 0;
      desenharCapa(ctxCapa, base, c, o);
      texturaCapa.needsUpdate = true;
    }
  }

  // Eventos do link
  const aoMover = (e: PointerEvent) => {
    const r = link.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
    estado.alvoY = REPOUSO_Y + nx * 0.18;
    estado.alvoX = REPOUSO_X + ny * 0.12;
  };
  const aoEntrar = () => {
    estado.alvoLevante = 1;
    estado.tremorAte = performance.now() + DURACAO_GLITCH;
  };
  const aoSair = () => {
    estado.alvoX = REPOUSO_X;
    estado.alvoY = REPOUSO_Y;
    estado.alvoLevante = 0;
  };
  const aoFocar = () => {
    aoEntrar();
    estado.alvoX = -0.05;
    estado.alvoY = 0.14;
  };
  const aoClicar = (e: MouseEvent) => {
    if (link.dataset['abrindo'] === 'pronto') return; // segue para o app
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (estado.abrindo) return;
    estado.abrindo = 1;
    estado.inicioAbertura = performance.now();
    estado.alvoLevante = 1;
    estado.alvoX = -0.05;
    estado.alvoY = 0.3;
    window.setTimeout(() => {
      link.dataset['abrindo'] = 'pronto';
      link.click();
    }, DURACAO_ABERTURA);
  };
  const eventos: [string, EventListener][] = [
    ['pointermove', aoMover as EventListener],
    ['pointerenter', aoEntrar],
    ['pointerleave', aoSair],
    ['focus', aoFocar],
    ['blur', aoSair],
    ['click', aoClicar as EventListener],
  ];
  for (const [nome, fn] of eventos) link.addEventListener(nome, fn);
  descarte.aoDescartar(() => {
    for (const [nome, fn] of eventos) link.removeEventListener(nome, fn);
    link.classList.remove('fichario--3d');
  });

  palco.iniciar();
  link.classList.add('fichario--3d');
  return () => palco.descartar();
}
