# Fase 8 — Sessão 0 na lição e redesign do site · Requisitos

Fase 8 do [roadmap](../roadmap.md). Leva a **sessão 0** para o modo lição, **remove o modo estudo e o deck**, que deixam de ser usados, e redesenha a **capa** e a **página do caderno** com a mesma estética de caderno da lição.

Com isso, as sessões 0 e 1 ficam inteiras no modo lição e o site todo passa a ter uma só linguagem visual: papel quadriculado, folha pautada, fichário e letra à mão.

Branch: `phase-8-sessao-0-e-redesign`.

## Decisões da entrevista (27/11/2026)

| Pergunta | Decisão |
|---|---|
| Como a sessão 0 vira lição? | **O pedido narrado no mapa.** O exemplo "O caminho de um pedido pelo mapa" vira uma cena narrada: o PED-0001 anda pelo mapa da arquitetura, bloco a bloco. Os outros blocos usam os palcos da Fase 7. |
| O que fazer com o estudo e o deck? | **Remover tudo e redirecionar.** O modo estudo, o deck e a janela do apresentador do deck saem. Os endereços antigos levam à lição equivalente, mantendo o bloco quando possível. |
| Até onde vai o redesign? | **Caderno de verdade.** A capa vira a capa de um caderno, e a página do caderno vira um sumário com abas por sessão. Mesma estética da lição. |

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Sessão 0 na lição | `src/modes/licao/` | Todos os blocos da sessão 0 como lições, com os palcos da Fase 7 |
| Pedido narrado no mapa | `src/modes/licao/exemplos.ts` | O PED-0001 percorre as 5 etapas do mapa, com o estado do pedido em cada uma |
| Remoção do estudo e do deck | `src/modes/estudo/`, `src/modes/apresentacao/` | O código sai. O que a lição ainda usa (simulações, rótulos) muda para `src/modes/licao/` ou `src/components/` |
| Redirecionamentos | `src/modes/roteador.ts` | `/sessao-N/estudo`, `/sessao-N/apresentacao` e `/sessao-N/apresentador` levam à lição e à janela do apresentador da lição |
| Capa de caderno | `src/modes/capa.ts`, `capa.css` | A capa desenhada como a capa de um caderno, com a estante de fichários e a jornada no mapa |
| Sumário do caderno | `src/modes/caderno.ts`, `caderno.css` | Uma folha pautada com o sumário: uma aba por sessão, o que cada uma cobre e o link para a lição |
| Roteiro do apresentador | `scripts/gerar-revisao.mjs` | `npm run revisao` gera o roteiro a partir das lições: passo a passo, com as frases e as notas |
| Testes | `tests/unit/`, `tests/e2e/` | Sessão 0 na lição, o pedido narrado, os redirecionamentos, a capa e o sumário; os testes do estudo e do deck saem |

### Não inclui

- Conteúdo novo: os blocos, os textos e as notas da sessão 0 continuam os mesmos. Muda como aparecem.
- Cenas narradas para os blocos da sessão 0 que não são exemplos: eles usam os palcos da Fase 7.
- 3D e microinterações novas: Fase 9. O fichário 3D da capa continua como está.
- Sessões 2 em diante.

## Sessão 0 na lição

| Bloco | Palco |
|---|---|
| Abertura | O título e os objetivos; o mapa com o lugar da sessão aceso |
| Arquitetura de dados (definição) | O termo e um post-it por característica |
| O mapa da arquitetura (fluxo) | As etapas do mapa, uma por passo, acendendo no desenho |
| A camada de armazenamento (definição) | O termo e um post-it por característica |
| O que entra e o que sai (contraste) | Duas colunas, um item de cada lado por passo |
| A jornada pelo armazenamento | O palco de jornada da Fase 7 |
| O caminho de um pedido (exemplo) | A cena narrada no mapa (veja abaixo) e, no último passo, "Experimente" |
| Em que bloco isso acontece? (quiz) | O palco de quiz, com carimbo e placar |
| Para levar e Cuidado com | A lista que encolhe, um item por passo |

