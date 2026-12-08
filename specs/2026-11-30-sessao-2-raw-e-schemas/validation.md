# Fase 10 — Sessão 2: RAW e schemas · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da sessão 2, dos lotes de pedidos e das duas cenas narradas |
| `npm run test:e2e` | Passar todos os arquivos, incluindo `sessao-2.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

E também:

- `npm run revisao -- /tmp/revisao.md sessao-2` gera o roteiro da sessão 2 a partir das lições.

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** a primeira metade da sessão 2 está completa no modo lição e no modo projetar.
- **Ponta a ponta:** a lista do grupo 7 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 2.
- **Fontes:** toda fonte citada pela sessão 2 está em `fontes.ts` e em `specs/fontes.md`.

## Manual

Com `npm run dev`, em `http://localhost:8765/`, no navegador do Windows.

### Conteúdo
- [x] Depois da lição, dá para explicar a diferença entre schema-on-write e schema-on-read e por que guardar o dado bruto.
- [x] A RAW fica clara: o dado como chegou, com origem, lote e data de ingestão.
- [x] As afirmações técnicas batem com as fontes citadas.

### Cenas
- [x] Nos dois caminhos, fica claro em que momento o erro do PED-0006 aparece em cada abordagem.
- [x] No campo novo, fica claro por que a carga para na portaria e não para na gaveta, e por que o lote 1 aparece sem `canal_venda`.
- [x] No "Experimente", escolher o caminho e o lote mostra um resultado que faz sentido.

### Site
- [x] O caderno 2 aparece na capa e no sumário com a sessão 2, e a nota "continua" se lê.
- [x] No modo projetar, dá para ler do fundo da sala, e a janela do apresentador mostra as notas.
- [x] No celular (375 px), a lição cabe e se lê.
- [x] Com "reduzir movimento" ligado no Windows, nada se mexe.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 10 está marcada como concluída no `roadmap.md`.
- `phase-10-sessao-2-raw-e-schemas` foi mesclada em `main`.
