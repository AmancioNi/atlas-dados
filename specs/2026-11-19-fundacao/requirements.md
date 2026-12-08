# Fase 0 — Fundação · Requisitos

Fase 0 do [roadmap](../roadmap.md). Prepara o terreno para o desenvolvimento: controle de versão, protótipos arquivados, projeto Vite + TypeScript e testes funcionando. **Nenhum conteúdo de sessão entra nesta fase.**

Branch: `phase-0-fundacao`, criada logo depois do primeiro commit.

## Escopo

### Inclui

| Item | Detalhe |
|---|---|
| Ambiente | Node.js LTS instalado **dentro do WSL (Ubuntu)** via nvm. Hoje o WSL tem git 2.43, mas não tem Node (o `npm` que aparece vem do Windows) |
| Git | `git init` em `atlas-dados/`, `.gitignore` e um primeiro commit com o estado atual, antes de qualquer mudança |
| Arquivamento | `public/` e `checks/` movidos para `archive/v3/`, ao lado dos `archive/v1/` e `archive/v2/` que já existem |
| Projeto | Vite + TypeScript (`strict`) na raiz de `atlas-dados/`, com a estrutura de pastas da [tech stack](../tech-stack.md) |
| Página mínima | `index.html` com o título "Atlas de Dados" e um parágrafo dizendo que a nova versão está em construção |
| Testes | Vitest com um teste unitário de exemplo. Playwright com um teste que abre a página e confere o título |
| Qualidade | `tsc --noEmit` e Prettier configurados |
| Scripts | `dev`, `build`, `preview`, `test`, `test:e2e`, `typecheck` e `format` no `package.json` |
| Documentação | `README.md` com como instalar, rodar e testar |

### Não inclui

- Dependências da camada visual (GSAP, Lenis, Three.js): entram nas Fases 8 e 9
- Tipos e conteúdo das sessões: Fase 1
- Rotas, layout e identidade visual: Fase 2
- Repositório remoto (GitHub ou outro)
- Script para continuar servindo os protótipos

## Decisões

| Decisão | Escolha | Por quê |
|---|---|---|
| Protótipos | Arquivar em `archive/v3/` e começar limpo | Ficam como referência de conteúdo, sem misturar código antigo com o novo. O primeiro commit também guarda o estado original |
| Onde roda o Node | Dentro do WSL | `npm install` e o *hot reload* do Vite são lentos e instáveis quando o Node do Windows acessa caminhos `\\wsl$`. O navegador do Windows continua acessando `localhost:8765` |
| Versão do Node | LTS atual via nvm, fixada em `.nvmrc` | Todo mundo roda a mesma versão. O nvm instala sem `sudo` |
| Git | Só local, uma branch por fase | Segue o método SDD do curso. Remoto fica para depois |
| Porta | 8765, com `strictPort` | É a porta que todos já conhecem. Se estiver ocupada, o Vite avisa em vez de trocar de porta sem dizer |
| Gerenciador de pacotes | npm, com `package-lock.json` versionado | Vem com o Node e não exige nada a mais dos estagiários |
| Playwright | Instalado como dependência do projeto, com Chromium | Os scripts antigos em `checks/` usavam um Playwright de fora do projeto (do runtime do Codex) e o Edge do Windows. O novo precisa rodar em qualquer máquina com `npm install` |
| UI | Sem framework de UI | Definido na tech stack |

## Contexto

- **Servidor atual:** hoje há um servidor na porta 8765 servindo `public/`. Ele precisa ser parado antes de rodar `npm run dev`, senão a porta está ocupada. Depois do arquivamento, esse servidor não encontra mais os arquivos.
- **WSL e navegador:** o Vite precisa escutar de forma que o navegador do Windows acesse `localhost:8765`. Por padrão o WSL 2 encaminha o `localhost`. Se não funcionar, usar `server.host: true`.
- **Arquivos ignorados pelo git:** `node_modules/`, `dist/`, `test-results/`, `playwright-report/` e `.vite/`.
- **`.openai/hosting.json`:** arquivo de configuração de outra ferramenta. Fica como está, versionado.
- **Arquivos fora de `atlas-dados/`:** os desenhos em Excalidraw e os PNGs na pasta `estudos-oracle/` ficam onde estão. O desenho usado como fonte já foi copiado para `specs/assets/`.
- **Padrões a seguir:** [mission.md](../mission.md), [tech-stack.md](../tech-stack.md) e [fontes.md](../fontes.md). Texto voltado ao usuário em português do Brasil.
