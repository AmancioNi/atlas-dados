import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

function cor(nome: string): string {
  const m = new RegExp(`--${nome}:\\s*(#[0-9a-fA-F]{6})\\s*;`).exec(css);
  if (!m?.[1]) throw new Error(`Token --${nome} não encontrado em tokens.css`);
  return m[1];
}

/** Luminância relativa, como na WCAG 2. */
function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (claro + 0.05) / (escuro + 0.05);
}

describe('contraste das cores', () => {
  const fundos = ['papel', 'papel-2', 'papel-capa', 'papel-folha', 'postit'];

  for (const texto of [
    'tinta',
    'tinta-suave',
    'lilas-tinta',
    'folha-tinta',
    'margem-tinta',
    'roxo',
  ]) {
    it(`--${texto} tem 4,5:1 sobre os fundos de papel`, () => {
      for (const fundo of fundos) {
        expect(contraste(cor(texto), cor(fundo))).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it('o papel tem 4,5:1 sobre a tinta (link "Pular para o conteúdo")', () => {
    expect(contraste(cor('papel'), cor('tinta'))).toBeGreaterThanOrEqual(4.5);
  });

  it('o foco tem 3:1 sobre os fundos de papel', () => {
    for (const fundo of fundos) {
      expect(contraste(cor('foco'), cor(fundo))).toBeGreaterThanOrEqual(3);
    }
  });

  it('calcula o contraste como a WCAG', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });
});
