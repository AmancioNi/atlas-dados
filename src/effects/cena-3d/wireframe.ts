/*
 * O banco que vira wireframe (Fase 9, sessão 1): o banco da operação, cheio,
 * se desmonta em arestas; as arestas se reorganizam no cubo do armazenamento
 * analítico; e o cubo se preenche. Fundo transparente, sobre o papel do palco.
 */
import './cena-3d.css';
import * as THREE from 'three';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { coresDosTokens, criarPalco3d, suave, trecho } from './base';
import type { Cena3d } from './laco';

export interface OpcoesWireframe {
  alvo: HTMLElement;
  /** O passo da lição em que o banco se transforma. Antes dele, o banco; depois, o cubo. */
  passo: number;
  aoTerminar?: () => void;
}

/** Duração da transformação inteira. */
export const DURACAO_WIREFRAME = 2400;

const FOV = 32;
type Segmento = [number, number, number, number, number, number];

/** As arestas do banco: três discos empilhados, cada um com dois aros e algumas verticais. */
function segmentosDoBanco(): Segmento[] {
  const s: Segmento[] = [];
  const R = 1.05;
  const ALT = 0.5;
  const N = 32;
  for (let d = 0; d < 3; d++) {
    const base = -0.85 + d * (ALT + 0.1);
    for (const y of [base, base + ALT]) {
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const b = ((i + 1) / N) * Math.PI * 2;
        s.push([R * Math.cos(a), y, R * Math.sin(a), R * Math.cos(b), y, R * Math.sin(b)]);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      s.push([
        R * Math.cos(a),
        base,
        R * Math.sin(a),
        R * Math.cos(a),
        base + ALT,
        R * Math.sin(a),
      ]);
    }
  }
  return s;
}

/** As arestas do cubo de dados: a grade 3 × 3 × 3, cada linha em três pedaços. */
function segmentosDoCubo(): Segmento[] {
  const s: Segmento[] = [];
  const L = 1.8;
  const p = [-L / 2, -L / 6, L / 6, L / 2];
  for (const a of p)
    for (const b of p)
      for (let k = 0; k < 3; k++) {
        const [u, v] = [p[k]!, p[k + 1]!];
        s.push([u, a, b, v, a, b]); // ao longo de x
        s.push([a, u, b, a, v, b]); // ao longo de y
        s.push([a, b, u, a, b, v]); // ao longo de z
      }
  return s;
}

/** Repete os segmentos da lista menor até as duas terem o mesmo tamanho. */
function emparelhar(a: Segmento[], b: Segmento[]): [Segmento[], Segmento[]] {
  const n = Math.max(a.length, b.length);
  const esticar = (l: Segmento[]) => Array.from({ length: n }, (_, i) => l[i % l.length]!);
  return [esticar(a), esticar(b)];
}

