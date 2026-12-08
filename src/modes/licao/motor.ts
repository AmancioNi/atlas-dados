/**
 * O motor da animação narrada: toca o roteiro de um passo, momento a momento.
 * Cada momento destaca uma frase, pode mover um pacote por uma seta e, ao
 * terminar, muda o estado da cena. Pausar congela tudo; trocar de passo
 * interrompe o roteiro anterior.
 */
import type { Momento, Pacote, PassoLicao } from './modelo';

/** O estado do fim do passo, aplicando o roteiro inteiro de uma vez. */
export function estadoFinal<E>(passo: PassoLicao<E>): E {
  const e = structuredClone(passo.inicio) as E;
  passo.roteiro?.forEach((m) => m.depois?.(e));
  return e;
}

/** O que o narrador precisa do mundo lá fora (trocado nos testes). */
export interface Ambiente<E> {
  /** Espera `ms`, respeitando a pausa. Rejeita se `ativo()` ficar falso. */
  esperar(ms: number, ativo: () => boolean): Promise<void>;
  /** Move o pacote pela seta. Rejeita se `ativo()` ficar falso. */
  mover(pacote: Pacote, ativo: () => boolean): Promise<void>;
  desenhar(estado: E, animar: boolean): void;
  marcarFrase(indice: number): void;
}

const INTERROMPIDO = 'interrompido';
/** Pausa antes do primeiro momento e entre os momentos. */
export const RESPIRO_INICIAL = 500;
export const RESPIRO = 700;

export class Narrador<E> {
  private geracao = 0;

  constructor(private readonly amb: Ambiente<E>) {}

  /** Interrompe o roteiro em andamento. */
  parar(): void {
    this.geracao += 1;
  }

  /**
   * Toca o passo. Com `reduzido`, desenha direto o estado final e marca
   * todas as frases como lidas. Devolve quando o roteiro termina ou é interrompido.
   */
  async tocar(passo: PassoLicao<E>, reduzido: boolean): Promise<'fim' | 'interrompido'> {
    this.parar();
    const minha = this.geracao;
    const ativo = () => minha === this.geracao;
    const roteiro: Momento<E>[] = passo.roteiro ?? [];

    if (reduzido || !roteiro.length) {
      if (passo.inicio !== undefined) this.amb.desenhar(estadoFinal(passo), false);
      this.amb.marcarFrase(passo.frases.length);
      return 'fim';
    }

    const e = structuredClone(passo.inicio) as E;
    this.amb.desenhar(e, false);
    this.amb.marcarFrase(-1);
    try {
      await this.amb.esperar(RESPIRO_INICIAL, ativo);
      for (const m of roteiro) {
        this.amb.marcarFrase(m.frase);
        if (m.pacote) await this.amb.mover(m.pacote, ativo);
        if (m.pausa) await this.amb.esperar(m.pausa, ativo);
        if (m.depois) {
          m.depois(e);
          this.amb.desenhar(e, true);
        }
        await this.amb.esperar(RESPIRO, ativo);
      }
      this.amb.marcarFrase(passo.frases.length);
      return 'fim';
    } catch (erro) {
      if (erro === INTERROMPIDO) return 'interrompido';
      throw erro;
    }
  }
}

/** Ambiente do navegador: requestAnimationFrame, pausa e pacotes no SVG. */
export function ambienteDoNavegador<E>(o: {
  svg: () => SVGSVGElement | null;
  pausado: () => boolean;
  desenhar: (estado: E, animar: boolean) => void;
  marcarFrase: (indice: number) => void;
}): Ambiente<E> {
  const quadros = (
    total: number,
    ativo: () => boolean,
    aCada: (fracao: number) => void,
  ): Promise<void> =>
    new Promise((ok, falha) => {
      let feito = 0;
      let antes = performance.now();
      const tique = (agora: number) => {
        if (!ativo()) return falha(INTERROMPIDO);
        if (!o.pausado()) feito += agora - antes;
        antes = agora;
        const t = total ? Math.min(1, feito / total) : 1;
        aCada(t);
        if (t < 1) requestAnimationFrame(tique);
        else ok();
      };
      requestAnimationFrame(tique);
    });

  return {
    esperar: (ms, ativo) => quadros(ms, ativo, () => {}),
    async mover(pacote, ativo) {
      const svg = o.svg();
      const trilho = svg?.querySelector<SVGPathElement>(`#${pacote.caminho}`);
      const camada = svg?.querySelector('[data-pacotes]');
      if (!svg || !trilho || !camada) return;
      const total = trilho.getTotalLength();
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `pacote pacote--${pacote.tipo}`);
      g.innerHTML = `<circle r="10"/><text y="-18" text-anchor="middle"></text>`;
      g.querySelector('text')!.textContent = pacote.rotulo;
      camada.append(g);
      try {
        await quadros(pacote.duracao ?? 1300, ativo, (t) => {
          const s = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
          const p = trilho.getPointAtLength(total * (pacote.volta ? 1 - s : s));
          g.setAttribute('transform', `translate(${p.x} ${p.y})`);
        });
      } finally {
        g.remove();
      }
    },
    desenhar: o.desenhar,
    marcarFrase: o.marcarFrase,
  };
}
