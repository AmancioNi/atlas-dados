# Fase 11 — Sessão 2: armazenamento distribuído e formatos · Requisitos

Fase 11 do [roadmap](../roadmap.md). Escreve a **segunda metade da sessão 2** (encontro de 20/10) direto no modo lição e fecha a sessão. São quatro peças: o **HDFS**, que divide o arquivo em blocos e os replica entre máquinas; o **Spark**, que processa esses blocos em paralelo; o **Parquet**, que guarda o dado por coluna; e o **Iceberg**, que organiza os arquivos como uma tabela. Depois vêm o teste e o encerramento.

Branch: `phase-11-sessao-2-armazenamento-e-formatos`.

## Decisões da entrevista (07/12/2026)

| Pergunta | Decisão |
|---|---|
| Como as cenas de HDFS, Spark, Parquet e Iceberg se ligam? | **Um arquivo, quatro etapas.** O arquivo de pedidos do ERP, ampliado para um ano, atravessa as quatro cenas: o HDFS divide e replica, o Spark processa cada bloco, o resultado vira Parquet, e o Iceberg organiza os arquivos como tabela. |
| Qual capacidade do Iceberg a cena principal mostra? | **Evolução de schema.** O `canal_venda` da primeira metade volta: a coluna entra sem reescrever os arquivos antigos. O commit atômico do lote e a viagem no tempo aparecem como passos menores da mesma cena. |
| O que o teste final cobre? | **A sessão inteira.** Um quiz "Qual peça resolve?" com situações do caso de vendas, de RAW até Iceberg. |

O "Pronto quando" do roadmap ("a sessão 2 está completa de ponta a ponta") vale como: **as duas metades no modo lição e no modo projetar, com teste e encerramento, sem a nota "continua"**.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Sessão 2, segunda metade | `src/content/sessao-2.ts` | Conceitos, comparação, analogia, quatro exemplos narrados, teste e encerramento (veja abaixo) |
| O arquivo de um ano | `src/content/caso-vendas.ts` | Uma descrição em escala do arquivo de pedidos (tamanho, linhas, blocos), marcada como ilustrativa, ligada aos pedidos reais do caso |
| Quatro cenas narradas | `src/modes/licao/` (arquivo novo, como `schemas.ts`) | HDFS, Spark, Parquet e Iceberg, no mesmo estilo de folha desenhada à mão das cenas da Fase 10 |
| Lógica das cenas | `src/lib/simulacao/` (arquivo novo) | Divisão em blocos, réplicas, partes por tarefa, colunas lidas e snapshots, calculadas e testáveis fora da tela |
| Fim da nota "continua" | `src/content/sessao-2.ts` | A sessão 2 perde `continua`; o campo continua no tipo para as próximas sessões |
| Fontes | `src/content/fontes.ts`, `specs/fontes.md` | Os links 🔗 da seção 6 conferidos e registrados antes de citar |
| Testes | `tests/unit/`, `tests/e2e/` | Conteúdo, cenas, teste, encerramento e a sessão de ponta a ponta |

### Não inclui

- Cena 3D nova. As lições usam a abertura 3D da Fase 9.
- Instalação, comandos de operação ou configuração de cluster (HDFS, Spark ou Iceberg). A sessão explica o que cada peça faz, não como administrar.
- Outros formatos (ORC, Avro, Delta Lake, Hudi) além de uma menção, se uma fonte sustentar.
- Mudanças nas sessões 0 e 1, exceto o "Para levar" da sessão 1, se ele anunciar a sessão 2 de outro jeito.

## O conteúdo

A ordem segue a missão: definição, analogia, depois exemplos. Os blocos novos entram nas partes que a sessão 2 já tem, depois dos blocos da primeira metade, e as partes **Teste** e **Encerramento** fecham a sessão. Toda afirmação técnica tem fonte.

