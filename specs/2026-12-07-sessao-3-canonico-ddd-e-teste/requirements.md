# Fase 13 — Sessão 3: modelo canônico, DDD e teste · Requisitos

Fase 13 do [roadmap](../roadmap.md). Escreve a **segunda metade da sessão 3** (encontro de 27/10) e fecha a sessão. A metade tem quatro partes:
- os **contextos delimitados** do DDD: o "cliente" do ERP e o do CRM;
- o **modelo canônico**, que concilia esses contextos na Silver;
- o exemplo do **pedido inválido**, que é separado, corrigido na origem e reprocessado;
- o **teste** e o **encerramento**.

Branch: `phase-13-sessao-3-canonico-ddd-e-teste`.

## Decisões da entrevista (07/12/2026)

| Pergunta | Decisão |
|---|---|
| O que o exemplo do pedido inválido mostra? | **Separar, corrigir e reprocessar.** O PED-0006 e o pedido sem ID ficam separados na Silver. O ERP manda um lote de correção, e os dois são reprocessados a partir da Bronze e entram na Gold. O total de fevereiro muda e continua conferindo com a Silver. No "Experimente", o aluno liga e desliga as regras e a correção e vê o que fica separado e quanto a Gold soma. |
| Como mostrar DDD e modelo canônico? | **Uma cena narrada da tradução.** Os dois contextos ficam lado a lado, cada um com o seu "cliente": Faturamento, no ERP, e Relacionamento, no CRM. Os campos de cada lado são traduzidos para o Cliente canônico da Silver. No "Experimente", o aluno escolhe um campo e vê a regra de tradução. |
| O que o teste final cobre? | **A sessão inteira:** áreas, Staging, contextos e modelo canônico, com as pegadinhas explicadas, como no teste da sessão 2. |

"Pronto quando" do roadmap: a sessão 3 está completa de ponta a ponta, no modo lição e no modo projetar.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Sessão 3, segunda metade | `src/content/sessao-3.ts` | Conceitos, comparação, analogia, os dois exemplos, o teste e o encerramento (veja abaixo). A nota `continua` sai |
| Lote de correção | `src/content/caso-vendas.ts` | O lote 3 do ERP corrige o PED-0006 e o pedido sem ID (veja abaixo) |
| Lógica | `src/lib/simulacao/areas.ts` | Tradução para o Cliente canônico, regras ligáveis da Silver e reprocessamento com o lote de correção |
| Duas cenas narradas | `src/modes/licao/` | A tradução para o canônico e o ciclo separar → corrigir → reprocessar, cada uma com o seu "Experimente" |
| Fontes | `src/content/fontes.ts`, `specs/fontes.md` | O artigo de DDD conferido e o padrão Canonical Data Model; os artigos de Felipe Firmo ficam marcados como fora do ar |
| Testes | `tests/unit/`, `tests/e2e/` | Conteúdo, caso, lógica, cenas e a sessão 3 completa |

### Não inclui

- **Modelagem dimensional:** fica para a sessão 4. A Gold continua mostrando só "vendas por mês, produto e região".
- **Camada anticorrupção, eventos e outros padrões táticos do DDD:** o bloco fica restrito a domínios e contextos delimitados, como decidido em 19/11/2026.
- **Mudanças nas lições da Fase 12:** só a nota `continua` deixa de aparecer. O resto continua como está.

## O conteúdo

A ordem segue o validador da missão: as definições novas vêm antes das analogias, e todas as analogias vêm antes dos exemplos. Por isso as partes da sessão completa ficam assim:

| Parte | Tipo | Blocos |
|---|---|---|
| As áreas | conceitos | Os da Fase 12: `bronze`, `silver`, `gold`, `staging`, `staging-ou-bronze`, `outros-termos` e `em-que-area` |
| Contextos e modelo canônico | conceitos | `contexto-delimitado`, `modelo-canonico`, `um-cliente-dois-sentidos` |
| Comparação | comparacao | `ponto-a-ponto-ou-canonico` |
| Histórias | analogias | `analogia-cozinha` (Fase 12) e `analogia-ficha-tecnica` |
| Exemplos | exemplos | `um-pedido-pelas-areas` (Fase 12), `traducao-canonica` e `separar-corrigir-reprocessar` |
| Teste | teste | `o-que-resolve` |
| Encerramento | encerramento | `para-levar` e `cuidado` |

