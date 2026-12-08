import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { sessao3 } from '../../src/content/sessao-3';
import type { Definicao, Exemplo } from '../../src/content/types';
import { naSilver, reais, reconciliar } from '../../src/lib/simulacao/areas';
import type { EstadoAreas } from '../../src/modes/licao/areas';
import {
  AREAS,
  MES,
  bronzeHtml,
  cartaoDaArea,
  goldHtml,
  painelHtml,
  silverHtml,
} from '../../src/modes/licao/areas-pecas';
import { sentencas } from '../../src/modes/licao/exemplos';
import { licoesDaSessao, type PassoLicao } from '../../src/modes/licao/modelo';
import { estadoFinal } from '../../src/modes/licao/motor';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';

const blocos = sessao3.partes.flatMap((p) => p.blocos);
const b = blocos.find((x): x is Exemplo => x.id === 'um-pedido-pelas-areas')!;
const l = licoesDaSessao(sessaoDaJornada(3)!, sessao3, licaoDaAbertura, licaoDoBloco).find(
  (x) => x.id === b.id,
)!;
const fim = (passo: number) => estadoFinal(l.passos[passo - 1] as PassoLicao<EstadoAreas>);

describe('um pedido pelas áreas', () => {
  it('tem palco narrado, um passo por cenário e o "Experimente"', () => {
    expect(l.palco).toContain('cena__narrada');
    b.cenarios.forEach((c, i) => {
      expect(l.passos[i]!.titulo).toBe(c.rotulo);
      expect(l.passos[i]!.frases).toEqual([c.titulo, ...sentencas(c.explicacao)]);
    });
    expect(l.passos.at(-1)!.experimente).toBe(true);
    expect(l.palco).toContain('data-interacao="areas-pedido"');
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
      expect(l.passos[i]!.inicio).toEqual(fim(i));
    }
  });

  it('o pedido passa pelas áreas em ordem, e cada uma abre o seu cartão', () => {
    expect(fim(1)).toMatchObject({ atual: 'fontes', cartao: null });
    expect(fim(2)).toMatchObject({ atual: 'bronze', cartao: 'bronze' });
    expect(fim(3)).toMatchObject({ atual: 'silver', cartao: 'silver' });
    expect(fim(4)).toMatchObject({ atual: 'gold', cartao: 'gold' });
    expect(fim(5)).toMatchObject({ atual: 'consumo', cartao: null });
    expect(fim(3).partes).toContain('silver-separados');
    expect(fim(4).selo?.tipo).toBe('ok');
    expect(fim(5).partes).toContain('painel');
  });

  it('o cartão de cada área tem o texto da definição', () => {
    for (const a of AREAS) {
      const d = blocos.find((x): x is Definicao => x.tipo === 'definicao' && x.id === a)!;
      expect(cartaoDaArea(a)).toEqual(
        d.caracteristicas.map((c) => ({ titulo: c.titulo, detalhe: c.detalhe })),
      );
    }
  });

  it('as peças mostram os valores calculados pela simulação', () => {
    expect(bronzeHtml()).toContain('PED-0004,2026-02-03,E-104,P05,4,entregue');
    expect(bronzeHtml()).toContain('doc 0004');
    const separados = naSilver().separados;
    expect(silverHtml()).toContain('DOC0004');
    expect(silverHtml()).toContain(separados[0]!.id);
    const r = reconciliar(MES);
    expect(goldHtml()).toContain(reais(1280));
    expect(goldHtml()).toContain(`Silver ${reais(r.silver)} = Gold ${reais(r.gold)} ✓`);
    expect(painelHtml()).toContain('data-destaque');
  });

  it('a Staging aparece só como bancada opcional, sem ser parada do pedido', () => {
    expect(l.palco).toContain('cena__staging');
    for (const p of l.passos) {
      for (const m of p.roteiro ?? []) expect(m.pacote?.caminho ?? '').not.toMatch(/staging/);
    }
  });
});
