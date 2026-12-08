# Fontes

Material reunido ao longo do projeto, incluindo as referências das versões anteriores (v1 a v3). Toda afirmação técnica do Atlas deve poder ser rastreada até uma destas fontes. Uma fonte nova entra aqui antes de ser usada no conteúdo.

**Legenda de situação**
- ✅ link registrado no projeto (já aparecia nas referências da v3)
- 🔗 link ainda não registrado: incluir antes de citar no conteúdo
- ❌ fora do ar: a fonte não abriu na data indicada e foi substituída
- ⚠️ texto integral não verificado: não usar como base de uma afirmação sem conferir

---

## 1. Encontros e e-mails do time (fonte primária)

E-mails "Conhecimento técnico AIDP", de Rodrigo Minati. Todos trataram da **camada de armazenamento**. Definem a sequência e o escopo das sessões do Atlas. O acesso exige a caixa de correio e os links individuais não estão registrados no projeto.

| Data | Temas | Sessão do Atlas |
|---|---|---|
| 06/10 | Arquitetura: origens, aquisição, transformação, armazenamento, acesso, segurança e governança | **Sessão 0** (abertura: onde fica o armazenamento) |
| 13/10 | OLTP, OLAP e contexto de armazenamento | **Sessão 1** |
| 20/10 | RAW, schema-on-read/write, Spark, HDFS, Parquet e Iceberg | **Sessão 2** |
| 27/10 | Bronze, staging, Silver, modelo canônico e Gold | **Sessão 3** |
| 03/11 | Modelagem dimensional: fatos, dimensões, hierarquias e grão, com exemplos escolares | **Sessão 4** |

### Desenhos do time

| Arquivo | Conteúdo | Uso |
|---|---|---|
| `specs/assets/armazenamento-visual-v3.png` | "Armazenar para transformar. Transformar para decidir." ERP + CRM → Raw/Bronze → Silver → Gold → Consumo, com qualidade, quem consome e aplicação de cada área | **Sessão 3** (fonte principal), Sessão 0 (zoom no armazenamento) e caso contínuo de vendas |
| `Armazenamento-medalhao.excalidraw.md` e `Armazenamento-roteiro-email-v2.excalidraw.md` (na pasta `estudos-oracle/`) | Versões anteriores do mesmo desenho, com mais texto por área (o que fica armazenado, como o dado evolui, regra de qualidade) | Sessão 3 (texto de apoio) |
| `specs/assets/arquitetura.png` (salvo em 19/11/2026) | Mapa completo da arquitetura, com o armazenamento circulado como foco. Descrição abaixo | **Sessão 0** (fonte principal) |

#### O desenho de arquitetura

Não é uma sequência linear. É um mapa de blocos:

| Bloco | Posição | Relações desenhadas |
|---|---|---|
| **Origens** | Coluna à esquerda | Alimentam a aquisição |
| **Aquisição e Transformação** | Coluna ao lado das origens e faixa sobre o armazenamento | Recebe das origens e grava no armazenamento. A faixa de cima transforma dados que já estão armazenados |
| **Armazenamento** | Centro, circulado várias vezes | É o foco do desenho e do Atlas |
| **AI + Gen AI + ML** | Logo abaixo do armazenamento | Lê do armazenamento e grava nele (setas nos dois sentidos) |
| **Acesso e Disponibilização de Dados** | Coluna à direita | Lê do armazenamento e entrega para o consumo |
| **Governança (Orquestração, Catálogos)** | Faixa embaixo, de ponta a ponta | Atravessa todos os blocos, com seta de volta até as origens |
| **Segurança** | Faixa em cima e coluna à direita | Envolve todo o resto |

## 2. Normalização e modelagem de dados

