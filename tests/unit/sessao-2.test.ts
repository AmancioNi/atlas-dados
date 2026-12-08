import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { casoVendas, idsDoCaso } from '../../src/content/caso-vendas';
import { sessao2 } from '../../src/content/sessao-2';
import type { Bloco } from '../../src/content/types';
import { validarSessao } from '../../src/content/validar';

const blocos = sessao2.partes.flatMap((p) => p.blocos);
const doTipo = <T extends Bloco['tipo']>(tipo: T) =>
  blocos.filter((b): b is Extract<Bloco, { tipo: T }> => b.tipo === tipo);
const exemplo = (id: string) => doTipo('exemplo').find((e) => e.id === id)!;

describe('sessão 2', () => {
  it('segue os princípios da missão', () => {
    expect(validarSessao(sessao2, idsDoCaso())).toEqual([]);
  });

  it('está na jornada, com conteúdo, e completa: sem a nota "continua"', () => {
    expect(sessaoDaJornada(2)?.conteudo).toBe(sessao2);
    expect(sessao2.continua).toBeUndefined();
    expect(sessao2.partes.map((p) => p.tipo)).toEqual([
      'conceitos',
      'comparacao',
      'analogias',
      'exemplos',
      'teste',
      'encerramento',
    ]);
  });

  it('cita o encontro de 20/10 em todo bloco com fonte', () => {
    for (const b of blocos.filter((x) => x.fontes.length > 0)) {
      expect(
        b.fontes.map((f) => f.id),
        b.id,
      ).toContain('encontro-2026-10-20');
    }
  });

  it('define RAW e schema, depois as quatro peças, nessa ordem', () => {
    expect(doTipo('definicao').map((d) => d.termo)).toEqual([
      'RAW',
      'Schema',
      'HDFS',
      'Spark',
      'Parquet',
      'Iceberg',
    ]);
    expect(doTipo('analogia').map((a) => a.conceito)).toEqual(['Schema', 'Iceberg']);
  });

  it('o HDFS usa os padrões do arquivo de um ano', () => {
    const hdfs = doTipo('definicao').find((d) => d.termo === 'HDFS')!;
    const { tamanhoDoBlocoMb, copias } = casoVendas.erp.arquivoDoAno;
    const texto = hdfs.caracteristicas.map((c) => c.detalhe).join(' ');
    expect(texto).toContain(`${tamanhoDoBlocoMb} MB`);
    expect(texto).toContain(`${copias}, por padrão`);
  });

  it('a RAW cita origem, lote e data de ingestão', () => {
    const raw = doTipo('definicao')[0]!;
    const titulos = raw.caracteristicas.map((c) => c.titulo);
    for (const t of ['Origem', 'Lote', 'Data de ingestão']) expect(titulos).toContain(t);
  });

  it('o exercício equilibra as duas respostas', () => {
    const quiz = doTipo('quiz').find((q) => q.exercicio);
    expect(quiz!.exercicio).toBe(true);
    const respostas = quiz!.situacoes.map((s) => s.correta);
    expect(respostas.filter((r) => r === 0)).toHaveLength(respostas.length / 2);
  });

  it('os dois caminhos usam o lote 1 e o defeito de data do caso', () => {
    const b = exemplo('dois-caminhos');
    const [lote1] = casoVendas.erp.lotes;
    expect(b.enunciado).toContain(lote1!.arquivo);
    expect(b.enunciado).toContain(`${lote1!.pedidos.length} pedidos`);
    expect(b.refsCaso).toEqual(['PED-0006']);
    const recusados = lote1!.pedidos.filter((p) => p.id === '' || p.data === '2026-02-30');
    expect(b.cenarios.find((c) => c.id === 'portaria')!.explicacao).toContain(
      `os outros ${lote1!.pedidos.length - recusados.length} entram`,
    );
  });

  it('o campo novo usa o lote 2 e os pedidos que têm canal', () => {
    const b = exemplo('campo-novo');
    const [, lote2] = casoVendas.erp.lotes;
    expect(b.enunciado).toContain(lote2!.arquivo);
    expect(b.refsCaso).toEqual(lote2!.pedidos.map((p) => p.id));
    expect(b.cenarios.map((c) => c.id)).toEqual([
      'lote-2-chega',
      'portaria-para',
      'gaveta-aceita',
      'leitura-antiga',
      'leitura-nova',
    ]);
  });

  it('os quatro exemplos novos seguem o arquivo de um ano, com 5 passos cada', () => {
    const { arquivo, tamanhoMb, blocos } = casoVendas.erp.arquivoDoAno;
    const hdfs = exemplo('blocos-e-copias');
    expect(hdfs.enunciado).toContain(arquivo);
    expect(hdfs.enunciado).toContain(`${tamanhoMb} MB`);
    expect(hdfs.cenarios.find((c) => c.id === 'blocos')!.explicacao).toContain(
      `${blocos.length} blocos`,
    );
    for (const id of [
      'blocos-e-copias',
      'tarefas-em-paralelo',
      'so-as-colunas',
      'tabela-com-historia',
    ])
      expect(exemplo(id).cenarios, id).toHaveLength(5);
  });

  it('o Iceberg volta ao canal_venda e ao lote 1', () => {
    const b = exemplo('tabela-com-historia');
    const [lote1] = casoVendas.erp.lotes;
    expect(b.enunciado).toContain('canal_venda');
    expect(b.cenarios[0]!.explicacao).toContain(`${lote1!.pedidos.length} pedidos`);
  });

  it('o teste cobre a sessão inteira: cada peça é a resposta de ao menos uma situação', () => {
    const teste = sessao2.partes.find((p) => p.tipo === 'teste')!;
    const [quiz] = teste.blocos.filter((b) => b.tipo === 'quiz');
    expect(quiz!.alternativas).toEqual(['RAW', 'HDFS', 'Spark', 'Parquet', 'Iceberg']);
    const respostas = new Set(quiz!.situacoes.map((s) => s.correta));
    expect(respostas.size).toBe(quiz!.alternativas.length);
    expect(quiz!.situacoes.length).toBeGreaterThanOrEqual(8);
    expect(
      quiz!.situacoes.filter((s) => s.explicacao.startsWith('Pegadinha')).length,
    ).toBeGreaterThanOrEqual(2);
  });

  it('o encerramento anuncia a sessão 3', () => {
    const [levar] = doTipo('paraLevar');
    expect(levar!.proxima).toMatch(/sessão 3/);
    expect(doTipo('cuidado')).toHaveLength(1);
  });
});
