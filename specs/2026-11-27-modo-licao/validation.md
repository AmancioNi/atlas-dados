# Fase 7 — Modo lição: motor e sessão 1 · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os do motor da lição e os dos roteiros, conferidos com a simulação e com o conteúdo |
| `npm run test:e2e` | Passar todos os arquivos, incluindo `licao.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** a sessão 1 inteira está na lição, com os exemplos narrados e o modo projetar, e a sessão 0 continua funcionando como antes.
- **Ponta a ponta:** a lista do grupo 6 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo.

## Manual

Com `npm run dev`, em `http://localhost:8765/sessao-1/licao`, no navegador do Windows.

### Estudando sozinho
- [ ] Dá para percorrer a sessão 1 inteira só pela lição, sem sentir falta da leitura corrida.
- [ ] Em cada exemplo, a animação explica o passo: dá para entender o que mudou e por quê, olhando o palco e a frase destacada.
- [ ] "Experimente" deixa explorar livremente depois da narração.
- [ ] O visual parece o caderno do Atlas e não lembra o site de referência.
- [ ] No celular (375 px), o palco e a folha cabem e se leem.
- [ ] Com "reduzir movimento" ligado no Windows, os passos aparecem prontos e nada se mexe.

### Em sala
- [ ] No modo projetar, dá para ler do fundo da sala.
- [ ] A janela do apresentador acompanha a lição e mostra as notas.
- [ ] Pausar e "de novo" funcionam bem para explicar ao vivo.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 7 está marcada como concluída no `roadmap.md`.
- `phase-7-modo-licao` foi mesclada em `main`.
