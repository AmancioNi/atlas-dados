import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { sessao0 } from '../../src/content/sessao-0';
import { sessao1 } from '../../src/content/sessao-1';
import type { Exemplo } from '../../src/content/types';
import { formatar } from '../../src/lib/simulacao/concorrencia';
import { PICO, VOLUMES } from '../../src/lib/simulacao/consultas';
import { coerente, visaoDaSessao, visaoDasOutras } from '../../src/lib/simulacao/transacao';
import {
  ETAPAS_DO_CAMINHO,
  dadosDoCaminho,
  fichasDoCaminho,
  type EstadoCaminho,
  type EstadoConsultas,
  type EstadoPico,
  type EstadoQueda,
  type EstadoTransacaoNaCena,
  type EstadoVolume,
  type EstadoWebcam,
} from '../../src/modes/licao/exemplos';
import { licoesDaSessao, type Licao, type PassoLicao } from '../../src/modes/licao/modelo';
import { estadoFinal } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';

const licoes = licoesDaSessao(sessaoDaJornada(1)!, sessao1, licaoDaAbertura, licaoDoBloco);
const licao = (id: string) => licoes.find((l) => l.id === id)!;
const exemplo = (id: string) =>
  sessao1.partes.flatMap((p) => p.blocos).find((b): b is Exemplo => b.id === id)!;
const fim = <E>(l: Licao, passo: number) => estadoFinal(l.passos[passo - 1] as PassoLicao<E>);
const EXEMPLOS = [
  'transacao-do-pedido',
  'queda-no-meio',
  'ultimo-item',
  'duas-consultas',
  'volume',
  'horario-de-pico',
];

describe('roteiros dos exemplos', () => {
  it('todo exemplo da sessão 1 é narrado e termina em "Experimente"', () => {
    for (const id of EXEMPLOS) {
      const l = licao(id);
      expect(l.cena, id).toBeDefined();
      const narrados = l.passos.slice(0, -1);
      expect(
        narrados.every((p) => p.roteiro?.length),
        id,
      ).toBe(true);
      expect(l.passos.at(-1)!.experimente, id).toBe(true);
      expect(l.palco, id).toContain('data-interacao=');
    }
  });

  it('cada momento aponta para uma frase da folha e para uma seta da cena', () => {
    for (const id of EXEMPLOS) {
      const l = licao(id);
      for (const p of l.passos) {
        for (const m of p.roteiro ?? []) {
          expect(m.frase, `${id}: ${p.titulo}`).toBeLessThan(p.frases.length);
          if (m.pacote)
            expect(l.palco, `${id}: ${m.pacote.caminho}`).toContain(`id="${m.pacote.caminho}"`);
        }
      }
    }
  });

  it('os exemplos ilustrativos têm o selo e o aviso', () => {
    for (const id of ['volume', 'horario-de-pico']) {
      expect(licao(id).selo).toBe('Números ilustrativos');
      expect(licao(id).palco).toContain('Tempos ilustrativos');
    }
    expect(licao('transacao-do-pedido').selo).toBeUndefined();
  });
});

describe('transação do pedido', () => {
  const l = licao('transacao-do-pedido');

  it('cada cenário termina com a explicação do conteúdo', () => {
    const b = exemplo('transacao-do-pedido');
    expect(l.passos[1]!.frases.at(-1)).toBe(b.cenarios[0]!.explicacao);
    expect(l.passos[2]!.frases.at(-1)).toBe(b.cenarios[1]!.explicacao);
  });

  it('antes do COMMIT, o vendedor vê 31 e os outros, 32', () => {
    const e = fim<EstadoTransacaoNaCena>(l, 2);
    expect(visaoDaSessao(e.tx)).toEqual({ pedidoGravado: true, estoque: 31 });
    expect(visaoDasOutras(e.tx)).toEqual({ pedidoGravado: false, estoque: 32 });
    expect(l.passos[1]!.nota).toBe('Nada está garantido ainda');
  });

  it('depois do COMMIT, todos veem 31', () => {
    expect(visaoDasOutras(fim<EstadoTransacaoNaCena>(l, 3).tx)).toEqual({
      pedidoGravado: true,
      estoque: 31,
    });
  });

  it('o ROLLBACK volta tudo a 32', () => {
    const e = fim<EstadoTransacaoNaCena>(l, 4);
    expect(visaoDaSessao(e.tx)).toEqual({ pedidoGravado: false, estoque: 32 });
    expect(e.ficha.slice(0, 2)).toEqual(['desfeito', 'desfeito']);
  });
});

describe('queda no meio', () => {
  const l = licao('queda-no-meio');

  it('sozinho fica inconsistente; numa transação, nada acontece', () => {
    const sozinho = fim<EstadoQueda>(l, 1);
    expect(coerente(sozinho.tx.confirmado)).toBe(false);
    expect(sozinho.selo?.tipo).toBe('problema');
    const transacao = fim<EstadoQueda>(l, 2);
    expect(coerente(transacao.tx.confirmado)).toBe(true);
    expect(transacao.tx.confirmado.pedidoGravado).toBe(false);
  });
});

