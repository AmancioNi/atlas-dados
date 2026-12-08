import { describe, expect, it } from 'vitest';
import { casoVendas } from '../../src/content/caso-vendas';
import {
  BLOCOS,
  COLUNAS,
  GRUPOS,
  METADADOS,
  SNAPSHOTS,
  descreverTotais,
  disponiveis,
  distribuir,
  gruposLidos,
  juntar,
  lerColunas,
  lerTabela,
  planejarTarefas,
  recompor,
  somarPorSituacao,
  tamanhosDosBlocos,
  unidadesPorProduto,
} from '../../src/lib/simulacao/armazenamento';

const ano = casoVendas.erp.arquivoDoAno;
const [lote1, lote2] = casoVendas.erp.lotes;

describe('HDFS: blocos e cópias', () => {
  it('todos os blocos têm o mesmo tamanho, menos o último', () => {
    expect(tamanhosDosBlocos(512, 128)).toEqual([128, 128, 128, 128]);
    expect(tamanhosDosBlocos(300, 128)).toEqual([128, 128, 44]);
  });

  it('cada bloco fica em máquinas diferentes, tantas quanto as cópias', () => {
    for (const b of BLOCOS) {
      expect(b.maquinas).toHaveLength(ano.copias);
      expect(new Set(b.maquinas).size).toBe(ano.copias);
    }
    expect(distribuir(2, 3, 3)).toEqual([
      [0, 1, 2],
      [1, 2, 0],
    ]);
  });

  it('com qualquer combinação de até 2 máquinas paradas, todo bloco continua disponível', () => {
    const n = ano.maquinas.length;
    for (let a = 0; a < n; a++)
      for (let b = a; b < n; b++)
        expect(disponiveis(new Set([a, b])).every((d) => d.disponivel)).toBe(true);
  });

  it('com 3 máquinas paradas, algum bloco pode sumir', () => {
    const algumaSome = [
      [0, 1, 2],
      [1, 2, 3],
    ].some((p) => disponiveis(new Set(p)).some((d) => !d.disponivel));
    expect(algumaSome).toBe(true);
  });

  it('o NameNode recompõe as cópias sem usar a máquina parada', () => {
    const parada = new Set([1]);
    const novos = recompor(parada);
    for (const b of novos) {
      expect(b.maquinas).toHaveLength(ano.copias);
      expect(b.maquinas).not.toContain(1);
      expect(new Set(b.maquinas).size).toBe(b.maquinas.length);
    }
    // Os blocos que não estavam na máquina parada não mudam.
    BLOCOS.forEach((b, i) => {
      if (!b.maquinas.includes(1)) expect(novos[i]!.maquinas).toEqual(b.maquinas);
    });
  });
});

describe('Spark: tarefas e parciais', () => {
  const tarefas = planejarTarefas();

  it('uma tarefa por bloco, numa máquina que tem o bloco, sem repetir', () => {
    expect(tarefas).toHaveLength(BLOCOS.length);
    tarefas.forEach((t, i) => expect(BLOCOS[i]!.maquinas).toContain(t.maquina));
    expect(new Set(tarefas.map((t) => t.maquina)).size).toBe(tarefas.length);
  });

  it('juntar os parciais dá o mesmo que somar o arquivo inteiro', () => {
    expect(juntar(tarefas.map((t) => t.parcial))).toEqual(somarPorSituacao(casoVendas.erp.pedidos));
  });

  it('os números citados no exemplo são os da amostra', () => {
    expect(descreverTotais(tarefas[0]!.parcial)).toBe('entregue 10');
    expect(descreverTotais(tarefas[3]!.parcial)).toBe('enviado 2 · confirmado 6');
    expect(descreverTotais(juntar(tarefas.map((t) => t.parcial)))).toBe(
      'entregue 24 · enviado 4 · confirmado 6',
    );
  });
});

describe('Parquet: só as colunas da consulta', () => {
  it('o CSV lê o arquivo inteiro, qualquer que seja a consulta', () => {
    const duas = lerColunas(['produto_id', 'quantidade']);
    expect(duas.csv).toBe(duas.total);
    expect(lerColunas(['id']).csv).toBe(duas.total);
  });

  it('o Parquet lê só as colunas pedidas, e com todas lê quase o mesmo que o CSV', () => {
    const duas = lerColunas(['produto_id', 'quantidade']);
    expect(duas.parquet).toBeLessThan(duas.total / 3);
    const todas = lerColunas(COLUNAS);
    // A diferença são as vírgulas e as quebras de linha do CSV.
    expect(todas.total - todas.parquet).toBe(casoVendas.erp.pedidos.length * COLUNAS.length);
  });

  it('os grupos de linhas têm estatísticas que deixam um filtro de abril abrir só o último', () => {
    expect(GRUPOS).toHaveLength(BLOCOS.length);
    expect(gruposLidos('2026-04-01')).toEqual([GRUPOS.at(-1)!.numero]);
    expect(gruposLidos('2026-01-01')).toEqual(GRUPOS.map((g) => g.numero));
  });

  it('a data inválida não entra nas estatísticas', () => {
    const g = GRUPOS.find((x) => x.pedidos.some((p) => p.id === 'PED-0006'))!;
    expect(g.max < '2026-02-30').toBe(true);
  });

  it('a resposta é a mesma, lendo por linha ou por coluna', () => {
    const porGrupo = GRUPOS.map((g) => unidadesPorProduto(g.pedidos));
    const somado: Record<string, number> = {};
    for (const t of porGrupo)
      for (const [k, v] of Object.entries(t)) somado[k] = (somado[k] ?? 0) + v;
    expect(somado).toEqual(unidadesPorProduto(casoVendas.erp.pedidos));
  });
});

describe('Iceberg: a tabela com história', () => {
  it('o snapshot 1 tem o lote 1; o 2, os dois lotes', () => {
    expect(SNAPSHOTS.map((s) => s.pedidos.length)).toEqual([
      lote1!.pedidos.length,
      lote1!.pedidos.length + lote2!.pedidos.length,
    ]);
    expect(SNAPSHOTS[1]!.arquivos).toEqual(expect.arrayContaining(SNAPSHOTS[0]!.arquivos));
  });

  it('a coluna nova muda os metadados sem criar snapshot', () => {
    const [, coluna] = METADADOS;
    expect(coluna!.colunas).toContain('canal_venda');
    expect(coluna!.snapshot).toBe(METADADOS[0]!.snapshot);
  });

  it('a consulta atual tem 7 colunas e o canal vazio nos pedidos do lote 1', () => {
    const { colunas, linhas } = lerTabela();
    expect(colunas).toEqual(lote2!.colunas);
    expect(linhas).toHaveLength(12);
    expect(linhas.slice(0, 9).every((l) => l['canal_venda'] === null)).toBe(true);
    expect(linhas.slice(9).map((l) => l['canal_venda'])).toEqual(['site', 'loja', 'telefone']);
  });

  it('a viagem ao snapshot 1 usa o schema daquele snapshot', () => {
    const { colunas, linhas } = lerTabela(1);
    expect(colunas).toEqual(lote1!.colunas);
    expect(linhas).toHaveLength(9);
    expect(linhas.every((l) => !('canal_venda' in l))).toBe(true);
  });

  it('a data inválida e o id vazio aparecem nulos, como na leitura permissiva', () => {
    const { linhas } = lerTabela(1);
    expect(linhas.find((l) => l['id'] === 'PED-0006')!['data']).toBeNull();
    expect(linhas.filter((l) => l['id'] === null)).toHaveLength(1);
  });
});
