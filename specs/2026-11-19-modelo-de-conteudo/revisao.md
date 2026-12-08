# Revisão técnica do conteúdo

Gerado por `npm run revisao` em 2026-11-20. Não edite à mão: corrija em `src/content/` e gere de novo.

---

## Sessão 0 — Onde fica o armazenamento

_O mapa da arquitetura de dados e o lugar, bem no centro, onde as próximas sessões acontecem._

Encontro: 2026-10-06 · Duração sugerida: 10 min

**Objetivos**

- Reconhecer os blocos de uma arquitetura de dados e o que cada um faz.
- Apontar onde fica a camada de armazenamento e por que ela está no centro.
- Saber que governança e segurança valem para todos os blocos.

### Conceitos

#### Arquitetura de dados

> Arquitetura de dados é a organização das partes que levam um dado de onde ele nasce até quem decide com ele.

- **Cada parte tem uma responsabilidade:** Uma recebe dados, outra guarda, outra entrega. Ninguém faz tudo.
- **As partes se ligam por fluxos:** O dado passa de uma parte para outra, e às vezes volta.
- **Algumas regras valem para todas as partes:** Quem pode ver o quê, de onde veio cada dado, quando cada rotina roda.

Exemplos: o pedido gravado no ERP aparecendo no painel de vendas da diretoria.

🗒️ Nota do apresentador: Comece pela pergunta de negócio: "como foram as vendas por região este mês?". Nenhum sistema sozinho responde. A arquitetura é o caminho que torna a resposta possível.

Fontes: Encontro de 06/10 — Arquitetura de dados; Desenho de arquitetura do time

#### O mapa da arquitetura

1. **Origens**: Os sistemas onde os dados nascem. No nosso caso, o **ERP** (Enterprise Resource Planning, o sistema de gestão: pedidos e produtos) e o **CRM** (Customer Relationship Management, o sistema de relacionamento com clientes).
2. **Aquisição e Transformação**: Traz os dados das origens e os transforma: valida, padroniza, integra. Atua na chegada e também sobre o que já está armazenado.
3. **Armazenamento** ★: Onde os dados ficam guardados, organizados em áreas, para serem transformados e consultados.
4. **AI + Gen AI + ML**: Modelos de inteligência artificial (AI), inclusive a generativa (Gen AI), e de aprendizado de máquina (ML, de machine learning). Leem os dados armazenados e gravam de volta o que produzem, como previsões.
5. **Acesso e Disponibilização de Dados**: Entrega os dados para quem vai usar: painéis, relatórios, outras aplicações.

Ligações:
- origens → aquisicao-transformacao: os dados saem das origens
- aquisicao-transformacao ↔ armazenamento: grava o que chegou e transforma o que já está guardado
- armazenamento ↔ ai-gen-ai-ml: lê o histórico e grava previsões
- armazenamento → acesso-disponibilizacao: entrega para o consumo

Transversais:
- **Governança (Orquestração, Catálogos):** Organiza o conjunto: a **orquestração** define quando e em que ordem cada rotina roda; os **catálogos** registram que dados existem, o que significam e de onde vieram.
- **Segurança:** Controla quem acessa cada dado, em todos os blocos, do começo ao fim.

O armazenamento fica no centro: todos os outros blocos gravam nele, leem dele ou os dois.

🗒️ Nota do apresentador: No desenho, a Aquisição e Transformação aparece duas vezes: ao lado das origens e numa faixa por cima do armazenamento. É a mesma responsabilidade agindo em dois momentos.

Fontes: Desenho de arquitetura do time (Blocos e setas do desenho, com o armazenamento circulado.); Encontro de 06/10 — Arquitetura de dados

#### Camada de armazenamento

> A camada de armazenamento é onde os dados ficam guardados entre a chegada e o uso, organizados para serem transformados e consultados.

- **Preserva o que chegou:** Guarda o dado como veio da origem, para auditar e para refazer uma carga sem buscar tudo de novo.
- **Guarda versões tratadas:** O mesmo dado evolui entre áreas: recebido, depois validado e integrado, depois pronto para o negócio.
- **Atende vários consumidores:** Painéis, relatórios e modelos de AI e ML leem da mesma base.

Exemplos: os pedidos do ERP guardados como chegaram; as vendas por mês, produto e região, prontas para o painel.

📖 O lema do desenho de armazenamento do time resume a ideia: **armazenar para transformar, transformar para decidir**.
📖 As áreas desse armazenamento (Bronze, Silver e Gold) são o tema da sessão 3.

