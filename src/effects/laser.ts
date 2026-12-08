/*
 * O ponteiro laser do modo projetar (Fase 9): no lugar do cursor, um ponto
 * grande com um rastro curto, para a sala ver para onde o apresentador aponta.
 * Some depois de uns segundos parado. Só com mouse; com movimento reduzido,
 * fica o ponto, sem rastro e sem sumir aos poucos.
 */
import { movimentoReduzido } from './movimento';

/** Quanto tempo o rastro dura, em ms. */
const RASTRO = 160;
/** Parado por este tempo, o laser some. */
const PARADO = 2500;
const SUMIR = 300;
const RAIO = 11;
const COR = '230, 57, 70';

export interface Laser {
  ligar(): void;
  desligar(): void;
}

interface Ponto {
  x: number;
  y: number;
  t: number;
}

export function criarLaser(): Laser {
  let canvas: HTMLCanvasElement | null = null;
  let ctx: CanvasRenderingContext2D | null = null;
  let pontos: Ponto[] = [];
  let ultimo = 0;
  let quadro = 0; // requestAnimationFrame pendente
  let espera = 0; // setTimeout pendente (modo calmo)
  let calmo = false;

  function ajustar() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function desenhar(agora: number) {
    quadro = 0;
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const parado = agora - ultimo;
    const alfa = calmo
      ? parado < PARADO
        ? 1
        : 0
      : 1 - Math.min(1, Math.max(0, (parado - PARADO) / SUMIR));
    if (alfa <= 0) {
      pontos = [];
      return;
    }
    pontos = calmo ? pontos.slice(-1) : pontos.filter((p) => agora - p.t < RASTRO);
    // O rastro: um traço que afina e some.
    for (let i = 1; i < pontos.length; i++) {
      const a = pontos[i - 1]!;
      const b = pontos[i]!;
      const k = 1 - (agora - b.t) / RASTRO;
      ctx.strokeStyle = `rgba(${COR}, ${0.45 * k * alfa})`;
      ctx.lineWidth = RAIO * 1.4 * k;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const p = pontos[pontos.length - 1];
    if (p) {
      const brilho = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, RAIO * 2.4);
      brilho.addColorStop(0, `rgba(${COR}, ${0.55 * alfa})`);
      brilho.addColorStop(1, `rgba(${COR}, 0)`);
      ctx.fillStyle = brilho;
      ctx.beginPath();
      ctx.arc(p.x, p.y, RAIO * 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${COR}, ${alfa})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, RAIO, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.85 * alfa})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, RAIO * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    // Continua enquanto há rastro, sumiço ou espera; no modo calmo, só acorda para sumir.
    if (!calmo) quadro = requestAnimationFrame(desenhar);
    else if (parado < PARADO) {
      espera = window.setTimeout(() => desenhar(performance.now()), PARADO - parado);
    }
  }

  function pedirQuadro() {
    clearTimeout(espera);
    if (!quadro) quadro = requestAnimationFrame(desenhar);
  }

  const aoMover = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    ultimo = performance.now();
    pontos.push({ x: e.clientX, y: e.clientY, t: ultimo });
    if (pontos.length > 40) pontos.shift();
    pedirQuadro();
  };

  return {
    ligar() {
      if (canvas || !matchMedia('(pointer: fine)').matches) return;
      calmo = movimentoReduzido();
      canvas = document.createElement('canvas');
      canvas.className = 'laser';
      canvas.setAttribute('aria-hidden', 'true');
      Object.assign(canvas.style, {
        position: 'fixed',
        inset: '0',
        width: '100vw',
        height: '100vh',
        zIndex: '2147483000',
        pointerEvents: 'none',
      });
      ctx = canvas.getContext('2d');
      document.body.append(canvas);
      ajustar();
      document.documentElement.classList.add('com-laser');
      document.addEventListener('pointermove', aoMover);
      window.addEventListener('resize', ajustar);
    },
    desligar() {
      if (!canvas) return;
      cancelAnimationFrame(quadro);
      clearTimeout(espera);
      quadro = 0;
      pontos = [];
      canvas.remove();
      canvas = null;
      ctx = null;
      document.documentElement.classList.remove('com-laser');
      document.removeEventListener('pointermove', aoMover);
      window.removeEventListener('resize', ajustar);
    },
  };
}
