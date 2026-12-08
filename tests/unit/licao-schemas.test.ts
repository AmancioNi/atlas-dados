import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { casoVendas } from '../../src/content/caso-vendas';
import { sessao2 } from '../../src/content/sessao-2';
import type { Exemplo } from '../../src/content/types';
import {
  SCHEMA_ANTIGO,
  SCHEMA_NOVO,
  carregarNaTabela,
  lerDaRaw,
} from '../../src/lib/simulacao/schemas';
import { sentencas } from '../../src/modes/licao/exemplos';
import { licoesDaSessao, type Licao, type PassoLicao } from '../../src/modes/licao/modelo';
import { estadoFinal } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';
import { quandoIngerido, type EstadoSchemas } from '../../src/modes/licao/schemas';

const [lote1, lote2] = casoVendas.erp.lotes;
const licoes = licoesDaSessao(sessaoDaJornada(2)!, sessao2, licaoDaAbertura, licaoDoBloco);
const licao = (id: string) => licoes.find((l) => l.id === id)!;
const exemplo = (id: string) =>
  sessao2.partes.flatMap((p) => p.blocos).find((b): b is Exemplo => b.id === id)!;
const fim = (l: Licao, passo: number) =>
  estadoFinal(l.passos[passo - 1] as PassoLicao<EstadoSchemas>);

describe('schema-on-write e schema-on-read (simulação)', () => {
  it('a tabela grava 7 linhas do lote 1 e recusa o PED-0006 e o pedido sem ID', () => {
    const c = carregarNaTabela(lote1!);
    expect(c.gravados).toHaveLength(7);
    expect(c.recusados.map((r) => [r.pedido.id, r.motivo])).toEqual([
      ['PED-0006', 'data inválida'],
      ['', 'chave vazia'],
    ]);
    expect(c.parada).toEqual([]);
  });

  it('o lote 2 para a carga inteira, por causa de canal_venda', () => {
    const c = carregarNaTabela(lote2!);
    expect(c.parada).toEqual(['canal_venda']);
    expect(c.gravados).toEqual([]);
  });

  it('a RAW lê todas as linhas; o campo ruim vira vazio', () => {
    const lidas = lerDaRaw(lote1!, SCHEMA_ANTIGO);
    expect(lidas).toHaveLength(lote1!.pedidos.length);
    expect(lidas.find((l) => l.id === 'PED-0006')!.data).toBeNull();
    expect(lidas.filter((l) => l.id === null)).toHaveLength(1);
    expect(lidas.every((l) => !('canal' in l))).toBe(true);
  });

  it('com o schema novo, o lote 1 vem sem canal e o lote 2, com', () => {
    expect(lerDaRaw(lote1!, SCHEMA_NOVO).every((l) => l.canal === null)).toBe(true);
    expect(lerDaRaw(lote2!, SCHEMA_NOVO).map((l) => l.canal)).toEqual(['site', 'loja', 'telefone']);
  });

  it('escreve a data de ingestão como na folha', () => {
    expect(quandoIngerido(lote1!)).toBe('01/04/2026, 3h');
  });
});

describe.each(['dois-caminhos', 'campo-novo'])('cena %s', (id) => {
  const l = licao(id);
  const b = exemplo(id);

  it('um passo por cenário, com as frases do conteúdo', () => {
    b.cenarios.forEach((c, i) => {
      expect(l.passos[i]!.titulo).toBe(c.rotulo);
      expect(l.passos[i]!.frases).toEqual([c.titulo, ...sentencas(c.explicacao)]);
    });
  });

  it('cada momento aponta para uma frase e uma seta que existem', () => {
    for (const p of l.passos) {
      for (const m of p.roteiro ?? []) {
        expect(m.frase).toBeLessThan(p.frases.length);
        if (m.pacote) expect(l.palco).toContain(`id="${m.pacote.caminho}"`);
      }
    }
  });

  it('cada passo começa onde o anterior terminou', () => {
    for (let i = 1; i < b.cenarios.length; i++) {
      expect(l.passos[i]!.inicio).toEqual(fim(l, i));
    }
  });
});

describe('os dois caminhos', () => {
  const l = licao('dois-caminhos');

  it('termina com a conclusão, sem "Experimente"', () => {
    expect(l.passos).toHaveLength(exemplo('dois-caminhos').cenarios.length + 1);
    expect(l.passos.at(-1)!.frases).toEqual([exemplo('dois-caminhos').conclusao]);
    expect(l.passos.some((p) => p.experimente)).toBe(false);
  });

  it('a portaria grava as 7 linhas boas e anota as recusadas', () => {
    const e = fim(l, 2);
    expect(e.tabela).toEqual(carregarNaTabela(lote1!).gravados.map((p) => p.id));
    expect(e.aviso).toContain('PED-0006 (data inválida)');
    expect(e.aviso).toContain('sem ID (chave vazia)');
    expect(e.gaveta).toEqual([]);
  });

  it('a RAW guarda o lote 1, e a leitura mostra a data do PED-0006 vazia', () => {
    expect(fim(l, 3).gaveta).toEqual([1]);
    const c = fim(l, 4).consulta!;
    expect(c.colunas).toBe(6);
    expect(c.linhas.find((x) => x.id === 'PED-0006')!.data).toBeNull();
    expect(c.de).toBe(lote1!.pedidos.length);
  });
});

describe('o campo novo', () => {
  const l = licao('campo-novo');

  it('termina em "Experimente"', () => {
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.palco).toContain('data-interacao="schema-campo-novo"');
  });

  it('a carga para na tabela, e a RAW guarda os dois lotes', () => {
    expect(fim(l, 2).selo?.texto).toBe('carga parada');
    expect(fim(l, 2).aviso).toContain('canal_venda');
    expect(fim(l, 3).gaveta).toEqual([1, 2]);
  });

  it('a leitura antiga não vê o canal; a nova vê, menos no lote 1', () => {
    const antiga = fim(l, 4).consulta!;
    expect(antiga.colunas).toBe(6);
    expect(antiga.linhas.every((x) => x.canal === undefined)).toBe(true);
    const nova = fim(l, 5).consulta!;
    expect(nova.colunas).toBe(7);
    expect(nova.linhas.map((x) => x.canal)).toEqual([null, 'site', 'loja', 'telefone']);
  });
});
