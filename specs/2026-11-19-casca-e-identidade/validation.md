# Fase 2 — Casca, navegação e identidade visual · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os novos (rotas, cadernos, contraste) e os da Fase 1 |
| `npm run test:e2e` | Passar os testes de `tests/e2e/casca.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes precisam cobrir

- **Rotas:** todas as rotas da tabela de [requirements.md](requirements.md), ida e volta entre caminho e rota, barra no fim, sessão e modo inválidos.
- **Cadernos:** cada sessão em exatamente um caderno; sessões disponíveis com conteúdo; título e encontro coerentes com o conteúdo.
- **Contraste:** pares de texto com pelo menos 4,5:1 e o foco com pelo menos 3:1, lidos de `tokens.css`.
- **Ponta a ponta:** a lista do grupo 8 de [plan.md](plan.md).

## Manual

Com `npm run dev`, em `http://localhost:8765`, no navegador do Windows.

### Capa e cadernos
- [ ] A capa lembra um fichário e se lê em poucos segundos: título, lema, índice breve e dois cadernos.
- [ ] Dá para escolher o caderno clicando em qualquer ponto da capa dele.
- [ ] O caderno 2 deixa claro que está "em breve", sem parecer quebrado.
- [ ] A capa lembra o fichário de referência (cores, elástico, argolas), mas é um desenho próprio: sem a estampa nem a marca da foto.

### Identidade
- [ ] Fundo de papel claro, tinta escura, acentos lilás e verde-folha.
- [ ] A cursiva aparece só em títulos e notas à mão. Texto corrido, listas e tabelas usam a fonte sem serifa.
- [ ] As fontes carregam sem internet (testar com o Wi-Fi desligado ou o modo offline do DevTools).
- [ ] Projetado ou num monitor em 1280 × 720, o slide de título do esqueleto do modo apresentação se lê do fundo da sala.

### Navegação e acessibilidade
- [ ] Só com o teclado, dá para ir da capa até os dois modos da sessão 1 e voltar.
- [ ] O foco é sempre visível.
- [ ] Com movimento reduzido ligado no sistema, nada se move.
- [ ] No celular (375 px), as capas ficam empilhadas e nada transborda.

## Tom
- [ ] Rótulos e textos da casca em português do Brasil, curtos e diretos ("Estudar", "Apresentar", "Em breve", "Voltar para a capa").

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- O instrutor aprovou o desenho da capa.
- A Fase 2 está marcada como concluída no `roadmap.md`.
- `phase-2-casca-e-identidade` foi mesclada em `main`.

## Efeitos da capa (incluídos em 20/11/2026)
- [ ] O fichário 3D parece um objeto de verdade: espessura, argolas com reflexo, elástico e luz.
- [ ] A inclinação com o mouse é suave e o título continua legível em qualquer ângulo.
- [ ] Clicar abre a capa e leva ao caderno em até 600 ms.
- [ ] O glitch dura pouco e termina com o texto parado e legível.
- [ ] Com "reduzir movimento" ligado no Windows, aparece o desenho plano, sem glitch.
- [ ] O JavaScript inicial continua abaixo de 200 KB gzip; o Three.js vem num arquivo separado, só na capa.
