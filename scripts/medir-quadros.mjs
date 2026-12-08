#!/usr/bin/env node
/*
 * Mede os quadros por segundo de cada cena 3D enquanto ela anima.
 *
 * Uso (com `npm run dev` rodando):
 *   node scripts/medir-quadros.mjs                 # Chromium do Playwright, com janela
 *   node scripts/medir-quadros.mjs --oculto        # sem janela (WebGL na CPU: bem mais lento)
 *   node scripts/medir-quadros.mjs --canal=chrome  # o Chrome instalado (ou msedge)
 *
 * No WSL, o Chromium desenha na CPU (llvmpipe) e não chega à meta. Para medir
 * com a placa de vídeo, rode no Windows, pelo PowerShell, com o Chrome:
 *   node \\wsl$\Ubuntu\<caminho>\atlas-dados\scripts\medir-quadros.mjs --canal=chrome
 *
 * Para cada cena, conta os quadros que o navegador desenha durante a animação
 * e mostra a média e o 5º percentil (os quadros mais lentos). A meta da
 * Fase 9 é média de pelo menos 55 quadros por segundo.
 */
import { chromium } from 'playwright';

const BASE = process.env.URL_BASE ?? 'http://localhost:8765';
const META = 55;
const oculto = process.argv.includes('--oculto');
const canal = process.argv.find((a) => a.startsWith('--canal='))?.slice('--canal='.length);

const CENAS = [
  {
    nome: 'abertura da lição (sessão 0)',
    endereco: '/sessao-0/licao#abertura.2',
    // Do passo 2 para o 1: a abertura toca inteira.
    tocar: (page) => page.keyboard.press('ArrowLeft'),
    duracao: 2900,
  },
  {
    nome: 'banco que vira wireframe (sessão 1)',
    endereco: '/sessao-1/licao#por-que-separar.1',
    tocar: (page) => page.keyboard.press('ArrowRight'),
    duracao: 2400,
  },
];

/** Conta os quadros (requestAnimationFrame) durante `ms` e devolve os intervalos. */
function contarQuadros(ms) {
  return new Promise((resolve) => {
    const intervalos = [];
    let antes = 0;
    let inicio = 0;
    function quadro(agora) {
      if (!inicio) inicio = agora;
      else intervalos.push(agora - antes);
      antes = agora;
      if (agora - inicio < ms) requestAnimationFrame(quadro);
      else resolve(intervalos);
    }
    requestAnimationFrame(quadro);
  });
}

const navegador = await chromium.launch({
  headless: oculto,
  ...(canal ? { channel: canal } : {}),
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization'],
});
const page = await navegador.newPage({ viewport: { width: 1280, height: 800 } });

const renderizador = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 'sem WebGL';
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'WebGL';
});
console.log(`Renderizador: ${renderizador}\n`);

let abaixo = 0;
for (const cena of CENAS) {
  await page.goto(BASE + cena.endereco);
  // A cena carrega o three.js e monta; espera o canvas existir.
  await page.waitForSelector('canvas.cena-3d', { state: 'attached', timeout: 30_000 });
  await page.waitForTimeout(800);
  const medicao = page.evaluate(contarQuadros, cena.duracao);
  await cena.tocar(page);
  const intervalos = await medicao;
  const total = intervalos.reduce((a, b) => a + b, 0);
  const media = (intervalos.length / total) * 1000;
  const ordenados = [...intervalos].sort((a, b) => b - a);
  const lento = 1000 / (ordenados[Math.floor(ordenados.length * 0.05)] ?? total);
  const ok = media >= META;
  if (!ok) abaixo++;
  console.log(
    `${ok ? '✓' : '✗'} ${cena.nome}: média ${media.toFixed(1)} fps, 5% mais lentos ${lento.toFixed(1)} fps`,
  );
}

await navegador.close();
console.log(`\nMeta: média de ${META} fps. Cenas abaixo da meta: ${abaixo}`);
process.exit(abaixo ? 1 : 0);
