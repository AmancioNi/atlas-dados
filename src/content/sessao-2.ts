import type { Sessao } from './types';

const ENCONTRO = { id: 'encontro-2026-10-20' } as const;

const SPARK_MODOS = {
  id: 'spark-csv',
  trecho:
    'Opção `mode`: `PERMISSIVE` põe nulo nos campos malformados, `DROPMALFORMED` descarta a linha e `FAILFAST` para a leitura.',
} as const;

const ORACLE_RESTRICAO = {
  id: 'oracle-integridade',
  trecho: '"If the constraint is violated, then the statement rolls back."',
} as const;

const ORACLE_COLUNAS = {
  id: 'oracle-tabelas',
  trecho:
    'A tabela tem um conjunto definido de colunas, cada uma com um tipo; `ALTER TABLE ... ADD` acrescenta uma coluna.',
} as const;

const HDFS_BLOCOS = {
  id: 'hdfs-arquitetura',
  trecho:
    '"It stores each file as a sequence of blocks." Todos os blocos têm o mesmo tamanho, menos o último.',
} as const;

const HDFS_PADROES = {
  id: 'hdfs-padroes',
  trecho: '`dfs.blocksize` = 134217728 (128 MB) e `dfs.replication` = 3.',
} as const;

const HDFS_NAMENODE = {
  id: 'hdfs-arquitetura',
  trecho:
    'O NameNode guarda os metadados e o mapa de blocos; "user data never flows through the NameNode".',
} as const;

const HDFS_FALHA = {
  id: 'hdfs-arquitetura',
  trecho:
    'Cada DataNode manda heartbeats ao NameNode, que "initiates replication whenever necessary".',
} as const;

const HDFS_VAZAO = {
  id: 'hdfs-arquitetura',
  trecho: '"The emphasis is on high throughput of data access rather than low latency".',
} as const;

const SPARK_CLUSTER = {
  id: 'spark-cluster',
  trecho:
    'O driver coordena com o SparkContext; executores nos nós; "SparkContext sends tasks to the executors to run."',
} as const;

const SPARK_PARTICOES = {
  id: 'spark-rdd',
  trecho:
    '"Spark will run one task for each partition"; por padrão, uma partição por bloco do arquivo no HDFS.',
} as const;

const SPARK_SHUFFLE = {
  id: 'spark-rdd',
  trecho:
    'O shuffle redistribui os dados entre as partições e costuma copiar dados entre executores e máquinas.',
} as const;

const SPARK_LOCALIDADE = {
  id: 'spark-ajuste',
  trecho:
    'Localidade dos dados: o Spark prefere rodar a tarefa onde o dado está, "but this is not always possible".',
} as const;

const SPARK_ORIGENS = {
  id: 'spark-rdd',
  trecho:
    'Lê de qualquer origem do Hadoop: "local file system, HDFS, Cassandra, HBase, Amazon S3, etc."',
} as const;

const SPARK_PARQUET = {
  id: 'spark-parquet',
  trecho: 'Ler e gravar Parquet "automatically preserves the schema of the original data".',
} as const;

const PARQUET_COLUNAR = {
  id: 'parquet-visao',
  trecho: '"column-oriented data file format designed for efficient data storage and retrieval".',
} as const;

const PARQUET_GRUPOS = {
  id: 'parquet-conceitos',
  trecho:
    'Grupo de linhas: uma fatia horizontal dos dados, com exatamente um pedaço contíguo por coluna.',
} as const;

const PARQUET_METADADOS = {
  id: 'parquet-formato',
  trecho:
    'Os metadados guardam onde começa cada pedaço de coluna; o leitor os lê primeiro para achar as colunas que quer.',
} as const;

const PARQUET_ESTATISTICAS = {
  id: 'parquet-indice',
  trecho:
    'Estatísticas por pedaço de coluna e limites inferior e superior por página, usados para pular dados na leitura.',
} as const;

const ICEBERG_FORMATO = {
  id: 'iceberg-intro',
  trecho:
    '"an open table format for huge analytic datasets", usado por motores como Spark, Trino e Flink.',
} as const;

const ICEBERG_COMMIT = {
  id: 'iceberg-confiabilidade',
  trecho:
    'O commit troca o metadado atual "using an atomic operation"; leitores usam um snapshot consistente.',
} as const;

const ICEBERG_EVOLUCAO = {
  id: 'iceberg-evolucao',
  trecho: '"schema updates are metadata changes, so no data files need to be rewritten".',
} as const;

const ICEBERG_NULO = {
  id: 'iceberg-spec',
  trecho: 'Campo ausente num arquivo de dados: o `initial-default`, se houver; senão, `null`.',
} as const;

const ICEBERG_TEMPO = {
  id: 'iceberg-consultas',
  trecho:
    '`VERSION AS OF` e `TIMESTAMP AS OF`; a consulta a um snapshot usa o schema daquele snapshot.',
} as const;

/**
 * Sessão 2 — RAW, schemas e formatos. A primeira metade (Fase 10): a área RAW,
 * o schema, e schema-on-write × schema-on-read com o arquivo de pedidos do ERP.
 * A segunda metade (Fase 11): o arquivo de pedidos de um ano passa pelo HDFS,
 * pelo Spark, pelo Parquet e pelo Iceberg; depois vêm o teste e o encerramento.
 * Fontes: encontro de 20/10, o desenho do armazenamento, a leitura de CSV do
 * Spark, o guia de conceitos do Oracle Database 19c e as documentações do
 * Hadoop, do Spark, do Parquet e do Iceberg.
 */