Fontes: Desenho "Armazenar para transformar. Transformar para decidir."; Desenho de arquitetura do time

### Exemplo

#### Exemplo: O caminho de um pedido pelo mapa

A Papelaria Ponto Azul comprou 2 monitores (pedido PED-0001). Acompanhe esse pedido até o painel da diretoria.

- · **Origens: O pedido nasce no ERP.** O vendedor registra o PED-0001 no ERP. O cliente E-101 está no cadastro do ERP; a cidade e a região dele estão no CRM, como C-01.
- · **Aquisição e Transformação: Uma rotina traz o pedido.** No fim do dia, uma rotina copia os pedidos novos do ERP e os clientes do CRM para o ambiente analítico.
- · **Armazenamento: O pedido é guardado e tratado.** Primeiro, o PED-0001 fica guardado como chegou. Depois, é validado e ligado ao cliente do CRM. Por fim, entra no total de vendas de janeiro da região Sudeste.
- · **AI + Gen AI + ML: Um modelo aprende com o histórico.** Um modelo de previsão de demanda lê meses de pedidos como esse e grava, no armazenamento, quantos monitores devem ser vendidos no próximo mês.
- ✓ **Acesso e Disponibilização de Dados: O pedido vira decisão.** O painel da diretoria mostra as vendas por região. O PED-0001 está lá, somado aos outros pedidos do Sudeste em janeiro.

Em quase todo o caminho, o pedido passa pelo armazenamento ou volta para ele.

Fontes: Desenho de arquitetura do time; Desenho "Armazenar para transformar. Transformar para decidir."

### Teste

#### Teste: Em que bloco isso acontece?

Para cada situação, escolha o bloco do mapa.

1. O vendedor grava um novo pedido no ERP. → **Origens**. O ERP é um sistema de origem: é onde o pedido nasce.
2. Uma rotina copia os pedidos do dia do ERP para o ambiente analítico. → **Aquisição e Transformação**. Trazer dados das origens é aquisição.
3. Os pedidos copiados ficam guardados exatamente como chegaram, para auditoria. → **Armazenamento**. Guardar, inclusive o dado bruto, é responsabilidade do armazenamento.
4. Um modelo prevê a demanda de cada produto a partir do histórico de pedidos. → **AI + Gen AI + ML**. Previsão a partir de dados históricos é trabalho de ML.
5. A diretoria abre um painel com as vendas por região. → **Acesso e Disponibilização de Dados**. Entregar os dados para quem vai usar é acesso e disponibilização.

Fontes: Desenho de arquitetura do time

### Encerramento

#### Para levar

- Uma arquitetura de dados tem **origens**, **aquisição e transformação**, **armazenamento**, **AI + Gen AI + ML** e **acesso e disponibilização**.
- O **armazenamento** fica no centro: todos os outros blocos gravam nele ou leem dele.
- **Governança** e **segurança** não são etapas: valem para todos os blocos, do começo ao fim.

Próxima: Na sessão 1, a primeira pergunta: por que a análise precisa de um armazenamento separado dos sistemas que operam o negócio?

#### Cuidado com

- O mapa é **lógico**: um bloco não é necessariamente um servidor, um produto ou uma equipe.
- Os nomes dos blocos mudam de empresa para empresa. O que importa é a responsabilidade de cada um.
- O caminho nem sempre é de mão única: a transformação e os modelos de AI e ML também gravam no armazenamento.


---

## Sessão 1 — OLTP × OLAP

_Dois jeitos de trabalhar com dados, e por que a análise ganha um armazenamento próprio._

Encontro: 2026-10-13 · Duração sugerida: 40 min

**Objetivos**

- Definir OLTP e OLAP e dar um exemplo de cada no caso de vendas.
- Explicar o que uma transação garante (ACID).
- Explicar por que a análise costuma ir para um Data Warehouse.

### Conceitos

#### Uma empresa faz duas coisas com dados

**Operar** — "O que precisa acontecer agora?"

- Registrar o pedido de um cliente
- Baixar do estoque o produto vendido
- Atualizar o endereço de entrega de um cliente

**Analisar** — "O que aconteceu, e por quê?"

- Como as vendas evoluíram mês a mês?
- Quais produtos mais vendem em cada categoria?
- Qual é o valor médio de um pedido por cliente?

O primeiro trabalho se chama **OLTP**. O segundo, **OLAP**.

Fontes: Encontro de 13/10 — OLTP, OLAP e contexto de armazenamento

