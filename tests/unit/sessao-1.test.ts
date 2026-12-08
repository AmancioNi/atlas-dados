import { describe, expect, it } from 'vitest';
import { idsDoCaso } from '../../src/content/caso-vendas';
import { sessao1 } from '../../src/content/sessao-1';
import type { Bloco } from '../../src/content/types';
import { validarSessao } from '../../src/content/validar';

const blocos = sessao1.partes.flatMap((p) => p.blocos);
const doTipo = <T extends Bloco['tipo']>(tipo: T) =>
  blocos.filter((b): b is Extract<Bloco, { tipo: T }> => b.tipo === tipo);

describe('sessão 1', () => {
  it('segue os princípios da missão', () => {
    expect(validarSessao(sessao1, idsDoCaso())).toEqual([]);
  });

  it('tem um quiz final de 8 situações OLTP ou OLAP', () => {
    const quiz = doTipo('quiz').find((q) => q.id === 'quiz-oltp-olap')!;
    expect(quiz.alternativas).toEqual(['OLTP', 'OLAP']);
    expect(quiz.situacoes).toHaveLength(8);
  });

  it('pratica "Operar ou analisar?" logo depois das definições, sem repetir o quiz final', () => {
    const conceitos = sessao1.partes[0]!.blocos.map((b) => b.id);
    expect(conceitos.indexOf('operar-ou-analisar')).toBe(conceitos.indexOf('olap') + 1);
    const [exercicio, final] = ['operar-ou-analisar', 'quiz-oltp-olap'].map((id) =>
      doTipo('quiz').find((q) => q.id === id)!,
    );
    expect(exercicio!.situacoes).toHaveLength(6);
    const respostas = exercicio!.situacoes.map((s) => s.correta);
    expect(respostas.filter((r) => r === 0)).toHaveLength(3);
    const textosFinais = new Set(final!.situacoes.map((s) => s.texto));
    for (const s of exercicio!.situacoes) expect(textosFinais.has(s.texto)).toBe(false);
  });

  it('dá três motivos para separar e termina no mapa', () => {
    const fluxo = doTipo('fluxo').find((f) => f.id === 'por-que-separar')!;
    expect(fluxo.motivos).toHaveLength(3);
    expect(fluxo.noMapa).toEqual(['origens', 'aquisicao-transformacao', 'armazenamento']);
    expect(fluxo.conclusao).toContain('A análise ganha um armazenamento próprio.');
  });

  it('define OLTP, OLAP, Data Warehouse e ACID', () => {
    expect(doTipo('definicao').map((d) => d.termo)).toEqual([
      'OLTP',
      'OLAP',
      'Data Warehouse',
      'ACID',
    ]);
  });

  it('conta a padaria para OLTP e a biblioteca para OLAP', () => {
    expect(doTipo('analogia').map((a) => [a.id, a.conceito])).toEqual([
      ['analogia-padaria', 'OLTP'],
      ['analogia-biblioteca', 'OLAP'],
    ]);
  });

  it('marca como ilustrativos os exemplos com tempos', () => {
    const porId = Object.fromEntries(doTipo('exemplo').map((e) => [e.id, e.ilustrativo]));
    expect(porId['volume']).toBe(true);
    expect(porId['horario-de-pico']).toBe(true);
  });

  it('usa o último item em estoque do caso de vendas', () => {
    const ultimo = doTipo('exemplo').find((e) => e.interacao === 'oltp-ultimo-item');
    expect(ultimo?.refsCaso).toContain('P06');
  });

  it('não menciona o caso antigo (matrícula, escola, Ana)', () => {
    const texto = JSON.stringify(sessao1).toLowerCase();
    for (const termo of [/matrícula/, /escola/, /\bana\b/, /aluno/]) {
      expect(texto).not.toMatch(termo);
    }
  });
});
