/**
 * O roteiro do apresentador em Markdown, gerado a partir das lições: cada
 * lição com as notas do bloco e cada passo com o que a folha diz. É o que
 * `npm run revisao` grava, para revisar o conteúdo e ensaiar a sessão.
 */
import type { SessaoDaJornada } from '../../content/cadernos';
import { FONTES, type FonteId } from '../../content/fontes';
import type { Bloco, Quiz, Sessao } from '../../content/types';
import { textoPuro } from '../../lib/texto';
import type { Licao } from './modelo';

const lista = (itens: string[]) => itens.map((i) => `- ${textoPuro(i)}`);

/** O gabarito do quiz: a lição mostra as alternativas, mas a resposta fica no palco. */
function gabarito(b: Quiz): string[] {
  return [
    '**Gabarito**',
    '',
    ...b.situacoes.map(
      (s, i) =>
        `${i + 1}. ${textoPuro(s.texto)} → **${b.alternativas[s.correta]}**. ${textoPuro(s.explicacao)}`,
    ),
  ];
}

function licaoEmMarkdown(l: Licao, n: number, bloco: Bloco | undefined): string[] {
  const md = [`### ${n}. ${textoPuro(l.titulo)}`, '', `_${l.parte} · ${l.etiqueta}_`, ''];
  if (l.selo) md.push(`> ${l.selo}`, '');
  if (l.enunciado) md.push(textoPuro(l.enunciado), '');
  if (l.notas) md.push(`🗒️ **Notas:** ${textoPuro(l.notas)}`, '');
  l.passos.forEach((p, i) => {
    md.push(`**Passo ${i + 1} · ${textoPuro(p.titulo)}**`, '', ...lista(p.frases));
    if (p.nota) md.push(`- ✎ _${textoPuro(p.nota)}_`);
    if (p.pergunta) md.push(`- ❓ ${textoPuro(p.pergunta)}`);
    if (p.experimente) md.push('- 🖐️ A turma experimenta no palco.');
    md.push('');
  });
  if (bloco?.tipo === 'quiz') md.push(...gabarito(bloco), '');
  if (l.fontes.length) {
    md.push(
      `Fontes: ${l.fontes
        .map((f) => `${FONTES[f.id as FonteId]?.titulo ?? f.id}${f.trecho ? ` (${f.trecho})` : ''}`)
        .join('; ')}`,
      '',
    );
  }
  return md;
}

export function roteiroEmMarkdown(s: SessaoDaJornada, sessao: Sessao, licoes: Licao[]): string[] {
  const blocos = sessao.partes.flatMap((p) => p.blocos);
  return [
    '---',
    '',
    `## Sessão ${s.numero} — ${textoPuro(sessao.titulo)}`,
    '',
    `Encontro: ${sessao.encontro} · Duração sugerida: ${sessao.duracaoMin} min · ${licoes.length} lições`,
    '',
    ...licoes.flatMap((l, i) =>
      licaoEmMarkdown(
        l,
        i + 1,
        blocos.find((b) => b.id === l.id),
      ),
    ),
  ];
}
