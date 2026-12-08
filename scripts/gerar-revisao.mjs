// Gera o roteiro do apresentador em Markdown, a partir das lições das sessões.
// Uso: npm run revisao -- <arquivo-de-saída> <slug> [<slug> ...]
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const [saida, ...slugs] = process.argv.slice(2);
if (!saida || slugs.length === 0) {
  console.error('Uso: npm run revisao -- <arquivo-de-saída> sessao-0 sessao-1');
  process.exit(1);
}

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { sessaoDaJornada } = await vite.ssrLoadModule('/src/content/cadernos.ts');
  const { licoesDaSessao } = await vite.ssrLoadModule('/src/modes/licao/modelo.ts');
  const { licaoDaAbertura, licaoDoBloco } = await vite.ssrLoadModule('/src/modes/licao/palcos.ts');
  const { roteiroEmMarkdown } = await vite.ssrLoadModule('/src/modes/licao/roteiro.ts');
  const linhas = [
    '# Roteiro do apresentador',
    '',
    `Gerado por \`npm run revisao\` em ${new Date().toISOString().slice(0, 10)}, a partir das lições. Não edite à mão: corrija em \`src/content/\` e gere de novo.`,
    '',
  ];

  for (const slug of slugs) {
    const numero = Number(/^sessao-(\d+)$/.exec(slug)?.[1] ?? NaN);
    const s = sessaoDaJornada(numero);
    if (!s?.conteudo) throw new Error(`Nenhuma sessão com conteúdo para "${slug}".`);
    const licoes = licoesDaSessao(s, s.conteudo, licaoDaAbertura, licaoDoBloco);
    linhas.push(...roteiroEmMarkdown(s, s.conteudo, licoes), '');
  }

  writeFileSync(saida, linhas.join('\n'));
  console.log(`Roteiro gravado em ${saida}`);
} finally {
  await vite.close();
}
