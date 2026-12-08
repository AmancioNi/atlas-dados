# Fase 2 — Casca, navegação e identidade visual · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-2-casca-e-identidade`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Rotas
1.1. Criar `src/lib/rotas.ts` com o tipo `Rota` (`capa`, `caderno`, `sessao` com o modo, `nao-encontrada`) e `resolverRota(caminho)`. Aceita barra no fim e ignora `?` e `#`.
1.2. Criar `caminhoDe(rota)`, o inverso, usado por todos os links.
1.3. Criar `tests/unit/rotas.test.ts`: cada rota da tabela de [requirements.md](requirements.md), ida e volta (`resolverRota(caminhoDe(r))` devolve `r`), barra no fim, número de sessão inválido, modo inválido.
1.4. Commit: "Resolve as rotas do Atlas".

## 2. Catálogo dos cadernos
2.1. Criar `src/content/cadernos.ts` com os dois cadernos (`id`, `numero`, `titulo`, `descricao`, `temas`, `sessoes`) e a jornada das cinco sessões. As sessões 0 e 1 apontam para o conteúdo da Fase 1; as 2, 3 e 4 têm só número, título e encontro, como em [mission.md](../mission.md), e ficam marcadas `emBreve`.
2.2. Criar `tests/unit/cadernos.test.ts`: cada sessão está em exatamente um caderno; as sessões disponíveis têm conteúdo; título e encontro das sessões 0 e 1 batem com o conteúdo; a jornada segue a ordem 0 a 4.
2.3. Commit: "Cria o catálogo dos cadernos".

## 3. Identidade visual
3.1. Instalar as fontes (`@fontsource/caveat`, `@fontsource/source-sans-3`, `@fontsource/jetbrains-mono`), importando só os pesos usados.
3.2. Criar `src/styles/tokens.css`: cores (papel, papel mais escuro, tinta, tinta suave, lilás, verde-folha, linha de caderno), famílias de fonte, escala de tipo e de espaço, raio, sombra e largura de leitura.
3.3. Reescrever `src/styles/base.css` sobre os tokens: tema claro, foco visível, link "Pular para o conteúdo", estilos de texto, código e tabelas, e `prefers-reduced-motion`.
3.4. Criar `tests/unit/contraste.test.ts`: lê `tokens.css` e confere 4,5:1 nos pares de texto (tinta e tinta suave sobre papel; lilás sobre papel, se for usado em texto) e 3:1 no foco.
3.5. Atualizar a [tech stack](../tech-stack.md): tema claro (papel) como padrão e fontes instaladas pelo npm. Atualizar o `theme-color` do `index.html`.
3.6. Commit: "Aplica a identidade de papel e as fontes".

## 4. Casca e navegação
4.1. Criar `src/app.ts`: monta a página da rota atual, intercepta cliques em links internos (sem recarregar), trata `popstate`, atualiza o `<title>` e leva o foco ao `<h1>`.
4.2. Criar o cabeçalho comum (nome do Atlas, link para a capa e trilha "Capa › Caderno › Sessão") em `src/components/cabecalho.ts`.
4.3. Criar `src/modes/nao-encontrada.ts`.
4.4. Reduzir `src/main.ts` a importar os estilos e iniciar o app.
4.5. Commit: "Monta a casca e a navegação".

## 5. Capa
5.1. Criar `src/modes/capa.ts`: título, lema, índice breve e os dois cadernos como capas de fichário, cada uma um link inteiro, com a etiqueta do caderno e o selo "em breve" no caderno 2.
5.2. Criar `src/components/capa-fichario.ts`: o SVG da capa (fundo creme rosado, flores estilizadas próprias, elástico liso, argolas na lateral, etiqueta com número e título do caderno), com as cores dos tokens. O SVG é decorativo (`aria-hidden`); o nome do caderno fica no texto do link.
5.3. Layout: lado a lado no desktop, empilhado abaixo de 640 px.
5.4. Commit: "Cria a capa de fichário".

