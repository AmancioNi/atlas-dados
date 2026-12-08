import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { sessao0 } from '../../src/content/sessao-0';
import { sessao1 } from '../../src/content/sessao-1';
import type { Quiz, Sessao } from '../../src/content/types';
import { textoPuro } from '../../src/lib/texto';
import { licoesDaSessao } from '../../src/modes/licao/modelo';
import { licaoDaAbertura, licaoDoBloco } from '../../src/modes/licao/palcos';
import { roteiroEmMarkdown } from '../../src/modes/licao/roteiro';

describe.each([
  [0, sessao0],
  [1, sessao1],
] as [number, Sessao][])('roteiro do apresentador da sessão %i', (n, sessao) => {
  const s = sessaoDaJornada(n)!;
  const licoes = licoesDaSessao(s, sessao, licaoDaAbertura, licaoDoBloco);
  const md = roteiroEmMarkdown(s, sessao, licoes).join('\n');

  it('tem cada lição, em ordem, com todos os passos', () => {
    let desde = 0;
    licoes.forEach((l, i) => {
      const titulo = `### ${i + 1}. ${textoPuro(l.titulo)}`;
      const onde = md.indexOf(titulo, desde);
      expect(onde, titulo).toBeGreaterThanOrEqual(desde);
      desde = onde;
      l.passos.forEach((p, j) =>
        expect(md).toContain(`**Passo ${j + 1} · ${textoPuro(p.titulo)}**`),
      );
    });
  });

  it('tem as frases da folha e as notas do apresentador', () => {
    for (const l of licoes) {
      for (const p of l.passos) for (const f of p.frases) expect(md).toContain(textoPuro(f));
      if (l.notas) expect(md).toContain(textoPuro(l.notas));
    }
  });

  it('o quiz traz o gabarito', () => {
    const quizzes = sessao.partes
      .flatMap((p) => p.blocos)
      .filter((b): b is Quiz => b.tipo === 'quiz');
    for (const q of quizzes)
      for (const sit of q.situacoes) expect(md).toContain(`→ **${q.alternativas[sit.correta]}**`);
  });
});
