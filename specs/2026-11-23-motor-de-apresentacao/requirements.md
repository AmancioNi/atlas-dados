# Fase 3 — Motor de apresentação · Requisitos

Fase 3 do [roadmap](../roadmap.md). Transforma o esqueleto do modo apresentação num **deck de verdade**: os slides são gerados do conteúdo da sessão, navegados pelo teclado, pelo toque ou pela janela do apresentador, com endereço por slide, barra de progresso, notas e visão geral.

Branch: `phase-3-motor-de-apresentacao`.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Gerador de slides | `src/modes/apresentacao/slides.ts` | Função pura: sessão → lista de slides, cada um com seção, título, HTML e notas |
| Slides dos blocos | `src/modes/apresentacao/blocos.ts` | Uma versão simples de cada tipo de bloco para o slide (o visual final de cada sessão vem nas Fases 5 a 7) |
| Estado do deck | `src/modes/apresentacao/deck.ts` | Slide atual, ir para, avançar, voltar, início e fim; leitura e escrita do `#N` |
| Deck na tela | `src/modes/apresentacao/pagina.ts` | Quadro 16:9, barra de progresso, seção atual, contador e barra de controles |
| Notas sobre o slide | tecla **N** | Painel com as notas do slide atual |
| Janela do apresentador | tecla **P**, rota `/sessao-N/apresentador` | Slide atual, próximo slide e notas, sincronizada com o deck nos dois sentidos |
| Visão geral | tecla **O** | Grade com todos os slides, para pular direto para um deles |
| Toque | deslizar o dedo | Para a esquerda avança, para a direita volta |
| Testes | `tests/unit/`, `tests/e2e/` | Gerador, estado do deck, hash, teclado, notas, janela do apresentador, visão geral, toque |

### Os slides

Gerados de `Sessao`, sem texto próprio (regra da [tech stack](../tech-stack.md): os modos só leem o conteúdo):

1. **Título:** sessão, título, subtítulo, caderno e data do encontro (o slide de hoje).
2. **Objetivos** da sessão.
3. Para cada parte: **abertura da parte** (o título da parte) e **um slide por bloco**, seguindo o princípio 3 da [missão](../mission.md), "um conceito por tela".

| Bloco | O que o slide mostra |
|---|---|
| `definicao` | Termo, sigla por extenso, a frase e os títulos das características |
| `contraste` | As duas colunas, com pergunta e itens |
| `comparacao` | A tabela |
| `fluxo` | As etapas em sequência, com as transversais abaixo e a etapa em destaque |
| `analogia` | Título e a tabela "na história → no conceito" |
| `exemplo` | Título, enunciado e o aviso de que a interação está no modo estudo (as interações chegam nas Fases 5 a 7) |
| `quiz` | Título, instrução e as alternativas |
| `cuidado`, `paraLevar` | A lista, e a chamada para a próxima sessão |

A **seção** de cada slide é o título da parte. As **notas** vêm de `bloco.notas`; slides sem notas mostram "Sem notas para este slide."

### Teclado

| Tecla | Ação |
|---|---|
| → ↓ Espaço PageDown | Próximo slide |
| ← ↑ Shift+Espaço PageUp | Slide anterior |
| Home / End | Primeiro / último slide |
| F | Tela cheia (liga e desliga) |
| N | Mostra ou esconde as notas |
| P | Abre a janela do apresentador |
| O | Abre ou fecha a visão geral |
| Esc | Fecha as notas ou a visão geral |

As teclas não agem com Ctrl, Alt ou Meta, nem com o foco num campo de texto. PageUp e PageDown fazem os passadores de slide (clickers) funcionarem.

### Endereço por slide

- `#5` é o quinto slide (contando do 1). Abrir `/sessao-1/apresentacao#5` começa nele.
- Um hash que não é número (por exemplo, `#conteudo`, do "Pular para o conteúdo") é ignorado. Números fora do intervalo vão para o primeiro ou o último slide.
- Trocar de slide **substitui** o endereço (`replaceState`), sem criar uma entrada no histórico por slide: o voltar do navegador sai da apresentação, como no resto do Atlas.

### Janela do apresentador

- A tecla P (ou o botão "Apresentador") abre `/sessao-N/apresentador#N` numa janela separada, para ficar no notebook enquanto o projetor mostra o deck.
- Mostra o slide atual, o próximo slide (menor), as notas em letra grande e "slide X de Y".
- As duas janelas ficam sincronizadas pelo `BroadcastChannel`: avançar em qualquer uma muda as duas. A janela do apresentador aceita as mesmas teclas de navegação.
- A rota também funciona aberta direto, sem o deck, como uma "cola" da sessão.

### Acessibilidade

- O deck é uma região com `aria-roledescription="apresentação"`; cada slide é um `section` com `aria-roledescription="slide"` e `aria-label="Slide X de Y: título"`. Só o slide atual fica visível e acessível.
- Uma região `aria-live="polite"` anuncia o slide novo.
- A página tem um `<h1>` próprio (o título da sessão), para o foco na troca de página da Fase 2.
- Todo controle do teclado tem um botão equivalente na barra de controles: anterior, próximo, notas, apresentador, visão geral e tela cheia.

### Não inclui

- Transições animadas entre slides (Fase 8)
- O visual final de cada bloco e as interações dos exemplos (Fases 5 a 7)
- Cronômetro e relógio na janela do apresentador (não escolhidos na entrevista)
- Exportação para PDF (Fase 15)

## Decisões

| Decisão | Escolha | Por quê |
|---|---|---|
| Origem dos slides | **Gerados do conteúdo**: título, objetivos, abertura por parte e um slide por bloco | O conteúdo é escrito uma vez ([missão](../mission.md)). Uma correção aparece nos slides e no estudo |
| Notas e apresentador | **Janela separada** (P), sincronizada; tecla N mostra as notas sobre o slide | O instrutor conduz ao vivo com o projetor e precisa de notas e do próximo slide só para ele |
| Extras | **Visão geral (O)** e **controle por toque** | Escolhidos na entrevista de 23/11/2026. Cronômetro e relógio ficam de fora |
| Sincronização | `BroadcastChannel` por sessão (`atlas-deck-sessao-N`) | Nativo, sem servidor, funciona offline entre janelas do mesmo navegador |
| Histórico | `replaceState` ao trocar de slide | O voltar do navegador sai do deck em vez de voltar slide por slide |
| Tamanho do texto | Unidades do contêiner (`cqi`), como no esqueleto | O slide se lê igual em qualquer tamanho de tela e no projetor |
| Ferramenta | Motor próprio, sem reveal.js | Proibido pela [tech stack](../tech-stack.md) |

Sem dependências novas.

## Contexto

- **Pronto quando** (roadmap): um deck de teste com 3 slides navega por teclado e mostra as notas. Os testes unitários usam uma sessão de teste com 3 slides; os de ponta a ponta usam a sessão 1 real.
- **Slides que não cabem:** nenhum slide da sessão 0 ou 1 pode transbordar o quadro 16:9 em 1280 × 720. Um teste confere isso.
- **Celular:** o deck cabe na largura sem rolagem horizontal em 375 px; a barra de controles quebra em linhas.
- **Padrões a seguir:** [mission.md](../mission.md), [tech-stack.md](../tech-stack.md) e o código da Fase 2 (`Pagina.aoMontar` com limpeza, `textoParaHtml` para todo texto do conteúdo).
