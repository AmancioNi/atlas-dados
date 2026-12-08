# Fase 2 — Casca, navegação e identidade visual · Requisitos

Fase 2 do [roadmap](../roadmap.md). Cria **a casca do Atlas**: a capa de fichário com os dois cadernos, a abertura de cada caderno, as rotas dos dois modos de cada sessão e a identidade visual (papel claro, cursiva nos títulos). As páginas das sessões ainda são esqueletos: mostram o que a sessão tem, lido do conteúdo, mas não os blocos. Os blocos chegam na Fase 3 (deck) e na Fase 4 (sessão 0).

Branch: `phase-2-casca-e-identidade`.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Rotas | `src/lib/rotas.ts` | Função pura que transforma o caminho da URL numa rota. Navegação sem recarregar a página |
| Catálogo | `src/content/cadernos.ts` | Os dois cadernos e a jornada das cinco sessões, com as sessões 2 a 4 marcadas como "em breve" |
| Tokens e tipografia | `src/styles/tokens.css`, `src/styles/base.css` | Cores de papel e tinta, acentos florais, escala de espaço e de tipo, fontes |
| Capa (tela 1) | `src/modes/capa.ts` | Título, índice breve e os dois cadernos para escolher qual abrir |
| Abertura do caderno | `src/modes/caderno.ts` | O que o caderno reúne e a lista das suas sessões, com link para os dois modos |
| Esqueleto do modo estudo | `src/modes/estudo/` | Cabeçalho da sessão, objetivos e a lista das partes |
| Esqueleto do modo apresentação | `src/modes/apresentacao/` | Um quadro 16:9 com o slide de título da sessão e a lista das partes |
| Página não encontrada | `src/modes/nao-encontrada.ts` | Para rotas que não existem e sessões ainda não disponíveis |
| Testes | `tests/unit/`, `tests/e2e/` | Rotas, catálogo, contraste das cores, navegação ponta a ponta, teclado e celular |

### Rotas

| Caminho | Página |
|---|---|
| `/` | Capa |
| `/caderno-1`, `/caderno-2` | Abertura do caderno |
| `/sessao-N/estudo` | Modo estudo da sessão N (esqueleto) |
| `/sessao-N/apresentacao` | Modo apresentação da sessão N (esqueleto) |
| Qualquer outro, ou sessão "em breve" | Página não encontrada, com link para a capa |

Toda página tem um `<title>` próprio, feito por `tituloDaPagina` (`src/lib/titulo.ts`), e um caminho de volta: sessão → caderno → capa.

### A capa

Segue o esboço (`specs/assets/esboco-telas.webp`):

- Título do Atlas e o lema "Armazenar para transformar. Transformar para decidir."
- Índice breve: os dois cadernos e, em cada um, os temas em uma linha
- Os dois cadernos como capas de fichário lado a lado (empilhados no celular). Cada capa é um link inteiro para a abertura do caderno
- O caderno 2 aparece com o selo "em breve" e abre a lista das suas sessões, todas sem link ainda
- A ilustração da capa é **um desenho próprio em SVG**, que usa o fichário floral mandado pelo instrutor só como referência (ver Contexto): fundo creme rosado, flores simples em lilás e roxo com folhas verdes e um toque de mostarda, elástico liso e argolas lilás na lateral

### Efeitos da capa (incluídos em 20/11/2026)

O instrutor pediu a capa "mais realista, 3D" e com um efeito de glitch. Os dois entram nesta fase, **só na capa**. Os demais efeitos continuam nas Fases 8 e 9.

| Efeito | Onde | Como |
|---|---|---|
| **Fichário 3D** | Os dois cadernos da capa | Three.js, carregado sob demanda: capas com espessura, bloco de folhas, argolas metálicas com reflexo, elástico e luz. A estampa SVG vira a textura da capa, com o número e o título do caderno. Inclina seguindo o mouse, levanta no hover e no foco, e a capa abre ao clicar antes de ir para o caderno |
| **Glitch** | Título "Atlas de Dados" ao abrir a capa; etiqueta do caderno no hover e no foco | O texto treme e se desloca em cópias lilás e verde-folha, por até 600 ms, e termina parado e legível. As cópias são `aria-hidden` |

