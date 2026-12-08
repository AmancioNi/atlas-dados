/*
 * As peças da base 3D que não dependem do three.js: decidir se o 3D roda,
 * o laço de quadros que para fora da tela e a lista do que descartar.
 * Ficam aqui, sem DOM direto, para os testes unitários rodarem no Node.
 */
import { movimentoReduzido, temWebGL } from '../movimento';

/** O que decide se uma cena 3D roda. Injetável nos testes. */
export interface CondicoesDo3d {
  movimentoReduzido(): boolean;
  temWebGL(): boolean;
}

const DO_NAVEGADOR: CondicoesDo3d = { movimentoReduzido, temWebGL };

/** true quando a cena 3D pode rodar: há WebGL e o movimento não é reduzido. Senão, fica a alternativa estática. */
export function podeRodar3d(c: CondicoesDo3d = DO_NAVEGADOR): boolean {
  return !c.movimentoReduzido() && c.temWebGL();
}

/** O contrato de uma cena 3D da lição: ir para um passo e ser descartada. */
export interface Cena3d {
  /** Mostra o passo `passo` (1 em diante). Com `animar`, anima até ele; senão, abre pronto. */
  irPara(passo: number, animar: boolean): void;
  /** Desenha o instante `ms` da animação e para ali. Para protótipos e testes. */
  quadroEm(ms: number): void;
  descartar(): void;
}

/** Entre 0 e 1: quanto de um trecho [inicio, fim] já passou em `t`. */
export function trecho(t: number, inicio: number, fim: number): number {
  return Math.min(1, Math.max(0, (t - inicio) / (fim - inicio)));
}

/** Suavização: começa e termina devagar. */
export const suave = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

/** Quem pede os quadros. No navegador, requestAnimationFrame. */
export interface Relogio {
  pedir(cb: (agora: number) => void): number;
  cancelar(id: number): void;
}

const RELOGIO_DO_NAVEGADOR: Relogio = {
  pedir: (cb) => requestAnimationFrame(cb),
  cancelar: (id) => cancelAnimationFrame(id),
};

export interface Laco {
  iniciar(): void;
  /** A cena está na tela (IntersectionObserver). */
  definirNaTela(sim: boolean): void;
  /** A aba do navegador está visível (visibilitychange). */
  definirAbaVisivel(sim: boolean): void;
  parar(): void;
  readonly rodando: boolean;
}

/**
 * O laço de quadros: chama `desenhar` a cada quadro enquanto a cena está na
 * tela e a aba está visível. Fora disso, não pede quadro nenhum.
 */
export function criarLaco(desenhar: (agora: number) => void, relogio = RELOGIO_DO_NAVEGADOR): Laco {
  let id = 0;
  let iniciado = false;
  let naTela = true;
  let abaVisivel = true;

  const deveRodar = () => iniciado && naTela && abaVisivel;

  function quadro(agora: number) {
    id = 0;
    if (!deveRodar()) return;
    id = relogio.pedir(quadro);
    desenhar(agora);
  }

  function atualizar() {
    if (deveRodar() && !id) id = relogio.pedir(quadro);
    else if (!deveRodar() && id) {
      relogio.cancelar(id);
      id = 0;
    }
  }

  return {
    iniciar() {
      iniciado = true;
      atualizar();
    },
    definirNaTela(sim) {
      naTela = sim;
      atualizar();
    },
    definirAbaVisivel(sim) {
      abaVisivel = sim;
      atualizar();
    },
    parar() {
      iniciado = false;
      atualizar();
    },
    get rodando() {
      return id !== 0;
    },
  };
}

/** Tudo o que a cena criou e precisa liberar: geometrias, materiais, texturas, eventos. */
export class Descarte {
  private itens: (() => void)[] = [];
  private feito = false;

  /** Guarda algo com dispose() e o devolve, para usar na mesma linha. */
  guardar<T extends { dispose(): void }>(x: T): T {
    this.aoDescartar(() => x.dispose());
    return x;
  }

  aoDescartar(fn: () => void): void {
    if (this.feito) fn();
    else this.itens.push(fn);
  }

  /** Libera tudo, do último ao primeiro. Chamar de novo não faz nada. */
  descartar(): void {
    if (this.feito) return;
    this.feito = true;
    for (const fn of this.itens.reverse()) {
      try {
        fn();
      } catch {
        // um item que falha não impede os outros
      }
    }
    this.itens = [];
  }

  get descartado(): boolean {
    return this.feito;
  }
}