#### OLTP (Online Transaction Processing · processamento de transações)

> OLTP é o processamento das operações do dia a dia do negócio, como registrar um pedido, feito em transações curtas que mantêm os dados consistentes.

- **Transações curtas:** Cada operação termina em milissegundos.
- **Poucas linhas por vez:** Busca pela chave: "o pedido PED-0001", "o produto P02".
- **Muitos usuários ao mesmo tempo:** Vendedores, site e financeiro gravando juntos.
- **Estado atual:** Um `UPDATE` troca o valor, e o valor anterior deixa de existir na tabela.
- **Garantias ACID:** Tudo ou nada, mesmo que o sistema caia no meio.

Exemplos: registrar um pedido; emitir a nota fiscal; baixar o estoque; atualizar um cadastro.

🗒️ Nota do apresentador: O que define OLTP é o tipo de trabalho, não o tamanho do banco. Um ERP pode ter bilhões de linhas e continuar sendo OLTP.

Fontes: Encontro de 13/10 — OLTP, OLAP e contexto de armazenamento; Data Warehousing Concepts — Oracle Database 19c (Seção "Contrasting OLTP and Data Warehousing Environments".); Transactions — Oracle Database 19c Concepts

#### OLAP (Online Analytical Processing · processamento analítico)

> OLAP é o processamento que examina o conjunto dos dados, agregando muitos registros por várias perspectivas e ao longo do tempo, para responder perguntas de negócio.

- **Consultas longas e pesadas:** Segundos ou minutos, não milissegundos.
- **Muitas linhas por vez:** Soma, conta e agrupa milhares ou milhões de registros.
- **Poucos usuários:** Analistas, gestores, diretoria.
- **Histórico:** Compara períodos: este trimestre com o mesmo trimestre do ano passado.
- **Quase só leitura:** Os dados chegam em cargas periódicas, não pelo usuário.

Exemplos: vendas por categoria e mês; ranking dos produtos mais vendidos; valor médio do pedido por cliente.

Fontes: Encontro de 13/10 — OLTP, OLAP e contexto de armazenamento; Data Warehousing Concepts — Oracle Database 19c (Seção "Contrasting OLTP and Data Warehousing Environments".)

### Comparação

#### OLTP × OLAP, lado a lado

| | OLTP · operação | OLAP · análise |
|---|---|---|
| Objetivo | Executar o processo | Entender o negócio |
| Quem usa | Vendedores, site, financeiro | Analistas, gestores, diretoria |
| Consulta típica | Lê ou grava poucas linhas pela chave | Percorre e agrega muitas linhas |
| Como os dados mudam | Os usuários inserem e alteram registros o tempo todo | Cargas periódicas trazem os dados |
| Modelo | Normalizado: cada dado num lugar só | Desnormalizado ou dimensional, como o esquema estrela |
| Tempo | O estado atual, às vezes semanas ou meses | Meses ou anos de histórico |

A diferença não está no tamanho do banco, mas no tipo de trabalho.

Fontes: Data Warehousing Concepts — Oracle Database 19c (Seção "Contrasting OLTP and Data Warehousing Environments".)

#### Data Warehouse

> Um Data Warehouse é um banco de dados organizado para análise, que reúne dados de várias origens e guarda o histórico.

- **Orientado por assunto:** Organizado pelos temas do negócio, como vendas, e não pelos sistemas.
- **Integrado:** O cliente do ERP e o do CRM viram um só, com o mesmo significado.
- **Não volátil:** Os dados carregados não são alterados pelo dia a dia da operação.
- **Variante no tempo:** Guarda o histórico para comparar períodos.

Exemplos: as vendas de cinco anos, por produto, cliente e região.

Fontes: Data Warehousing Concepts — Oracle Database 19c (Características de um data warehouse: orientado por assunto, integrado, não volátil e variante no tempo.)

#### Por que a análise ganha um armazenamento próprio

1. **Sistemas OLTP**: ERP e CRM operando o negócio.
2. **Carga periódica**: Copia e integra os dados das origens, por exemplo toda noite.
3. **Data Warehouse** ★: Armazenamento analítico: integrado e com histórico.
4. **Análise (OLAP)**: Painéis e consultas da diretoria.

Três motivos: o relatório pesado disputa recursos com a operação; o modelo normalizado exige muitas junções para analisar; e o estado atual não guarda o passado que se quer comparar.

📖 No mapa da sessão 0, o Data Warehouse está dentro do **armazenamento**, e a carga periódica é a **aquisição e transformação**.
📖 **OLAP** é o tipo de trabalho; o **Data Warehouse** é o armazenamento organizado para ele.

