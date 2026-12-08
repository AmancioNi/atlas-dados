# Atlas de Dados

Sessões de estudo e apresentação sobre a **camada de armazenamento** de uma arquitetura de dados: OLTP × OLAP, RAW e formatos, áreas lógicas (Bronze, Silver e Gold) e modelagem dimensional.

O projeto segue o método de Spec-Driven Development. Antes de mexer no código, leia:

- [`specs/mission.md`](specs/mission.md): para que serve e para quem
- [`specs/tech-stack.md`](specs/tech-stack.md): tecnologia e regras
- [`specs/roadmap.md`](specs/roadmap.md): fases e o que já está pronto
- [`specs/fontes.md`](specs/fontes.md): de onde vem cada conteúdo

Cada fase tem a sua spec em `specs/AAAA-MM-DD-nome/` (`requirements.md`, `plan.md` e `validation.md`) e é desenvolvida numa branch própria (`phase-N-nome`).

## Pré-requisitos

O projeto fica e roda **dentro do WSL (Ubuntu)**. Rodar o Node do Windows sobre caminhos `\\wsl$` deixa o `npm install` e o hot reload lentos e instáveis.

1. Instale o [nvm](https://github.com/nvm-sh/nvm) no WSL, se ainda não tiver.
2. Na pasta do projeto, instale e ative a versão do Node fixada em `.nvmrc`:

   ```bash
   nvm install
   nvm use
   ```

3. Confira que o `npm` vem do nvm, e não do Windows. O caminho precisa começar com `~/.nvm`, não com `/mnt/c`:

   ```bash
   which npm
   ```

## Instalação

```bash
npm ci
npx playwright install chromium
```

Se o Playwright reclamar de bibliotecas do sistema, rode `sudo npx playwright install-deps chromium`.

## Comandos

| Comando                                           | O que faz                                                                                                  |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `npm run dev`                                     | Servidor de desenvolvimento em `http://localhost:8765`, aberto também pelo navegador do Windows            |
| `npm run build`                                   | Typecheck e build estático em `dist/`                                                                      |
| `npm run preview`                                 | Serve o build de `dist/` na porta 8765                                                                     |
| `npm run typecheck`                               | Confere os tipos (TypeScript `strict`)                                                                     |
| `npm test`                                        | Testes unitários (Vitest)                                                                                  |
| `npm run test:e2e`                                | Testes de ponta a ponta (Playwright). Sobe o servidor sozinho se ele não estiver rodando                   |
| `npm run format`                                  | Formata o código com Prettier                                                                              |
| `bash scripts/verificar.sh`                       | Roda typecheck, testes, build e Prettier e mostra o que falhou (`rapido`: só typecheck e testes unitários) |
| `npm run revisao -- <saída.md> sessao-0 sessao-1` | Gera o texto das sessões em leitura corrida, para revisão técnica                                          |

A porta 8765 é fixa. Se ela estiver ocupada, o servidor não sobe e avisa `Port 8765 is already in use`.

## Estrutura

```
specs/        constituição, fontes e specs de cada fase
src/
  content/    tipos e conteúdo das sessões
  modes/      modo apresentação e modo estudo
  components/ peças reutilizáveis
  effects/    camada visual (GSAP, Lenis, Three.js, cursor)
  styles/     tokens e CSS base
  lib/        funções utilitárias
public/       imagens e arquivos estáticos
tests/
  unit/       Vitest
  e2e/        Playwright
archive/      protótipos v1 a v3, só como referência (ver archive/README.md)
```
