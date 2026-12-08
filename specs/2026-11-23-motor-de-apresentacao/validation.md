# Fase 3 — Motor de apresentação · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo `slides.test.ts` e `deck.test.ts` |
| `npm run test:e2e` | Passar `casca.spec.ts` e `apresentacao.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** um deck de teste com 3 slides navega e mostra as notas (`slides.test.ts`, `deck.test.ts`).
- **Ponta a ponta:** a lista do grupo 6 de [plan.md](plan.md).

## Manual

Com `npm run dev`, em `http://localhost:8765/sessao-1/apresentacao`, no navegador do Windows.

### Deck
- [ ] Cada slide carrega uma ideia e se lê do fundo da sala, num monitor ou projetor em 1280 × 720.
- [ ] Setas, Espaço, Home, End e F funcionam; um passador de slides (clicker) avança e volta, se houver um à mão.
- [ ] A barra de progresso e a seção atual mostram onde a sessão está.
- [ ] Recarregar a página volta para o mesmo slide.
- [ ] Em tela cheia, só o slide aparece, sem o cabeçalho do site.

### Apresentador
- [ ] A tecla N mostra as notas do slide, legíveis sem esconder o essencial.
- [ ] A tecla P abre a janela do apresentador; com ela num monitor e o deck no outro, avançar em qualquer uma muda as duas.
- [ ] O próximo slide aparece na janela do apresentador.

### Visão geral e toque
- [ ] A tecla O mostra todos os slides; clicar ou dar Enter num deles vai para ele.
- [ ] Num celular ou tablet, deslizar o dedo avança e volta, e a barra de controles cabe na tela.

### Acessibilidade
- [ ] Todo comando do teclado também tem um botão.
- [ ] Com um leitor de tela (Narrador do Windows), trocar de slide anuncia "Slide X de Y" e o título.

## Tom
- [ ] Rótulos em português do Brasil, curtos: "Anterior", "Próximo", "Notas", "Apresentador", "Visão geral", "Tela cheia".

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 3 está marcada como concluída no `roadmap.md`.
- `phase-3-motor-de-apresentacao` foi mesclada em `main`.
