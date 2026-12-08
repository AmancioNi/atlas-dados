import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { sessao0 } from '../../src/content/sessao-0';
import { sessao1 } from '../../src/content/sessao-1';
import { sessao2 } from '../../src/content/sessao-2';
import { sessao3 } from '../../src/content/sessao-3';
import type { Fluxo, Sessao } from '../../src/content/types';
import type { Comparacao } from '../../src/content/types';
import {
  contarLicoes,
  hashDaPosicao,
  licoesDaSessao,
  posicaoAnterior,
  posicaoDoHash,
  proximaPosicao,
  type PassoLicao,
} from '../../src/modes/licao/modelo';
import { Narrador, estadoFinal, type Ambiente } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';

const licoes = licoesDaSessao(sessaoDaJornada(1)!, sessao1, licaoDaAbertura, licaoDoBloco);
const blocos = sessao1.partes.flatMap((p) => p.blocos);

describe.each([
  [0, sessao0],
  [1, sessao1],
  [2, sessao2],
  [3, sessao3],
] as [number, Sessao][])('lições da sessão %i', (n, sessao) => {
  const ls = licoesDaSessao(sessaoDaJornada(n)!, sessao, licaoDaAbertura, licaoDoBloco);
  const bs = sessao.partes.flatMap((p) => p.blocos);

  it('abre com a abertura e tem uma lição por bloco, na ordem', () => {
    expect(ls[0]!.id).toBe('abertura');
    expect(ls.slice(1).map((l) => l.id)).toEqual(bs.map((b) => b.id));
    expect(new Set(ls.map((l) => l.id)).size).toBe(ls.length);
  });

  it('a contagem da capa e do sumário bate com as lições montadas', () => {
    expect(contarLicoes(sessao)).toBe(ls.length);
  });

  it('toda lição tem ao menos um passo, com título', () => {
    for (const l of ls) {
      expect(l.passos.length, l.id).toBeGreaterThan(0);
      for (const p of l.passos) expect(p.titulo, l.id).toBeTruthy();
    }
  });

  it('a abertura tem um passo por objetivo, depois da apresentação', () => {
    expect(ls[0]!.passos).toHaveLength(1 + sessao.objetivos.length);
  });

  it('toda peça do palco aparece num passo que existe', () => {
    for (const l of ls) {
      for (const m of l.palco.matchAll(/data-(?:de|ate)="(\d+)"/g)) {
        const k = Number(m[1]);
        expect(k, `${l.id}: ${m[0]}`).toBeGreaterThanOrEqual(1);
        expect(k, `${l.id}: ${m[0]}`).toBeLessThanOrEqual(l.passos.length);
      }
    }
  });

  it('o aprofundamento do conteúdo vira o último passo', () => {
    for (const b of bs) {
      if (!b.aprofundamento?.length) continue;
      expect(ls.find((x) => x.id === b.id)!.passos.at(-1)).toMatchObject({
        titulo: 'Para aprofundar',
        frases: b.aprofundamento,
      });
    }
  });
});

describe('mapa da arquitetura (sessão 0)', () => {
  const ls = licoesDaSessao(sessaoDaJornada(0)!, sessao0, licaoDaAbertura, licaoDoBloco);
  const l = ls.find((x) => x.id === 'mapa-da-arquitetura')!;
  const b = sessao0.partes.flatMap((p) => p.blocos).find((x) => x.id === l.id) as Fluxo;

  it('uma etapa por passo, depois as transversais e a conclusão', () => {
    expect(l.passos.map((p) => p.titulo)).toEqual([
      ...b.etapas.map((e) => e.rotulo),
      'Em volta de tudo',
      'Conclusão',
    ]);
    b.etapas.forEach((e, i) => expect(l.passos[i]!.frases[0]).toBe(e.detalhe));
  });

  it('cada etapa acende no seu passo', () => {
    b.etapas.forEach((e, i) =>
      expect(l.palco).toContain(`data-etapa="${e.id}" data-de="${i + 1}" data-acende`),
    );
  });
});

describe('lições da sessão 1', () => {
  it('a comparação tem um passo por linha e um para a conclusão', () => {
    const l = licoes.find((x) => x.id === 'oltp-x-olap')!;
    const b = blocos.find((x) => x.id === 'oltp-x-olap') as Comparacao;
    expect(l.passos.map((p) => p.titulo)).toEqual([...b.linhas.map((x) => x.aspecto), 'Conclusão']);
  });

  it('o quiz tem a instrução, uma situação por passo e o placar', () => {
    const l = licoes.find((x) => x.id === 'quiz-oltp-olap')!;
    expect(l.passos).toHaveLength(1 + 8 + 1);
    expect(l.passos[1]!.extra).toContain('data-alternativa');
    expect(l.passos.at(-1)!.titulo).toBe('Placar');
  });
});

