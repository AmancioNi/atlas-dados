# Fase 12 — Sessão 3: as áreas lógicas · Requisitos

Fase 12 do [roadmap](../roadmap.md). Escreve a **primeira metade da sessão 3** (encontro de 27/10) direto no modo lição. A metade trata das **áreas lógicas** do desenho do time (Bronze, Silver e Gold), da **Staging** e de como esses nomes se relacionam com ODS, EDW e data marts. Um mesmo pedido, o **PED-0004**, atravessa tudo de ponta a ponta. A segunda metade (DDD, modelo canônico, o pedido inválido separado, teste e encerramento) fica para a Fase 13.

Branch: `phase-12-sessao-3-areas-logicas`.

## Decisões da entrevista (07/12/2026)

| Pergunta | Decisão |
|---|---|
| Qual pedido atravessa as áreas? | **PED-0004, do Studio Lúmen.** No ERP, o cliente é E-104 (DOC-0004); no CRM, é C-04, "Studio Lumen", com o documento `doc 0004`. Na Silver, o pedido é associado ao cliente do CRM, o que já prepara o modelo canônico da Fase 13. Na Gold, entra nas vendas de fevereiro do Centro-Oeste. |
| Como tratar a Staging? | **Staging com painel dos termos.** A Staging tem definição própria e um contraste com a Bronze. ODS, EDW e data marts entram num painel curto, como no desenho do time, sem virar etapas do fluxo. |
| Qual o formato da cena? | **Uma cena e um "Experimente".** Uma cena narrada leva o pedido pelas três áreas e abre, em cada parada, o cartão da área: o que fica armazenado, a regra de qualidade, quem consome e a aplicação. No "Experimente", o aluno escolhe a área e vê como o pedido está guardado nela. |

"Nos dois modos", no "Pronto quando" do roadmap, vale como **no modo lição e no modo projetar**, como nas Fases 10 e 11.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Sessão 3, primeira metade | `src/content/sessao-3.ts` (novo) | Abertura, conceitos, painel, exercício, analogia e o exemplo narrado (veja abaixo) |
| O pedido nas áreas | `src/lib/simulacao/areas.ts` (novo) | Lógica pura: como o PED-0004 fica em cada área, a conciliação pelo documento, o total de fevereiro por região e a reconciliação Gold × Silver |
| A cena narrada | `src/modes/licao/areas.ts` (novo) | O pedido sai do ERP e do CRM, passa por Bronze, Silver e Gold e chega ao consumo; termina com o "Experimente" |
| Publicação | `src/content/cadernos.ts` | A sessão 3 ganha `conteudo` e a nota `continua` |
| Fontes | `src/content/fontes.ts`, `specs/fontes.md` | O encontro de 27/10 e as duas fontes web do medalhão; o desenho do armazenamento e os conceitos de DW da Oracle já estão registrados |
| Testes | `tests/unit/`, `tests/e2e/` | Conteúdo, lógica, cena, sumário e lição de ponta a ponta |

### Não inclui

- DDD, modelo canônico e o exemplo interativo do pedido com ID ou data inválida: Fase 13. A regra de qualidade da Silver aparece no cartão e na cena (o PED-0006 fica separado), mas o exercício dela é da Fase 13.
- Teste final, "Para levar" e "Cuidado com" da sessão 3: Fase 13.
- Modelagem dimensional (fato, dimensão, grão): sessão 4. A Gold mostra "vendas por mês, produto e região" sem explicar o modelo.
- Tecnologias e formatos de cada área: já foram tratados na sessão 2. Como diz o desenho, as áreas não exigem serviços nem cópias físicas separadas.

## O conteúdo

A ordem segue o princípio da missão: definição, analogia e depois exemplos. Toda afirmação técnica tem fonte.

| Parte | Bloco | Tipo | O que diz |
|---|---|---|---|
| Conceitos | `bronze` | definição | **Bronze (Raw / Entrada)**: a área que preserva o dado como chegou das fontes, com a origem registrada |
| Conceitos | `silver` | definição | **Silver (tratados e integrados)**: a área onde o dado é validado, padronizado e relacionado entre as fontes |
| Conceitos | `gold` | definição | **Gold (prontos para o negócio)**: a área com modelos, métricas e data marts preparados para a análise |
| Conceitos | `staging` | definição | **Staging**: uma área de apoio à carga, para resultados intermediários, com propósito e retenção definidos pela arquitetura |
| Conceitos | `staging-ou-bronze` | contraste | **Staging × Bronze**: trabalho temporário × registro preservado. Responde à pergunta "Se eu apagar, perco alguma coisa?" |
| Conceitos | `outros-termos` | comparação | **O painel**: Staging, ODS, EDW e data mart. Colunas: "O que é" e "Nesta proposta". Nota do desenho: não são etapas obrigatórias do fluxo |
| Conceitos | `em-que-area` | quiz (exercício) | "Em que área fica?" Situações do caso de vendas, com as alternativas Staging, Bronze, Silver e Gold |
| Analogia | `analogia-cozinha` | analogia | **A cozinha do restaurante** (veja abaixo) |
| Exemplos | `um-pedido-pelas-areas` | exemplo narrado | O PED-0004 de ponta a ponta (veja abaixo) |

Cada definição de área segue o desenho do time e tem as quatro características do cartão:
- o que fica armazenado;
- a regra de qualidade;
- quem consome;
- a aplicação no exemplo.

O texto das quatro características é o mesmo nas definições e na cena.

