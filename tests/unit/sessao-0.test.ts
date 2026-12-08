import { describe, expect, it } from 'vitest';
import { idsDoCaso } from '../../src/content/caso-vendas';
import { sessao0 } from '../../src/content/sessao-0';
import type { Bloco } from '../../src/content/types';
import { validarSessao } from '../../src/content/validar';

const blocos = sessao0.partes.flatMap((p) => p.blocos);
const doTipo = <T extends Bloco['tipo']>(tipo: T) =>
  blocos.filter((b): b is Extract<Bloco, { tipo: T }> => b.tipo === tipo);

describe('sessão 0', () => {
  it('segue os princípios da missão', () => {
    expect(validarSessao(sessao0, idsDoCaso())).toEqual([]);
  });

  it('tem um quiz de 5 situações', () => {
    expect(doTipo('quiz')[0]?.situacoes).toHaveLength(5);
  });

  it('usa os nomes dos blocos do desenho de arquitetura', () => {
    const mapa = doTipo('fluxo')[0]!;
    expect(mapa.etapas.map((e) => e.rotulo)).toEqual([
      'Origens',
      'Aquisição e Transformação',
      'Armazenamento',
      'AI + Gen AI + ML',
      'Acesso e Disponibilização de Dados',
    ]);
    expect(mapa.transversais.map((t) => t.rotulo)).toEqual([
      'Governança (Orquestração, Catálogos)',
      'Segurança',
    ]);
    expect(mapa.destaque).toBe('armazenamento');
  });

  it('tem as partes na ordem da spec da Fase 4', () => {
    expect(sessao0.partes.map((p) => p.titulo)).toEqual([
      'Conceitos',
      'O armazenamento de perto',
      'Exemplo',
      'Teste',
      'Encerramento',
    ]);
  });

  it('mostra o que entra e o que sai do armazenamento, e a jornada das sessões 1 a 4', () => {
    const [entraSai] = doTipo('contraste');
    expect(entraSai?.lados.map((l) => l.rotulo)).toEqual(['O que entra', 'O que sai']);
    expect(doTipo('jornada')[0]?.itens.map((i) => i.sessao)).toEqual([1, 2, 3, 4]);
  });

  it('o exemplo percorre as etapas do mapa, na ordem', () => {
    const mapa = doTipo('fluxo')[0]!;
    expect(doTipo('exemplo')[0]?.cenarios.map((c) => c.id)).toEqual(mapa.etapas.map((e) => e.id));
  });

  it('o quiz usa os mesmos nomes do mapa', () => {
    const mapa = doTipo('fluxo')[0]!;
    expect(doTipo('quiz')[0]?.alternativas).toEqual(mapa.etapas.map((e) => e.rotulo));
  });
});
