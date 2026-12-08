import { describe, expect, it } from 'vitest';
import {
  CADERNOS,
  JORNADA,
  caderno,
  dataCurta,
  emBreve,
  sessaoDaJornada,
  sessoesDoCaderno,
} from '../../src/content/cadernos';

describe('cadernos', () => {
  it('são dois: Fundacional e Camada de armazenamento', () => {
    expect(CADERNOS.map((c) => [c.numero, c.titulo])).toEqual([
      [1, 'Fundacional'],
      [2, 'Camada de armazenamento'],
    ]);
  });

  it('cada sessão da jornada está em exatamente um caderno, e no caderno que ela declara', () => {
    for (const s of JORNADA) {
      const donos = CADERNOS.filter((c) => c.sessoes.includes(s.numero));
      expect(donos.map((c) => c.numero)).toEqual([s.caderno]);
    }
    expect(CADERNOS.flatMap((c) => c.sessoes).sort()).toEqual(JORNADA.map((s) => s.numero));
  });

  it('segue a ordem 0 a 4, com encontros em ordem', () => {
    expect(JORNADA.map((s) => s.numero)).toEqual([0, 1, 2, 3, 4]);
    const datas = JORNADA.map((s) => s.encontro);
    expect([...datas].sort()).toEqual(datas);
  });

  it('as sessões com conteúdo têm o mesmo número, título e encontro do conteúdo', () => {
    const disponiveis = JORNADA.filter((s) => s.conteudo);
    expect(disponiveis.map((s) => s.numero)).toEqual([0, 1, 2, 3, 4]);
    for (const s of disponiveis) {
      expect(s.conteudo?.id).toBe(s.numero);
      expect(s.conteudo?.titulo).toBe(s.titulo);
      expect(s.conteudo?.encontro).toBe(s.encontro);
    }
  });

  it('os dois cadernos estão disponíveis desde a sessão 2', () => {
    expect(emBreve(caderno(1)!)).toBe(false);
    expect(emBreve(caderno(2)!)).toBe(false);
    expect(sessoesDoCaderno(caderno(2)!).map((s) => s.numero)).toEqual([2, 3, 4]);
  });

  it('não acha caderno nem sessão que não existem', () => {
    expect(caderno(3)).toBeUndefined();
    expect(sessaoDaJornada(9)).toBeUndefined();
  });

  it('formata a data do encontro como dia/mês', () => {
    expect(dataCurta('2026-10-06')).toBe('06/10');
  });
});
