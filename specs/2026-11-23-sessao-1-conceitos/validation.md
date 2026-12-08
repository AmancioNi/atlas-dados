# Fase 5 — Sessão 1: conceitos de OLTP × OLAP · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os passos da comparação, os motivos do fluxo e as regras novas de `validar` |
| `npm run test:e2e` | Passar `casca.spec.ts`, `apresentacao.spec.ts`, `sessao-0.spec.ts` e `sessao-1.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** a parte conceitual da sessão 1 completa nos dois modos.
- **Ponta a ponta:** a lista do grupo 4 de [plan.md](plan.md).
- **Nenhum slide transborda** em 1280 × 720 e 1920 × 1080, em nenhum passo.

## Manual

Com `npm run dev`, em `http://localhost:8765`, no navegador do Windows.

### Apresentação da sessão 1
- [ ] A tabela OLTP × OLAP revela uma linha por seta, sem pular, e a conclusão vem por último.
- [ ] "Por que separar" mostra os três motivos um a um e termina no mapa, com a passagem das origens ao armazenamento acesa e legível projetada.
- [ ] O exercício "Operar ou analisar?" mostra a situação e só no passo seguinte a resposta.
- [ ] As notas dos slides novos ajudam a conduzir a aula.

### Estudo da sessão 1
- [ ] A parte conceitual se estuda sozinha: definições, tabela, motivos e mapa, com fontes.
- [ ] O exercício diz se acertou, explica e mostra o placar.
- [ ] No celular (375 px), a tabela, o mapa e o exercício cabem e se leem.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 5 está marcada como concluída no `roadmap.md`.
- `phase-5-sessao-1-conceitos` foi mesclada em `main`.
