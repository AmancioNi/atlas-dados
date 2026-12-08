# Fase 14 — Sessão 4: modelagem dimensional · Requisitos

Esta é a Fase 14 do [roadmap](../roadmap.md). Ela escreve a **sessão 4**, do encontro de 03/11, e completa o caderno 2. A sessão parte do grão, segue para fatos e medidas, depois dimensões e hierarquias, e termina com as vendas por mês, produto e região montadas a partir da Gold.

Branch: `phase-14-sessao-4-modelagem-dimensional`.

## Decisões (07/12/2026)

O usuário pediu para seguir direto, sem entrevista, com as opções recomendadas. As opções são as do padrão das sessões 2 e 3:

| Pergunta | Decisão |
|---|---|
| Qual é o grão do exemplo? | **Uma linha por pedido.** No caso, cada pedido tem um produto só, então o pedido é o grão mais detalhado: um produto, um cliente, um dia. |
| De onde vem a estrela? | **Dos pedidos válidos da Silver reprocessada (com o lote de correção).** A estrela fica na Gold. A "vendas por mês, produto e região" da sessão 3 vira uma consulta sobre ela, e o total de cada mês confere com a Gold da sessão 3. |
| Como mostrar? | **Duas cenas narradas**, como na sessão 3. Na primeira, o grão, a fato, as dimensões e as hierarquias, com um "Experimente" que troca o grão. Na segunda, a pergunta de negócio resolvida subindo nas hierarquias, com um "Experimente" que escolhe o nível de cada uma. |
| O que o teste final cobre? | **A sessão inteira**: grão, medida, dimensão e hierarquia, com duas pegadinhas explicadas. |

O "pronto quando" do roadmap: a sessão 4 está completa de ponta a ponta, no modo lição e no modo projetar.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Sessão 4 | `src/content/sessao-4.ts` | Conceitos, comparação, analogia, os dois exemplos, o teste e o encerramento |
| Jornada | `src/content/cadernos.ts` | A sessão 4 ganha conteúdo; o caderno 2 fica completo |
| Lógica | `src/lib/simulacao/dimensional.ts` | Dimensões com chave substituta, a fato no grão do pedido, as hierarquias, a agregação por nível e a troca de grão |
| Duas cenas narradas | `src/modes/licao/` | A estrela de vendas e a subida nas hierarquias, cada uma com o seu "Experimente" |
| Fontes | `src/content/fontes.ts`, `specs/fontes.md` | O capítulo de desenho lógico do Oracle 19c e três páginas de técnicas do Kimball Group |
| Sessão 3 | `src/content/sessao-3.ts` | O "Para levar" mantém a ponte para a sessão 4, que agora existe |
| Testes | `tests/unit/`, `tests/e2e/` | Conteúdo, lógica, cenas e a sessão 4 completa |

### Não inclui

- **Normalização formal, SCD e snapshots.** Ficam de fora, como diz o roadmap ("Fora do roadmap").
- **Snowflake, dimensões conformadas, fatos sem medida.** Ficam fora da sessão, e o "Cuidado" diz isso.
- **Uma dimensão de datas com o calendário inteiro.** A dimensão Data do exemplo tem só os dias com pedido, e o texto avisa.

## O conteúdo

| Parte | Tipo | Blocos |
|---|---|---|
| Grão, fatos e dimensões | conceitos | `grao`, `fato`, `dimensao`, `hierarquia`, `medida-que-soma` |
| Comparação | comparacao | `normalizado-ou-estrela` |
| Histórias | analogias | `analogia-nota-fiscal` |
| Exemplos | exemplos | `estrela-de-vendas`, `vendas-por-mes-produto-regiao` |
| Teste | teste | `o-que-e` |
| Encerramento | encerramento | `para-levar`, `cuidado` |

