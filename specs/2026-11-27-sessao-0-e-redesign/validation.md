# Fase 8 — Sessão 0 na lição e redesign do site · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da sessão 0 na lição, do pedido narrado e do roteiro do apresentador |
| `npm run test:e2e` | Passar todos os arquivos, sem nenhum teste do estudo ou do deck |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

E também:

- `npm run revisao -- /tmp/revisao.md sessao-0 sessao-1` gera o roteiro a partir das lições.
- `grep -rn "estudo\|apresentacao" src/` não encontra links para os modos removidos (só o redirecionamento).

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** as sessões 0 e 1 estão completas no modo lição e todo o site tem a mesma estética.
- **Ponta a ponta:** a lista do grupo 7 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 0.

## Manual

Com `npm run dev`, em `http://localhost:8765/`, no navegador do Windows.

### Sessão 0
- [x] Dá para percorrer a sessão 0 inteira pela lição.
- [x] No caminho do pedido, a animação mostra para onde o PED-0001 vai e o que ele é em cada etapa.
- [x] As três versões do pedido no armazenamento ficam claras.
- [x] No modo projetar, dá para ler do fundo da sala, e a janela do apresentador mostra as notas.

### Site
- [x] A capa parece a capa de um caderno, e a página do caderno, um sumário.
- [x] A capa, o sumário e a lição parecem do mesmo caderno.
- [x] Os endereços antigos (`/sessao-0/estudo`, `/sessao-0/apresentacao`) levam à lição.
- [x] No celular (375 px), a capa e o sumário cabem e se leem.
- [x] Com "reduzir movimento" ligado no Windows, nada se mexe.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 8 está marcada como concluída no `roadmap.md`.
- `phase-8-sessao-0-e-redesign` foi mesclada em `main`.
