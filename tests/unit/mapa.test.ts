import { describe, expect, it } from 'vitest';
import { mapaDaArquitetura, quebrarLinhas } from '../../src/components/mapa';
import { JORNADA } from '../../src/content/cadernos';
import { ETAPAS_DO_MAPA, ehMapaDaArquitetura, rotulosDoMapa } from '../../src/content/mapa';
import { sessao0 } from '../../src/content/sessao-0';
import { sessao1 } from '../../src/content/sessao-1';
import type { Fluxo } from '../../src/content/types';

const fluxos = (s: typeof sessao0) =>
  s.partes.flatMap((p) => p.blocos).filter((b): b is Fluxo => b.tipo === 'fluxo');

describe('mapa da arquitetura', () => {
  it('tem um rótulo do conteúdo para cada bloco do desenho', () => {
    const rotulos = rotulosDoMapa();
    for (const etapa of ETAPAS_DO_MAPA) expect(rotulos[etapa]).toBeTruthy();
    expect(rotulos.armazenamento).toBe('Armazenamento');
  });

  it('reconhece o fluxo da sessão 0 como o mapa, e o da sessão 1 não', () => {
    expect(fluxos(sessao0).some(ehMapaDaArquitetura)).toBe(true);
    expect(fluxos(sessao1).some(ehMapaDaArquitetura)).toBe(false);
  });

  it('desenha todos os blocos, com nome acessível', () => {
    const svg = mapaDaArquitetura();
    expect(svg).toContain('role="img"');
    expect(svg).toMatch(/aria-label="Mapa da arquitetura de dados/);
    for (const etapa of ETAPAS_DO_MAPA) expect(svg).toContain(`data-etapa="${etapa}"`);
    expect(svg).toContain('>Armazenamento<');
  });

  it('destaca uma etapa e marca as etapas que acendem por passo', () => {
    const svg = mapaDaArquitetura({ destaque: 'armazenamento', passos: { origens: 1 } });
    expect(svg).toMatch(/mapa__bloco--destaque" data-etapa="armazenamento"/);
    expect(svg).toMatch(/data-etapa="origens" data-de="1" data-acende/);
  });

  it('mostra o "você está aqui"', () => {
    expect(mapaDaArquitetura({ aqui: 'armazenamento-meio' })).toContain('Você está aqui');
    expect(mapaDaArquitetura()).not.toContain('Você está aqui');
  });

  it('marca a jornada com links só nas sessões que têm link, e vira um grupo', () => {
    const svg = mapaDaArquitetura({
      jornada: JORNADA.map((s) => ({
        sessao: s.numero,
        lugar: s.lugar,
        rotulo: s.noMapa,
        // A sessão 4 entra sem link, como uma sessão "em breve", para cobrir os dois casos.
        ...(s.conteudo && s.numero !== 4 ? { href: `/sessao-${s.numero}/licao` } : {}),
      })),
    });
    expect(svg).toContain('role="group"');
    expect(svg.match(/<a class="mapa__link"/g)).toHaveLength(4);
    expect(svg).toContain('aria-label="Sessão 1: Por que a análise ganha um lugar próprio"');
    expect(svg).toContain('<title>Sessão 4: A modelagem para o negócio</title>');
  });

  it('usa ids de seta diferentes em cada mapa da página', () => {
    const id = (svg: string) => /id="(mapa-\d+)-ponta"/.exec(svg)?.[1];
    expect(id(mapaDaArquitetura())).not.toBe(id(mapaDaArquitetura()));
  });
});

describe('quebrarLinhas', () => {
  it('quebra sem cortar palavras', () => {
    expect(quebrarLinhas('Acesso e Disponibilização de Dados', 16)).toEqual([
      'Acesso e',
      'Disponibilização',
      'de Dados',
    ]);
  });
});

describe('lugar das sessões no mapa', () => {
  it('cada sessão tem um lugar diferente', () => {
    expect(new Set(JORNADA.map((s) => s.lugar)).size).toBe(JORNADA.length);
  });
});