| Bloco | Tipo | O que diz |
|---|---|---|
| `grao` | definição | **Grão**: o que exatamente uma linha da tabela fato representa. Características: vem primeiro, o mais detalhado possível, um grão por fato, decide as perguntas |
| `fato` | definição | **Fato** (tabela fato): guarda as medidas de um processo de negócio, uma linha por grão. Características: medidas numéricas, chaves para as dimensões, cresce a cada evento, é o centro da estrela |
| `dimensao` | definição | **Dimensão**: tabela que dá o contexto das medidas: quem, o quê, quando, onde. Características: atributos descritivos, chave substituta, poucas linhas, filtra e agrupa |
| `hierarquia` | definição | **Hierarquia**: o caminho de agregação dentro de uma dimensão. Exemplos: dia → mês → ano; produto → categoria; cidade → região |
| `medida-que-soma` | contraste | **Soma em qualquer dimensão × não soma.** Valor e quantidade são aditivos; o preço médio é uma razão, que se calcula depois de somar |
| `normalizado-ou-estrela` | comparação | **Modelo normalizado × esquema estrela**: o objetivo, as tabelas, a consulta típica, a repetição e quem usa |
| `analogia-nota-fiscal` | analogia | **A nota fiscal do mercado.** O conceito é "Hierarquia", e o rótulo é "Grão, fato, dimensão e hierarquia" |
| `estrela-de-vendas` | exemplo narrado | O grão, as três dimensões, a fato e as hierarquias, com o PED-0004 |
| `vendas-por-mes-produto-regiao` | exemplo narrado | A pergunta de negócio resolvida pela estrela, conferida com a Gold da sessão 3 |
| `o-que-e` | quiz (teste) | "Grão, medida, dimensão ou hierarquia?", com 10 situações. Pegadinhas: a data do pedido (dimensão) e a tabela por mês (grão) |
| `para-levar` | para levar | Grão primeiro; a fato mede e a dimensão dá contexto; a hierarquia sobe e desce; a estrela da Gold responde à pergunta da sessão 3 |
| `cuidado` | cuidado | Os limites do exemplo e o que ficou fora |

## A lógica

- **Dimensões**, com chave substituta numerada a partir de 1:
  - Data: dia, mês e ano, só dos dias com pedido;
  - Produto: produto e categoria;
  - Cliente: cliente, cidade e região, a partir do Cliente canônico.
- **Fato de vendas**: uma linha por pedido válido, com as três chaves, o pedido, a quantidade e o valor.
- **Agregar por nível**: Tempo (dia, mês, ano), Produto (produto, categoria) e Local (cidade, região). O total não muda com o nível.
- **Trocar o grão**: por pedido, por mês e produto, ou por mês. Para cada grão, o número de linhas e as perguntas que ainda dá para responder.
- **Conferência**: em cada mês, o total da estrela é igual ao da Gold da sessão 3, com o lote de correção.

## As cenas

### A estrela de vendas

| Passo | O que acontece |
|---|---|
| 1 | **O grão.** A linha do PED-0004 vira a frase do grão: uma linha por pedido. |
| 2 | **As dimensões.** Data, Produto e Cliente aparecem com a chave substituta e os atributos do PED-0004. |
| 3 | **A fato.** No centro, a linha da fato com as três chaves, a quantidade (4) e o valor (R$ 1.280). |
| 4 | **As hierarquias.** Cada dimensão mostra o seu caminho: dia → mês → ano, produto → categoria, cidade → região. |
| 5 | **"Experimente".** O aluno troca o grão e vê quantas linhas a fato tem e que perguntas ainda dá para responder. |

### Vendas por mês, produto e região

| Passo | O que acontece |
|---|---|
| 1 | **A pergunta.** A fato mostra os pedidos, um por linha. |
| 2 | **Subir no tempo.** Dia → mês: as linhas se juntam por mês. |
| 3 | **Subir no produto e no local.** Produto → categoria e cidade → região. |
| 4 | **Conferir.** Fevereiro soma R$ 2.645, igual à Gold da sessão 3. |
| 5 | **"Experimente".** O aluno escolhe o nível de cada hierarquia e vê a tabela e o total, que não muda. |

## Fontes

| Fonte | Situação | O que sustenta |
|---|---|---|
| **Data Warehousing Logical Design** (Oracle Database 19c, cap. 2) | Conferida em 07/12/2026 | "Star schemas divide data into facts and dimensions."; "Fact tables have measurement data."; "Dimension tables provide category data to give context to the fact data."; hierarquias como "natural rollups"; o grão; chaves substitutas recomendadas para as dimensões |
| **Grain** (Kimball Group) | Conferida em 07/12/2026 | "The grain establishes exactly what a single fact table row represents."; o grão é declarado antes de escolher dimensões e fatos; começar pelo grão atômico |
| **Four-Step Dimensional Design Process** (Kimball Group) | Conferida em 07/12/2026 | Processo, grão, dimensões, fatos |
| **Additive, Semi-Additive, and Non-Additive Facts** (Kimball Group) | Conferida em 07/12/2026 | Medidas aditivas somam em qualquer dimensão; razões não somam, e se guardam as partes |
| **Encontro de 03/11** | Interna | O tema da sessão |

## Requisitos gerais

- Tudo funciona só com o teclado.
- No modo projetar, nada transborda em 1280 × 720 nem em 1920 × 1080, em nenhum passo da sessão 4.
- Em 375 px, não há rolagem horizontal.
- O movimento reduzido é respeitado.
- Não há erros no console.
- `npm run revisao` gera o roteiro da sessão 4.
- O visual não lembra o site de referência.
