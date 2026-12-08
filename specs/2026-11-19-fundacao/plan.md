# Fase 0 — Fundação · Plano

Os comandos rodam **no terminal do Ubuntu (WSL)**, dentro de `~/projetos/estudos-oracle/atlas-dados`, salvo quando indicado. Cada grupo pode ser concluído e conferido antes de passar ao seguinte.

## 1. Ambiente
1.1. Instalar o nvm no WSL.
1.2. Instalar o Node.js LTS atual com o nvm e torná-lo o padrão.
1.3. Conferir que `node -v` e `npm -v` respondem no WSL, e que `which npm` aponta para o nvm, não para o Windows.
1.4. Parar o servidor que hoje serve `public/` na porta 8765.

## 2. Controle de versão
2.1. `git init` em `atlas-dados/` e configurar a branch principal como `main`.
2.2. Criar o `.gitignore` (`node_modules/`, `dist/`, `test-results/`, `playwright-report/`, `.vite/`).
2.3. Primeiro commit com o estado atual inteiro (protótipos, specs e `archive/`), sem nenhuma mudança: "Estado inicial: protótipos v1 a v3 e specs".
2.4. Criar a branch `phase-0-fundacao`.

## 3. Arquivamento dos protótipos
3.1. Mover `public/` para `archive/v3/public/`.
3.2. Mover `checks/` para `archive/v3/checks/`.
3.3. Criar `archive/README.md` explicando o que é cada versão (v1, v2, v3), que elas são só referência de conteúdo e como abrir uma delas, se preciso.
3.4. Commit: "Arquiva os protótipos em archive/v3".

## 4. Projeto Vite + TypeScript
4.1. Criar `package.json` com `"type": "module"` e os scripts `dev`, `build`, `preview`, `typecheck` e `format`.
4.2. Instalar `vite`, `typescript` e `prettier` como dependências de desenvolvimento.
4.3. Criar `tsconfig.json` com `strict: true`, `noUncheckedIndexedAccess` e `moduleResolution: "bundler"`.
4.4. Criar `vite.config.ts` com `server.port: 8765`, `server.strictPort: true` e `preview.port: 8765`.
4.5. Criar `.nvmrc` com a versão do Node instalada.
4.6. Criar a estrutura de pastas da tech stack: `src/content/`, `src/modes/`, `src/components/`, `src/effects/`, `src/styles/`, `public/` e `tests/`, com um `.gitkeep` nas pastas vazias.
4.7. Criar `index.html` e `src/main.ts` com a página mínima ("Atlas de Dados" e o aviso de versão em construção), mais `src/styles/base.css` com fundo escuro e fonte legível.
4.8. Criar `.prettierrc` e rodar `npm run format`.
4.9. Commit: "Cria o projeto Vite + TypeScript".

## 5. Testes
5.1. Instalar `vitest` e criar `vitest.config.ts`, ou a seção `test` no `vite.config.ts`, apontando para `tests/unit/`.
5.2. Criar `src/lib/titulo.ts` com uma função pequena (por exemplo, a que monta o título da página) e `tests/unit/titulo.test.ts` testando essa função.
5.3. Instalar `@playwright/test` e o Chromium (`npx playwright install chromium`). O `--with-deps` exige `sudo` e não foi necessário: as bibliotecas do sistema já estavam no WSL.
5.4. Criar `playwright.config.ts` com `webServer` subindo `npm run dev` na porta 8765 e `baseURL` igual a `http://localhost:8765`.
5.5. Criar `tests/e2e/pagina-inicial.spec.ts`: abre `/`, confere o título "Atlas de Dados" e confere que não há erros no console.
5.6. Adicionar os scripts `test` (`vitest run`) e `test:e2e` (`playwright test`).
5.7. Commit: "Configura Vitest e Playwright".

## 6. Documentação e fechamento
6.1. Criar `README.md` com o que é o Atlas (link para `specs/mission.md`), pré-requisitos (WSL e Node via nvm), comandos e a estrutura de pastas.
6.2. Rodar a validação completa ([validation.md](validation.md)).
6.3. Marcar a Fase 0 como concluída no [roadmap](../roadmap.md).
6.4. Commit: "Conclui a Fase 0" e merge de `phase-0-fundacao` em `main`.