Fontes: Encontro de 13/10 — OLTP, OLAP e contexto de armazenamento; Data Warehousing Concepts — Oracle Database 19c (Seção "Contrasting OLTP and Data Warehousing Environments".)

### Uma história: a padaria e a biblioteca

#### Analogia para OLTP: O balcão da padaria

Sábado de manhã, fila no balcão. Cada cliente pede, paga e leva: dois pães, um café, um bolo.

O caixa registra uma venda por vez, em segundos, e a próxima pessoa já está esperando.

Sobrou um único sonho na vitrine e duas pessoas pedem ao mesmo tempo. Só uma leva: o caixa não vende o que não tem.

A maquininha recusou o cartão. A venda não acontece pela metade: o pão volta para a cesta.

- Cada venda no balcão → Uma transação curta, que grava poucas linhas
- A fila de clientes → Muitos usuários ao mesmo tempo
- O último sonho, dois clientes → Concorrência: o banco não vende o mesmo item duas vezes
- A venda recusada não sai pela metade → Atomicidade: tudo ou nada
- O que está na vitrine agora → O estado atual

No caso de vendas, o balcão é o **ERP** registrando cada pedido.

🗒️ Nota do apresentador: Conte a história antes de mostrar as correspondências. O último sonho e a venda recusada voltam nos exemplos, como o P06 e a queda no meio da transação.

#### Analogia para OLAP: A biblioteca

Na biblioteca, ninguém escreve nos livros. As pessoas vão lá para ler, comparar e pesquisar.

O acervo chega em lotes, é catalogado por assunto e fica guardado por anos.

Quem pesquisa faz perguntas amplas, como "o que se publicou sobre pães nos últimos dez anos?". Para responder, consulta muita coisa de uma vez.

Agora imagine guardar ali uma cópia de cada venda da padaria, organizada por produto e por mês. A dona pergunta "o bolo vende mais no inverno?" sem atrapalhar a fila do balcão.

- Ler, não escrever → Quase só leitura
- O acervo chega em lotes → Cargas periódicas
- Catalogado por assunto → Organizado pelos temas do negócio, como no Data Warehouse
- Guardado por anos → Histórico
- Uma pergunta que consulta muita coisa → Uma consulta que agrega muitas linhas
- A biblioteca fica longe do balcão → A análise tem armazenamento próprio e não disputa a operação

No caso de vendas, a biblioteca é o **Data Warehouse**.

### Exemplos

#### Exemplo: Registrar um pedido são dois comandos

O Café Bom Grão compra 1 monitor (P02). O ERP precisa gravar o pedido novo PED-0013 e baixar o estoque do monitor, que está em 32.

```sql
INSERT INTO pedido (pedido_id, cliente_id, produto_id, quantidade)
     VALUES ('PED-0013', 'E-102', 'P02', 1);
UPDATE produto SET estoque = estoque - 1
 WHERE produto_id = 'P02';
COMMIT;
```

- · **Antes do COMMIT: Nada está garantido ainda.** As mudanças existem só dentro da transação. Outras sessões continuam vendo o estoque do monitor em 32 e não veem o PED-0013.
- ✓ **Depois do COMMIT: Pedido gravado, estoque em 31.** O `COMMIT` torna as duas mudanças permanentes ao mesmo tempo, e todas as sessões passam a vê-las.

Fontes: Transactions — Oracle Database 19c Concepts (COMMIT encerra a transação e torna as mudanças permanentes e visíveis para as outras sessões.)

#### Exemplo: E se o sistema cair no meio?

O `INSERT` do PED-0013 rodou. Antes do `UPDATE` do estoque, o servidor do ERP reinicia.

- ✗ **Cada comando confirmado sozinho: Inconsistente.** O pedido ficou gravado, mas o estoque do monitor continua em 32. O sistema acha que ainda tem um monitor que já foi vendido.
- ✓ **Os dois comandos numa transação: Nada aconteceu.** Ao voltar, o banco desfaz o que não foi confirmado: nem o pedido, nem a baixa no estoque. O vendedor registra de novo. Isso é **atomicidade**: tudo ou nada.

Fontes: Transactions — Oracle Database 19c Concepts (Uma transação é atômica: ou todas as mudanças são confirmadas, ou todas são desfeitas (rollback).)

#### Exemplo: A última webcam, duas vendas

