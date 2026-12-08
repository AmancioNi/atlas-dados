import { describe, expect, it } from 'vitest';
import { caminhoDe, comBase, resolverRota, semBase, type Rota } from '../../src/lib/rotas';

describe('resolverRota', () => {
  it('resolve a capa', () => {
    expect(resolverRota('/')).toEqual({ pagina: 'capa' });
    expect(resolverRota('')).toEqual({ pagina: 'capa' });
  });

  it('resolve os cadernos', () => {
    expect(resolverRota('/caderno-1')).toEqual({ pagina: 'caderno', caderno: 1 });
    expect(resolverRota('/caderno-2')).toEqual({ pagina: 'caderno', caderno: 2 });
  });

  it('resolve os dois modos de uma sessão', () => {
    expect(resolverRota('/sessao-0/estudo')).toEqual({
      pagina: 'sessao',
      sessao: 0,
      modo: 'estudo',
    });
    expect(resolverRota('/sessao-1/apresentacao')).toEqual({
      pagina: 'sessao',
      sessao: 1,
      modo: 'apresentacao',
    });
    expect(resolverRota('/sessao-1/apresentador')).toEqual({
      pagina: 'sessao',
      sessao: 1,
      modo: 'apresentador',
    });
    expect(resolverRota('/sessao-1/licao')).toEqual({ pagina: 'sessao', sessao: 1, modo: 'licao' });
  });

  it('aceita barra no fim e ignora consulta e âncora', () => {
    expect(resolverRota('/caderno-1/')).toEqual({ pagina: 'caderno', caderno: 1 });
    expect(resolverRota('/sessao-1/estudo?x=1#parte')).toEqual({
      pagina: 'sessao',
      sessao: 1,
      modo: 'estudo',
    });
  });

  it('não resolve sessão, caderno ou modo inválidos', () => {
    for (const caminho of [
      '/sessao-x/estudo',
      '/sessao-01/estudo',
      '/sessao-1/slides',
      '/sessao-1',
      '/caderno-',
      '/qualquer-coisa',
    ]) {
      expect(resolverRota(caminho).pagina).toBe('nao-encontrada');
    }
  });
});

describe('caminhoDe', () => {
  it('é o inverso de resolverRota', () => {
    const rotas: Rota[] = [
      { pagina: 'capa' },
      { pagina: 'caderno', caderno: 2 },
      { pagina: 'sessao', sessao: 1, modo: 'estudo' },
      { pagina: 'sessao', sessao: 4, modo: 'apresentacao' },
      { pagina: 'sessao', sessao: 0, modo: 'apresentador' },
      { pagina: 'nao-encontrada', caminho: '/nada' },
    ];
    for (const rota of rotas) expect(resolverRota(caminhoDe(rota))).toEqual(rota);
  });
});

describe('base do GitHub Pages', () => {
  it('no servidor local, a base é a raiz e nada muda', () => {
    expect(semBase('/caderno-1')).toBe('/caderno-1');
    expect(comBase('/caderno-1')).toBe('/caderno-1');
    expect(caminhoDe({ pagina: 'capa' })).toBe('/');
  });

  it('em /atlas-dados/, tira e põe a base', () => {
    const base = '/atlas-dados/';
    expect(semBase('/atlas-dados/caderno-2', base)).toBe('/caderno-2');
    expect(semBase('/atlas-dados/', base)).toBe('/');
    expect(semBase('/atlas-dados', base)).toBe('/');
    expect(comBase('/sessao-3/licao', base)).toBe('/atlas-dados/sessao-3/licao');
    expect(comBase('/', base)).toBe('/atlas-dados/');
  });
});