describe('a última webcam', () => {
  const l = licao('ultimo-item');
  const b = exemplo('ultimo-item');

  it('as frases são os passos de cada cenário do conteúdo', () => {
    // Os passos do cenário e, no fim, a explicação do conteúdo.
    for (const i of [0, 1]) {
      const c = b.cenarios[i]!;
      expect(l.passos[i]!.frases).toEqual([...c.passos!, c.explicacao]);
    }
  });

  it('ler e depois gravar chega a −1; com a condição, a 0', () => {
    const errado = fim<EstadoWebcam>(l, 1);
    expect(errado.d.estoque).toBe(-1);
    expect(b.cenarios[0]!.titulo).toContain(formatar(errado.d.estoque));
    // O registro da simulação é exatamente o que a folha diz.
    expect(errado.d.registro).toEqual(b.cenarios[0]!.passos!.map((p) => p.replace(/`/g, '')));
    const certo = fim<EstadoWebcam>(l, 2);
    expect(certo.d.estoque).toBe(0);
    expect(certo.d.registro).toEqual(b.cenarios[1]!.passos!.map((p) => p.replace(/`/g, '')));
  });

  it('cada frase é destacada na ordem', () => {
    for (const p of l.passos.slice(0, 2)) {
      const frases = p.roteiro!.map((m) => m.frase);
      expect(frases).toEqual([...frases].sort((a, z) => a - z));
      expect(new Set(frases).size).toBe(p.frases.length);
    }
  });
});

describe('consultas, volume e pico', () => {
  it('a consulta do vendedor lê 1 linha; a da diretoria, as 12', () => {
    const l = licao('duas-consultas');
    expect(fim<EstadoConsultas>(l, 1).lidas).toEqual([0]);
    expect(fim<EstadoConsultas>(l, 2).lidas).toHaveLength(12);
  });

  it('cada passo do volume termina no seu volume, na ordem do conteúdo', () => {
    const l = licao('volume');
    VOLUMES.forEach((v, i) => {
      expect(fim<EstadoVolume>(l, i + 1).indice).toBe(i);
      expect(l.passos[i]!.frases[0]).toBe(exemplo('volume').cenarios[i]!.titulo);
      expect(v.id).toBe(exemplo('volume').cenarios[i]!.id);
    });
  });

  it('cada passo da Black Friday termina no seu cenário', () => {
    const l = licao('horario-de-pico');
    exemplo('horario-de-pico').cenarios.forEach((c, i) => {
      expect(fim<EstadoPico>(l, i + 1).cenario).toBe(c.id);
      expect(PICO[c.id]).toBeDefined();
    });
  });
});

describe('o caminho do pedido (sessão 0)', () => {
  const l = licoesDaSessao(sessaoDaJornada(0)!, sessao0, licaoDaAbertura, licaoDoBloco).find(
    (x) => x.id === 'caminho-do-pedido',
  )!;
  const b = sessao0.partes.flatMap((p) => p.blocos).find((x): x is Exemplo => x.id === l.id)!;

  it('um passo por etapa do conteúdo, na ordem, e o "Experimente" no fim', () => {
    expect(b.cenarios.map((c) => c.id)).toEqual([...ETAPAS_DO_CAMINHO]);
    expect(l.passos).toHaveLength(ETAPAS_DO_CAMINHO.length + 1);
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.cena).toBeDefined();
  });

  it('as frases são o título e a explicação de cada cenário', () => {
    b.cenarios.forEach((c, i) => {
      const [titulo, ...resto] = l.passos[i]!.frases;
      expect(titulo).toBe(c.titulo);
      expect(resto.join(' ')).toBe(c.explicacao);
    });
  });

  it('cada momento aponta para uma frase e para uma seta que existem', () => {
    for (const p of l.passos.slice(0, -1)) {
      expect(p.roteiro?.length).toBeGreaterThan(0);
      for (const m of p.roteiro!) {
        expect(m.frase).toBeLessThan(p.frases.length);
        if (m.pacote) expect(l.palco).toContain(`id="${m.pacote.caminho}"`);
      }
    }
  });

  it('o pedido acende cada etapa e termina no painel, com as três versões no armazenamento', () => {
    ETAPAS_DO_CAMINHO.forEach((etapa, i) => {
      const e = fim<EstadoCaminho>(l, i + 1);
      expect(e.atual).toBe(etapa);
      expect(e.vistas).toEqual(ETAPAS_DO_CAMINHO.slice(0, i + 1));
    });
    expect(fim<EstadoCaminho>(l, 3).pecas).toEqual(['erp', 'crm', 'chegou', 'validado', 'total']);
    const ultimo = fim<EstadoCaminho>(l, 5);
    expect(ultimo.pecas).toContain('previsao');
    expect(ultimo.pecas.at(-1)).toBe('painel');
  });

  it('a previsão volta do modelo para o armazenamento', () => {
    const volta = l.passos[3]!.roteiro!.find((m) => m.pacote?.volta);
    expect(volta?.pacote?.caminho).toBe('p-modelo');
  });

  it('os códigos vêm do caso de vendas', () => {
    const { pedido, clienteErp, clienteCrm, produto } = dadosDoCaminho();
    expect([pedido.id, clienteErp.id, clienteCrm.id, produto.id]).toEqual(b.refsCaso!);
    const fichas = Object.values(fichasDoCaminho()).join(' ');
    for (const ref of b.refsCaso!) expect(fichas).toContain(ref);
  });
});
