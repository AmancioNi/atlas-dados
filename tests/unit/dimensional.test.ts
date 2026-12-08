import { describe, expect, it } from 'vitest';
import { naSilver } from '../../src/lib/simulacao/areas';
import {
  GRAOS,
  NIVEIS_DA_PERGUNTA,
  NIVEIS_DETALHADOS,
  NIVEIS_DO_MES,
  agregar,
  conferirComGold,
  linhaDoPedido,
  montarEstrela,
  totalDe,
  trocarGrao,
  type Niveis,
} from '../../src/lib/simulacao/dimensional';

const estrela = montarEstrela();

describe('a estrela de vendas', () => {
  it('tem uma linha na fato por pedido válido da Silver reprocessada', () => {
    const validos = naSilver({ correcao: true }).validos;
    expect(estrela.fato).toHaveLength(validos.length);
    expect(new Set(estrela.fato.map((f) => f.pedido)).size).toBe(validos.length);
    expect(estrela.fato.map((f) => f.pedido)).toContain('PED-0006');
    expect(estrela.fato.map((f) => f.pedido)).toContain('PED-0008');
  });

  it('liga cada linha da fato a chaves que existem nas três dimensões', () => {
    for (const f of estrela.fato) {
      expect(estrela.data.some((d) => d.sk === f.skData)).toBe(true);
      expect(estrela.produto.some((d) => d.sk === f.skProduto)).toBe(true);
      expect(estrela.cliente.some((d) => d.sk === f.skCliente)).toBe(true);
    }
  });

  it('numera as chaves substitutas a partir de 1, sem repetir', () => {
    for (const dim of [estrela.data, estrela.produto, estrela.cliente]) {
      expect(dim.map((d) => d.sk)).toEqual(dim.map((_, i) => i + 1));
    }
  });

  it('tem as dimensões menores que a fato', () => {
    expect(estrela.produto.length).toBeLessThan(estrela.fato.length);
    expect(estrela.cliente).toHaveLength(5);
  });

  it('mostra o PED-0004 com os atributos das três dimensões', () => {
    const l = linhaDoPedido('PED-0004');
    expect(l.fato).toMatchObject({ quantidade: 4, valor: 1280 });
    expect(l.data).toMatchObject({ dia: '2026-02-03', mes: '2026-02', ano: '2026' });
    expect(l.produto).toMatchObject({ produto: 'Headset', categoria: 'Áudio e vídeo' });
    expect(l.cliente).toMatchObject({
      chave: 'DOC0004',
      cliente: 'Studio Lúmen',
      cidade: 'Goiânia',
      regiao: 'Centro-Oeste',
    });
  });
});

describe('subir nas hierarquias', () => {
  const total = totalDe(estrela.fato);
  const combinacoes: Niveis[] = [];
  for (const tempo of ['dia', 'mes', 'ano'] as const)
    for (const produto of ['produto', 'categoria', 'todos'] as const)
      for (const local of ['cidade', 'regiao', 'todos'] as const)
        combinacoes.push({ tempo, produto, local });

  it('não muda o total, em nenhuma combinação de níveis', () => {
    for (const n of combinacoes) expect(totalDe(agregar(n)), JSON.stringify(n)).toBe(total);
  });

  it('junta linhas: o nível mais agregado nunca tem mais linhas', () => {
    expect(agregar(NIVEIS_DETALHADOS)).toHaveLength(estrela.fato.length);
    expect(agregar(NIVEIS_DA_PERGUNTA).length).toBeLessThan(estrela.fato.length);
    expect(agregar({ tempo: 'ano', produto: 'categoria', local: 'regiao' }).length).toBeLessThan(
      agregar(NIVEIS_DA_PERGUNTA).length,
    );
  });

  it('só pelo mês, sobra uma linha por mês', () => {
    const meses = new Set(estrela.data.map((d) => d.mes));
    expect(agregar(NIVEIS_DO_MES)).toHaveLength(meses.size);
  });

  it('confere com a Gold da sessão 3 em cada mês', () => {
    const meses = [...new Set(estrela.data.map((d) => d.mes))];
    for (const mes of meses) expect(conferirComGold(mes).bate, mes).toBe(true);
    expect(conferirComGold('2026-02')).toMatchObject({ estrela: 2645, gold: 2645 });
  });
});

describe('trocar o grão', () => {
  it('um grão mais grosso tem menos linhas', () => {
    const [pedido, mesProduto, mes] = GRAOS.map((g) => trocarGrao(g).linhas);
    expect(pedido).toBe(estrela.fato.length);
    expect(mesProduto).toBeLessThan(pedido!);
    expect(mes).toBeLessThan(mesProduto!);
  });

  it('o grão do pedido responde a tudo; o do mês, só por mês', () => {
    expect(trocarGrao('pedido').respostas.every((r) => r.responde)).toBe(true);
    const mes = trocarGrao('mes').respostas.filter((r) => r.responde);
    expect(mes.map((r) => r.pergunta.id)).toEqual(['mes']);
    const mp = trocarGrao('mes-produto').respostas;
    expect(mp.find((r) => r.pergunta.id === 'dia')?.responde).toBe(false);
    expect(mp.find((r) => r.pergunta.id === 'categoria')?.responde).toBe(true);
  });
});