| Parte | Bloco | Tipo | O que diz |
|---|---|---|---|
| Conceitos | `hdfs` | definição | **HDFS (Hadoop Distributed File System)**: guarda arquivos grandes divididos em blocos, com cópias de cada bloco em máquinas diferentes. Características: blocos de tamanho fixo, réplicas, um nó que guarda o mapa (NameNode) e nós que guardam os blocos (DataNodes), feito para ler muito de uma vez |
| Conceitos | `spark` | definição | **Spark**: processa dados em várias máquinas ao mesmo tempo, dividindo o trabalho em tarefas. Características: um coordenador (driver), executores nas máquinas, uma tarefa por parte do dado, resultado parcial e combinação |
| Conceitos | `parquet` | definição | **Parquet**: formato de arquivo que guarda o dado por coluna, com o schema dentro do arquivo. Características: colunar, schema junto, compressão por coluna, estatísticas por grupo de linhas |
| Conceitos | `iceberg` | definição | **Iceberg**: formato de tabela que organiza arquivos (como Parquet) numa tabela com schema e histórico. Características: metadados e snapshots, commit atômico, evolução de schema, viagem no tempo |
| Conceitos | `linha-ou-coluna` | contraste | **Por linha × por coluna**: o CSV guarda pedido a pedido; o Parquet guarda coluna a coluna. Uma pergunta e três itens de cada lado |
| Comparação | `quatro-pecas` | comparação | As quatro peças lado a lado: o que resolve, em que camada fica (disco, processamento, arquivo, tabela), o que acontece sem ela |
| Analogia | `analogia-guarda-moveis` | analogia | Continua a mudança de Lia e Téo: as caixas vão para um **guarda-móveis** com vários depósitos e cópias (HDFS); uma equipe desembala em paralelo (Spark); as caixas passam a ser organizadas por tipo de objeto (Parquet); e um inventário com versões diz o que há em cada depósito (Iceberg). Com o limite da analogia escrito |
| Exemplos | `blocos-e-copias` | exemplo narrado | HDFS (veja abaixo) |
| Exemplos | `tarefas-em-paralelo` | exemplo narrado | Spark (veja abaixo) |
| Exemplos | `so-as-colunas` | exemplo narrado | Parquet (veja abaixo) |
| Exemplos | `tabela-com-historia` | exemplo narrado | Iceberg (veja abaixo) |
| Teste | `qual-peca-resolve` | quiz | A sessão inteira (veja abaixo) |
| Encerramento | `para-levar`, `cuidado` | para levar, cuidado com | Como na sessão 1 (veja abaixo) |

- Objetivos da sessão, da missão: a sessão 2 ganha os objetivos desta metade (dizer o que cada uma das quatro peças resolve e por que ler só as colunas economiza) e perde a nota `continua`.
- A `duracaoMin` é revista com o conteúdo completo.
- Cada bloco tem notas do apresentador e, onde couber, a pergunta para a turma.

## O arquivo de um ano

- O caso de vendas tem 12 pedidos. As cenas desta metade precisam de escala, então o conteúdo apresenta **o arquivo de pedidos de um ano** (`pedidos_2026.csv`) como ampliação ilustrativa, do mesmo jeito que a sessão 1 mostrou volumes no `olap-volume`: tamanho, número de linhas e número de blocos, com o aviso de que os números são ilustrativos.
- O tamanho é escolhido para dar **poucos blocos legíveis no palco** (por exemplo, 512 MB em 4 blocos de 128 MB, o tamanho padrão de bloco que a fonte do HDFS confirmar).
- As linhas que aparecem na tela são os pedidos reais do caso (PED-0001 em diante), com as mesmas colunas, incluindo `canal_venda` a partir do lote 2.

## As quatro cenas narradas

Mesmo modelo da Fase 10: palco 900 × 620, frases vindas dos `cenarios` do bloco, estado final de cada passo e, com movimento reduzido, cada passo abre pronto.

### 1. Blocos e cópias (HDFS)

- Palco: o arquivo de um ano no alto; abaixo, cinco máquinas e o NameNode com o mapa.
- Passos:
  1. O arquivo é grande demais para uma máquina só ler sozinha.
  2. O HDFS divide o arquivo em blocos de tamanho fixo.
  3. Cada bloco é copiado em máquinas diferentes (o fator de réplica que a fonte confirmar como padrão).
  4. O NameNode guarda o mapa: qual bloco está em qual máquina. Os dados não passam por ele.
  5. Uma máquina para. Todos os blocos ainda têm cópia, e o HDFS volta a completar as réplicas.
- **Experimente**: desligar uma ou duas máquinas mostra quais blocos continuam disponíveis.

### 2. Tarefas em paralelo (Spark)

- Palco: as mesmas máquinas com os blocos; o driver no alto.
- A pergunta do caso: **quantos itens foram vendidos por situação do pedido** (ou outra agregação simples com as colunas do caso).
- Passos:
  1. O driver recebe a consulta e divide o trabalho em tarefas, uma por parte do dado.
  2. Cada executor roda a sua tarefa perto do bloco que já está na máquina.
  3. Cada tarefa devolve um resultado parcial.
  4. Os parciais são combinados (troca de dados entre máquinas) no resultado final.
  5. A conclusão: o tempo depende da maior tarefa, não da soma de todas (frase sustentada pela fonte, ou sem número).