## 6. Abertura do caderno
6.1. Criar `src/modes/caderno.ts`: número e título do caderno, descrição e a lista das sessões, cada uma com tema, data do encontro e links "Estudar" e "Apresentar". As sessões "em breve" aparecem sem link.
6.2. Commit: "Cria a abertura dos cadernos".

## 7. Esqueletos das sessões
7.1. Criar `src/modes/estudo/pagina.ts`: caderno e número da sessão, título, subtítulo, encontro e duração, objetivos e a lista das partes; link para o modo apresentação e para o caderno.
7.2. Criar `src/modes/apresentacao/pagina.ts`: um quadro 16:9 que se ajusta à tela, com o slide de título (sessão, título, subtítulo) e, abaixo, a lista das partes e o aviso de que o deck chega na Fase 3.
7.3. Todo texto vindo do conteúdo passa por `textoParaHtml`.
7.4. Commit: "Cria os esqueletos dos dois modos".

## 8. Testes de ponta a ponta
8.1. Substituir `tests/e2e/pagina-inicial.spec.ts` por `tests/e2e/casca.spec.ts`:
   - a capa mostra os dois cadernos e o lema;
   - clicar no caderno 1 abre a lista com as sessões 0 e 1; o caderno 2 mostra as sessões 2 a 4 sem link;
   - os links levam aos dois modos da sessão 1, e o voltar do navegador funciona;
   - abrir `/sessao-1/estudo` direto pelo endereço funciona;
   - `/sessao-3/estudo` e `/qualquer-coisa` mostram a página não encontrada;
   - pelo teclado: Tab chega ao "Pular para o conteúdo" e aos cadernos, Enter abre o caderno, e o foco vai para o `<h1>`;
   - em 375 px não há rolagem horizontal em nenhuma página;
   - nenhuma página tem erro no console.
8.2. Commit: "Testa a casca de ponta a ponta".

## 9. Fechamento
9.1. Mostrar a capa ao instrutor e ajustar o desenho, se ele pedir.
9.2. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
9.3. Marcar a Fase 2 como concluída no [roadmap](../roadmap.md).
9.4. Commit: "Conclui a Fase 2" e merge de `phase-2-casca-e-identidade` em `main`.

## Desvios registrados

- Os grupos 6 (abertura do caderno) e 7 (esqueletos) foram feitos num commit só, porque os esqueletos reaproveitam os estilos e os botões da abertura do caderno.
- Rótulos dos botões com texto só para leitores de tela ("Estudar a sessão 1"), para que os links repetidos de cada sessão tenham nomes diferentes.

## 10. Efeitos da capa (incluído em 20/11/2026)
10.1. Criar `src/effects/glitch.ts`: `glitch(elemento)` cria duas cópias `aria-hidden` (lilás e verde-folha) que tremem e se deslocam por até 600 ms. Não faz nada com movimento reduzido. Usar no título da capa ao abrir e na etiqueta de cada caderno no hover e no foco.
10.2. Permitir que uma página monte e desmonte comportamentos depois de desenhada (`aoMontar` em `Pagina`, com limpeza ao trocar de página).
10.3. Instalar `three`. Criar `src/effects/fichario-3d.ts`, carregado por `import()` só na capa: capas com espessura, bloco de folhas, argolas metálicas, elástico, luz de ambiente com reflexo e sombra suave. A textura da capa é o SVG atual com as cores dos tokens, mais o número e o título do caderno.
10.4. Interação: inclinar seguindo o ponteiro, levantar no hover e no foco, abrir a capa ao clicar e então navegar (até 600 ms). Renderizar só enquanto o canvas está visível; liberar a GPU ao sair da capa.
10.5. Alternativas: sem WebGL, com erro de carregamento ou com movimento reduzido, fica o SVG.
10.6. Testes de ponta a ponta: com WebGL, a capa mostra os canvas e o link continua navegando; com movimento reduzido, não há canvas nem cópias de glitch; o nome acessível dos títulos não muda; nenhum erro no console.
10.7. Atualizar a [tech stack](../tech-stack.md) e o [roadmap](../roadmap.md).
10.8. Commits: "Aplica o glitch nos títulos da capa" e "Cria o fichário 3D da capa".