Detalhes da sessão:
- **Objetivo da sessão** (missão): explicar as áreas lógicas, o papel de cada uma e como o mesmo dado evolui entre elas. Os objetivos listam o que esta fase cobre, mais os da Fase 13 com a nota "continua".
- **Duração:** `duracaoMin` provisória de 60, revista na Fase 13.
- Cada bloco tem notas do apresentador e, onde couber, uma pergunta para a turma.
- O nome das áreas segue o desenho: o nome descritivo é o principal, e Bronze, Silver e Gold são "referências de nomenclatura, não nomes universais".

### A analogia: a cozinha do restaurante

| No restaurante | Na arquitetura |
|---|---|
| **Recebimento**: a mercadoria entra como veio, com a nota do fornecedor guardada | Bronze |
| **Pré-preparo**: lavar, cortar e porcionar; o que está estragado vai para a caixa de devolução, e não para a panela | Silver |
| **Prato montado**: pronto para o cliente, do jeito do cardápio | Gold |
| **Bancada**: espaço de apoio, limpo no fim do turno; ninguém guarda nada ali para amanhã | Staging |

## O caso de vendas

O caso já tem tudo o que a cena precisa:
- o PED-0004: 03/02/2026, cliente E-104, produto P05 (Headset), 4 unidades a R$ 320, total de R$ 1.280;
- o cliente E-104 no ERP e o C-04 no CRM, com o documento escrito de jeitos diferentes;
- a função `normalizarDocumento`.

A fase acrescenta só a lógica em `areas.ts`, sem dados novos:
- **Bronze:** a linha do PED-0004 como chegou no lote 1, e a linha do Studio Lumen como chegou do CRM, cada uma com origem, lote e data de ingestão.
- **Silver:** o PED-0004 tipado (data como data, quantidade como número). É associado ao C-04 porque `normalizarDocumento('DOC-0004') === normalizarDocumento('doc 0004')`, e herda a cidade e a região. Os pedidos com ID ou data inválida (o PED-0006 e o pedido sem ID) ficam separados.
- **Gold:** as vendas de fevereiro de 2026 por região. O Centro-Oeste soma R$ 1.280 (o PED-0004). O PED-0006, de 30/02, não entra, porque ficou separado na Silver.
- **Reconciliação:** o total da Gold é igual ao total dos pedidos válidos da Silver no mesmo período. Essa é a regra de qualidade da Gold.

## A cena narrada: o pedido pelas áreas

O palco é uma folha com quatro colunas, da esquerda para a direita:
- as fontes (ERP e CRM);
- Bronze;
- Silver;
- Gold.

No canto fica o consumo (um painel de vendas). As cores das áreas seguem a paleta do Atlas, não as do desenho de referência.

| Passo | O que acontece |
|---|---|
| 1 | **De onde vem.** O PED-0004 no ERP e o cliente C-04 no CRM, cada um com o próprio documento. |
| 2 | **Bronze.** Os dois chegam como vieram, com origem, lote e data de ingestão. O cartão da Bronze se abre. |
| 3 | **Silver.** O pedido é validado, tipado e associado ao cliente do CRM pelo documento normalizado. O PED-0006 sai para a caixa "separado para análise". O cartão da Silver se abre. |
| 4 | **Gold.** O pedido entra em "vendas de fevereiro, Centro-Oeste: R$ 1.280". A conferência mostra que o total bate com a Silver. O cartão da Gold se abre. |
| 5 | **Consumo.** O painel mostra as vendas por região, e o pedido do Studio Lúmen está dentro de uma barra. |
| 6 | **"Experimente".** O aluno escolhe Bronze, Silver ou Gold e vê como o PED-0004 está guardado ali: a linha de texto, o registro integrado ou a linha agregada. O cartão da área escolhida fica aberto. |

- As frases da folha vêm do conteúdo (os `cenarios` do bloco), como nas Fases 8 a 11.
- Com movimento reduzido, cada passo abre direto no estado final.
- A Staging aparece na cena só como uma bancada pontilhada entre Bronze e Silver, com a etiqueta "Staging (opcional)". Ela não é uma parada do pedido.

## Fontes

| Fonte | Situação | Trechos usados |
|---|---|---|
| **Encontro de 27/10** | Nova, interna | — |
| **Desenho do armazenamento** (`desenho-armazenamento`) | Já registrada | Fonte principal das áreas e dos cartões. Os textos de apoio vêm do `Armazenamento-medalhao.excalidraw.md` |
| **About Medallion Architecture**, do Oracle AI Data Platform | Nova, conferida em 07/12/2026 | "The bronze layer stores raw data ingested from your source systems, preserving the data in its original form."; "Data in the silver layer is often joined across sources to provide standardized, consistent information."; o ouro como "the most trustworthy" |
| **What is the medallion lakehouse architecture?**, da Databricks | Nova, conferida em 07/12/2026 | "a data design pattern used to organize data logically"; a Bronze "Enables reprocessing and auditing by retaining all historical data"; a Silver com "deduplication, and normalization"; a Gold "aggregated data tailored for analytics and reporting"; "a recommended best practice but not a requirement" |
| **Data Warehousing Concepts**, do Oracle Database 19c (`oracle-dw-concepts`) | Já registrada | Staging ("simplifies data cleansing and consolidation for operational data coming from multiple source systems"), ODS ("not historically deep"), EDW ("in the most detailed format") e data mart ("intentionally limited in scope"; "can be physically instantiated or implemented purely logically") |

A Staging como "área temporária" vem do desenho do time ("Seu propósito e sua retenção precisam ser definidos") e da página da Oracle. O texto não afirma que a Staging é sempre apagada: diz que a retenção é decidida pela arquitetura.

## Requisitos gerais

- Tudo funciona só com o teclado.
- O modo projetar não transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 3.
- Não há rolagem horizontal em 375 px.
- O movimento reduzido é respeitado.
- Nenhum erro no console.
- `npm run revisao` gera o roteiro da sessão 3.
- O visual não lembra o site de referência.
