import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { sessao3 } from '../../src/content/sessao-3';
import type { Exemplo } from '../../src/content/types';
import { reais } from '../../src/lib/simulacao/areas';
import type { EstadoReprocesso, EstadoTraducao } from '../../src/modes/licao/canonico';
import {
  CAMPOS,
  bronzeDoReprocessoHtml,
  campoEscolhido,
  fichaCanonicaHtml,
  goldDoReprocessoHtml,
  reprocessoEscolhido,
  silverDoReprocessoHtml,
} from '../../src/modes/licao/canonico-pecas';
import { sentencas } from '../../src/modes/licao/exemplos';
import { licoesDaSessao, type PassoLicao } from '../../src/modes/licao/modelo';
import { estadoFinal } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';

const blocos = sessao3.partes.flatMap((p) => p.blocos);
const licoes = licoesDaSessao(sessaoDaJornada(3)!, sessao3, licaoDaAbertura, licaoDoBloco);
const doExemplo = (id: string) => ({
  b: blocos.find((x): x is Exemplo => x.id === id)!,
  l: licoes.find((x) => x.id === id)!,
});

describe.each([
  ['traducao-canonica', 'traducao-canonica'],
  ['separar-corrigir-reprocessar', 'reprocessar'],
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

describe('a tradução para o canônico', () => {
  const { l } = doExemplo('traducao-canonica');
  const fim = (n: number) => estadoFinal(l.passos[n - 1] as PassoLicao<EstadoTraducao>);

  it('mostra os contextos, depois a chave, os campos e a fonte nova', () => {
    expect(fim(1).partes).toEqual(['erp', 'crm']);
    expect(fim(2).partes).toEqual(expect.arrayContaining(['chave', 'canon-chave']));
    expect(fim(3).partes).toEqual(
      expect.arrayContaining(['canon-origens', 'canon-nome', 'canon-regiao']),
    );
    expect(fim(3).selo?.texto).toBe('proposta do exemplo');
    expect(fim(4).partes).toContain('loja');
    expect(fim(4).selo?.tipo).toBe('ok');
  });

  it('a ficha tem a chave normalizada, o nome do ERP e a região do CRM', () => {
    const ficha = fichaCanonicaHtml();
    for (const c of CAMPOS) expect(ficha).toContain(`data-campo-canonico="${c}"`);
    expect(ficha).toContain('DOC0004');
    expect(ficha).toContain('Studio Lúmen');
    expect(ficha).toContain('Centro-Oeste');
    expect(l.palco).toContain('ilustrativa');
  });

  it('o "Experimente" mostra a regra e os valores de cada contexto', () => {
    expect(campoEscolhido('nome')).toMatch(/proposta do exemplo/);
    expect(campoEscolhido('chave')).toContain('doc 0004');
    expect(campoEscolhido('regiao')).toContain('Goiânia');
  });
});

describe('separar, corrigir, reprocessar', () => {
  const { l } = doExemplo('separar-corrigir-reprocessar');
  const fim = (n: number) => estadoFinal(l.passos[n - 1] as PassoLicao<EstadoReprocesso>);

  it('a correção entra pela Bronze antes de a Silver e a Gold mudarem', () => {
    expect(fim(1)).toMatchObject({ reprocessada: false, goldRefeita: false });
    expect(fim(2).partes).toContain('erp');
    expect(fim(3).partes).toContain('bronze-lote3');
    expect(fim(3)).toMatchObject({ reprocessada: false, goldRefeita: false });
    expect(fim(4)).toMatchObject({ reprocessada: true, goldRefeita: false });
    expect(fim(5)).toMatchObject({ reprocessada: true, goldRefeita: true });
    expect(fim(5).selo?.texto).toBe('os totais conferem');
  });

  it('a Bronze guarda o lote 1 com os defeitos e o lote 3 ao lado', () => {
    const h = bronzeDoReprocessoHtml();
    expect(h).toContain('PED-0006,2026-02-30');
    expect(h).toContain('PED-0006,2026-02-28');
    expect(h).toContain('pedidos_2026-03-31_correcao.csv');
  });

  it('a Silver e a Gold usam os números da simulação', () => {
    expect(silverDoReprocessoHtml({})).toContain('posição 8');
    expect(silverDoReprocessoHtml({ correcao: true })).toContain('nenhum');
    expect(goldDoReprocessoHtml({})).toContain(reais(2360));
    expect(goldDoReprocessoHtml({ correcao: true })).toContain(
      `Silver ${reais(2645)} = Gold ${reais(2645)} ✓`,
    );
  });

  it('sem a regra da data, o painel avisa que a data não existe', () => {
    const h = reprocessoEscolhido({ idObrigatorio: true, dataValida: false, correcao: false });
    expect(h).toContain('data que não existe');
    expect(goldDoReprocessoHtml({ dataValida: false })).toContain('PED-0006');
    expect(goldDoReprocessoHtml({ dataValida: false, correcao: true })).not.toContain('⚠');
  });
});