## O caminho do pedido narrado

- O palco é o **mapa da arquitetura** desenhado à mão, com as 5 etapas do exemplo: Origens, Aquisição e Transformação, Armazenamento, AI + Gen AI + ML, e Acesso e Disponibilização.
- Um passo por etapa. Em cada passo, o pacote **PED-0001** anda pela seta até a etapa, a etapa acende, e uma ficha mostra o que o pedido é ali. As frases da folha são o título e a explicação de cada cenário do conteúdo.
- No Armazenamento, o mesmo pedido aparece em **três versões** (como chegou, validado e ligado ao cliente, somado no total de janeiro do Sudeste), uma de cada vez, como dizem as notas do apresentador.
- No passo do modelo, um pacote **volta** ao armazenamento com a previsão, para mostrar que o caminho passa por ele de novo.
- O último passo mostra a conclusão do conteúdo e, depois, "Experimente": clicar em qualquer etapa do mapa mostra a ficha do pedido nela.
- Os nomes e os códigos (PED-0001, E-101, C-01, P02) vêm do caso de vendas, não do roteiro.
- Com movimento reduzido, cada passo abre direto no estado final.

## Remoção do estudo e do deck

- Saem `src/modes/estudo/` e `src/modes/apresentacao/`, com o CSS, os testes (`deck.test.ts`, `slides.test.ts`, `apresentacao.spec.ts`) e as partes de `sessao-0.spec.ts` e `casca.spec.ts` que dependem deles.
- O que a lição usa desses arquivos (as simulações interativas, `rotuloDoTrecho`, `montarSimulacoes`) muda de lugar antes da remoção, sem mudar de comportamento.
- `Modo` em `src/lib/rotas.ts` continua aceitando `estudo`, `apresentacao` e `apresentador`, só para redirecionar. `modoDeEstudar` e `SESSOES_NA_LICAO` saem: toda sessão com conteúdo tem lição.
- Redirecionamentos, com `replaceState`, mantendo o bloco quando o endereço tem um:
  - `/sessao-N/estudo#bloco-<id>` → `/sessao-N/licao#<id>.1`
  - `/sessao-N/apresentacao#<slide>` → `/sessao-N/licao`, no bloco do slide quando dá para saber
  - `/sessao-N/apresentador` → a janela do apresentador da lição

## Capa de caderno

- A capa é desenhada como a **capa de um caderno**: cartão com textura, uma etiqueta colada com o nome do projeto e o lema escritos à mão, e o elástico.
- Abaixo, a **estante de fichários** (com o fichário 3D da Fase 2, sem mudanças) e a **jornada** no mapa, na folha quadriculada da lição.
- A legenda da jornada é uma lista de abas: cada sessão com o seu número, o lugar no mapa e o link para a lição, ou "em breve".

## Sumário do caderno

- A página do caderno é uma **folha pautada** com margem e furos, como a da lição.
- No topo, "Caderno N" e o título na letra à mão, com a descrição.
- Um **sumário** com uma **aba de fichário por sessão** na borda da folha. Cada linha do sumário: número da sessão, título, data do encontro, duração, o que a sessão cobre e o número de lições, com o link "abrir a lição".
- As sessões "em breve" aparecem no sumário, apagadas, sem link.
- A dica "em sala, use projetar" fica na margem, como anotação à mão.

## Roteiro do apresentador

- `npm run revisao` passa a ler as lições, não o conteúdo cru: para cada lição, os passos em ordem, com o título, as frases da folha, a anotação, a pergunta para a turma e as notas do bloco.
- O formato continua Markdown, com a mesma linha "Gerado por…" no topo.

## Requisitos gerais

- Tudo funciona só com o teclado, como na Fase 7.
- O modo projetar não transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 0.
- Sem rolagem horizontal em 375 px, na lição, na capa e no sumário.
- Movimento reduzido respeitado em tudo: a capa e o sumário não animam, e a lição abre os passos prontos.
- Nenhum erro no console.
- Nenhum link do site aponta para `/estudo` ou `/apresentacao`.
- O visual não lembra o site de referência.
