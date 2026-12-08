# Fase 14 — Sessão 4: modelagem dimensional · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh completo` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da sessão 4, da estrela de vendas e das cenas |
| `npm run test:e2e` | Passar todos os arquivos, incluindo `sessao-4.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

Além disso, `npm run revisao -- /tmp/revisao.md sessao-4` gera o roteiro da sessão 4.

## Manual

Com `npm run dev`, em `http://localhost:8765/`.

### Conteúdo
- [x] Fica claro por que o grão vem primeiro.
- [x] Fica clara a diferença entre medida e dimensão, e por que o preço médio não se soma.
- [x] As hierarquias aparecem com os exemplos do caso: dia → mês → ano, produto → categoria, cidade → região.
- [x] As afirmações técnicas batem com as fontes citadas.

### Cenas
- [x] Na estrela, dá para ver o PED-0004 virar uma linha da fato com três chaves.
- [x] Trocar o grão mostra as perguntas que se perdem.
- [x] Subir nas hierarquias não muda o total, e fevereiro confere com a sessão 3.

### Site
- [x] A sessão 4 aparece no sumário com link, e o caderno 2 fica completo.
- [x] No modo projetar, dá para ler do fundo da sala.
- [x] No celular (375 px), a lição cabe e se lê.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 14 está marcada como concluída no `roadmap.md`.
- A branch `phase-14-sessao-4-modelagem-dimensional` foi mesclada em `main`.