export async function montarWireframe(o: OpcoesWireframe): Promise<Cena3d> {
  const c = coresDosTokens();
  const camera = new THREE.PerspectiveCamera(FOV, 16 / 10, 0.1, 50);
  camera.position.set(3.4, 2.6, 5.4);
  camera.lookAt(0, -0.05, 0);

  const palco = criarPalco3d({ alvo: o.alvo, classe: 'cena-3d', camera, ambiente: 0.4 }, quadro);
  const { renderer, cena, descarte } = palco;
  const guardar = <T extends { dispose(): void }>(x: T) => descarte.guardar(x);
  renderer.setClearColor(0x000000, 0);

  const luz = new THREE.DirectionalLight(0xffffff, 1.4);
  luz.position.set(3, 6, 5);
  cena.add(luz, new THREE.AmbientLight(0xffffff, 0.25));

  const grupo = new THREE.Group();
  grupo.scale.setScalar(0.88);
  cena.add(grupo);

  // O banco cheio
  const matBanco = guardar(
    new THREE.MeshStandardMaterial({ color: c.lilas, roughness: 0.45, transparent: true }),
  );
  const matTampa = guardar(
    new THREE.MeshStandardMaterial({ color: c.lilasClaro, roughness: 0.45, transparent: true }),
  );
  const geoDisco = guardar(new THREE.CylinderGeometry(1.05, 1.05, 0.5, 48));
  const banco = new THREE.Group();
  for (let d = 0; d < 3; d++) {
    const disco = new THREE.Mesh(geoDisco, [matBanco, matTampa, matTampa]);
    disco.position.y = -0.85 + d * 0.6 + 0.25;
    banco.add(disco);
  }
  grupo.add(banco);

  // O cubo de dados cheio: 27 cubinhos, uma fatia de cada tom (uma dimensão do cubo)
  const geoCubinho = guardar(new THREE.BoxGeometry(0.54, 0.54, 0.54));
  const tons = [c.lilasClaro, c.lilas, c.mostarda].map((cor) =>
    guardar(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, transparent: true })),
  );
  const cubo = new THREE.Group();
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++)
      for (let z = 0; z < 3; z++) {
        const m = new THREE.Mesh(geoCubinho, tons[x]);
        m.position.set((x - 1) * 0.6, (y - 1) * 0.6, (z - 1) * 0.6);
        cubo.add(m);
      }
  grupo.add(cubo);

  // As arestas que se movem
  const [de, para] = emparelhar(segmentosDoBanco(), segmentosDoCubo());
  // De cima para baixo: o banco se desfaz pelo topo, e o cubo se monta na mesma ordem.
  const atraso = de.map((a) => (1 - (a[1] + 0.9) / 1.8) * 0.35);
  const posicoes = new Float32Array(de.length * 6);
  const geoArestas = guardar(new LineSegmentsGeometry());
  geoArestas.setPositions(posicoes);
  const matArestas = guardar(
    new LineMaterial({ color: c.roxo, linewidth: 2.2, transparent: true, depthWrite: false }),
  );
  const arestas = new LineSegments2(geoArestas, matArestas);
  grupo.add(arestas);
  const dadosArestas = (geoArestas.attributes['instanceStart'] as THREE.InterleavedBufferAttribute)
    .data;

  function moverArestas(p: number) {
    const arr = dadosArestas.array as Float32Array;
    for (let i = 0; i < de.length; i++) {
      const k = suave(trecho(p, atraso[i]!, atraso[i]! + 0.65));
      const a = de[i]!;
      const b = para[i]!;
      for (let j = 0; j < 6; j++) arr[i * 6 + j] = a[j]! + (b[j]! - a[j]!) * k;
    }
    dadosArestas.needsUpdate = true;
    geoArestas.computeBoundingSphere();
  }

  const opacidade = (mats: THREE.Material[], v: number) =>
    mats.forEach((m) => {
      m.opacity = v;
      m.visible = v > 0.01;
    });

  function pose(t: number) {
    // 0–0,5 s: o banco vira arestas; 0,4–1,8 s: as arestas viram o cubo; 1,7–2,4 s: o cubo se preenche.
    const desmonta = trecho(t, 0, 500);
    const morfo = trecho(t, 400, 1800);
    const preenche = suave(trecho(t, 1700, DURACAO_WIREFRAME));
    opacidade([matBanco, matTampa], 1 - desmonta);
    opacidade(tons, preenche);
    matArestas.opacity = Math.min(desmonta * 1.4, 1) * (1 - preenche * 0.7);
    matArestas.visible = matArestas.opacity > 0.01;
    moverArestas(morfo);
    grupo.rotation.y = -0.35 + suave(morfo) * (Math.PI / 2);
  }

  let inicio = -1;
  let fim = 0; // onde parar quando não anima: 0 (banco) ou DURACAO (cubo)

  function quadro(agora: number) {
    const { x, y } = renderer.getSize(new THREE.Vector2());
    matArestas.resolution.set(x, y);
    if (inicio < 0) return pose(fim);
    const t = agora - inicio;
    pose(t);
    if (t >= DURACAO_WIREFRAME) {
      inicio = -1;
      fim = DURACAO_WIREFRAME;
      palco.laco.parar();
      o.aoTerminar?.();
    }
  }

  palco.iniciar();
  palco.laco.parar();

  /** Desenha um estado parado, sem manter o laço rodando. */
  function parado(t: number) {
    inicio = -1;
    fim = t;
    palco.ajustarTamanho();
    quadro(performance.now());
    renderer.render(cena, camera);
  }

  return {
    irPara(passo, animar) {
      if (passo === o.passo && animar) {
        inicio = performance.now();
        palco.laco.iniciar();
      } else {
        palco.laco.parar();
        parado(passo < o.passo ? 0 : DURACAO_WIREFRAME);
      }
    },
    quadroEm(ms) {
      palco.laco.parar();
      parado(ms);
    },
    descartar: () => palco.descartar(),
  };
}
