# Fase 12 — Sessão 3: as áreas lógicas · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da sessão 3, da lógica das áreas e da cena narrada |
| `npm run test:e2e` | Passar todos os arquivos, incluindo `sessao-3.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

Também é preciso que `npm run revisao -- /tmp/revisao.md sessao-3` gere o roteiro da sessão 3.

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** as áreas estão completas no modo lição e no modo projetar, com o PED-0004 acompanhado de ponta a ponta.
- **Ponta a ponta:** a lista do grupo 7 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 3.
- **Fontes:** toda fonte citada pela sessão 3 está em `fontes.ts` e em `specs/fontes.md`.

## Manual

Com `npm run dev`, em `http://localhost:8765/`, no navegador do Windows.

### Conteúdo
- [x] Depois da lição, dá para dizer o objetivo de cada área em uma palavra: preservar, validar e integrar, preparar para análise.
- [x] Fica claro por que a Staging não é sinônimo de Bronze.
- [x] O painel de ODS, EDW e data marts não parece um fluxo obrigatório.
- [x] Cada área mostra o que fica armazenado, a regra de qualidade, quem consome e a aplicação, como no desenho do time.
- [x] As afirmações técnicas batem com as fontes citadas.

### Cena
- [x] Dá para acompanhar o PED-0004 do ERP ao painel sem se perder.
- [x] Na Silver, fica claro como o Studio Lúmen do ERP e o Studio Lumen do CRM viram o mesmo cliente.
- [x] Na Gold, o total de fevereiro do Centro-Oeste e a conferência com a Silver fazem sentido.
- [x] No "Experimente", cada área mostra o pedido guardado de um jeito diferente.

### Site
- [x] A sessão 3 aparece no sumário, com a nota "continua".
- [x] No modo projetar, dá para ler do fundo da sala, e a janela do apresentador mostra as notas.
- [x] No celular (375 px), a lição cabe e se lê.
- [x] Com "reduzir movimento" ligado no Windows, nada se mexe.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 12 está marcada como concluída no `roadmap.md`.
- `phase-12-sessao-3-areas-logicas` foi mesclada em `main`.