Alternativas obrigatórias:
- **Sem WebGL** ou erro ao carregar o Three.js: fica o desenho SVG atual, sem aviso de erro.
- **Movimento reduzido:** nada de 3D animado nem de glitch. Fica o desenho SVG e o texto parado.
- O link de cada caderno continua sendo um `<a>` com nome acessível; o canvas é decorativo.

### Não inclui

- Os blocos das sessões na tela (Fase 3 para o deck, Fase 4 em diante para cada sessão)
- Navegação de slides por teclado, notas do apresentador e tela cheia (Fase 3)
- Efeitos fora da capa: virar página, parallax, text reveal, 3D nas sessões, cursor personalizado (Fases 8 e 9)
- Tema escuro e seletor de tema
- Guardar progresso no navegador

## Decisões

| Decisão | Escolha | Por quê |
|---|---|---|
| Páginas das sessões | **Esqueleto** lido do conteúdo (título, objetivos, partes) | Prova a casca e as rotas sem adiantar o motor de apresentação nem a renderização dos blocos, que têm fases próprias |
| Tema | **Papel claro**: fundo de papel, tinta escura, acentos florais (lilás e verde-folha) | Combina com o fichário do esboço e projeta melhor em sala. A [tech stack](../tech-stack.md) passa a ter o tema claro como padrão |
| Capa | **Desenho próprio em SVG**, com o fichário do instrutor como referência de paleta e clima | Não é para ficar igual. A foto tem marca e estampa de terceiros, que a tech stack não permite. O SVG é leve, escala sem perder qualidade e muda de cor por tokens |
| Fontes | Cursiva (Caveat) só em títulos e notas à mão; corpo em fonte sem serifa legível (Source Sans 3); código em monoespaçada (JetBrains Mono). Todas com licença OFL, instaladas pelo npm (`@fontsource`) | A tech stack proíbe CDN em tempo de execução: o Atlas precisa funcionar sem internet na apresentação |
| Rotas | Caminhos de verdade (`/sessao-1/estudo`), com a History API | Os endereços do roadmap. O Vite já devolve o `index.html` para qualquer caminho, no `dev` e no `preview` |
| Componentes | Funções TypeScript que montam DOM, sem framework | Definido na tech stack |
| Foco na troca de página | O foco vai para o `<h1>` da nova página | Quem navega por teclado ou leitor de tela sabe que a página mudou |

### Dependências novas

Fontes: `@fontsource/caveat`, `@fontsource/source-sans-3` e `@fontsource/jetbrains-mono`. Para a capa 3D: `three` (e `@types/three`), carregado por `import()` dinâmico, fora do JavaScript inicial.

## Contexto

- **Esboço das telas:** `specs/assets/esboco-telas.webp`, desenhado pelo time em 19/11/2026. Tela 1: "um breve índice, um título legal" e "e se o começo fosse um caderno e a pessoa clicasse em qual quer abrir?".
- **Referência da capa:** a foto de um fichário floral mandada pelo instrutor em 19/11/2026 (a mesma do print no esboço). Serve só de referência: o desenho não copia a estampa, a composição das flores nem a marca do elástico ([tech stack](../tech-stack.md), regra "Imagens"). Dela vêm a paleta (creme rosado, lilás, roxo escuro, verde-folha e mostarda), o elástico vertical e as argolas na lateral.
- **Desenho da capa:** um SVG em `src/components/capa-fichario.ts`, vertical (cerca de 3:4), com flores estilizadas desenhadas para o Atlas. As cores vêm dos tokens. Os dois cadernos usam o mesmo desenho, com uma etiqueta diferente em cada um; o caderno 2 pode variar o tom (por exemplo, mais verde). Até 30 KB.
- **Cadernos:** [missão](../mission.md), seção "Os cadernos". Caderno 1 Fundacional (sessões 0 e 1) e caderno 2 Camada de armazenamento (sessões 2, 3 e 4).
- **Acessibilidade:** HTML semântico (`header`, `nav`, `main`), link "Pular para o conteúdo", foco sempre visível, tudo alcançável pelo teclado, contraste mínimo de 4,5:1 para texto e 3:1 para bordas de controles.
- **Celular:** sem rolagem horizontal em 375 px de largura.
- **Padrões a seguir:** [mission.md](../mission.md), [tech-stack.md](../tech-stack.md) e o código das Fases 0 e 1 (TypeScript estrito, Prettier, `textoParaHtml` para todo texto do conteúdo).
