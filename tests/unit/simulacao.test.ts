import { describe, expect, it } from 'vitest';
import { casoVendas } from '../../src/content/caso-vendas';
import { sessao1 } from '../../src/content/sessao-1';
import type { Exemplo } from '../../src/content/types';
import {
  avancar,
  formatar,
  novaDisputa,
  podeAvancar,
  terminou,
  vendidas,
  type EstadoDisputa,
  type Estrategia,
  type Quem,
} from '../../src/lib/simulacao/concorrencia';
import {
  PICO,
  VOLUMES,
  formatarLinhas,
  formatarTempo,
  linhasLidas,
  linhasPorExtenso,
  proporcaoLog,
} from '../../src/lib/simulacao/consultas';
import {
  cair,
  coerente,
  commit,
  executar,
  novaTransacao,
  rollback,
  visaoDaSessao,
  visaoDasOutras,
} from '../../src/lib/simulacao/transacao';

const exemplo = (id: string) =>
  sessao1.partes.flatMap((p) => p.blocos).find((b): b is Exemplo => b.id === id)!;
const cenario = (exemploId: string, id: string) =>
  exemplo(exemploId).cenarios.find((c) => c.id === id)!;

describe('transação do pedido', () => {
  it('antes do COMMIT, só a sessão do vendedor vê as mudanças', () => {
    let e = executar(executar(novaTransacao(), 'insert'), 'update');
    expect(visaoDaSessao(e)).toEqual({ pedidoGravado: true, estoque: 31 });
    expect(visaoDasOutras(e)).toEqual({ pedidoGravado: false, estoque: 32 });

    e = commit(e);
    expect(visaoDasOutras(e)).toEqual({ pedidoGravado: true, estoque: 31 });
    // O título do cenário do conteúdo diz o mesmo.
    expect(cenario('transacao-do-pedido', 'depois-do-commit').titulo).toContain('estoque em 31');
  });

  it('segue a ordem INSERT, UPDATE', () => {
    const e = executar(novaTransacao(), 'update');
    expect(e.executados).toEqual([]);
  });

  it('o ROLLBACK desfaz o que não foi confirmado', () => {
    const e = rollback(executar(executar(novaTransacao(), 'insert'), 'update'));
    expect(visaoDaSessao(e)).toEqual({ pedidoGravado: false, estoque: 32 });
    expect(e.executados).toEqual([]);
  });
});

describe('queda no meio', () => {
  it('com cada comando confirmado sozinho, o banco volta inconsistente', () => {
    const e = cair(executar(novaTransacao('sozinho'), 'insert'));
    expect(e.confirmado).toEqual({ pedidoGravado: true, estoque: 32 });
    expect(coerente(e.confirmado)).toBe(false);
    expect(cenario('queda-no-meio', 'sem-transacao').titulo).toBe('Inconsistente');
  });

  it('numa transação, nada acontece', () => {
    const e = cair(executar(novaTransacao('transacao'), 'insert'));
    expect(e.confirmado).toEqual({ pedidoGravado: false, estoque: 32 });
    expect(coerente(e.confirmado)).toBe(true);
    expect(cenario('queda-no-meio', 'com-transacao').titulo).toBe('Nada aconteceu');
  });
});

describe('a última webcam', () => {
  const rodar = (estrategia: Estrategia, ordem: Quem[]): EstadoDisputa =>
    ordem.reduce((e, q) => avancar(e, q), novaDisputa(estrategia));

  it('lendo antes de gravar, as duas vendem e o estoque fica em −1', () => {
    const e = rodar('ler-depois-gravar', ['loja', 'site', 'loja', 'site']);
    expect(terminou(e)).toBe(true);
    expect(e.estoque).toBe(-1);
    expect(vendidas(e)).toBe(2);
    expect(cenario('ultimo-item', 'ler-depois-gravar').titulo).toContain(formatar(e.estoque));
    // O registro repete os passos do conteúdo.
    expect(e.registro).toEqual(
      cenario('ultimo-item', 'ler-depois-gravar').passos!.map((p) => p.replace(/`/g, '')),
    );
  });

  it('lendo antes de gravar, mas em sequência, dá certo por sorte', () => {
    const e = rodar('ler-depois-gravar', ['loja', 'loja', 'site']);
    expect(terminou(e)).toBe(true);
    expect(e.estoque).toBe(0);
    expect(e.sessoes.site.semEstoque).toBe(true);
  });

  it('gravando com a condição, a segunda espera e não vende o que não existe', () => {
    let e = rodar('gravar-com-condicao', ['loja', 'site']);
    expect(e.sessoes.site.esperando).toBe(true);
    expect(podeAvancar(e, 'site')).toBe(false);
    e = avancar(e, 'loja');
    expect(terminou(e)).toBe(true);
    expect(e.estoque).toBe(0);
    expect(vendidas(e)).toBe(1);
    expect(cenario('ultimo-item', 'gravar-com-condicao').titulo).toContain(
      `estoque ${formatar(e.estoque)}`,
    );
    expect(e.registro).toEqual(
      cenario('ultimo-item', 'gravar-com-condicao').passos!.map((p) => p.replace(/`/g, '')),
    );
  });

  it('gravando com a condição, qualquer ordem termina em 0', () => {
    for (const ordem of [
      ['loja', 'loja', 'site'],
      ['site', 'site', 'loja'],
      ['site', 'loja', 'site'],
    ] as Quem[][]) {
      const e = rodar('gravar-com-condicao', ordem);
      expect(terminou(e)).toBe(true);
      expect(e.estoque).toBe(0);
    }
  });
});

describe('consultas, volume e pico', () => {
  const pedidos = [...casoVendas.erp.pedidos];

  it('a consulta do vendedor lê 1 linha; a da diretoria, todas', () => {
    expect(linhasLidas('pontual', pedidos)).toEqual([0]);
    expect(linhasLidas('analitica', pedidos)).toHaveLength(12);
  });

  it('os volumes batem com os títulos do conteúdo', () => {
    for (const v of VOLUMES) {
      const titulo = cenario('volume', v.id).titulo;
      expect(titulo).toContain(`OLAP: ${linhasPorExtenso(v.pedidos)}`);
      if (v.msOlap) expect(titulo).toContain(formatarTempo(v.msOlap));
    }
    expect(VOLUMES.map((v) => v.id)).toEqual(exemplo('volume').cenarios.map((c) => c.id));
  });

  it('os tempos do pico batem com os títulos do conteúdo', () => {
    for (const c of exemplo('horario-de-pico').cenarios) {
      expect(c.titulo).toContain(formatarTempo(PICO[c.id]!));
    }
  });

  it('formata números e tempos em português', () => {
    expect(formatarLinhas(12_000)).toBe('12 mil');
    expect(formatarLinhas(1_200_000)).toBe('1,2 milhão');
    expect(formatarLinhas(12_000_000)).toBe('12 milhões');
    expect(formatarTempo(900)).toBe('900 ms');
    expect(formatarTempo(500)).toBe('0,5 s');
    expect(proporcaoLog(12_000_000, 12_000_000)).toBe(1);
    expect(proporcaoLog(1, 12_000_000)).toBeGreaterThan(0);
  });
});