- Sem "Experimente".

### 3. Só as colunas da consulta (Parquet)

- Palco: o mesmo pedaço do arquivo nos dois jeitos: o CSV guardado por linha e o Parquet guardado por coluna.
- Passos:
  1. A consulta pede só duas colunas (por exemplo, `produto_id` e `quantidade`).
  2. No CSV, para achar essas colunas é preciso ler cada linha inteira.
  3. No Parquet, cada coluna fica junta: a leitura pega só as duas.
  4. Estatísticas por grupo de linhas (mínimo e máximo) deixam pular grupos inteiros num filtro, como `data` em abril.
  5. A conclusão: menos dado lido, a mesma resposta.
- **Experimente**: escolher as colunas da consulta mostra quanto de cada formato é lido (em colunas e numa barra proporcional, com números ilustrativos).

### 4. A tabela com história (Iceberg)

- Palco: a tabela `pedidos` como um cartão de metadados apontando para os arquivos Parquet; uma linha do tempo de snapshots embaixo.
- Passos:
  1. A tabela Iceberg é um conjunto de metadados que lista os arquivos Parquet do lote 1: o **snapshot 1**.
  2. Chega o `canal_venda`. Um `ALTER TABLE ... ADD COLUMN` muda só os metadados; os arquivos antigos não são reescritos. Comparar com a portaria parada e a gaveta da primeira metade.
  3. O lote 2 entra num commit só: quem lê vê o snapshot 1 inteiro ou o snapshot 2 inteiro, nunca a metade.
  4. A consulta atual mostra `canal_venda`, vazio nos pedidos do lote 1, como na leitura nova da gaveta.
  5. **Viagem no tempo**: consultar a tabela como ela estava no snapshot 1.
- **Experimente**: escolher o snapshot mostra as colunas e os pedidos que a consulta devolve.

## O teste

- Um quiz **"Qual peça resolve?"** com as alternativas **RAW**, **HDFS**, **Spark**, **Parquet** e **Iceberg**, e de 8 a 10 situações do caso de vendas.
- Cada alternativa é a resposta certa de pelo menos uma situação. Pelo menos duas pegadinhas, com a explicação do porquê (por exemplo: mudar o schema sem reescrever os arquivos é Iceberg, não Parquet; guardar o arquivo como chegou para reprocessar é RAW, não HDFS).
- O schema-on-write e o schema-on-read aparecem nas situações e explicações, já que o exercício da primeira metade treina o contraste.
- Se a lição ou o modo projetar não comportarem 5 alternativas, o ajuste é no layout do quiz, sem cortar alternativas.

## O encerramento

- **Para levar**: de 3 a 4 itens, cobrindo as duas metades (RAW e schema; as quatro peças). **Próxima**: "Na sessão 3: as áreas lógicas (Staging, Bronze, Silver e Gold)".
- **Cuidado com**: os enganos comuns, todos com fonte. Por exemplo: Parquet é formato de arquivo, Iceberg é formato de tabela; o Iceberg não é um banco nem um motor de consulta; o Spark não depende do HDFS para ler dados; os números das cenas são ilustrativos.
- O "Para levar" da sessão 1 continua anunciando a sessão 2 com o título certo.

## Fontes

- Os links 🔗 da seção 6 de `specs/fontes.md` são conferidos e registrados antes de qualquer citação: **HDFS Architecture** (blocos, tamanho padrão, réplicas, NameNode e DataNodes), **Cluster Mode Overview** do Spark (driver, executores, tarefas), a **documentação do Parquet** (formato colunar, grupos de linhas, estatísticas) e a do **Iceberg** (Reliability, evolução de schema e viagem no tempo).
- Onde uma afirmação das cenas precisar de outra página da mesma documentação (por exemplo, o shuffle no guia de programação do Spark), ela entra no registro antes de ser citada.
- O material local de Spark (`aulas/apache-spark`) pode apoiar, mas não ser a única fonte de uma afirmação.
- O encontro de 20/10 continua sendo a fonte interna da sessão.

## Requisitos gerais

- Tudo funciona só com o teclado.
- O modo projetar não transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 2.
- Sem rolagem horizontal em 375 px.
- Movimento reduzido respeitado: a lição abre os passos prontos.
- Nenhum erro no console.
- `npm run revisao` gera o roteiro da sessão 2 completa.
- O visual não lembra o site de referência.