| Bloco | Tipo | O que diz |
|---|---|---|
| `contexto-delimitado` | definição | **Contexto delimitado** (*bounded context*, do DDD): a fronteira dentro da qual cada termo tem um só significado. Características: domínio, linguagem própria, o mesmo termo com outro sentido e o mapa de contextos |
| `modelo-canonico` | definição | **Modelo canônico**: um formato comum, independente de cada sistema, para o qual cada fonte é traduzida na integração. Características: independente das fontes, uma tradução por fonte, um acordo de significados e o lugar onde ele vive (a Silver) |
| `um-cliente-dois-sentidos` | contraste | **Cliente no Faturamento × cliente no Relacionamento.** No ERP, é quem compra e é faturado (E-104, DOC-0004). No CRM, é quem é atendido e acompanhado (C-04, cidade e região) |
| `ponto-a-ponto-ou-canonico` | comparação | **Traduzir direto × traduzir para o canônico.** Quantas traduções são necessárias com 2, 3 e 6 sistemas (2 × 4, 6 × 6, 30 × 12, segundo o padrão), o que muda quando entra uma fonte nova e onde fica o significado |
| `analogia-ficha-tecnica` | analogia | **A ficha técnica da cozinha** (veja abaixo). O conceito é "Modelo canônico" |
| `traducao-canonica` | exemplo narrado | O Studio Lúmen nos dois contextos, traduzido para o Cliente canônico (veja abaixo) |
| `separar-corrigir-reprocessar` | exemplo narrado | O ciclo do pedido inválido (veja abaixo) |
| `o-que-resolve` | quiz (teste) | "Área ou conceito?", com 10 situações e as alternativas Staging, Bronze, Silver, Gold e Modelo canônico. Duas pegadinhas são explicadas |
| `para-levar` | para levar | Resume as duas metades. Próxima: "Na sessão 4: a modelagem dimensional (fatos, dimensões, hierarquias e grão)." |
| `cuidado` | cuidado | Bronze, Silver e Gold são referências, não nomes universais; Staging não é sinônimo de Bronze; o modelo canônico não é um modelo da empresa inteira; separar não é apagar |

- Os objetivos ganham dois itens: explicar por que o mesmo termo muda de sentido entre contextos e o que o modelo canônico resolve; e acompanhar um pedido inválido até ele ser corrigido.
- A `duracaoMin` é revista para 110.

### A analogia: a ficha técnica da cozinha

Dois fornecedores mandam o mesmo ingrediente com nomes diferentes. Um chama de "cheiro-verde"; o outro, de "salsinha e cebolinha", em maço. Em vez de cada cozinheiro aprender a língua de cada fornecedor, a cozinha mantém uma **ficha técnica** com o nome da casa e a medida da casa. Quem recebe a mercadoria traduz a nota de cada fornecedor para a ficha.

| Na história | No conceito |
|---|---|
| Cada fornecedor | Um contexto: ERP ou CRM |
| A ficha técnica | O modelo canônico |
| Traduzir a nota de cada fornecedor | Uma tradução por fonte |
| Um fornecedor novo | Só mais uma tradução para a ficha |

## O caso de vendas: o lote de correção

- O ERP manda um terceiro lote, `pedidos_2026-03-31_correcao.csv`. Ele tem origem `erp`, é o lote 3 e foi ingerido em 02/04/2026 às 03:00, com as colunas do lote 1.
- O lote traz duas linhas:
  - o PED-0006 com a data corrigida para 2026-02-28;
  - o pedido que tinha chegado sem ID, agora como PED-0008, com os outros campos iguais.
- A Bronze guarda o lote 3 ao lado do lote 1, e nenhum dos dois é alterado. Na Silver, a linha corrigida substitui a separada: vale a ingestão mais recente.
- Com a correção, fevereiro na Gold passa de R$ 2.360 para R$ 2.645. O PED-0006 tem 3 mouses sem fio a R$ 95, do Sudeste. Março ganha o PED-0008: 1 monitor a R$ 950, do Nordeste.
- Os testes do caso continuam conferindo que os defeitos são só os listados, e que as linhas de correção são válidas.

