# Fase 5 — Sessão 1: conceitos de OLTP × OLAP · Requisitos

Fase 5 do [roadmap](../roadmap.md). Completa a **parte conceitual da sessão 1** nos dois modos: de "uma empresa faz duas coisas com dados" até "a análise ganha um armazenamento próprio".

O conteúdo da parte conceitual já existe desde a Fase 1 e aparece nos dois modos desde a Fase 4. Esta fase muda **como** ele é contado: a tabela de comparação ganha passos, os motivos para separar ficam explícitos e terminam no mapa da sessão 0, e o estudante pratica a diferença logo depois das definições.

Branch: `phase-5-sessao-1-conceitos`.

## Decisões da entrevista (23/11/2026)

| Pergunta | Decisão |
|---|---|
| Como a tabela OLTP × OLAP aparece na apresentação? | **Uma linha por seta.** Cada seta revela um aspecto, com OLTP e OLAP juntos; a conclusão vem no último passo. |
| Como fica "Por que a análise ganha um armazenamento próprio"? | **Motivos e mapa.** Os três motivos viram três passos, cada um com uma frase curta; no fim, o mapa da sessão 0 com a passagem das origens ao armazenamento acesa. |
| A parte conceitual ganha um exercício? | **"Operar ou analisar?"** Logo depois das definições, 6 frases do caso de vendas para classificar como OLTP ou OLAP, com correção na hora. Na apresentação, um slide com passos. |

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Tabela em passos | `src/modes/apresentacao/blocos.ts` | Toda tabela de comparação revela uma linha por passo; a conclusão vem num passo a mais |
| Motivos no bloco `fluxo` | `src/content/types.ts`, `validar.ts`, `gerar-revisao.mjs` | Campo opcional `motivos` (título e detalhe) e `noMapa` (etapas do mapa a acender no fim) |
| "Por que separar" | `src/content/sessao-1.ts` e os dois modos | Fluxo das 4 caixas, os 3 motivos um por passo e, no último passo, o mapa com origens, aquisição e armazenamento acesos |
| Exercício "Operar ou analisar?" | `src/content/sessao-1.ts` | Bloco `quiz` na parte Conceitos, depois da definição de OLAP, com 6 situações diferentes das 8 do teste final |
| Notas do apresentador | `src/content/sessao-1.ts` | Notas para os blocos novos e atualização das notas da tabela e de "Por que separar" |
| Testes | `tests/unit/`, `tests/e2e/` | Passos da tabela, motivos e mapa, exercício nos dois modos, nenhum slide transbordando |

### Não inclui

- Os exemplos da sessão 1 (transação, queda, última webcam, consultas, volume, Black Friday): Fase 6.
- Quiz final, "Para levar" e "Cuidado com" da sessão 1: Fase 7.
- Efeitos visuais e transições: Fases 8 e 9.

## Requisitos

### Tabela de comparação em passos

- O slide da tabela começa com o título e o cabeçalho das colunas (passo 0).
- Cada seta revela a próxima linha inteira (aspecto, OLTP e OLAP). Com 6 linhas, os passos 1 a 6.
- A conclusão aparece num passo a mais (passo 7). Depois dele, a seta vai para o próximo slide.
- As linhas ainda não reveladas não ocupam espaço diferente das reveladas: a tabela não "pula" ao revelar (as linhas ficam invisíveis, não removidas).
- A visão geral, as miniaturas e a janela do apresentador mostram a tabela completa no último passo, como os outros slides com passos.
- No modo estudo, a tabela aparece inteira, como hoje.

### Motivos para separar e o mapa

- O bloco `fluxo` ganha dois campos opcionais:
  - `motivos`: lista de `{ titulo, detalhe }`, mostrados em ordem.
  - `noMapa`: etapas do mapa da arquitetura que se acendem no fim (as de `ETAPAS_DO_MAPA`).
- Os três motivos de "Por que separar":
  1. **Disputa de recursos:** o relatório pesado compete com os pedidos por processador, disco e memória.
  2. **Modelo para operar, não para analisar:** o modelo normalizado exige muitas junções para responder perguntas amplas.
  3. **Sem passado:** o banco da operação guarda o estado atual, e a análise quer comparar períodos.
- A conclusão passa a ser: **"A análise ganha um armazenamento próprio."**, com a ligação ao mapa da sessão 0 (a carga periódica é a aquisição e transformação; o Data Warehouse fica no armazenamento).
- Na apresentação:
  - passo 0: título e o fluxo das 4 caixas, com o Data Warehouse destacado;
  - passos 1 a 3: um motivo por passo, numerados, acumulando;
  - passo 4: o fluxo e os motivos dão lugar ao mapa grande, com origens, aquisição e transformação e armazenamento acesos, e a conclusão.
- No estudo: o fluxo, os motivos numerados, o mapa com as etapas acesas e a conclusão, tudo visível. O mapa tem nome acessível que diz quais etapas estão acesas.
- O validador exige que cada etapa de `noMapa` exista no mapa e que um `fluxo` com `motivos` tenha ao menos 2.

### Exercício "Operar ou analisar?"

- Bloco `quiz` com id `operar-ou-analisar`, na parte Conceitos, logo depois da definição de OLAP.
- Alternativas: "Operar (OLTP)" e "Analisar (OLAP)".
- 6 situações do caso de vendas, metade de cada lado, cada uma com explicação curta e nenhuma repetida do quiz final:
  1. A expedição marca o PED-0011 como enviado. → Operar
  2. A diretoria compara as vendas de monitores de janeiro e fevereiro. → Analisar
  3. O vendedor abre o cadastro do Escritório Horizonte para avisar de um atraso. → Operar
  4. O financeiro quer saber quais regiões mais cresceram no último ano. → Analisar
  5. O vendedor corrige a quantidade do PED-0012 antes do envio. → Operar
  6. O marketing quer saber em que dia da semana os clientes mais compram. → Analisar
- Usa o que o quiz já tem nos dois modos: no estudo, botões com correção, explicação e placar; na apresentação, situação e resposta em passos.

## Fora do conteúdo

- O deck da sessão 1 passa de 26 para 27 slides (um a mais, o exercício).
- Nenhuma mudança na sessão 0, na capa ou no motor além do que a tabela e o fluxo precisam.