Resta 1 Webcam Full HD (P06) em estoque. A loja e o site tentam vendê-la ao mesmo tempo.

- ✗ **Ler e depois gravar: Estoque negativo: −1.** As duas leram 1 antes de qualquer uma gravar e decidiram com um dado que já estava velho.
  1. Loja: `SELECT estoque` → 1, tem estoque
  2. Site: `SELECT estoque` → 1, tem estoque
  3. Loja: grava o pedido e baixa o estoque → 0, `COMMIT`
  4. Site: grava o pedido e baixa o estoque → −1, `COMMIT`
- ✓ **Gravar com condição: Correto: estoque 0.** A condição e a gravação estão no mesmo comando. A segunda sessão espera o bloqueio da linha, reavalia a condição e não vende o que não existe.
  1. Loja: `UPDATE … estoque >= 1` → 1 linha, bloqueia a linha do P06
  2. Site: o mesmo `UPDATE` → espera o bloqueio
  3. Loja: grava o pedido e faz `COMMIT` → estoque 0, libera o P06
  4. Site: retoma, a condição agora é falsa → 0 linhas, "sem estoque"

  ```sql
  UPDATE produto SET estoque = estoque - 1
   WHERE produto_id = 'P06' AND estoque >= 1;
  ```

🗒️ Nota do apresentador: No Oracle, quem espera é a segunda **gravação** na mesma linha. Uma consulta comum não bloqueia nem é bloqueada.

Fontes: Data Concurrency and Consistency — Oracle Database 19c Concepts (Um UPDATE bloqueia a linha até o fim da transação; quem tenta alterar a mesma linha espera e, se ela mudou, o comando é reavaliado.)

#### ACID (Atomicity, Consistency, Isolation, Durability · atomicidade, consistência, isolamento e durabilidade)

> ACID é o conjunto de quatro garantias que um banco transacional dá a cada transação.

- **Atomicidade:** Tudo ou nada: se cair no meio, o banco desfaz o que não foi confirmado.
- **Consistência:** Ao fim da transação, as regras declaradas no banco (chaves e restrições) continuam valendo.
- **Isolamento:** Transações ao mesmo tempo não atropelam uma à outra, como na disputa pela última webcam.
- **Durabilidade:** Depois do `COMMIT`, a mudança sobrevive a uma queda. No Oracle, o redo log garante isso.

Exemplos: a queda no meio (atomicidade); a última webcam (isolamento); o COMMIT do PED-0013 (durabilidade).

Fontes: Transactions — Oracle Database 19c Concepts (Propriedades ACID das transações e o papel do redo log na recuperação.)

#### Exemplo: Mesma tabela, outra pergunta

O vendedor quer saber a situação de um pedido. A diretoria quer o valor vendido por categoria em cada mês.

- · **Vendedor · OLTP: "O PED-0001 já foi entregue?".** Vai direto à linha pelo índice da chave primária (o identificador único de cada pedido). Lê 1 linha.

  ```sql
  SELECT situacao
    FROM pedido
   WHERE pedido_id = 'PED-0001';
  ```
- · **Diretoria · OLAP: "Quanto vendemos por categoria em cada mês?".** Percorre todos os pedidos, junta cada um com o seu produto e soma. Lê todas as linhas do período. Por região ainda não dá: a região do cliente está no CRM, outro sistema.

  ```sql
  SELECT pr.categoria,
         TRUNC(p.data_pedido, 'MM') AS mes,
         SUM(p.quantidade * pr.preco_unitario) AS valor
    FROM pedido p
    JOIN produto pr ON pr.produto_id = p.produto_id
   GROUP BY pr.categoria, TRUNC(p.data_pedido, 'MM');
  ```

Fontes: Data Warehousing Concepts — Oracle Database 19c (Operações típicas: o OLTP acessa poucos registros; o data warehouse percorre milhares ou milhões de linhas.)

#### Exemplo: Aumente o volume _(números ilustrativos)_

Com os 12 pedidos do nosso caso, as duas consultas parecem iguais. Veja o que acontece quando a tabela cresce.

- · **12 pedidos: OLTP: 1 linha · OLAP: 12 linhas.** As duas respondem na hora. O exemplo pequeno esconde a diferença.
- · **12 mil: OLTP: 1 linha, cerca de 1 ms · OLAP: 12 mil linhas, cerca de 10 ms.** A consulta do vendedor não muda. A da diretoria começa a crescer.
- · **1,2 milhão: OLTP: 1 linha, cerca de 1 ms · OLAP: 1,2 milhão de linhas, cerca de 0,5 s.** A consulta analítica cresce junto com a tabela.
- ✗ **12 milhões: OLTP: 1 linha, cerca de 1 ms · OLAP: 12 milhões de linhas, cerca de 5 s.** A consulta do vendedor continua lendo 1 linha pelo índice. A da diretoria lê a tabela inteira.

