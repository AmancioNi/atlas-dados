# Fase 13 — Sessão 3: modelo canônico, DDD e teste · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh completo` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da sessão 3 completa, do lote de correção, da tradução canônica, do reprocessamento e das cenas |
| `npm run test:e2e` | Passar todos os arquivos, incluindo `sessao-3.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

E também:

- `npm run revisao -- /tmp/revisao.md sessao-3` gera o roteiro da sessão 3 completa.

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** a sessão 3 está completa de ponta a ponta, no modo lição e no modo projetar, sem a nota "continua".
- **Ponta a ponta:** a lista do grupo 7 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo.
- **Fontes:** toda fonte citada está em `fontes.ts` e em `specs/fontes.md`.

## Manual

Com `npm run dev`, em `http://localhost:8765/`, no navegador do Windows.

### Conteúdo
- [x] Fica claro por que "cliente" não quer dizer a mesma coisa no ERP e no CRM.
- [x] Fica claro o que o modelo canônico resolve e onde ele vive (na Silver).
- [x] A comparação ponto a ponto × canônico convence com as contas do padrão.
- [x] As afirmações técnicas batem com as fontes citadas, e o que é proposta do exemplo está avisado.

### Cenas
- [x] Na tradução, dá para ver de onde vem cada campo do Cliente canônico.
- [x] No reprocessamento, fica claro que nada é corrigido na Silver nem apagado da Bronze.
- [x] O total de fevereiro muda com a correção e continua conferindo.
- [x] Nos dois "Experimente", cada escolha mostra um resultado que faz sentido.

### Teste e encerramento
- [x] O teste final tem respostas defensáveis, e as pegadinhas são explicadas.
- [x] O "Para levar" resume as duas metades e anuncia a sessão 4.

### Site
- [x] A sessão 3 aparece completa no sumário, sem a nota "continua".
- [x] No modo projetar, dá para ler do fundo da sala.
- [x] No celular (375 px), a lição cabe e se lê.
- [x] Com "reduzir movimento" ligado no Windows, nada se mexe.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 13 está marcada como concluída no `roadmap.md`.
- `phase-13-sessao-3-canonico-ddd-e-teste` foi mesclada em `main`.
