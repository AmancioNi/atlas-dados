import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { sessao4 } from '../../src/content/sessao-4';
import type { Exemplo } from '../../src/content/types';
import {
  NIVEIS_DA_PERGUNTA,
  NIVEIS_DO_MES,
  agregar,
  totalDe,
} from '../../src/lib/simulacao/dimensional';
import type { EstadoEstrela, EstadoSubida } from '../../src/modes/licao/estrela';
import {
  agregadoHtml,
  conferenciaHtml,
  dimensaoHtml,
  fatoHtml,
  fatoListaHtml,
  graoEscolhido,
  graoHtml,
  niveisEscolhidos,
} from '../../src/modes/licao/estrela-pecas';
import { sentencas } from '../../src/modes/licao/exemplos';
import { licoesDaSessao, type PassoLicao } from '../../src/modes/licao/modelo';
import { estadoFinal } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';
import { reais } from '../../src/lib/simulacao/areas';

const blocos = sessao4.partes.flatMap((p) => p.blocos);
const licoes = licoesDaSessao(sessaoDaJornada(4)!, sessao4, licaoDaAbertura, licaoDoBloco);
const doExemplo = (id: string) => ({
  b: blocos.find((x): x is Exemplo => x.id === id)!,
  l: licoes.find((x) => x.id === id)!,
});

describe.each([
  ['estrela-de-vendas', 'estrela-grao'],
  ['vendas-por-mes-produto-regiao', 'subir-descer'],
])('a cena %s', (id, interacao) => {
  const { b, l } = doExemplo(id);

  it('tem palco narrado, um passo por cenário e o "Experimente"', () => {
    expect(l.palco).toContain('cena__narrada');
    b.cenarios.forEach((c, i) => {
      expect(l.passos[i]!.titulo).toBe(c.rotulo);
      expect(l.passos[i]!.frases).toEqual([c.titulo, ...sentencas(c.explicacao)]);
    });
    expect(l.passos).toHaveLength(b.cenarios.length + 1);
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.palco).toContain(`data-interacao="${interacao}"`);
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
      expect(l.passos[i]!.inicio).toEqual(estadoFinal(l.passos[i - 1]!));
    }
  });
});

describe('a estrela de vendas', () => {
  const { l } = doExemplo('estrela-de-vendas');
  const fim = (n: number) => estadoFinal(l.passos[n - 1] as PassoLicao<EstadoEstrela>);

  it('mostra o grão, as dimensões, a fato e as hierarquias, nessa ordem', () => {
    expect(fim(1).partes).toEqual(['grao']);
    expect(fim(2).partes).toEqual(expect.arrayContaining(['data', 'produto', 'cliente']));
    expect(fim(2).partes).not.toContain('fato');
    expect(fim(3).partes).toEqual(expect.arrayContaining(['fato', 'chaves', 'medidas']));
    expect(fim(4).partes).toEqual(
      expect.arrayContaining(['hier-data', 'hier-produto', 'hier-cliente']),
    );
  });

  it('as peças mostram o PED-0004 e as hierarquias do caso', () => {
    expect(graoHtml()).toContain('1 linha da fato = 1 pedido');
    expect(graoHtml()).toContain('PED-0004');
    expect(fatoHtml()).toContain('R$ 1.280');
    expect(fatoHtml()).toContain('sk_cliente');
    expect(dimensaoHtml('data')).toContain('dia → mês → ano');
    expect(dimensaoHtml('produto')).toContain('Áudio e vídeo');
    expect(dimensaoHtml('cliente')).toContain('cidade → região');
  });

  it('o "Experimente" do grão risca as perguntas que se perdem', () => {
    expect(graoEscolhido('pedido')).not.toContain('data-nao');
    expect(graoEscolhido('mes')).toContain('4 linhas');
    expect(graoEscolhido('mes').match(/data-nao/g)).toHaveLength(4);
  });
});

describe('a subida nas hierarquias', () => {
  const { l } = doExemplo('vendas-por-mes-produto-regiao');
  const fim = (n: number) => estadoFinal(l.passos[n - 1] as PassoLicao<EstadoSubida>);

  it('sobe para o mês, desce para categoria e região, e confere', () => {
    expect(fim(1).niveis).toBeNull();
    expect(fim(2).niveis).toEqual(NIVEIS_DO_MES);
    expect(fim(3).niveis).toEqual(NIVEIS_DA_PERGUNTA);
    expect(fim(4).conferir).toBe(true);
  });

  it('as tabelas vêm da estrela, e o total não muda', () => {
    const total = reais(totalDe(agregar(NIVEIS_DO_MES)));
    expect(fatoListaHtml()).toContain('12 linhas');
    expect(agregadoHtml(NIVEIS_DO_MES)).toContain(total);
    expect(agregadoHtml(NIVEIS_DA_PERGUNTA)).toContain(total);
    expect(agregadoHtml(NIVEIS_DA_PERGUNTA, '2026-02')).toContain('data-realce');
    expect(conferenciaHtml()).toContain('estrela R$ 2.645 = Gold R$ 2.645 ✓');
  });

  it('no nível "tudo", a coluna sai da tabela', () => {
    expect(agregadoHtml(NIVEIS_DO_MES)).not.toContain('<th>tudo</th>');
    expect(niveisEscolhidos(NIVEIS_DA_PERGUNTA)).toContain('<th>região</th>');
  });
});