## A cena: a tradução para o canônico

Três colunas:
- à esquerda, o contexto **Faturamento (ERP)** e o cliente dele, E-104: nome "Studio Lúmen", documento `DOC-0004`;
- à direita, o contexto **Relacionamento (CRM)** e o cliente dele, C-04: nome "Studio Lumen", documento `doc 0004`, Goiânia, Centro-Oeste;
- no meio, a ficha do **Cliente canônico** da Silver.

| Passo | O que acontece |
|---|---|
| 1 | **Dois contextos.** Cada lado diz o que "cliente" quer dizer ali. |
| 2 | **A chave.** O documento é normalizado (`DOC0004`) e vira a chave comum. |
| 3 | **O que vem de cada lado.** Os ids de origem vão para a ficha (E-104 e C-04). O nome vem do ERP, que fatura. Cidade e região vêm do CRM, que atende. |
| 4 | **Uma fonte nova.** Entra um terceiro sistema, por exemplo a loja online. Basta uma tradução nova para o canônico, e as outras não mudam. |
| 5 | **"Experimente".** O aluno escolhe um campo do canônico (chave, nome, região, ids de origem) e vê de onde ele vem e qual é a regra. |

- A regra "o nome vem do ERP" é uma proposta do exemplo, e não uma regra do DDD. O texto diz isso.
- A fonte nova do passo 4 é ilustrativa e é avisada como tal.

## A cena: separar, corrigir, reprocessar

| Passo | O que acontece |
|---|---|
| 1 | **Separados.** Na Silver, o PED-0006 (data inválida) e o pedido da posição 8 (sem ID) estão na caixa de separados. Fevereiro soma R$ 2.360. |
| 2 | **A análise.** Os dois voltam para o ERP como pendência, e ninguém corrige na Silver. |
| 3 | **A correção chega.** O lote 3 entra na Bronze ao lado do lote 1. |
| 4 | **Reprocessar.** A Silver relê a Bronze, e os dois pedidos passam nas regras e saem da caixa. |
| 5 | **A Gold de novo.** Fevereiro passa a somar R$ 2.645, e a conferência com a Silver continua batendo. |
| 6 | **"Experimente".** O aluno liga e desliga "ID obrigatório", "data válida" e "lote de correção". Ele vê os separados e o total de fevereiro. Com "data válida" desligada e sem a correção, o PED-0006 entra com 30/02, e o painel mostra o aviso de que a data não existe. |

- Os valores vêm de `areas.ts`; a cena não inventa números.

## Fontes

| Fonte | Situação | O que sustenta |
|---|---|---|
| **Part 1: Domain Driven Design like a pro** (Anders Gill, Raa Labs, 09/11/2019) | Conferida no navegador em 07/12/2026 | "A bounded context defines the limits of applicability for a ubiquitous language."; o significado das palavras "will therefore be determined based on which bounded context it belongs to"; o exemplo de "Account", com sentidos diferentes em dois contextos; o mapa de contextos como "a high-level, hand drawn diagram" |
| **Canonical Data Model** (Enterprise Integration Patterns, Hohpe e Woolf) | Conferida no navegador em 07/12/2026 | "design a Canonical Data Model that is independent from any specific application"; uma fonte nova pede só a tradução para o modelo canônico; as contas de 2, 3 e 6 aplicações |
| **Artigos de Felipe Firmo** | O domínio não respondeu em 07/12/2026 | Não são citados; o `fontes.md` registra que ficaram fora do ar |
| **Encontro de 27/10**, **desenho do armazenamento** e **medalhão** (Fase 12) | Já registradas | Os mesmos usos da Fase 12 |

O padrão Canonical Data Model é descrito para integração por mensagens. O texto usa a ideia (um formato comum e uma tradução por fonte) para a integração da Silver e diz isso nas notas do apresentador.

## Requisitos gerais

- Tudo funciona só com o teclado.
- O modo projetar não transborda em 1280 × 720 nem em 1920 × 1080, em nenhum passo da sessão 3.
- Não há rolagem horizontal em 375 px.
- O movimento reduzido é respeitado.
- Nenhum erro no console.
- `npm run revisao` gera o roteiro da sessão 3 completa.
- O visual não lembra o site de referência.