describe('posição na sessão', () => {
  it('avança pelos passos e passa para a próxima lição', () => {
    const ultimo = licoes[0]!.passos.length;
    expect(proximaPosicao(licoes, { licao: 0, passo: 1 })).toEqual({ licao: 0, passo: 2 });
    expect(proximaPosicao(licoes, { licao: 0, passo: ultimo })).toEqual({ licao: 1, passo: 1 });
    const fim = { licao: licoes.length - 1, passo: licoes.at(-1)!.passos.length };
    expect(proximaPosicao(licoes, fim)).toEqual(fim);
  });

  it('volta para o último passo da lição anterior', () => {
    expect(posicaoAnterior(licoes, { licao: 1, passo: 1 })).toEqual({
      licao: 0,
      passo: licoes[0]!.passos.length,
    });
    expect(posicaoAnterior(licoes, { licao: 0, passo: 1 })).toEqual({ licao: 0, passo: 1 });
  });

  it('lê e escreve o endereço #bloco.passo', () => {
    const i = licoes.findIndex((l) => l.id === 'abertura');
    expect(posicaoDoHash('#abertura.2', licoes)).toEqual({ licao: i, passo: 2 });
    expect(posicaoDoHash('#abertura', licoes)).toEqual({ licao: i, passo: 1 });
    // Passo além do fim vai para o último.
    expect(posicaoDoHash('#abertura.99', licoes)!.passo).toBe(licoes[i]!.passos.length);
    expect(posicaoDoHash('#nao-existe.1', licoes)).toBeNull();
    expect(posicaoDoHash('#conteudo', licoes)).toBeNull();
    expect(hashDaPosicao(licoes, { licao: i, passo: 2 })).toBe('#abertura.2');
  });
});

describe('narrador', () => {
  type E = { estoque: number; log: string[] };
  const passo: PassoLicao<E> = {
    titulo: 'Teste',
    frases: ['a', 'b'],
    inicio: { estoque: 32, log: [] },
    roteiro: [
      {
        frase: 0,
        pacote: { caminho: 'seta', rotulo: 'UPDATE', tipo: 'comando' },
        depois: (e) => void (e.estoque = 31),
      },
      { frase: 1, pausa: 100, depois: (e) => void e.log.push('fim') },
    ],
  };

  const ambiente = () => {
    const chamadas: string[] = [];
    const desenhos: E[] = [];
    const amb: Ambiente<E> = {
      esperar: async (_ms, ativo) => {
        if (!ativo()) throw 'interrompido';
      },
      mover: async (p, ativo) => {
        if (!ativo()) throw 'interrompido';
        chamadas.push(`mover ${p.rotulo}`);
      },
      desenhar: (e) => desenhos.push(structuredClone(e)),
      marcarFrase: (i) => chamadas.push(`frase ${i}`),
    };
    return { amb, chamadas, desenhos };
  };

  it('toca os momentos em ordem e muda o estado quando o pacote chega', async () => {
    const { amb, chamadas, desenhos } = ambiente();
    expect(await new Narrador(amb).tocar(passo, false)).toBe('fim');
    expect(chamadas).toEqual(['frase -1', 'frase 0', 'mover UPDATE', 'frase 1', 'frase 2']);
    expect(desenhos.map((d) => d.estoque)).toEqual([32, 31, 31]);
    // O roteiro não altera o estado inicial do passo.
    expect(passo.inicio!.estoque).toBe(32);
  });

  it('com movimento reduzido, desenha direto o estado final', async () => {
    const { amb, chamadas, desenhos } = ambiente();
    await new Narrador(amb).tocar(passo, true);
    expect(chamadas).toEqual(['frase 2']);
    expect(desenhos).toEqual([{ estoque: 31, log: ['fim'] }]);
    expect(estadoFinal(passo)).toEqual({ estoque: 31, log: ['fim'] });
  });

  it('trocar de passo interrompe o roteiro anterior', async () => {
    const { amb, chamadas } = ambiente();
    const n = new Narrador(amb);
    const primeiro = n.tocar(passo, false);
    n.parar();
    expect(await primeiro).toBe('interrompido');
    expect(chamadas).not.toContain('mover UPDATE');
  });
});
