# Fase 4 — Sessão 0: onde fica o armazenamento · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo `mapa.test.ts`, os passos do deck e as regras de `validar` para a sessão 0 nova |
| `npm run test:e2e` | Passar `casca.spec.ts`, `apresentacao.spec.ts` e `sessao-0.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** a sessão 0 completa nos dois modos e o mapa usado pela página inicial.
- **Ponta a ponta:** a lista do grupo 7 de [plan.md](plan.md).
- **Nenhum slide transborda** em 1280 × 720, incluindo todos os passos do exemplo e do quiz.

## Manual

Com `npm run dev`, em `http://localhost:8765`, no navegador do Windows.

### Mapa
- [ ] O mapa lembra o desenho do time: origens à esquerda, aquisição e transformação ao lado e por cima, armazenamento no centro, AI embaixo dele, acesso à direita, governança embaixo e segurança em volta.
- [ ] O armazenamento se destaca à primeira vista.
- [ ] Na capa, o mapa aparece abaixo dos fichários e mostra onde cada sessão acontece; as sessões disponíveis abrem pelo mapa ou pela legenda.

### Apresentação da sessão 0
- [ ] O deck dura cerca de 10 minutos e cada slide carrega uma ideia.
- [ ] No exemplo, cada seta acende a próxima etapa do pedido; depois da quinta, a seta vai para o próximo slide.
- [ ] No quiz, a seta mostra a situação e só no passo seguinte a resposta.
- [ ] Projetado ou em 1280 × 720, o mapa e seus rótulos se leem do fundo da sala.

### Estudo da sessão 0
- [ ] Um estagiário que faltou consegue estudar a sessão sozinho: tudo o que o instrutor diria está no texto ou no aprofundamento.
- [ ] O exemplo funciona com mouse e só com o teclado.
- [ ] O quiz diz se acertou, explica e mostra o placar.
- [ ] Cada bloco mostra de onde vem a informação.
- [ ] No celular (375 px), o mapa e o quiz cabem e se leem.

### Sessão 1
- [ ] O modo estudo da sessão 1 mostra os blocos em versão de leitura, e os exemplos dizem que a interação chega em breve.

## Tom
- [ ] Rótulos curtos em português do Brasil: "Próxima etapa", "Etapa anterior", "Recomeçar", "Certo", "Não é esse", "Refazer".

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 4 está marcada como concluída no `roadmap.md`.
- `phase-4-sessao-0` foi mesclada em `main`.
