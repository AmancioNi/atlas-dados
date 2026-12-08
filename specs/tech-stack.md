# Tech Stack

O Atlas de Dados é um site estático, escrito em **TypeScript** e empacotado com **Vite**. Não há servidor de aplicação: o build gera arquivos em `dist/`, servidos localmente. Os dois modos, apresentação e estudo, ficam no mesmo app e leem o mesmo conteúdo.

## Núcleo

| Camada | Escolha | Por quê |
|---|---|---|
| Linguagem | TypeScript (`strict`) | Tipa o conteúdo das sessões: um conceito sem definição ou um quiz sem resposta quebra o build |
| Build e dev | Vite | Servidor de desenvolvimento rápido, *hot reload* e build estático sem configuração pesada |
| UI | TypeScript sem framework de UI | O app é feito de páginas de conteúdo e efeitos, sem estado complexo. Os componentes são funções que montam DOM |
| CSS | CSS puro com custom properties | Os tokens de design (cores, tipografia, espaçamento) ficam num só lugar (`src/styles/tokens.css`). O tema é claro, de papel, combinando com o fichário (decisão da Fase 2) |
| Fontes | Caveat, Source Sans 3 e JetBrains Mono, pelo npm (`@fontsource`) | Licença OFL e sem CDN: funcionam sem internet. Caveat só em títulos e notas à mão |

## Camada visual

O conteúdo precisa funcionar sem esta camada. Ela é carregada por cima dele.

| Efeito | Biblioteca | Onde |
|---|---|---|
| Scroll storytelling, parallax, *pinning* | GSAP + ScrollTrigger | Modo estudo |
| Text reveal | GSAP SplitText | Títulos e definições |
| Rolagem suave | Lenis | Modo estudo |
| Cenas 3D, imagem virando wireframe | Three.js | Fichários da capa (Fase 2), aberturas de seção e transições-chave |
| Cursor personalizado e microinterações | TypeScript + CSS | Botões, cartões, controles interativos |
| Glitch | TypeScript + CSS | Títulos da capa (Fase 2). Até 600 ms, cópias `aria-hidden` |

### Regras da camada visual

- **Movimento reduzido:** com `prefers-reduced-motion`, sem parallax, sem rolagem suave e sem animações longas. O texto aparece direto.
- **Sem WebGL:** se o navegador não tiver WebGL, a cena 3D vira uma imagem estática e o conteúdo continua inteiro.
- **Cursor personalizado:** só com `pointer: fine` (mouse). Em toque, usa-se o cursor do sistema.
- **Carregamento:** Three.js e as cenas 3D são carregados sob demanda (`import()` dinâmico), só quando a seção que os usa se aproxima.
- **Leitura primeiro:** nenhuma animação bloqueia a leitura por mais de 600 ms. Texto nunca fica invisível esperando a rolagem.
- **Imagens:** só ilustrações próprias ou com licença livre, guardadas no repositório. Nada de marcas ou personagens de terceiros.
- **Fichário e cursiva:** o visual de fichário fica na capa e na abertura dos cadernos. A fonte cursiva aparece só em títulos e notas à mão. Texto corrido, definições, tabelas e código usam fontes legíveis.

## Conteúdo

- O conteúdo de cada sessão fica em `src/content/sessao-N.ts`, como dados tipados: conceitos, comparações, exemplos, quiz e notas do apresentador.
- Os tipos ficam em `src/content/types.ts`. Os modos apresentação e estudo só leem esses dados, nunca guardam texto próprio.
- O texto é em português do Brasil.

## Estrutura de pastas

```
atlas-dados/
  specs/            constituição e specs de cada fase
  src/
    content/        tipos e conteúdo das sessões
    modes/          apresentacao/ e estudo/
    components/     peças reutilizáveis (tabela, SQL, quiz, comparação)
    effects/        GSAP, Lenis, Three.js, cursor
    styles/         tokens e CSS base
  public/           imagens e arquivos estáticos
  tests/            unitários (Vitest) e ponta a ponta (Playwright)
  archive/          protótipos v1, v2, v3 e apresentacao.html, como referência
```

## Testes

- **Vitest:** valida o conteúdo (toda sessão tem definições, todo quiz tem resposta e explicação) e a lógica dos exemplos interativos.
- **Playwright:** percorre os dois modos, testa a navegação por teclado dos slides, verifica que não há rolagem horizontal no celular e que não há erros no console. Segue o padrão dos scripts atuais em `checks/`.
- **`tsc --noEmit`:** sem erros de tipo.

## Ferramentas

- `npm run dev`: servidor de desenvolvimento na porta **8765**, a mesma usada hoje.
- `npm run build`: build estático em `dist/`.
- `npm test`: Vitest. `npm run test:e2e`: Playwright.
- Prettier para formatação.
- Git, com uma branch por fase do roadmap, como no método SDD.

## Orçamento de desempenho

- JavaScript inicial: até 200 KB gzip, sem contar o Three.js, que é carregado sob demanda.
- A primeira tela de cada modo fica legível em até 2 segundos numa máquina comum da equipe.
- 60 fps nas animações de rolagem num notebook comum. Se não chegar lá, o efeito é simplificado.

## O que não vamos usar

- React, Vue ou Svelte: não há estado complexo que justifique.
- Ferramenta de slides pronta, como reveal.js: o deck precisa ler o mesmo conteúdo do modo estudo e seguir a identidade visual própria.
- Backend ou banco de dados: tudo é estático.
- CDN em tempo de execução: as dependências vêm do npm e entram no build, para funcionar sem internet durante a apresentação.
