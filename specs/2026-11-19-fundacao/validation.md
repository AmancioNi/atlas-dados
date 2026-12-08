# Fase 0 — Fundação · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

| Comando | Precisa |
|---|---|
| `npm ci` | Instalar tudo a partir do `package-lock.json`, sem erros |
| `npm run typecheck` | Terminar sem erros de tipo |
| `npm test` | Passar o teste unitário de exemplo |
| `npm run test:e2e` | Passar o teste da página inicial: título "Atlas de Dados" e nenhum erro no console |
| `npm run build` | Gerar `dist/` sem avisos de erro |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

## Manual

### Ambiente
- [ ] No WSL, `node -v` mostra a versão do `.nvmrc`.
- [ ] `which npm` aponta para o nvm (algo como `~/.nvm/...`), não para `/mnt/c/...`.

### Git
- [ ] `git log --oneline` em `main` mostra o primeiro commit com o estado original, antes do arquivamento.
- [ ] Nesse primeiro commit, `public/v3.js` e `checks/v3.cjs` ainda estão nos caminhos originais (`git show <primeiro-commit> --stat`).
- [ ] `git status` fica limpo depois de `npm install`, `npm run build` e os testes (nada de `node_modules/`, `dist/` ou relatórios de teste).

### Arquivamento
- [ ] `archive/` tem `v1/`, `v2/` e `v3/`, e `archive/README.md` explica cada uma.
- [ ] `archive/v3/public/` contém `index.html`, `v3.js`, `v3.css` e `apresentacao.html`.
- [ ] Não sobrou nada dos protótipos em `public/` nem na raiz.

### Navegação
- [ ] Com `npm run dev` rodando no WSL, o navegador do **Windows** abre `http://localhost:8765` e mostra a página mínima.
- [ ] Ao editar o texto em `src/main.ts`, a página atualiza sozinha (hot reload).
- [ ] Com a porta 8765 ocupada, `npm run dev` falha com um aviso claro, em vez de subir em outra porta.

### Estrutura
- [ ] As pastas da tech stack existem: `src/content/`, `src/modes/`, `src/components/`, `src/effects/`, `src/styles/`, `public/`, `tests/`.
- [ ] O `package.json` não tem dependências da camada visual (GSAP, Lenis, Three.js) nem framework de UI.

### Documentação
- [ ] Seguindo só o `README.md`, dá para instalar e rodar o projeto do zero num WSL sem Node.

## Texto

- [ ] A página mínima e o README estão em português do Brasil, em tom direto.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 0 está marcada como concluída no `roadmap.md`.
- `phase-0-fundacao` foi mesclada em `main`.