export const sessao2: Sessao = {
  id: 2,
  slug: 'sessao-2',
  titulo: 'RAW, schemas e formatos',
  subtitulo: 'Como o dado bruto é guardado, e quando alguém confere se ele está certo.',
  encontro: '2026-10-20',
  duracaoMin: 110,
  objetivos: [
    'Explicar o que a RAW guarda e por que guardar o dado como chegou.',
    'Diferenciar schema-on-write de schema-on-read.',
    'Dizer o que acontece com um campo novo em cada um.',
    'Dizer o que HDFS, Spark, Parquet e Iceberg resolvem.',
    'Explicar por que ler só as colunas da consulta economiza.',
  ],
  partes: [
    {
      id: 'conceitos',
      titulo: 'Conceitos',
      tipo: 'conceitos',
      blocos: [
        {
          tipo: 'definicao',
          id: 'raw',
          notas:
            '**Diga:** a RAW é a porta de entrada do armazenamento. Ela guarda o que chegou, do jeito que chegou, e anota de onde e quando veio. Mostre o PED-0006: a data 30/02 não existe, e mesmo assim fica guardada. **Pergunte:** "por que guardar um dado que sabemos que está errado?" (para poder provar o que a origem mandou e para reprocessar se a regra mudar). **Ponte:** "para saber se um dado está certo, precisamos de uma régua: o schema."',
          termo: 'RAW',
          traducao: 'dado bruto',
          frase:
            'A área RAW guarda os dados exatamente como chegaram das origens, sem correções, junto com a informação de onde e quando cada um chegou.',
          caracteristicas: [
            {
              titulo: 'Como chegou',
              detalhe:
                'O PED-0006 fica com a data 30/02, que não existe. Corrigir é trabalho das áreas seguintes.',
            },
            {
              titulo: 'Origem',
              detalhe: 'De que sistema veio o dado: `erp`.',
            },
            {
              titulo: 'Lote',
              detalhe: 'Que entrega trouxe o dado: o arquivo `pedidos_2026-03-31.csv` é o lote 1.',
            },
            {
              titulo: 'Data de ingestão',
              detalhe: 'Quando o arquivo entrou: 01/04/2026, às 3h.',
            },
            {
              titulo: 'Só acrescenta',
              detalhe: 'Um lote novo entra ao lado dos antigos. Nenhum é alterado ou apagado.',
            },
            {
              titulo: 'Permite reprocessar',
              detalhe:
                'Se uma regra de tratamento mudar, dá para refazer tudo a partir do original.',
            },
          ],
          exemplos: [
            'o arquivo de pedidos do ERP',
            'a exportação de clientes do CRM',
            'um lote de notas fiscais em XML',
          ],
          fontes: [
            ENCONTRO,
            {
              id: 'desenho-armazenamento',
              trecho: 'Raw/entrada: preservar o recebido e registrar sua origem.',
            },
          ],
        },
        {
          tipo: 'definicao',
          id: 'schema',
          notas:
            '**Diga:** schema é o combinado sobre o formato do dado. Mostre as seis colunas do arquivo de pedidos e as regras: `id` não pode ficar vazio, `data` precisa ser uma data. **Pergunte:** "qual pedido do lote 1 quebra o combinado?" (o PED-0006 e o pedido sem ID). **Ponte:** "a pergunta da sessão é: em que momento alguém confere esse combinado?"',
          termo: 'Schema',
          frase:
            'Um schema é a descrição de como um dado é organizado: quais colunas ele tem, de que tipo é cada uma e que regras elas seguem.',
          caracteristicas: [
            {
              titulo: 'Colunas',
              detalhe: '`id`, `data`, `cliente_id`, `produto_id`, `quantidade` e `situacao`.',
            },
            {
              titulo: 'Tipos',
              detalhe: '`data` é uma data; `quantidade`, um número inteiro.',
            },
            {
              titulo: 'Regras',
              detalhe: '`id` não pode ficar vazio nem se repetir.',
            },
            {
              titulo: 'Um combinado',
              detalhe: 'Quem grava e quem lê esperam o mesmo formato.',
            },
          ],
          exemplos: [
            'a definição da tabela de pedidos no banco',
            'as colunas e os tipos de um arquivo CSV',
            'o schema que uma consulta do Spark aplica ao ler',
          ],
          fontes: [ENCONTRO, ORACLE_COLUNAS, ORACLE_RESTRICAO],
        },
        {
          tipo: 'contraste',
          id: 'quando-conferir',
          notas:
            '**Diga:** os dois jeitos usam schema; o que muda é o momento. Leia um item de cada lado. **Pergunte:** "a RAW é de qual lado?" (schema-on-read: guarda primeiro). **Ponte:** "vamos praticar com situações do caso."',
          titulo: 'Quando o schema é conferido?',
          lados: [
            {
              rotulo: 'Schema-on-write',
              pergunta: '"Isto pode entrar?"',
              itens: [
                'O schema é conferido antes de gravar',
                'O que não segue o schema é recusado na entrada',
                'Quem lê já recebe o dado no formato combinado',
              ],
            },
            {
              rotulo: 'Schema-on-read',
              pergunta: '"Como eu quero ler isto?"',
              itens: [
                'O dado é guardado como chegou',
                'Quem lê aplica o schema, na hora da consulta',
                'Leituras diferentes podem usar schemas diferentes',
              ],
            },
          ],
          conclusao: 'A RAW funciona como **schema-on-read**: guarda primeiro, confere depois.',
          fontes: [ENCONTRO, SPARK_MODOS, ORACLE_RESTRICAO],
        },
        {
          tipo: 'quiz',
          id: 'na-entrada-ou-na-leitura',
          exercicio: true,
          notas:
            '**Diga:** leia a situação e peça a resposta em coro. A pista é o momento: se algo foi barrado ou exigido antes de gravar, é na escrita; se foi guardado e só deu problema ao ler, é na leitura. **Ponte:** "agora os dois lado a lado."',
          titulo: 'Na entrada ou na leitura?',
          instrucao:
            'Para cada situação do caso de vendas, diga se o schema foi conferido na escrita ou na leitura.',
          alternativas: ['Schema-on-write', 'Schema-on-read'],
          situacoes: [
            {
              texto: 'O banco recusa o PED-0006 porque 30/02 não é uma data válida.',
              correta: 0,
              explicacao: 'A regra foi conferida antes de gravar, e a linha não entrou.',
            },
            {
              texto: 'O arquivo de pedidos de março é copiado inteiro para a RAW, sem conferência.',
              correta: 1,
              explicacao: 'Nada foi conferido na entrada. O schema vem com quem ler.',
            },
            {
              texto: 'Uma consulta lê o arquivo da RAW e encontra vazia a data do PED-0006.',
              correta: 1,
              explicacao: 'O erro apareceu na leitura, quando o schema foi aplicado.',
            },
            {
              texto:
                'Para gravar o canal de venda, alguém precisa rodar `ALTER TABLE` antes da carga.',
              correta: 0,
              explicacao: 'A tabela só aceita as colunas da sua definição.',
            },
            {
              texto: 'Dois analistas leem o mesmo lote: um usa 6 colunas, o outro, 7.',
              correta: 1,
              explicacao: 'Cada leitura aplica o seu schema ao mesmo arquivo guardado.',
            },
            {
              texto: 'A carga recusa o pedido que chegou sem ID, porque a chave não aceita vazio.',
              correta: 0,
              explicacao: 'A chave primária foi conferida na entrada, antes de gravar.',
            },
          ],
          fontes: [ENCONTRO],
        },
        {
          tipo: 'definicao',
          id: 'hdfs',
          notas:
            '**Diga:** até aqui o arquivo de pedidos era pequeno. Agora imagine o ano inteiro: 512 MB, cerca de 12 milhões de linhas (números ilustrativos). O HDFS resolve onde guardar isso: em pedaços, com cópias. **Pergunte:** "se o arquivo estiver numa máquina só e ela parar, o que acontece?" **Ponte:** "guardado em pedaços, dá para processar em pedaços: o Spark."',
          termo: 'HDFS',
          sigla: 'HDFS',
          expansao: 'Hadoop Distributed File System',
          traducao: 'sistema de arquivos distribuído do Hadoop',
          frase:
            'O HDFS guarda arquivos grandes divididos em blocos, com cópias de cada bloco em máquinas diferentes.',
          caracteristicas: [
            {
              titulo: 'Blocos',
              detalhe:
                'Cada arquivo vira uma sequência de blocos do mesmo tamanho, menos o último. O padrão é 128 MB.',
            },
            {
              titulo: 'Cópias',
              detalhe: 'Cada bloco fica em mais de uma máquina: 3, por padrão.',
            },
            {
              titulo: 'NameNode',
              detalhe: 'Guarda o mapa de que bloco está em que máquina. O dado não passa por ele.',
            },
            {
              titulo: 'DataNodes',
              detalhe:
                'As máquinas que guardam os blocos e avisam o NameNode que estão funcionando.',
            },
            {
              titulo: 'Para ler muito',
              detalhe:
                'Feito para ler grandes volumes de uma vez, mais do que para responder rápido.',
            },
          ],
          exemplos: [
            'o arquivo de pedidos de um ano',
            'os lotes guardados na RAW',
            'os arquivos Parquet de uma tabela',
          ],
          fontes: [ENCONTRO, HDFS_BLOCOS, HDFS_PADROES, HDFS_NAMENODE, HDFS_FALHA, HDFS_VAZAO],
        },
        {
          tipo: 'definicao',
          id: 'spark',
          notas:
            '**Diga:** o Spark é quem trabalha sobre os blocos. Um coordenador, o driver, reparte o trabalho em tarefas; cada máquina faz a sua parte; no fim, as partes se juntam. **Pergunte:** "com o arquivo em 4 blocos, quantas tarefas fazem sentido?" (4, uma por bloco, que é o padrão). **Ponte:** "e o formato do arquivo também muda quanto cada tarefa precisa ler."',
          termo: 'Spark',
          frase:
            'O Spark processa dados em várias máquinas ao mesmo tempo, dividindo o trabalho em tarefas.',
          caracteristicas: [
            {
              titulo: 'Driver',
              detalhe: 'O programa principal: planeja o trabalho e reparte em tarefas.',
            },
            {
              titulo: 'Executores',
              detalhe: 'Processos nas máquinas do cluster que rodam as tarefas.',
            },
            {
              titulo: 'Uma tarefa por partição',
              detalhe: 'Lendo do HDFS, o padrão é uma partição por bloco do arquivo.',
            },
            {
              titulo: 'Perto do dado',
              detalhe: 'Prefere rodar a tarefa na máquina onde o bloco já está.',
            },
            {
              titulo: 'Shuffle',
              detalhe:
                'Quando o resultado precisa juntar partes, os dados são redistribuídos entre as máquinas.',
            },
          ],
          exemplos: [
            'somar as vendas do ano por situação do pedido',
            'ler a RAW aplicando um schema',
            'gravar os pedidos em Parquet',
          ],
          fontes: [ENCONTRO, SPARK_CLUSTER, SPARK_PARTICOES, SPARK_LOCALIDADE, SPARK_SHUFFLE],
        },
        {
          tipo: 'definicao',
          id: 'parquet',
          notas:
            '**Diga:** o CSV guarda um pedido por linha. O Parquet guarda uma coluna junto da outra. Para análise, que lê muitas linhas e poucas colunas, isso muda muito. **Pergunte:** "para somar as unidades por produto, quais colunas eu preciso?" (`produto_id` e `quantidade`). **Ponte:** "arquivo resolvido; falta tratar muitos arquivos como uma tabela."',
          termo: 'Parquet',
          frase: 'Parquet é um formato de arquivo que guarda os dados por coluna, e não por linha.',
          caracteristicas: [
            {
              titulo: 'Por coluna',
              detalhe: 'Os valores de uma coluna ficam juntos no arquivo.',
            },
            {
              titulo: 'Grupos de linhas',
              detalhe:
                'O arquivo é fatiado em grupos de linhas; em cada grupo, um pedaço por coluna.',
            },
            {
              titulo: 'Metadados',
              detalhe: 'Dizem onde começa cada pedaço de coluna. O leitor os consulta primeiro.',
            },
            {
              titulo: 'Estatísticas',
              detalhe: 'Menor e maior valor guardados, para pular o que um filtro descarta.',
            },
            {
              titulo: 'Schema junto',
              detalhe: 'Gravado e lido pelo Spark, o arquivo preserva o schema dos dados.',
            },
          ],
          exemplos: [
            'os pedidos gravados pelo Spark',
            'os dados de uma tabela de análise',
            'os arquivos de uma tabela Iceberg',
          ],
          fontes: [
            ENCONTRO,
            PARQUET_COLUNAR,
            PARQUET_GRUPOS,
            PARQUET_METADADOS,
            PARQUET_ESTATISTICAS,
            SPARK_PARQUET,
          ],
        },
        {
          tipo: 'definicao',
          id: 'iceberg',
          notas:
            '**Diga:** uma pasta cheia de arquivos Parquet ainda não é uma tabela: ninguém sabe qual arquivo vale, nem o que mudou. O Iceberg guarda isso em metadados. **Pergunte:** "lembra da bicicleta e do `canal_venda`?" Ele volta no exemplo. Se perguntarem: Iceberg não é banco nem motor; quem consulta é o Spark, o Trino ou outro.',
          termo: 'Iceberg',
          frase:
            'Iceberg é um formato de tabela: organiza muitos arquivos de dados, como os Parquet, numa tabela com schema e histórico.',
          caracteristicas: [
            {
              titulo: 'Metadados',
              detalhe: 'Arquivos que guardam o schema e a lista dos arquivos de dados da tabela.',
            },
            {
              titulo: 'Snapshots',
              detalhe: 'Cada versão da tabela é um snapshot, com a sua lista de arquivos.',
            },
            {
              titulo: 'Commit atômico',
              detalhe:
                'Uma gravação entra inteira ou não entra; quem lê vê sempre um snapshot completo.',
            },
            {
              titulo: 'Evolução de schema',
              detalhe: 'Mudar o schema é mudar metadados: nenhum arquivo de dados é reescrito.',
            },
            {
              titulo: 'Viagem no tempo',
              detalhe: 'Consultar a tabela como ela era num snapshot antigo.',
            },
          ],
          exemplos: [
            'a tabela de pedidos sobre os arquivos Parquet',
            'uma tabela que recebe um lote por mês',
            'a auditoria que pergunta como a tabela estava no fim de março',
          ],
          fontes: [ENCONTRO, ICEBERG_FORMATO, ICEBERG_COMMIT, ICEBERG_EVOLUCAO, ICEBERG_TEMPO],
        },
        {
          tipo: 'contraste',
          id: 'linha-ou-coluna',
          notas:
            '**Diga:** é o mesmo pedido nos dois arquivos; muda a ordem em que os valores ficam guardados. **Pergunte:** "e se a consulta quisesse o pedido PED-0010 inteiro?" (aí ler por linha não atrapalha). **Ponte:** "agora as quatro peças lado a lado."',
          titulo: 'Guardar por linha ou por coluna?',
          lados: [
            {
              rotulo: 'Por linha (CSV)',
              pergunta: '"Como é o pedido inteiro?"',
              itens: [
                'Cada pedido fica junto, com todas as colunas',
                'Para pegar uma coluna, a leitura passa por todas',
                'O schema vem de quem lê',
              ],
            },
            {
              rotulo: 'Por coluna (Parquet)',
              pergunta: '"Quais colunas a consulta usa?"',
              itens: [
                'Os valores de cada coluna ficam juntos',
                'A leitura pega só as colunas da consulta',
                'O schema vai junto com o arquivo',
              ],
            },
          ],
          conclusao:
            'Para análise, que lê muitas linhas e poucas colunas, guardar **por coluna** economiza leitura.',
          fontes: [ENCONTRO, SPARK_MODOS, PARQUET_COLUNAR, PARQUET_METADADOS, SPARK_PARQUET],
        },
      ],
    },
    {
      id: 'comparacao',
      titulo: 'Comparação',
      tipo: 'comparacao',
      blocos: [
        {
          tipo: 'comparacao',
          id: 'write-x-read',
          notas:
            '**Diga:** escolha três linhas: quando o erro aparece, o campo novo e o que se perde. Feche com a conclusão: as duas abordagens convivem no armazenamento. A RAW guarda tudo; as áreas seguintes conferem ao gravar, e isso é a sessão 3.',
          titulo: 'Schema-on-write × schema-on-read, lado a lado',
          colunas: ['Schema-on-write', 'Schema-on-read'],
          linhas: [
            { aspecto: 'Confere', valores: ['Antes de gravar', 'Ao ler'] },
            { aspecto: 'O erro aparece', valores: ['Na carga', 'Na consulta'] },
            { aspecto: 'O trabalho fica', valores: ['Na escrita', 'Em cada leitura'] },
            { aspecto: 'Campo novo', valores: ['Pede `ALTER TABLE` antes', 'Entra já'] },
            {
              aspecto: 'Onde aparece',
              valores: ['Banco e Data Warehouse', 'Arquivos lidos com Spark'],
            },
            { aspecto: 'O que se perde', valores: ['A linha recusada', 'Nada: o original fica'] },
          ],
          conclusao:
            'Os dois convivem: a RAW guarda com schema-on-read, e as áreas seguintes conferem ao gravar.',
          fontes: [ENCONTRO, SPARK_MODOS, ORACLE_RESTRICAO, ORACLE_COLUNAS],
        },
        {
          tipo: 'comparacao',
          id: 'quatro-pecas',
          notas:
            '**Diga:** cada peça fica numa camada: o HDFS guarda, o Spark processa, o Parquet organiza o arquivo, o Iceberg organiza a tabela. Leia a coluna "sem ela" para mostrar o problema que cada uma resolve. **Pergunte:** "qual delas a RAW usa?" (pode usar todas: a RAW é uma área, não uma ferramenta).',
          titulo: 'Quatro peças, quatro camadas',
          colunas: ['O que resolve', 'Sem ela'],
          linhas: [
            {
              aspecto: 'HDFS · guardar',
              valores: [
                'Arquivo grande em várias máquinas, com cópias',
                'Uma máquina parada leva o arquivo',
              ],
            },
            {
              aspecto: 'Spark · processar',
              valores: ['As partes processadas ao mesmo tempo', 'Uma máquina lê o ano inteiro'],
            },
            {
              aspecto: 'Parquet · arquivo',
              valores: ['Ler só as colunas da consulta', 'Toda consulta lê todas as colunas'],
            },
            {
              aspecto: 'Iceberg · tabela',
              valores: [
                'Muitos arquivos como uma tabela, com histórico',
                'Uma pasta sem versão nem commit',
              ],
            },
          ],
          conclusao:
            'Elas se somam: o Spark lê do HDFS, grava em Parquet, e o Iceberg diz quais arquivos formam a tabela.',
          fontes: [ENCONTRO, HDFS_BLOCOS, SPARK_PARTICOES, PARQUET_COLUNAR, ICEBERG_FORMATO],
        },
      ],
    },
    {
      id: 'analogias',
      titulo: 'Histórias: a mudança e o guarda-móveis',
      tipo: 'analogias',
      blocos: [
        {
          tipo: 'analogia',
          id: 'analogia-mudanca',
          notas:
            '**Diga:** conte a história antes das correspondências. A Lia é o schema-on-write; o Téo, o schema-on-read. O abajur quebrado é o PED-0006, e a bicicleta volta no exemplo do campo novo. **Pergunte:** "quem perdeu alguma coisa na mudança?" (a Lia deixou o abajur; se ele fosse importante, não dá para recuperar). Lembre o limite: na RAW nada fica bagunçado, só não foi conferido.',
          conceito: 'Schema',
          titulo: 'A mudança de casa',
          historia: [
            'Dois amigos se mudam no mesmo dia, cada um do seu jeito.',
            'A Lia confere tudo antes de fechar cada caixa e escreve nela o nome do cômodo. Um abajur quebrado fica para trás.',
            'O Téo fecha as caixas sem conferir, e nada fica para trás, nem o abajur. Na casa nova, decide onde cada coisa vai ao abrir a caixa.',
            'Um mês depois, os dois ganham uma bicicleta. A Lia reorganiza um cômodo para ela caber; o Téo a põe num canto.',
          ],
          correspondencias: [
            {
              naHistoria: 'Conferir e etiquetar antes de fechar a caixa',
              noConceito: 'Schema-on-write: conferir antes de gravar',
            },
            {
              naHistoria: 'O abajur quebrado que fica para trás',
              noConceito: 'A linha recusada na entrada, como o PED-0006',
            },
            {
              naHistoria: 'Fechar as caixas sem conferir',
              noConceito: 'Schema-on-read: guardar como chegou',
            },
            {
              naHistoria: 'Decidir onde vai cada coisa ao abrir a caixa',
              noConceito: 'Aplicar o schema na leitura',
            },
            {
              naHistoria: 'A bicicleta que chega depois',
              noConceito: 'O campo novo, `canal_venda`',
            },
          ],
          conclusao:
            'No caso de vendas, a Lia é a tabela de pedidos do banco, e o Téo, a área **RAW**.',
          fontes: [],
        },
        {
          tipo: 'analogia',
          id: 'analogia-guarda-moveis',
          notas:
            '**Diga:** a história continua com o Téo, que guarda tudo. Conte antes das correspondências e deixe a turma adivinhar qual peça é cada parte. **Lembre o limite:** papel xerocado não é igual ao original, e no HDFS as cópias são idênticas; e o inventário do Iceberg é um arquivo de metadados, não uma pessoa na recepção.',
          conceito: 'Iceberg',
          rotulo: 'HDFS, Spark, Parquet e Iceberg',
          titulo: 'O guarda-móveis',
          historia: [
            'Um ano depois, o Téo tem caixas de documentos demais para um quarto só e aluga um guarda-móveis com cinco depósitos.',
            'A empresa reparte as caixas entre os depósitos e guarda uma cópia de cada caixa em três depósitos diferentes. Na recepção, uma ficha diz onde está cada cópia.',
            'Para achar as notas fiscais do ano, cinco funcionários procuram ao mesmo tempo, cada um no seu depósito, e juntam o que acharam na recepção.',
            'O Téo passa a arrumar por tipo: as notas numa pasta, as fotos em outra. Quem procura notas não abre as fotos.',
            'A recepção mantém um inventário datado. Quando chega a bicicleta, o inventário ganha uma linha, sem reabrir as caixas antigas, e dá para ver o que havia em cada dia.',
          ],
          correspondencias: [
            {
              naHistoria: 'Caixas repartidas entre depósitos, com cópias',
              noConceito: '**HDFS**: blocos repartidos entre máquinas, com cópias',
            },
            {
              naHistoria: 'A ficha da recepção',
              noConceito: 'O NameNode, com o mapa dos blocos',
            },
            {
              naHistoria: 'Cinco funcionários procurando ao mesmo tempo',
              noConceito: '**Spark**: uma tarefa por bloco, em paralelo',
            },
            {
              naHistoria: 'Arrumar por tipo de documento',
              noConceito: '**Parquet**: guardar por coluna',
            },
            {
              naHistoria: 'O inventário datado',
              noConceito: '**Iceberg**: metadados com snapshots',
            },
          ],
          conclusao:
            'O guarda-móveis é o armazenamento do caso de vendas, e as caixas do Téo são os lotes da **RAW**.',
          fontes: [],
        },
      ],
    },
    {
      id: 'exemplos',
      titulo: 'Exemplos',
      tipo: 'exemplos',
      blocos: [
        {
          tipo: 'exemplo',
          id: 'dois-caminhos',
          notas:
            '**Diga:** é o mesmo arquivo nos dois caminhos; só muda quando o schema é conferido. Siga o PED-0006: na portaria ele é barrado na entrada; na RAW ele entra, e o problema só aparece na consulta. **Pergunte:** "qual dos dois caminhos ainda tem o PED-0006 original?" (a RAW). Se perguntarem: o que a portaria faz com a linha recusada depende da ferramenta de carga; algumas guardam num arquivo de rejeitados.',
          titulo: 'O mesmo arquivo, lido dos dois jeitos',
          enunciado:
            'O ERP exporta `pedidos_2026-03-31.csv`, o lote 1, com 9 pedidos. Dois deles quebram o schema: o PED-0006, com a data 30/02, e um pedido sem ID.',
          interacao: 'schema-dois-caminhos',
          ilustrativo: false,
          cenarios: [
            {
              id: 'arquivo-chega',
              rotulo: 'O arquivo chega',
              resultado: 'neutro',
              titulo: 'O lote 1 segue por dois caminhos',
              explicacao:
                'O mesmo arquivo vai para a tabela de pedidos do banco, que confere ao gravar, e para a área RAW, que guarda como chegou.',
            },
            {
              id: 'portaria',
              rotulo: 'Na tabela do banco',
              resultado: 'problema',
              titulo: 'A portaria barra duas linhas',
              explicacao:
                'Antes de gravar, cada linha é conferida: `pedido_id` é a chave e não aceita vazio, e `data` é do tipo `DATE`, que não aceita 30/02. O pedido sem ID e o PED-0006 são recusados, e os outros 7 entram.',
              codigo: `CREATE TABLE pedido (
  pedido_id  VARCHAR2(10) PRIMARY KEY,
  data       DATE NOT NULL,
  cliente_id VARCHAR2(10) NOT NULL,
  produto_id VARCHAR2(10) NOT NULL,
  quantidade NUMBER(5)    NOT NULL,
  situacao   VARCHAR2(12) NOT NULL
);`,
            },
            {
              id: 'gaveta',
              rotulo: 'Na RAW',
              resultado: 'ok',
              titulo: 'A RAW guarda o arquivo inteiro',
              explicacao:
                'As 9 linhas entram como chegaram, com o PED-0006 e o pedido sem ID. Junto vão a origem (`erp`), o lote (1) e a data de ingestão (01/04/2026, 3h). Ninguém conferiu nada ainda.',
            },
            {
              id: 'leitura',
              rotulo: 'Lendo da RAW',
              resultado: 'problema',
              titulo: 'O problema aparece na leitura',
              explicacao:
                'A consulta aplica o schema ao ler. No modo permissivo do Spark, 30/02 não vira data, e o campo do PED-0006 fica vazio. O erro estava no arquivo desde a chegada, mas só agora alguém o vê.',
              codigo: `spark.read
  .schema("id STRING, data DATE, cliente_id STRING,
           produto_id STRING, quantidade INT, situacao STRING")
  .option("header", true)
  .option("mode", "PERMISSIVE")
  .csv("raw/erp/pedidos/lote=1/")`,
            },
          ],
          refsCaso: ['PED-0006'],
          conclusao:
            'O mesmo arquivo, dois momentos: no **schema-on-write**, o erro aparece na entrada e a linha fica de fora; no **schema-on-read**, tudo é guardado e o erro aparece quando alguém lê.',
          fontes: [ENCONTRO, ORACLE_RESTRICAO, ORACLE_COLUNAS, SPARK_MODOS],
        },
        {
          tipo: 'exemplo',
          id: 'campo-novo',
          notas:
            '**Diga:** em abril, o ERP passa a mandar por onde a venda entrou. Siga os dois caminhos: a tabela não tem a coluna e a carga para; a RAW guarda o lote 2 ao lado do 1. Depois, as duas leituras: a antiga não quebra, e a nova mostra o canal só para abril. **Pergunte:** "por que os pedidos de março aparecem sem canal?" (o dado não existia quando foram exportados). Lembre a bicicleta da mudança.',
          titulo: 'Um campo novo chega no arquivo de pedidos',
          enunciado:
            'O lote 2, `pedidos_2026-04-30.csv`, traz os 3 pedidos de abril e uma coluna a mais: `canal_venda`, com os valores site, loja e telefone.',
          interacao: 'schema-campo-novo',
          ilustrativo: false,
          cenarios: [
            {
              id: 'lote-2-chega',
              rotulo: 'O lote 2 chega',
              resultado: 'neutro',
              titulo: 'O arquivo tem uma coluna a mais',
              explicacao:
                'O ERP passou a exportar por onde a venda entrou. As 6 colunas de sempre continuam lá, e `canal_venda` vem no fim.',
            },
            {
              id: 'portaria-para',
              rotulo: 'Na tabela do banco',
              resultado: 'problema',
              titulo: 'A carga para na portaria',
              explicacao:
                'A tabela `pedido` só tem as colunas da sua definição, e `canal_venda` não é uma delas. Conforme a ferramenta, a carga falha ou descarta a coluna, até alguém acrescentá-la com `ALTER TABLE`.',
              codigo: 'ALTER TABLE pedido ADD canal_venda VARCHAR2(10);',
            },
            {
              id: 'gaveta-aceita',
              rotulo: 'Na RAW',
              resultado: 'ok',
              titulo: 'A RAW guarda o lote 2 ao lado do lote 1',
              explicacao:
                'O arquivo entra inteiro, com origem, lote (2) e data de ingestão (01/05/2026, 3h). Nada para, e o lote 1 continua lá como chegou.',
            },
            {
              id: 'leitura-antiga',
              rotulo: 'Leitura com 6 colunas',
              resultado: 'ok',
              titulo: 'A consulta de antes continua lendo',
              explicacao:
                'Ela usa o schema antigo, de 6 colunas. No modo permissivo do Spark, as linhas de abril são lidas assim mesmo, e o valor a mais é descartado: a consulta não vê o canal, mas não quebra.',
            },
            {
              id: 'leitura-nova',
              rotulo: 'Leitura com 7 colunas',
              resultado: 'neutro',
              titulo: 'Quem quer o canal lê com o schema novo',
              explicacao:
                'Com 7 colunas no schema, os pedidos de abril trazem o canal. Os 9 de antes aparecem com `canal_venda` vazio, porque o dado não existia quando eles foram exportados.',
            },
          ],
          refsCaso: ['PED-0010', 'PED-0011', 'PED-0012'],
          conclusao:
            'No **schema-on-write**, o campo novo exige mudar a tabela antes de gravar. No **schema-on-read**, ele é guardado já, e cada leitura decide se o usa.',
          fontes: [ENCONTRO, ORACLE_COLUNAS, SPARK_MODOS],
        },
        {
          tipo: 'exemplo',
          id: 'blocos-e-copias',
          notas:
            '**Diga:** é o arquivo de pedidos de um ano, com números ilustrativos; o tamanho do bloco e as 3 cópias são os padrões reais do HDFS. Siga o bloco 1 até o fim. **Pergunte:** "quantas máquinas precisam parar para o bloco 1 sumir?" (as 3 que têm cópia dele). No "Experimente", desligue duas máquinas e depois três.',
          titulo: 'O arquivo de um ano, em blocos e cópias',
          enunciado:
            'Ampliado para um ano, o arquivo de pedidos vira `pedidos_2026.csv`: 512 MB e cerca de 12 milhões de linhas. O cluster tem cinco máquinas. O tamanho e as linhas são ilustrativos; o bloco de 128 MB e as 3 cópias são os padrões do HDFS.',
          interacao: 'hdfs-blocos',
          ilustrativo: true,
          cenarios: [
            {
              id: 'arquivo-grande',
              rotulo: 'O arquivo de um ano',
              resultado: 'problema',
              titulo: 'Um arquivo grande numa máquina só',
              explicacao:
                'Se os 512 MB ficarem numa máquina só, tudo depende do disco dela: quem lê passa pelo arquivo inteiro ali, e se ela parar, o arquivo para junto.',
            },
            {
              id: 'blocos',
              rotulo: 'Em blocos',
              resultado: 'neutro',
              titulo: 'O HDFS divide o arquivo em blocos',
              explicacao:
                'O arquivo vira uma sequência de blocos de 128 MB, o tamanho padrão: 4 blocos. Todos têm o mesmo tamanho, menos o último, que pode ser menor.',
            },
            {
              id: 'copias',
              rotulo: 'Com cópias',
              resultado: 'ok',
              titulo: 'Cada bloco ganha três cópias',
              explicacao:
                'Cada bloco é guardado em 3 máquinas diferentes, o padrão do HDFS. O número de cópias pode mudar arquivo a arquivo.',
            },
            {
              id: 'mapa',
              rotulo: 'O mapa',
              resultado: 'neutro',
              titulo: 'O NameNode guarda o mapa',
              explicacao:
                'Ele sabe que bloco está em que máquina (os DataNodes), mas o dado não passa por ele: quem lê consulta o mapa e busca os blocos nas próprias máquinas.',
            },
            {
              id: 'maquina-para',
              rotulo: 'Uma máquina para',
              resultado: 'ok',
              titulo: 'Uma máquina para, e o arquivo continua inteiro',
              explicacao:
                'A máquina 2 deixa de mandar sinal ao NameNode. Todo bloco que estava nela tem cópia em outras máquinas, e o NameNode manda copiar de novo até cada bloco voltar a ter 3 cópias.',
            },
          ],
          refsCaso: [],
          conclusao:
            'Dividir em **blocos** espalha o arquivo pelas máquinas; as **cópias** em máquinas diferentes fazem uma máquina parada não levar o arquivo junto.',
          fontes: [ENCONTRO, HDFS_BLOCOS, HDFS_PADROES, HDFS_NAMENODE, HDFS_FALHA],
        },
        {
          tipo: 'exemplo',
          id: 'tarefas-em-paralelo',
          notas:
            '**Diga:** a pergunta é simples, unidades vendidas por situação, mas o arquivo é o ano inteiro. Mostre que cada máquina olha só o seu bloco. Os números na tela são da amostra de 3 pedidos por bloco. **Pergunte:** "por que os parciais precisam trocar de máquina?" (para juntar a mesma situação, que aparece em vários blocos).',
          titulo: 'Quatro blocos, quatro tarefas',
          enunciado:
            'A pergunta: quantas unidades foram vendidas em cada situação do pedido? O arquivo está nos 4 blocos do HDFS. Na tela, cada bloco mostra 3 pedidos do caso como amostra.',
          interacao: 'spark-tarefas',
          ilustrativo: true,
          codigo: `spark.read
  .option("header", true)
  .option("inferSchema", true)
  .csv("hdfs:///erp/pedidos_2026.csv")
  .groupBy("situacao")
  .sum("quantidade")`,
          cenarios: [
            {
              id: 'plano',
              rotulo: 'O driver',
              resultado: 'neutro',
              titulo: 'O driver reparte o trabalho',
              explicacao:
                'O programa principal, o driver, transforma a consulta em tarefas: uma por partição. Lendo do HDFS, o padrão é uma partição por bloco, então são 4 tarefas.',
            },
            {
              id: 'perto-do-bloco',
              rotulo: 'Nas máquinas',
              resultado: 'neutro',
              titulo: 'Cada tarefa vai para perto do seu bloco',
              explicacao:
                'Os executores rodam nas máquinas do cluster. O Spark prefere mandar cada tarefa para uma máquina que já tem o bloco, para não mover o dado pela rede, mas nem sempre consegue.',
            },
            {
              id: 'parciais',
              rotulo: 'Parciais',
              resultado: 'neutro',
              titulo: 'Cada tarefa soma só a sua parte',
              explicacao:
                'Cada uma devolve um total por situação, só do seu bloco. Na amostra, o bloco 1 dá entregue 10; o bloco 4, enviado 2 e confirmado 6.',
            },
            {
              id: 'juntar',
              rotulo: 'Juntar',
              resultado: 'ok',
              titulo: 'Os parciais se juntam',
              explicacao:
                'Para somar por situação, os parciais da mesma situação precisam se encontrar: é o shuffle, que redistribui os dados entre as partições e costuma copiá-los de uma máquina para outra. Na amostra: entregue 24, enviado 4, confirmado 6.',
            },
            {
              id: 'em-paralelo',
              rotulo: 'Em paralelo',
              resultado: 'ok',
              titulo: 'Quatro máquinas, uma resposta',
              explicacao:
                'Cada máquina leu só um quarto do arquivo, ao mesmo tempo que as outras. Com mais blocos, há mais tarefas, e o trabalho se reparte por mais máquinas.',
            },
          ],
          refsCaso: ['PED-0001', 'PED-0010', 'PED-0011', 'PED-0012'],
          conclusao:
            'O **Spark** leva o trabalho até os blocos: uma tarefa por parte, cada uma na sua máquina, e os parciais se juntam no fim.',
          fontes: [ENCONTRO, SPARK_CLUSTER, SPARK_PARTICOES, SPARK_LOCALIDADE, SPARK_SHUFFLE],
        },
        {
          tipo: 'exemplo',
          id: 'so-as-colunas',
          notas:
            '**Diga:** é a mesma consulta nos dois formatos, com a mesma resposta. Mude só quanto é lido. No "Experimente", escolha uma coluna, depois todas: com todas, os dois formatos leem o mesmo. **Pergunte:** "que tipo de consulta não ganha nada com o Parquet?" (a que quer o pedido inteiro).',
          titulo: 'Só as colunas da consulta',
          enunciado:
            'Depois do Spark, os pedidos são gravados em Parquet, em 4 grupos de linhas (na amostra, 3 pedidos cada). A consulta quer as unidades vendidas por produto: usa só `produto_id` e `quantidade`, 2 das 7 colunas.',
          interacao: 'parquet-colunas',
          ilustrativo: true,
          codigo: `SELECT produto_id, SUM(quantidade)
FROM pedidos
GROUP BY produto_id;`,
          cenarios: [
            {
              id: 'consulta',
              rotulo: 'A consulta',
              resultado: 'neutro',
              titulo: 'A consulta usa 2 colunas de 7',
              explicacao:
                'Para somar unidades por produto, bastam `produto_id` e `quantidade`. As outras 5 colunas não mudam a resposta.',
            },
            {
              id: 'por-linha',
              rotulo: 'No CSV',
              resultado: 'problema',
              titulo: 'Por linha, a leitura passa por tudo',
              explicacao:
                'No CSV, cada pedido é uma linha com todas as colunas juntas. Para pegar 2 colunas, a leitura atravessa as 7, linha por linha.',
            },
            {
              id: 'por-coluna',
              rotulo: 'No Parquet',
              resultado: 'ok',
              titulo: 'Por coluna, só o que a consulta usa',
              explicacao:
                'No Parquet, os valores de cada coluna ficam juntos dentro de cada grupo de linhas. O leitor consulta os metadados do arquivo, acha onde estão `produto_id` e `quantidade` e lê só esses pedaços.',
            },
            {
              id: 'pular-grupos',
              rotulo: 'Filtro por data',
              resultado: 'ok',
              titulo: 'As estatísticas deixam pular grupos',
              explicacao:
                'Para os pedidos de abril, o leitor olha o menor e o maior valor de `data` de cada grupo de linhas. Os grupos que terminam antes de abril nem são lidos.',
              codigo: `SELECT produto_id, SUM(quantidade)
FROM pedidos
WHERE data >= DATE '2026-04-01'
GROUP BY produto_id;`,
            },
            {
              id: 'mesma-resposta',
              rotulo: 'Resultado',
              resultado: 'ok',
              titulo: 'Menos leitura, a mesma resposta',
              explicacao:
                'Os dois formatos devolvem o mesmo total por produto. A diferença é quanto foi lido para chegar nele.',
            },
          ],
          refsCaso: ['PED-0010', 'PED-0011', 'PED-0012'],
          conclusao:
            'Guardar **por coluna** faz a consulta ler só as colunas que usa, e as estatísticas de cada grupo deixam pular as linhas que o filtro descarta.',
          fontes: [
            ENCONTRO,
            PARQUET_COLUNAR,
            PARQUET_GRUPOS,
            PARQUET_METADADOS,
            PARQUET_ESTATISTICAS,
          ],
        },
        {
          tipo: 'exemplo',
          id: 'tabela-com-historia',
          notas:
            '**Diga:** é a mesma coluna que parou a portaria na primeira metade. Aqui ela entra sem parar nada e sem reescrever os arquivos de março. Depois, mostre o commit do lote 2 e volte no tempo. **Pergunte:** "por que a viagem ao snapshot 1 não mostra `canal_venda`?" (a consulta usa o schema daquele snapshot). Se perguntarem: o id de um snapshot é um número longo; na tela, ele aparece como 1 e 2.',
          titulo: 'A tabela que lembra',
          enunciado:
            'Os arquivos Parquet viram a tabela `pedidos`, no formato Iceberg. Em abril chega o `canal_venda`, a mesma coluna nova que parou a portaria na primeira metade.',
          interacao: 'iceberg-snapshots',
          ilustrativo: false,
          cenarios: [
            {
              id: 'snapshot-1',
              rotulo: 'Snapshot 1',
              resultado: 'neutro',
              titulo: 'A tabela é uma lista de arquivos',
              explicacao:
                'A tabela Iceberg guarda, em arquivos de metadados, o schema e a lista dos arquivos Parquet de cada versão, o snapshot. O snapshot 1 lista o arquivo do lote 1, com 9 pedidos.',
            },
            {
              id: 'coluna-nova',
              rotulo: 'Coluna nova',
              resultado: 'ok',
              titulo: 'A coluna entra só nos metadados',
              explicacao:
                'O `ALTER TABLE` muda o schema nos metadados, e a coluna ganha um ID novo. Nenhum arquivo de dados é reescrito, e nada para, ao contrário da portaria.',
              codigo: 'ALTER TABLE pedidos ADD COLUMN canal_venda STRING;',
            },
            {
              id: 'commit',
              rotulo: 'Lote 2',
              resultado: 'ok',
              titulo: 'O lote 2 entra num commit só',
              explicacao:
                'Gravar o lote 2 cria o snapshot 2, que lista o arquivo do lote 1 e o do lote 2. O commit troca o metadado atual numa operação atômica: quem lê vê o snapshot 1 inteiro ou o 2 inteiro, nunca a metade.',
              codigo: 'INSERT INTO pedidos SELECT * FROM raw_pedidos_lote_2;',
            },
            {
              id: 'consulta-atual',
              rotulo: 'Consulta atual',
              resultado: 'neutro',
              titulo: 'Os pedidos de antes aparecem sem canal',
              explicacao:
                'A consulta atual lê o snapshot 2, com 7 colunas. Os 9 pedidos do lote 1 aparecem com `canal_venda` vazio: o arquivo deles não tem a coluna, e o valor padrão é nulo.',
            },
            {
              id: 'viagem',
              rotulo: 'Viagem no tempo',
              resultado: 'ok',
              titulo: 'A tabela como era no snapshot 1',
              explicacao:
                'Com `VERSION AS OF`, a consulta lê o snapshot 1: os 9 pedidos e as 6 colunas que a tabela tinha naquele momento.',
              codigo: `-- o id real de um snapshot é um número longo
SELECT * FROM pedidos VERSION AS OF 1;`,
            },
          ],
          refsCaso: ['PED-0010', 'PED-0011', 'PED-0012'],
          conclusao:
            'O **Iceberg** transforma uma pasta de arquivos Parquet numa tabela: o schema muda sem reescrever arquivos, cada gravação é um commit atômico, e o histórico fica para consultar.',
          fontes: [ENCONTRO, ICEBERG_COMMIT, ICEBERG_EVOLUCAO, ICEBERG_NULO, ICEBERG_TEMPO],
        },
      ],
    },
    {
      id: 'teste',
      titulo: 'Teste',
      tipo: 'teste',
      blocos: [
        {
          tipo: 'quiz',
          id: 'qual-peca-resolve',
          notas:
            '**Diga:** leia a situação e deixe a turma responder antes de revelar. As pegadinhas: a 5 (mudar o schema sem reescrever parece coisa do arquivo, mas é da tabela: Iceberg) e a 7 (guardar o PED-0006 como chegou é a RAW, não o HDFS, que guarda o que receber).',
          titulo: 'Qual peça resolve?',
          instrucao:
            'Para cada situação do caso de vendas, diga qual peça da sessão resolve o problema.',
          alternativas: ['RAW', 'HDFS', 'Spark', 'Parquet', 'Iceberg'],
          situacoes: [
            {
              texto:
                'Guardar o arquivo de pedidos de março exatamente como chegou, para reprocessar se a regra mudar.',
              correta: 0,
              explicacao:
                'É o papel da RAW: guardar o original, com origem, lote e data de ingestão. O schema fica para a leitura (schema-on-read).',
            },
            {
              texto: 'Uma máquina do cluster queima, e o arquivo do ano precisa continuar inteiro.',
              correta: 1,
              explicacao:
                'Cada bloco tem cópias em outras máquinas, e o HDFS refaz as que faltarem.',
            },
            {
              texto:
                'Somar as unidades vendidas no ano com várias máquinas trabalhando ao mesmo tempo.',
              correta: 2,
              explicacao: 'O Spark reparte o trabalho em tarefas, uma por partição, em paralelo.',
            },
            {
              texto:
                'A consulta usa só `produto_id` e `quantidade` e não deveria ler as outras colunas.',
              correta: 3,
              explicacao: 'Guardando por coluna, o Parquet deixa a leitura pegar só as duas.',
            },
            {
              texto:
                'Acrescentar `canal_venda` à tabela de pedidos sem reescrever os arquivos de março.',
              correta: 4,
              explicacao:
                'Pegadinha: os arquivos são Parquet, mas quem muda o schema da tabela só nos metadados é o Iceberg. Na tabela do banco, com schema-on-write, seria preciso parar a carga.',
            },
            {
              texto: 'Ver a tabela de pedidos como ela estava antes do lote de abril.',
              correta: 4,
              explicacao: 'Viagem no tempo: a consulta lê um snapshot antigo, com o schema dele.',
            },
            {
              texto: 'Provar ao time do ERP que o PED-0006 chegou com a data 30/02.',
              correta: 0,
              explicacao:
                'Pegadinha: o HDFS guarda qualquer arquivo, mas é a RAW que promete guardar o dado como chegou, sem corrigir.',
            },
            {
              texto: 'Saber em quais máquinas estão as cópias do bloco 3.',
              correta: 1,
              explicacao: 'O NameNode do HDFS guarda o mapa de blocos e máquinas.',
            },
            {
              texto: 'Numa consulta só de abril, nem abrir os grupos de linhas de janeiro a março.',
              correta: 3,
              explicacao:
                'As estatísticas de cada grupo (menor e maior data) dizem que eles terminam antes de abril.',
            },
            {
              texto: 'Juntar os totais parciais de cada máquina num total por situação.',
              correta: 2,
              explicacao: 'É o shuffle do Spark: os parciais da mesma situação se encontram.',
            },
          ],
          fontes: [
            ENCONTRO,
            HDFS_NAMENODE,
            HDFS_FALHA,
            SPARK_PARTICOES,
            SPARK_SHUFFLE,
            PARQUET_COLUNAR,
            PARQUET_ESTATISTICAS,
            ICEBERG_EVOLUCAO,
            ICEBERG_TEMPO,
          ],
        },
      ],
    },
    {
      id: 'encerramento',
      titulo: 'Encerramento',
      tipo: 'encerramento',
      blocos: [
        {
          tipo: 'paraLevar',
          id: 'para-levar',
          notas:
            '**Diga:** peça para a turma completar: "a RAW guarda…", "o HDFS divide…", "o Parquet guarda por…", "o Iceberg transforma arquivos em…". **Ponte:** na sessão 3, o que acontece com o dado depois da RAW: as áreas Bronze, Silver e Gold.',
          itens: [
            'A **RAW** guarda o dado como chegou, com origem, lote e data de ingestão. É **schema-on-read**: o schema é aplicado na leitura. No **schema-on-write**, ele é conferido antes de gravar.',
            'O **HDFS** divide arquivos grandes em blocos, com cópias em máquinas diferentes, e o **Spark** processa esses blocos em paralelo, uma tarefa por parte.',
            'O **Parquet** guarda por coluna: a consulta lê só as colunas que usa e pula grupos de linhas pelas estatísticas.',
            'O **Iceberg** organiza os arquivos como uma tabela com snapshots: commit atômico, coluna nova sem reescrever arquivos e viagem no tempo.',
          ],
          proxima: 'Na sessão 3: as áreas lógicas (Staging, Bronze, Silver e Gold).',
          fontes: [ENCONTRO],
        },
        {
          tipo: 'cuidado',
          id: 'cuidado',
          notas:
            '**Diga:** escolha dois: Parquet × Iceberg (arquivo × tabela) e "o Iceberg não é um banco". Lembre que os números do arquivo de um ano são ilustrativos.',
          itens: [
            'Parquet é **formato de arquivo**. Iceberg é **formato de tabela**: organiza muitos arquivos, como os Parquet, e guarda o histórico.',
            'O Iceberg não consulta nada sozinho: quem lê e grava são motores como Spark, Trino e Flink.',
            'O Spark não depende do HDFS: lê também do disco local, do Amazon S3 e de outras origens.',
            '128 MB por bloco e 3 cópias são padrões. Os dois podem mudar arquivo a arquivo.',
            'Mudar o schema no Iceberg não muda o passado: a consulta a um snapshot antigo usa o schema daquele snapshot.',
            'O tamanho e as linhas do arquivo de um ano são ilustrativos; os pedidos que aparecem nas cenas são os do caso.',
          ],
          fontes: [
            ENCONTRO,
            ICEBERG_FORMATO,
            SPARK_ORIGENS,
            HDFS_BLOCOS,
            HDFS_PADROES,
            ICEBERG_TEMPO,
          ],
        },
      ],
    },
  ],
};
