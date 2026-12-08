import { describe, expect, it, vi } from 'vitest';
import { Descarte, criarLaco, podeRodar3d, type Relogio } from '../../src/effects/cena-3d/laco';

describe('3D ou alternativa estática', () => {
  const condicoes = (reduzido: boolean, webgl: boolean) => ({
    movimentoReduzido: () => reduzido,
    temWebGL: () => webgl,
  });

  it('roda só com WebGL e movimento normal', () => {
    expect(podeRodar3d(condicoes(false, true))).toBe(true);
    expect(podeRodar3d(condicoes(true, true))).toBe(false);
    expect(podeRodar3d(condicoes(false, false))).toBe(false);
    expect(podeRodar3d(condicoes(true, false))).toBe(false);
  });
});

/** Um relógio de mentira: os quadros só rodam quando o teste manda. */
function relogioDeTeste() {
  let proximo = 1;
  const pendentes = new Map<number, (t: number) => void>();
  const relogio: Relogio = {
    pedir: (cb) => {
      pendentes.set(proximo, cb);
      return proximo++;
    },
    cancelar: (id) => void pendentes.delete(id),
  };
  const avancar = (t: number) => {
    const agora = [...pendentes.values()];
    pendentes.clear();
    agora.forEach((cb) => cb(t));
  };
  return { relogio, avancar, pendentes: () => pendentes.size };
}

describe('laço de quadros', () => {
  it('desenha a cada quadro depois de iniciar', () => {
    const r = relogioDeTeste();
    const desenhar = vi.fn();
    const laco = criarLaco(desenhar, r.relogio);
    r.avancar(0);
    expect(desenhar).not.toHaveBeenCalled();
    laco.iniciar();
    r.avancar(16);
    r.avancar(32);
    expect(desenhar.mock.calls.map(([t]) => t)).toEqual([16, 32]);
    expect(laco.rodando).toBe(true);
  });

  it('não pede quadros fora da tela nem com a aba escondida, e volta depois', () => {
    const r = relogioDeTeste();
    const desenhar = vi.fn();
    const laco = criarLaco(desenhar, r.relogio);
    laco.iniciar();
    laco.definirNaTela(false);
    expect(r.pendentes()).toBe(0);
    r.avancar(16);
    expect(desenhar).not.toHaveBeenCalled();

    laco.definirNaTela(true);
    laco.definirAbaVisivel(false);
    expect(r.pendentes()).toBe(0);
    laco.definirAbaVisivel(true);
    r.avancar(48);
    expect(desenhar).toHaveBeenCalledOnce();
  });

  it('parar cancela o quadro pendente', () => {
    const r = relogioDeTeste();
    const laco = criarLaco(vi.fn(), r.relogio);
    laco.iniciar();
    laco.parar();
    expect(r.pendentes()).toBe(0);
    expect(laco.rodando).toBe(false);
  });
});

describe('descarte', () => {
  it('libera tudo uma vez só, do último ao primeiro', () => {
    const ordem: string[] = [];
    const d = new Descarte();
    const geometria = d.guardar({ dispose: () => ordem.push('geometria') });
    d.aoDescartar(() => ordem.push('evento'));
    expect(geometria.dispose).toBeTypeOf('function');
    d.descartar();
    d.descartar();
    expect(ordem).toEqual(['evento', 'geometria']);
    expect(d.descartado).toBe(true);
  });

  it('um item que falha não impede os outros', () => {
    const d = new Descarte();
    const depois = vi.fn();
    d.aoDescartar(depois);
    d.aoDescartar(() => {
      throw new Error('falhou');
    });
    d.descartar();
    expect(depois).toHaveBeenCalledOnce();
  });

  it('o que chega depois do descarte é liberado na hora', () => {
    const d = new Descarte();
    d.descartar();
    const tarde = vi.fn();
    d.aoDescartar(tarde);
    expect(tarde).toHaveBeenCalledOnce();
  });
});
