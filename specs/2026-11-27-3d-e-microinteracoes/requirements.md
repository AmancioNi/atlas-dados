# Fase 9 — 3D e microinterações · Requisitos

Fase 9 do [roadmap](../roadmap.md). Traz o 3D para dentro da lição. A abertura de cada sessão ganha uma cena 3D, e na sessão 1 o banco da operação vira wireframe e se remonta como o armazenamento analítico. O site ganha um cursor de lápis e microinterações leves, e no modo projetar o cursor vira um ponteiro laser.

Tudo isso é empacotado como componentes, para as sessões 2 a 4 reaproveitarem. Tudo também tem uma alternativa estática, para quando não houver WebGL e para movimento reduzido.

Branch: `phase-9-3d-e-microinteracoes`.

## Decisões da entrevista (27/11/2026)

| Pergunta | Decisão |
|---|---|
| Onde entra a cena 3D de abertura? | **Na abertura das lições.** O primeiro passo de cada sessão mostra o caderno 3D se abrindo na mesa até a página da sessão. Aparece em sala, no modo projetar, e vale para as próximas sessões. |
| Em que momento a imagem vira wireframe? | **OLTP vira OLAP.** Na sessão 1, na lição "Por que a análise ganha um armazenamento próprio", o banco da operação se desmonta em wireframe e se remonta como o armazenamento analítico. |
| Até onde vão o cursor e as microinterações? | **Discreto, fora da projeção.** Cursor de lápis no site e microinterações leves em botões, abas, post-its e "Experimente". No modo projetar, o cursor vira um ponteiro laser grande. |

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Base 3D compartilhada | `src/effects/cena-3d/` | Carregamento sob demanda do three.js, o renderizador, a pausa fora da tela, a limpeza e a decisão "3D ou alternativa". O fichário da capa passa a usá-la. |
| Cena de abertura | `src/effects/cena-3d/abertura.ts`, `src/modes/licao/palcos.ts` | O caderno 3D se abre na mesa até a página da sessão, no palco da abertura |
| Banco que vira wireframe | `src/effects/cena-3d/wireframe.ts`, `src/modes/licao/exemplos.ts` ou `palcos.ts` | Na lição `por-que-separar`, o banco OLTP se desmonta em arestas e se remonta como o armazenamento analítico |
| Cursor | `src/effects/cursor.ts`, `src/styles/` | Lápis no site; ponteiro laser no modo projetar |
| Microinterações | CSS dos componentes | Botões, abas do sumário e da jornada, post-its, fichas do "Experimente", alternativas do quiz |
| Medição de desempenho | `scripts/` e `tests/e2e/` | Um script que mede os quadros por segundo das cenas 3D no navegador |
| Testes | `tests/unit/`, `tests/e2e/` | Alternativas, movimento reduzido, teclado, limpeza ao sair da lição, nenhum erro no console |

### Não inclui

- Conteúdo novo: textos, notas e blocos das sessões continuam os mesmos.
- Cenas 3D nas sessões 2 a 4: elas ainda não têm conteúdo. Os componentes ficam prontos para elas.
- Som.
- Mudar o fichário 3D da capa por fora: ele continua igual para quem vê, só passa a usar a base compartilhada.

## Base 3D compartilhada

- O three.js continua carregado por `import()` só quando uma cena 3D vai aparecer. A capa e a lição sem cena 3D não baixam o three.js.
- Uma função decide se a cena roda: precisa de WebGL e de movimento não reduzido. Se não roda, fica a alternativa estática, que é o desenho que o palco já tem hoje.
- O canvas pausa quando sai da tela ou quando a aba fica escondida, e é descartado (geometrias, texturas, renderizador) quando a lição muda ou a página sai.
- As cores vêm dos tokens de `tokens.css`, como no fichário.

## Cena de abertura

- No palco da abertura, o caderno da sessão está fechado na mesa, com a capa do Atlas e o número da sessão.
- No primeiro passo, a capa se abre e a câmera desce até a página, onde está o mapa com "você está aqui". A animação termina no mesmo enquadramento do palco plano de hoje.
- Os passos seguintes (os objetivos) seguem como hoje, sobre a página aberta.
- Voltar para o passo 1 repete a abertura. Abrir a lição direto num passo posterior mostra o caderno já aberto.
- No modo projetar, a cena ocupa o palco sem transbordar em 1280 × 720 e 1920 × 1080.
- Sem WebGL ou com movimento reduzido, o palco é o de hoje.

## Banco que vira wireframe

- Na lição `por-que-separar` (sessão 1), no passo em que a carga leva os dados para o armazenamento analítico:
  - o banco da operação, desenhado cheio, se desmonta em arestas (wireframe);
  - as arestas se reorganizam na forma do armazenamento analítico;
  - a forma se preenche de novo, com as cores do armazenamento.
- A animação dura até uns 2,5 s e termina no estado que a folha descreve. Voltar e avançar repete.
- Sem WebGL ou com movimento reduzido, o passo mostra os dois desenhos planos lado a lado, como o palco de hoje.

## Cursor e microinterações

- **Cursor de lápis** no site inteiro, só com mouse (`pointer: fine`). Em links e botões, a ponta do lápis indica o clique. O cursor do sistema volta em campos de texto.
- **Modo projetar:** o cursor vira um ponto laser grande, com um rastro curto, para a sala ver para onde o apresentador aponta. Ele some depois de uns segundos parado.
- **Microinterações leves**, todas em CSS, de até 200 ms:
  - botões afundam ao clicar;
  - as abas do sumário e da jornada saltam um pouco no hover e no foco;
  - os post-its se inclinam no hover;
  - a ficha escolhida no "Experimente" assenta com um pequeno balanço;
  - a alternativa do quiz carimba ao responder.
- O foco do teclado continua visível em tudo, e nenhuma microinteração depende só do mouse.
- Com movimento reduzido, não há animação nem rastro: o cursor de lápis e o laser continuam, sem movimento.

## Requisitos gerais

- As cenas 3D rodam a 60 quadros por segundo num notebook comum, medidas pelo script de desempenho.
- Tudo funciona só com o teclado.
- O modo projetar não transborda em 1280 × 720 e 1920 × 1080 nas lições com cena 3D.
- Sem rolagem horizontal em 375 px.
- Nenhum erro no console, e nenhum canvas fica vivo depois de sair da lição.
- O visual não lembra o site de referência.
