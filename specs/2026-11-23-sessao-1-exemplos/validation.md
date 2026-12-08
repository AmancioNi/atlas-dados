# Fase 6 — Sessão 1: exemplos · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da simulação e a conferência com os cenários do conteúdo |
| `npm run test:e2e` | Passar todos os arquivos, incluindo os casos novos de `sessao-1.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** os exemplos funcionam nos dois modos, têm testes da lógica e os números ilustrativos estão sinalizados.
- **Ponta a ponta:** a lista do grupo 5 de [plan.md](plan.md).
- **Nenhum slide transborda** em 1280 × 720 e 1920 × 1080, em nenhum passo.

## Manual

Com `npm run dev`, em `http://localhost:8765`, no navegador do Windows.

### Apresentação da sessão 1
- [ ] Cada exemplo avança um cenário ou um passo por seta, e o estado (pedido, estoque, linhas, tempo) se lê do fundo da sala.
- [ ] Na última webcam, dá para contar a disputa passo a passo, da leitura ao estoque −1, e depois a versão correta.
- [ ] Os exemplos de volume e Black Friday mostram o selo e o aviso de números ilustrativos.

### Estudo da sessão 1
- [ ] Cada exemplo se entende sozinho, sem o instrutor.
- [ ] Na última webcam, trocar a ordem da loja e do site muda o resultado de um jeito que faz sentido.
- [ ] Tudo funciona com mouse e só com o teclado.
- [ ] No celular (375 px), as tabelas e os painéis cabem e se leem.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 6 está marcada como concluída no `roadmap.md`.
- `phase-6-sessao-1-exemplos` foi mesclada em `main`.
