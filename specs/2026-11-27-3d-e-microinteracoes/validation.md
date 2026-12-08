# Fase 9 — 3D e microinterações · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da base 3D |
| `npm run test:e2e` | Passar todos os arquivos, incluindo os das cenas 3D e do cursor |
| `npm run build` | Gerar `dist/` sem erros, com o three.js num pedaço separado |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

E também:

- `node scripts/medir-quadros.mjs` mostra pelo menos 55 quadros por segundo em média em cada cena 3D.
- A capa e as lições sem cena 3D não baixam o three.js (conferido pela lista de requisições no teste de ponta a ponta).

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** os efeitos rodam a 60 fps num notebook comum, têm alternativa estática e estão prontos para reuso.
- **Ponta a ponta:** a lista do grupo 6 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080 nas lições com cena 3D.

## Manual

Com `npm run dev`, em `http://localhost:8765/`, no navegador do Windows.

### Cenas 3D
- [x] A abertura das sessões 0 e 1 mostra o caderno se abrindo até a página da sessão.
- [x] Na sessão 1, o banco da operação vira wireframe e se remonta como o armazenamento analítico, e dá para entender a ideia sem a narração.
- [x] No modo projetar, as cenas se veem bem do fundo da sala.
- [x] As cenas rodam lisas no notebook de apresentar.

### Cursor e microinterações
- [x] O cursor de lápis aparece no site e some nos campos de texto.
- [x] No modo projetar, o laser aparece e dá para a sala acompanhar.
- [x] As microinterações são leves e não atrapalham a leitura.

### Alternativas
- [x] Com "reduzir movimento" ligado no Windows, nada se mexe e as cenas aparecem prontas.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 9 está marcada como concluída no `roadmap.md`.
- `phase-9-3d-e-microinteracoes` foi mesclada em `main`.