| Fonte | Situação | Uso |
|---|---|---|
| [Database Normalization vs. Denormalization](https://medium.com/analytics-vidhya/database-normalization-vs-denormalization-a42d211dd891) — Analytics Vidhya | ✅ | Sessão 1 (modelo normalizado × dimensional), Sessão 4 |
| [Descobrindo a modelagem de dados: normalização](https://rfcosta85.medium.com/descobrindo-a-modelagem-de-dados-normaliza%C3%A7%C3%A3o-3263c49f243c) — RF Costa | ✅ | Apoio à sessão 1 |
| [Understanding Data Normalization in Data Modeling](https://medium.com/@datainsights17/understanding-data-normalization-in-data-modeling-7a4a70a54552) — Data Insights | ✅ | Apoio à sessão 1 |

## 3. Modelo canônico, integração e serviços

Artigos de Felipe Firmo, previstos como base do modelo canônico na sessão 3. Em 07/12/2026 o site não respondeu (o endereço não resolve), e a sessão 3 passou a usar o padrão Canonical Data Model, da tabela abaixo.

| Fonte | Situação | Uso |
|---|---|---|
| [Mas o que é modelo canônico, afinal? — Parte 1](https://felipefirmo.com.br/2012/07/03/mas-o-que-e-modelo-canonico-afinal/) | ❌ fora do ar em 07/12/2026 | Previsto para a sessão 3 |
| [Mas o que é modelo canônico, afinal? — Parte 2](https://felipefirmo.com.br/2013/01/07/mas-o-que-e-modelo-canonico-afinal-parte-2/) | ✅ ⚠️ | Só como leitura complementar |
| [Modelo canônico: normalização semântica](https://felipefirmo.com.br/2013/02/14/modelo-canonico-normalizacao-semantica/) | ❌ fora do ar em 07/12/2026 | Previsto para a sessão 3 |
| [Modelo canônico: estudo de caso](https://felipefirmo.com.br/2014/02/07/modelo-canonico-estudo-caso/) | ❌ fora do ar em 07/12/2026 | Previsto para a sessão 3 |
| [Princípios de design de serviço](https://felipefirmo.com.br/2016/07/05/principios-de-design-de-servico/) | ✅ | Leitura complementar |

| Fonte | Situação | Uso |
|---|---|---|
| [Canonical Data Model — Enterprise Integration Patterns](https://www.enterpriseintegrationpatterns.com/patterns/messaging/CanonicalDataModel.html) — Gregor Hohpe e Bobby Woolf | ✅ | Sessão 3 (um formato comum, "independent from any specific application"; cada aplicação produz e consome nele; a conta de tradutores: 2 aplicações, 2 × 4; 3, 6 × 6; 6, 30 × 12) |

## 4. Domain-Driven Design

Bloco próprio da sessão 3, no caderno 2, ao lado do modelo canônico (decisão de 19/11/2026). Fica restrito a domínios e contextos delimitados.

| Fonte | Situação | Uso |
|---|---|---|
| [Domain-Driven Design Like a Pro — Parte 1](https://medium.com/raa-labs/part-1-domain-driven-design-like-a-pro-f9e78d081f10) — Anders Gill, Raa Labs, 09/11/2019 | ✅ | Sessão 3 (limites de contexto: "A bounded context defines the limits of applicability for a ubiquitous language"; a mesma palavra muda de sentido conforme o contexto, como o "Account" do artigo e o "cliente" do ERP × o do CRM) |
| Domain-Driven Design Reference — Eric Evans (PDF) | 🔗 | Leitura complementar |

## 5. Data Warehouse

| Fonte | Situação | Uso |
|---|---|---|
| [Data Warehousing Concepts — Oracle Database 19c](https://docs.oracle.com/en/database/oracle/oracle-database/19/dwhsg/introduction-data-warehouse-concepts.html) | ✅ | **Sessão 1** (referência técnica principal), Sessão 3 (seções 1.1 e 1.4: a staging "simplifies data cleansing and consolidation" de várias origens; o ODS "is not historically deep"; o EDW guarda a informação "in the most detailed format"; o data mart é "intentionally limited in scope" e pode ser físico ou só lógico, por visões) e Sessão 4 |

Para a arquitetura medalhão, a sessão 3 usa também (conferidas na Fase 12, em 07/12/2026):

| Fonte | Situação | Uso |
|---|---|---|
| [About Medallion Architecture — Oracle AI Data Platform](https://docs.oracle.com/en/cloud/paas/ai-data-platform/aidug/medallion-architecture.html) | ✅ | Sessão 3 (padrão em camadas para organizar o dado num lakehouse; a Bronze guarda o dado bruto "preserving the data in its original form" e apoia rastreabilidade e auditoria; a Silver limpa, remove duplicados e costuma juntar fontes; a Gold é a camada mais confiável, para painéis e modelos) |
| [What is the medallion lakehouse architecture? — Databricks](https://docs.databricks.com/aws/en/lakehouse/medallion) | ✅ | Sessão 3 ("organize data logically"; a qualidade melhora a cada camada; a Bronze cresce por acréscimo e permite reprocessar e auditar; a Silver valida, deduplica e normaliza; a Gold é agregada para análise e modelada de forma dimensional; é prática recomendada, "not a requirement") |

Para as afirmações sobre transações e concorrência no Oracle, a sessão 1 usa também o guia de conceitos do Oracle Database 19c (adicionados na Fase 1, em 19/11/2026):

| Fonte | Situação | Uso |
|---|---|---|
| [Transactions — Oracle Database 19c Concepts](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/transactions.html) | ✅ | Sessão 1 (COMMIT, ROLLBACK, atomicidade, durabilidade) |
| [Data Concurrency and Consistency — Oracle Database 19c Concepts](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-concurrency-and-consistency.html) | ✅ | Sessão 1 (leitura que não bloqueia escrita, bloqueio de linha) |

As afirmações específicas do Oracle nos exemplos da sessão 1 (leitura que não bloqueia escrita, ausência de autocommit no banco, redo log, índices bitmap, particionamento, visões materializadas) devem ser conferidas na documentação do Oracle Database 19c, com o trecho anotado na spec da fase.

Para a modelagem dimensional, a sessão 4 usa (conferidas na Fase 14, em 07/12/2026):

| Fonte | Situação | Uso |
|---|---|---|
| [Data Warehousing Logical Design — Oracle Database 19c](https://docs.oracle.com/en/database/oracle/oracle-database/19/dwhsg/data-warehouse-logical-design.html) | ✅ | Sessão 4 (cap. 2: "Star schemas divide data into facts and dimensions."; "Fact tables have measurement data."; "Dimension tables provide category data to give context to the fact data."; hierarquias como "natural rollups or aggregations within a dimension table"; o grão, "the level of detail"; chaves substitutas "are recommended for dimension tables"; fatos aditivos, semiaditivos e não aditivos) |
| [Grain — Kimball Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/) | ✅ | Sessão 4 ("The grain establishes exactly what a single fact table row represents."; o grão é declarado antes de escolher dimensões ou fatos; começar pelo grão atômico) |
| [Four-Step Dimensional Design Process — Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/four-4-step-design-process/) | ✅ | Sessão 4 (os quatro passos: o processo de negócio, o grão, as dimensões e os fatos) |
| [Additive, Semi-Additive, and Non-Additive Facts — Kimball Group](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/additive-semi-additive-non-additive-fact/) | ✅ | Sessão 4 (medidas aditivas somam em qualquer dimensão; razões não somam; guardar as partes aditivas e calcular a razão depois de somar) |

## 6. Armazenamento e processamento distribuído

Base da **sessão 2** (encontro de 20/10). Este bloco tinha saído da jornada anterior e volta agora. As fontes de HDFS, Spark, Parquet e Iceberg foram conferidas na Fase 11, em 07/12/2026.

| Fonte | Situação | Uso |
|---|---|---|
| [HDFS Architecture — Apache Hadoop](https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html) | ✅ | Sessão 2 (versão 3.3.5: o arquivo é uma sequência de blocos do mesmo tamanho, exceto o último; "A typical block size used by HDFS is 128 MB"; o NameNode guarda os metadados e o mapa bloco → DataNode, e o dado nunca passa por ele; heartbeats e nova replicação; vazão acima de latência) |
| [hdfs-default.xml — Apache Hadoop](https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/hdfs-default.xml) | ✅ | Sessão 2 (padrões: `dfs.replication` = 3, "Default block replication"; `dfs.blocksize` = 134217728, 128 MB) |
| [Cluster Mode Overview — Spark](https://spark.apache.org/docs/latest/cluster-overview.html) | ✅ | Sessão 2 (versão 4.3.0: driver com o SparkContext, executores nos nós, tarefas enviadas aos executores; glossário de tarefa, job e estágio) |
| [RDD Programming Guide — Spark](https://spark.apache.org/docs/latest/rdd-programming-guide.html) | ✅ | Sessão 2 ("Spark will run one task for each partition"; por padrão, uma partição por bloco do arquivo; o shuffle redistribui os dados entre partições, copiando entre executores e máquinas; lê de HDFS, disco local, S3 e outros) |
| [Tuning Spark — Spark](https://spark.apache.org/docs/latest/tuning.html) | ✅ | Sessão 2 (localidade dos dados: o Spark prefere rodar a tarefa onde o dado está, mas nem sempre consegue) |
| [Parquet Files — Spark SQL](https://spark.apache.org/docs/latest/sql-data-sources-parquet.html) | ✅ | Sessão 2 (o Spark lê e grava Parquet preservando o schema; na leitura, as colunas viram anuláveis) |
| [Overview — Apache Parquet](https://parquet.apache.org/docs/overview/) | ✅ | Sessão 2 ("column-oriented data file format"; compressão e codificação) |
| [Concepts — Apache Parquet](https://parquet.apache.org/docs/concepts/) | ✅ | Sessão 2 (grupo de linhas, pedaço de coluna contíguo no arquivo, página; um pedaço por coluna em cada grupo) |
| [File Format — Apache Parquet](https://parquet.apache.org/docs/file-format/) | ✅ | Sessão 2 (os metadados do arquivo vêm depois dos dados e dizem onde começa cada pedaço de coluna; o leitor lê os metadados primeiro para achar as colunas que quer) |
| [Page Index — Apache Parquet](https://parquet.apache.org/docs/file-format/pageindex/) | ✅ | Sessão 2 (estatísticas de limite inferior e superior por página, usadas para pular páginas na leitura) |
| [Introduction — Apache Iceberg](https://iceberg.apache.org/docs/latest/) | ✅ | Sessão 2 (versão 1.12.0: "open table format for huge analytic datasets"; adiciona tabelas a motores como Spark, Trino e Flink) |
| [Reliability — Apache Iceberg](https://iceberg.apache.org/docs/latest/reliability/) | ✅ | Sessão 2 (snapshots no arquivo de metadados; o commit troca o metadado atual numa operação atômica; leitores usam um snapshot consistente, sem trava; histórico e volta) |
| [Evolution — Apache Iceberg](https://iceberg.apache.org/docs/latest/evolution/) | ✅ | Sessão 2 ("schema updates are metadata changes, so no data files need to be rewritten"; coluna nova ganha um ID novo) |
| [Queries (Spark) — Apache Iceberg](https://iceberg.apache.org/docs/latest/spark-queries/) | ✅ | Sessão 2 (viagem no tempo com `VERSION AS OF` e `TIMESTAMP AS OF`; a consulta a um snapshot usa o schema daquele snapshot) |
| [Iceberg Table Spec — Apache Iceberg](https://iceberg.apache.org/spec/) | ✅ | Sessão 2 (campo ausente num arquivo de dados: usa o `initial-default`, senão `null`) |
| Oracle LiveLabs — Workshop 938 (particionamento) | 🔗 | Sessão 1 ("No Oracle") |
| Oracle LiveLabs — Workshop 3689 (registrado como Lakehouse) | 🔗 | Sessões 2 e 3 |

Para schema-on-write e schema-on-read, a sessão 2 usa também (adicionadas na Fase 10, em 02/12/2026, com os trechos conferidos):

| Fonte | Situação | Uso |
|---|---|---|
| [CSV Files — Spark SQL](https://spark.apache.org/docs/latest/sql-data-sources-csv.html) (conferida na versão 4.3.0) | ✅ | Sessão 2 (schema aplicado na leitura; opção `mode`: `PERMISSIVE` põe nulo no campo malformado, `DROPMALFORMED` descarta a linha, `FAILFAST` para; linha com mais ou menos colunas que o schema) |
| [Data Integrity — Oracle Database 19c Concepts](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-integrity.html) | ✅ | Sessão 2 (restrições de integridade; "If the constraint is violated, then the statement rolls back") |
| [Tables and Table Clusters — Oracle Database 19c Concepts](https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/tables-and-table-clusters.html) | ✅ | Sessão 2 (a tabela tem um conjunto definido de colunas, cada uma com tipo; `ALTER TABLE ... ADD` acrescenta uma coluna; o tipo `DATE`) |

## 7. Inspirações visuais

Referências de interação e apresentação, **não são fontes técnicas sobre dados**. Orientam as fases 8 e 9 (camada visual). Servem de inspiração de ritmo e técnica, sem copiar layout, marca ou recursos visuais de nenhuma delas.

| Referência | Ideia aproveitável | Situação |
|---|---|---|
| Marsdesigner — site | Ritmo de rolagem narrativa e transições entre seções | 🔗 |
| Seletor de latas 3D | Objeto 3D que gira e troca de estado conforme a escolha (por exemplo, alternar entre Bronze, Silver e Gold) | 🔗 Vídeo não reproduzido |
| Timeline: caminho que se desenha | Linha que se desenha com a rolagem, ligando as etapas (fontes → Bronze → Silver → Gold → consumo) | 🔗 Só a descrição foi consultada; vídeo não reproduzido |
| Esboço das telas (`specs/assets/esboco-telas.webp`, 19/11/2026) | Desenho à mão do time: capa com índice e cadernos para abrir; caderno 1 fundacional com analogias (padaria, biblioteca); tela 2 com medalhão, canônico e DDD em blocos menores e bem visuais | ✅ Arquivo no projeto |
| Fichário com capa floral (print no esboço e foto mandada em 19/11/2026) | Referência de paleta e clima para a capa: creme rosado, lilás, roxo, verde-folha e mostarda; elástico vertical e argolas na lateral. Tem marca e estampa de terceiros: a capa do Atlas é um desenho próprio, sem copiar nenhuma das duas | Só referência, a imagem não entra no projeto |
| Caderno digital em tablet (print no esboço) | Páginas que viram como num caderno, com anotações à mão | 🔗 Só o print do esboço |
| "Data Warehouse Floor Plan" (imagem no esboço) | O armazenamento desenhado como a planta de um prédio: zonas de ingestão, processamento, data warehouse, data lake e consumo, com fluxos entre elas. Ideia para o mapa da sessão 0 e para as áreas da sessão 3 | 🔗 Só a imagem do esboço; é ilustração, não fonte técnica |

---

## Em aberto

- **Links faltantes (🔗):** registrar antes de qualquer citação no conteúdo. Na seção 6, restam só os workshops do LiveLabs.

## Decisões

- **19/11/2026 — Encontro de 06/10 vira a sessão 0.** Na versão atual, é uma abertura curta que mostra onde o armazenamento fica no mapa.
- **19/11/2026 — Caso contínuo é vendas (ERP + CRM).** É o exemplo do desenho do time e atravessa as cinco sessões. Os exemplos escolares do e-mail de 03/11 e a matrícula da Ana dos protótipos saem do conteúdo.
- **19/11/2026 — Dois cadernos.** A entrada é uma capa de fichário com dois cadernos: 1 Fundacional (sessões 0 e 1) e 2 Camada de armazenamento (sessões 2 a 4). Fonte cursiva só em títulos e notas à mão.
- **19/11/2026 — Analogias na sessão 1.** Padaria para OLTP e biblioteca para OLAP, depois das definições e antes do caso de vendas.
- **19/11/2026 — DDD entra no caderno 2.** Como bloco próprio da sessão 3, restrito a domínios e contextos delimitados.
- **19/11/2026 — Escopo é a camada de armazenamento.** Todos os encontros do time trataram dela. O bloco de 20/10 (RAW, Spark, HDFS, Parquet, Iceberg) volta à jornada como sessão 2.