Tempos ilustrativos, num banco organizado por linhas, sem partição nem agregados prontos.

Fontes: Data Warehousing Concepts — Oracle Database 19c (Seção "Contrasting OLTP and Data Warehousing Environments".)

#### Exemplo: Black Friday, 10h da manhã _(números ilustrativos)_

O site registra centenas de pedidos por minuto. A diretoria pede o relatório de vendas agora. Onde ele roda?

- ✓ **Sem relatório: Cerca de 1 ms por pedido.** Cada pedido toca poucas linhas e termina em milissegundos.
- ✗ **No banco do ERP: Cerca de 900 ms por pedido.** O relatório lê milhões de linhas e disputa processador, disco e memória com os pedidos. Ninguém fica travado, porque a leitura não bloqueia a gravação, mas tudo fica lento.
- ✓ **No Data Warehouse: Cerca de 1 ms por pedido.** A consulta pesada roda no Data Warehouse, abastecido por cargas periódicas. O ERP nem percebe.

Fontes: Data Concurrency and Consistency — Oracle Database 19c Concepts (No Oracle, consultas não bloqueiam gravações (consistência de leitura).); Data Warehousing Concepts — Oracle Database 19c (Seção "Contrasting OLTP and Data Warehousing Environments".)

### Teste

#### Teste: OLTP ou OLAP?

Classifique cada trabalho. Atenção: contar linhas não torna algo OLAP.

1. Registrar o pedido PED-0013 do Café Bom Grão. → **OLTP**. Grava uma linha e precisa de `COMMIT` imediato. É a operação em si.
2. Comparar o valor vendido por categoria entre o 1º e o 2º semestre. → **OLAP**. Agrega todos os pedidos de dois períodos.
3. Emitir a nota fiscal de um pedido. → **OLTP**. Operação sobre um pedido, com o estado atual.
4. Ranking dos produtos mais vendidos nos últimos 3 anos. → **OLAP**. Histórico mais agregação. O banco da operação nem guarda tanto passado.
5. Atualizar o endereço de entrega de um cliente. → **OLTP**. Altera um cadastro. O `UPDATE` substitui o valor anterior.
6. Conferir se ainda tem webcam em estoque antes de vender. → **OLTP**. Parece uma contagem, mas é pontual, precisa do dado atual e decide uma operação.
7. Valor médio do pedido por cliente, mês a mês. → **OLAP**. Agrega muitos pedidos e compara períodos.
8. Lista dos pedidos de hoje ainda não enviados, para a expedição. → **OLTP**. É um relatório, mas operacional: poucas linhas, estado atual, para agir agora. Relatório não é sinônimo de OLAP.

Fontes: Encontro de 13/10 — OLTP, OLAP e contexto de armazenamento

### Encerramento

#### Para levar

- **OLTP** executa a operação: muitas transações curtas, poucas linhas por vez, estado atual e garantias ACID.
- **OLAP** examina o conjunto: poucas consultas pesadas, muitas linhas e histórico.
- Quando volume, várias origens ou histórico pesam, a análise vai para um **Data Warehouse**, abastecido pelos sistemas OLTP.

Próxima: Na sessão 2: como o dado bruto chega e é guardado no armazenamento (RAW, schemas e formatos).

#### Cuidado com

- OLTP e OLAP são **tipos de trabalho**, não produtos. O mesmo Oracle pode fazer os dois.
- Com pouco volume, um relatório no banco da operação é aceitável. A separação se justifica com volume, várias origens ou necessidade de histórico.
- OLTP não é "banco pequeno": o que o define são transações curtas, frequentes e simultâneas.
- A padaria e a biblioteca ajudam a lembrar, mas têm limite: uma biblioteca de verdade não soma vendas. Na dúvida, volte à definição.
- Consistência, no ACID, é respeitar as regras declaradas. Se alguém digitar a quantidade errada, o banco grava a quantidade errada.
- O banco Oracle não confirma sozinho os comandos de dados (`INSERT`, `UPDATE`, `DELETE`), mas muitas ferramentas e drivers ligam a confirmação automática (autocommit). Vale conferir.

Fontes: Transactions — Oracle Database 19c Concepts

