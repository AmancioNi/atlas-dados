import { describe, expect, it } from 'vitest';
import { NOME_DO_PROJETO, tituloDaPagina } from '../../src/lib/titulo';

describe('tituloDaPagina', () => {
  it('usa só o nome do projeto quando não há página', () => {
    expect(tituloDaPagina()).toBe(NOME_DO_PROJETO);
  });

  it('ignora um nome de página vazio', () => {
    expect(tituloDaPagina('   ')).toBe(NOME_DO_PROJETO);
  });

  it('coloca a página antes do nome do projeto', () => {
    expect(tituloDaPagina('Sessão 1')).toBe('Sessão 1 · Atlas de Dados');
  });
});
