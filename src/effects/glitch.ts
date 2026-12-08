import './glitch.css';
import { movimentoReduzido } from './movimento';

/** Duração máxima do efeito: a regra "leitura primeiro" da tech stack. */
export const DURACAO_GLITCH = 560;
const INTERVALO = 45;

/**
 * Faz o texto do elemento tremer e se deslocar em duas cópias coloridas,
 * e termina com o texto parado. As cópias são `aria-hidden`, então o nome
 * acessível não muda. Não faz nada com movimento reduzido.
 * O elemento precisa da classe `glitchavel` (posição relativa).
 */
export function glitch(el: HTMLElement, duracao = DURACAO_GLITCH): void {
  if (movimentoReduzido() || el.dataset['glitch'] === 'ativo') return;
  el.dataset['glitch'] = 'ativo';

  const texto = el.textContent ?? '';
  const copias = ['a', 'b'].map((lado) => {
    const copia = document.createElement('span');
    copia.className = `glitch__copia glitch__copia--${lado}`;
    copia.setAttribute('aria-hidden', 'true');
    copia.textContent = texto;
    el.append(copia);
    return copia;
  });

  const inicio = performance.now();
  let ultimo = 0;

  const passo = (agora: number) => {
    const progresso = (agora - inicio) / duracao;
    if (progresso >= 1) {
      copias.forEach((c) => c.remove());
      el.style.transform = '';
      delete el.dataset['glitch'];
      return;
    }
    if (agora - ultimo >= INTERVALO) {
      ultimo = agora;
      const forca = 1 - progresso;
      const ativo = Math.random() < 0.15 + 0.75 * forca;
      copias.forEach((c, i) => {
        if (!ativo) {
          c.style.opacity = '0';
          return;
        }
        const dx = (Math.random() * 14 - 7) * forca * (i ? -1 : 1);
        const dy = (Math.random() * 4 - 2) * forca;
        const topo = Math.random() * 70;
        const base = Math.random() * (90 - topo);
        c.style.opacity = '1';
        c.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        c.style.clipPath = `inset(${topo.toFixed(0)}% 0 ${base.toFixed(0)}% 0)`;
      });
      el.style.transform =
        ativo && Math.random() < 0.35
          ? `translateX(${((Math.random() * 4 - 2) * forca).toFixed(1)}px)`
          : '';
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}
