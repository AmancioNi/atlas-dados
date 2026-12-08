import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { idsDoCaso } from '../../src/content/caso-vendas';
import { sessao4 } from '../../src/content/sessao-4';
import type { Bloco } from '../../src/content/types';
import { validarSessao } from '../../src/content/validar';
import { conferirComGold, linhaDoPedido } from '../../src/lib/simulacao/dimensional';

const blocos = sessao4.partes.flatMap((p) => p.blocos);
const doTipo = <T extends Bloco['tipo']>(tipo: T) =>
  blocos.filter((b): b is Extract<Bloco, { tipo: T }> => b.tipo === tipo);

describe('sessão 4', () => {
  it('segue os princípios da missão', () => {
    expect(validarSessao(sessao4, idsDoCaso())).toEqual([]);
  });

  it('está na jornada, completa', () => {
    expect(sessaoDaJornada(4)?.conteudo).toBe(sessao4);
    expect(sessao4.continua).toBeUndefined();
    expect(sessao4.encontro).toBe('2026-11-03');
    expect(sessao4.partes.map((p) => p.tipo)).toEqual([
      'conceitos',
      'comparacao',
      'analogias',
      'exemplos',
      'teste',
      'encerramento',
    ]);
  });

  it('cita o encontro de 03/11 em todo bloco com fonte', () => {
    for (const b of blocos.filter((x) => x.fontes.length > 0)) {
      expect(
        b.fontes.map((f) => f.id),
        b.id,
      ).toContain('encontro-2026-11-03');
    }
  });

  it('define o grão primeiro, depois fato, dimensão e hierarquia', () => {
    expect(doTipo('definicao').map((d) => d.termo)).toEqual([
      'Grão',
      'Fato',
      'Dimensão',
      'Hierarquia',
    ]);
  });

  it('a analogia cobre os quatro conceitos e vem antes dos exemplos', () => {
    const [a] = doTipo('analogia');
    expect(a?.conceito).toBe('Hierarquia');
    expect(a?.correspondencias).toHaveLength(4);
  });

  it('os exemplos usam as duas cenas novas', () => {
    expect(doTipo('exemplo').map((e) => e.interacao)).toEqual(['estrela-grao', 'subir-descer']);
  });

  it('os números do texto batem com a estrela', () => {
    const l = linhaDoPedido('PED-0004');
    expect(l.fato.valor).toBe(1280);
    expect(l.fato.quantidade).toBe(4);
    expect(conferirComGold('2026-02').estrela).toBe(2645);
    const [, subir] = doTipo('exemplo');
    expect(subir?.cenarios.at(-1)?.titulo).toContain('R$ 2.645');
  });

  it('o teste tem 10 situações, pelo menos duas por alternativa, e explica as pegadinhas', () => {
    const [quiz] = doTipo('quiz');
    expect(quiz?.situacoes).toHaveLength(10);
    for (let i = 0; i < quiz!.alternativas.length; i++) {
      expect(quiz!.situacoes.filter((s) => s.correta === i).length).toBeGreaterThanOrEqual(2);
    }
    expect(quiz!.situacoes.filter((s) => s.explicacao.startsWith('Pegadinha'))).toHaveLength(2);
  });

  it('termina a jornada sem anunciar uma próxima sessão', () => {
    const [p] = doTipo('paraLevar');
    expect(p?.proxima).toBeUndefined();
  });
});
