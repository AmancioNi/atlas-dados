import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { casoVendas } from '../../src/content/caso-vendas';
import { sessao2 } from '../../src/content/sessao-2';
import type { Exemplo } from '../../src/content/types';
import { BLOCOS, GRUPOS, recompor } from '../../src/lib/simulacao/armazenamento';
import {
  DESDE,
  trechoDaConsulta,
  type EstadoHdfs,
  type EstadoIceberg,
  type EstadoParquet,
  type EstadoSpark,
} from '../../src/modes/licao/armazenamento';
import { sentencas } from '../../src/modes/licao/exemplos';
import { licoesDaSessao, type Licao, type PassoLicao } from '../../src/modes/licao/modelo';
import { estadoFinal } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';

const [lote1] = casoVendas.erp.lotes;
const licoes = licoesDaSessao(sessaoDaJornada(2)!, sessao2, licaoDaAbertura, licaoDoBloco);
const licao = (id: string) => licoes.find((l) => l.id === id)!;
const exemplo = (id: string) =>
  sessao2.partes.flatMap((p) => p.blocos).find((b): b is Exemplo => b.id === id)!;
const fim = <E>(l: Licao, passo: number) => estadoFinal(l.passos[passo - 1] as PassoLicao<E>);

const CENAS = ['blocos-e-copias', 'tarefas-em-paralelo', 'so-as-colunas', 'tabela-com-historia'];

describe.each(CENAS)('cena %s', (id) => {
  const l = licao(id);
  const b = exemplo(id);

  it('tem palco narrado (não a versão em cenários)', () => {
    expect(l.palco).toContain('cena__narrada');
  });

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

describe('blocos e cópias (HDFS)', () => {
  const l = licao('blocos-e-copias');

  it('começa com o arquivo inteiro numa máquina e depois o divide em blocos', () => {
    expect(fim<EstadoHdfs>(l, 1).inteiroEm).toBe(0);
    expect(fim<EstadoHdfs>(l, 2).arquivo).toBe('blocos');
    expect(fim<EstadoHdfs>(l, 2).inteiroEm).toBeNull();
  });

  it('as cópias e o mapa seguem a distribuição da simulação', () => {
    expect(fim<EstadoHdfs>(l, 3).lugares).toEqual(BLOCOS.map((b) => b.maquinas));
    expect(fim<EstadoHdfs>(l, 4).mapa).toBe(true);
  });

  it('com a máquina 2 parada, cada bloco volta a ter 3 cópias, sem ela', () => {
    const e = fim<EstadoHdfs>(l, 5);
    expect(e.paradas).toEqual([1]);
    expect(e.lugares).toEqual(recompor(new Set([1])).map((b) => b.maquinas));
    expect(e.lugares.every((m) => m.length === 3 && !m.includes(1))).toBe(true);
    expect(e.novas.length).toBeGreaterThan(0);
  });

  it('termina em "Experimente"', () => {
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.palco).toContain('data-interacao="hdfs-blocos"');
  });
});

describe('tarefas em paralelo (Spark)', () => {
  const l = licao('tarefas-em-paralelo');

  it('cada tarefa chega à sua máquina, e os parciais se juntam no fim', () => {
    expect(fim<EstadoSpark>(l, 2).rodando).toEqual([0, 1, 2, 3]);
    expect(fim<EstadoSpark>(l, 3).parciais).toBe(true);
    const e = fim<EstadoSpark>(l, 4);
    expect(e.juntados).toBe(4);
    expect(e.final).toBe(true);
  });

  it('termina com a conclusão, sem "Experimente"', () => {
    const b = exemplo('tarefas-em-paralelo');
    expect(l.passos).toHaveLength(b.cenarios.length + 1);
    expect(l.passos.at(-1)!.frases).toEqual([b.conclusao]);
    expect(l.passos.some((p) => p.experimente)).toBe(false);
  });
});

describe('só as colunas (Parquet)', () => {
  const l = licao('so-as-colunas');

  it('o CSV lê tudo antes, o Parquet só depois dos metadados', () => {
    expect(fim<EstadoParquet>(l, 2).csvLido).toBe(true);
    expect(fim<EstadoParquet>(l, 2).parquetLido).toBe(false);
    const e = fim<EstadoParquet>(l, 3);
    expect(e.metadados).toBe(true);
    expect(e.parquetLido).toBe(true);
  });

  it('o filtro de abril abre um grupo só, como dizem as estatísticas', () => {
    const e = fim<EstadoParquet>(l, 4);
    expect(e.consulta).toBe('filtro');
    expect(e.pulados).toBe(true);
    expect(e.selo?.texto).toBe(`${GRUPOS.filter((g) => g.max >= DESDE).length} grupo de 4`);
  });

  it('a resposta aparece no fim, e o passo final é "Experimente"', () => {
    expect(fim<EstadoParquet>(l, 5).resposta).toBe(true);
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.palco).toContain('data-interacao="parquet-colunas"');
  });
});

describe('a tabela com história (Iceberg)', () => {
  const l = licao('tabela-com-historia');

  it('a coluna nova cria os metadados v2 sem arquivo novo; o lote 2, o v3', () => {
    const v2 = fim<EstadoIceberg>(l, 2);
    expect([v2.versoes, v2.atual, v2.arquivos]).toEqual([2, 2, 1]);
    const v3 = fim<EstadoIceberg>(l, 3);
    expect([v3.versoes, v3.atual, v3.arquivos]).toEqual([3, 3, 2]);
  });

  it('a consulta atual mostra o canal vazio no lote 1; a viagem, o snapshot 1', () => {
    expect(fim<EstadoIceberg>(l, 4).consulta).toEqual({});
    const atual = trechoDaConsulta();
    expect(atual.colunas).toContain('canal_venda');
    expect(atual.linhas[0]!['canal_venda']).toBeNull();
    expect(fim<EstadoIceberg>(l, 5).consulta).toEqual({ snapshot: 1 });
    const antes = trechoDaConsulta(1);
    expect(antes.colunas).not.toContain('canal_venda');
    expect(antes.de).toBe(lote1!.pedidos.length);
  });

  it('termina em "Experimente"', () => {
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.palco).toContain('data-interacao="iceberg-snapshots"');
  });
});
