# Fase 3 — Motor de apresentação · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-3-motor-de-apresentacao`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Gerador de slides
1.1. Criar `src/modes/apresentacao/slides.ts` com o tipo `Slide` (`id`, `tipo`, `secao`, `titulo`, `html`, `notas?`) e `slidesDaSessao(sessao)`: título, objetivos, abertura de cada parte e um slide por bloco.
1.2. Criar `src/modes/apresentacao/blocos.ts`: o HTML simples de cada tipo de bloco (tabela de [requirements.md](requirements.md)). Todo texto passa por `textoParaHtml`.
1.3. Criar `tests/unit/slides.test.ts` com uma sessão de teste de 3 slides e com as sessões 0 e 1: ordem, seções, ids únicos, notas lidas dos blocos, todo bloco vira um slide.
1.4. Commit: "Gera os slides a partir do conteúdo".

## 2. Estado do deck
2.1. Criar `src/modes/apresentacao/deck.ts`: `criarDeck(total, inicial)` com `ir`, `proximo`, `anterior`, `primeiro`, `ultimo` e aviso de mudança; `indiceDoHash` e `hashDoIndice`.
2.2. Criar `tests/unit/deck.test.ts`: limites, hash numérico, hash não numérico, fora do intervalo.
2.3. Commit: "Cria o estado do deck".

## 3. Deck na tela
3.1. Reescrever `src/modes/apresentacao/pagina.ts`: `<h1>` da página, região do deck com todos os slides (só o atual visível), barra de progresso, seção atual, contador, barra de controles e região `aria-live`.
3.2. `aoMontar`: teclado, hash (`hashchange` e `replaceState`), tela cheia, toque (Pointer Events, deslocamento mínimo de 50 px na horizontal) e limpeza ao sair.
3.3. Estilos em `apresentacao.css`, incluindo o deck em tela cheia sem o cabeçalho e cada tipo de bloco.
3.4. Commit: "Navega pelos slides".

## 4. Notas e visão geral
4.1. Painel de notas (N, Esc, botão), mostrando as notas do slide atual.
4.2. Visão geral (O, Esc, botão): grade de miniaturas, cada uma um botão "Ir para o slide X: título". O foco vai para o slide atual da grade e volta ao deck ao fechar.
4.3. Commit: "Mostra as notas e a visão geral".

## 5. Janela do apresentador
5.1. Acrescentar o modo `apresentador` em `src/lib/rotas.ts` (`/sessao-N/apresentador`) e nos testes de rotas.
5.2. Criar `src/modes/apresentacao/apresentador.ts`: slide atual, próximo slide, notas e contador, com as mesmas teclas de navegação.
5.3. Sincronizar deck e apresentador por `BroadcastChannel('atlas-deck-sessao-N')`, nos dois sentidos, sem eco infinito.
5.4. Tecla P e botão "Apresentador" abrem a janela.
5.5. Commit: "Cria a janela do apresentador".

## 6. Testes de ponta a ponta
6.1. Criar `tests/e2e/apresentacao.spec.ts`:
   - setas, Espaço, PageDown, PageUp, Home e End trocam de slide e o `#N` acompanha;
   - abrir `#5` começa no quinto slide; `#conteudo` não quebra o deck;
   - N mostra as notas do slide atual; Esc fecha;
   - O abre a visão geral; clicar numa miniatura vai para o slide;
   - P abre a janela do apresentador; avançar numa janela muda a outra;
   - deslizar o dedo avança e volta;
   - nenhum slide das sessões 0 e 1 transborda em 1280 × 720;
   - sem rolagem horizontal em 375 px; nenhum erro no console.
6.2. Ajustar `tests/e2e/casca.spec.ts` ao deck novo.
6.3. Commit: "Testa o motor de apresentação".

## 7. Fechamento
7.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
7.2. Marcar a Fase 3 como concluída no [roadmap](../roadmap.md).
7.3. Commit: "Conclui a Fase 3" e merge de `phase-3-motor-de-apresentacao` em `main`.

## Desvios registrados

- Os grupos 3, 4 e 5 foram feitos num commit só: o deck, as notas, a visão geral e a janela do apresentador dividem o mesmo controle (`controle.ts`: teclado, `#N`, toque e sincronização entre janelas).
- Listas longas (5 itens ou mais, com frases compridas) usam letra menor no slide, para caber em 1280 × 720 sem cortar texto.
- Na definição, a sigla só aparece entre parênteses quando é diferente do termo (evita "OLTP (OLTP)").
- Os testes da casca passaram a rodar com movimento reduzido, e os testes dos efeitos da capa rodam um de cada vez, com mais tempo. Sem placa de vídeo, o 3D da capa roda na CPU e, com vários testes ao mesmo tempo, atrasava o glitch e o carregamento do Three.js (falhava também antes desta fase).
