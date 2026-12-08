import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FONTES, type Fonte } from '../../src/content/fontes';

const fontesMd = readFileSync('specs/fontes.md', 'utf8');
const entradas = Object.entries(FONTES) as [string, Fonte][];

describe('registro de fontes', () => {
  it.each(entradas)('%s aparece em specs/fontes.md', (_id, fonte) => {
    expect(fontesMd).toContain(fonte.emFontesMd);
  });

  it.each(entradas.filter(([, f]) => f.tipo === 'web'))('%s tem link https://', (_id, fonte) => {
    expect(fonte.url).toMatch(/^https:\/\//);
  });

  it.each(entradas.filter(([, f]) => f.arquivo))('o arquivo de %s existe', (_id, fonte) => {
    expect(existsSync(fonte.arquivo!)).toBe(true);
  });

  it('não repete títulos', () => {
    const titulos = entradas.map(([, f]) => f.titulo);
    expect(new Set(titulos).size).toBe(titulos.length);
  });
});
