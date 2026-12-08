import type { Sessao } from './types';

const ENCONTRO = { id: 'encontro-2026-10-27' } as const;

const DESENHO = {
  id: 'desenho-armazenamento',
  trecho:
    'Raw/Entrada (Bronze), Tratados e integrados (Silver) e Prontos para o negócio (Gold), cada um com qualidade, quem consome e aplicação.',
} as const;

const ORACLE_MEDALHAO = {
  id: 'oracle-medalhao',
  trecho:
    '"The bronze layer stores raw data ingested from your source systems, preserving the data in its original form."',
} as const;

const ORACLE_SILVER = {
  id: 'oracle-medalhao',
  trecho:
    '"Data in the silver layer is often joined across sources to provide standardized, consistent information."',
} as const;

const DATABRICKS_LOGICO = {
  id: 'databricks-medalhao',
  trecho:
    '"a data design pattern used to organize data logically"; "a recommended best practice but not a requirement".',
} as const;

const DATABRICKS_BRONZE = {
  id: 'databricks-medalhao',
  trecho: '"Enables reprocessing and auditing by retaining all historical data."',
} as const;

const DATABRICKS_SILVER = {
  id: 'databricks-medalhao',
  trecho: 'A Silver é "where you perform data cleansing, deduplication, and normalization".',
} as const;

const DATABRICKS_GOLD = {
  id: 'databricks-medalhao',
  trecho: 'A Gold "Consists of aggregated data tailored for analytics and reporting."',
} as const;

const ORACLE_STAGING = {
  id: 'oracle-dw-concepts',
  trecho:
    'Seção 1.4.2: a staging area "simplifies data cleansing and consolidation for operational data coming from multiple source systems".',
} as const;

const ORACLE_TERMOS = {
  id: 'oracle-dw-concepts',
  trecho:
    'Seções 1.1 e 1.4: o ODS "is not historically deep"; o EDW guarda a informação "in the most detailed format"; o data mart é "intentionally limited in scope".',
} as const;

const DDD_CONTEXTO = {
  id: 'ddd-contextos',
  trecho: '"A bounded context defines the limits of applicability for a ubiquitous language."',
} as const;

const DDD_SENTIDO = {
  id: 'ddd-contextos',
  trecho:
    'O significado das palavras "will therefore be determined based on which bounded context it belongs to"; o exemplo de "Account", com um sentido em cada contexto.',
} as const;

const DDD_MAPA = {
  id: 'ddd-contextos',
  trecho: 'O mapa de contextos é "a high-level, hand drawn diagram".',
} as const;

const EIP_CANONICO = {
  id: 'eip-canonico',
  trecho:
    '"design a Canonical Data Model that is independent from any specific application. Require each application to produce and consume messages in this common format."',
} as const;

const EIP_CONTA = {
  id: 'eip-canonico',
  trecho:
    'Uma aplicação nova só precisa da tradução para o modelo canônico. A conta de tradutores: 2 aplicações, 2 diretos × 4 pelo canônico; 3, 6 × 6; 6, 30 × 12.',
} as const;

/**
 * Sessão 3 — Áreas lógicas, modelo canônico e DDD. A primeira metade (Fase 12):
 * Bronze, Silver, Gold e Staging, com o PED-0004 acompanhado de ponta a ponta.
 * A segunda metade (Fase 13): contextos delimitados, o modelo canônico, o
 * pedido inválido separado, corrigido e reprocessado, o teste e o encerramento.
 * Fontes: encontro de 27/10, o desenho do armazenamento, as páginas do medalhão
 * da Oracle e da Databricks, os conceitos de DW do Oracle 19c, o artigo de DDD
 * da Raa Labs e o padrão Canonical Data Model.
 */
export const sessao3: Sessao = {
  id: 3,
  slug: 'sessao-3',
  titulo: 'Áreas lógicas, modelo canônico e DDD',
  subtitulo:
    'Armazenar para transformar, transformar para decidir: o mesmo dado evolui entre áreas.',
  encontro: '2026-10-27',
  duracaoMin: 110,
  objetivos: [
    'Dizer o objetivo de cada área: preservar, validar e integrar, preparar para análise.',
    'Explicar por que a Staging não é sinônimo de Bronze.',
    'Acompanhar o mesmo pedido da origem até o painel.',
    'Explicar por que o mesmo termo muda de sentido entre contextos e o que o modelo canônico resolve.',
    'Acompanhar um pedido inválido desde a separação até a correção.',
  ],
  partes: [
    {
      id: 'conceitos',
      titulo: 'As áreas',
      tipo: 'conceitos',
      blocos: [
        {
          tipo: 'definicao',
          id: 'bronze',
          notas:
            '**Diga:** é a primeira área do desenho do time, a de entrada. O objetivo cabe numa palavra: **preservar**. Lembre a sessão 2: é a RAW, com origem, lote e data de ingestão. **Pergunte:** "se a regra de tratamento mudar amanhã, de onde a gente refaz tudo?" (da Bronze, sem pedir o arquivo de novo ao ERP). Os nomes Bronze, Silver e Gold são referência, não nomes universais.',
          termo: 'Bronze',
          frase:
            'A Bronze (Raw / Entrada) é a área que preserva os dados como chegaram das fontes, com o registro de onde e quando cada um veio.',
          caracteristicas: [
            {
              titulo: 'Fica armazenado',
              detalhe:
                'Os dados brutos recebidos, com origem, lote e data de ingestão: o PED-0004 como veio no lote 1.',
            },
            {
              titulo: 'Regra de qualidade',
              detalhe: 'Toda entrada tem origem, lote e data de ingestão registrados.',
            },
            {
              titulo: 'Quem consome',
              detalhe: 'Engenharia, auditoria e o processo que monta a Silver.',
            },
            {
              titulo: 'Aplicação',
              detalhe: 'Refazer uma carga sem extrair de novo da origem.',
            },
          ],
          exemplos: ['os pedidos do ERP como vieram', 'os clientes do CRM como vieram'],
          fontes: [ENCONTRO, DESENHO, ORACLE_MEDALHAO, DATABRICKS_BRONZE],
        },
        {
          tipo: 'definicao',
          id: 'silver',
          notas:
            '**Diga:** a segunda área é onde o dado ganha confiança: **validar e integrar**. Validar é conferir tipos e regras; integrar é ligar o que vem de fontes diferentes. **Mostre:** o Studio Lúmen está no ERP como DOC-0004 e no CRM como `doc 0004`; na Silver, os dois viram o mesmo cliente. **Pergunte:** "o que fazer com o PED-0006, de 30/02?" (fica separado para análise, e não some). O porquê do "mesmo cliente" vem logo depois: contextos e modelo canônico.',
          termo: 'Silver',
          frase:
            'A Silver (tratados e integrados) é a área onde os dados são validados, padronizados e relacionados entre as fontes.',
          caracteristicas: [
            {
              titulo: 'Fica armazenado',
              detalhe:
                'Dados limpos, padronizados e relacionados entre fontes: o PED-0004 com a data como data e ligado ao cliente C-04 do CRM.',
            },
            {
              titulo: 'Regra de qualidade',
              detalhe:
                'Pedido com ID ou data inválida não é disponibilizado como válido: fica separado para análise.',
            },
            {
              titulo: 'Quem consome',
              detalhe: 'Analistas técnicos, cientistas de dados e o processo que monta a Gold.',
            },
            {
              titulo: 'Aplicação',
              detalhe: 'Consultar pedidos e clientes com definições consistentes.',
            },
          ],
          exemplos: [
            'os pedidos associados aos clientes do CRM',
            'os pedidos separados para análise',
          ],
          fontes: [ENCONTRO, DESENHO, ORACLE_SILVER, DATABRICKS_SILVER],
        },
        {
          tipo: 'definicao',
          id: 'gold',
          notas:
            '**Diga:** a terceira área é a que o negócio enxerga: **preparar para análise**. Aqui o dado já responde perguntas, como "quanto vendemos por região em fevereiro?". **Pergunte:** "como saber se o total da Gold está certo?" (ele precisa bater com a Silver, sob os mesmos filtros). Fato, dimensão e grão ficam para a sessão 4.',
          termo: 'Gold',
          frase:
            'A Gold (prontos para o negócio) é a área com os modelos, as métricas e os data marts preparados para a análise.',
          caracteristicas: [
            {
              titulo: 'Fica armazenado',
              detalhe:
                'Modelos analíticos, métricas e data marts por assunto: as vendas por mês, produto e região.',
            },
            {
              titulo: 'Regra de qualidade',
              detalhe: 'Os totais batem com a Silver, sob os mesmos filtros e regras.',
            },
            {
              titulo: 'Quem consome',
              detalhe: 'BI, analistas de negócio, gestores e aplicações.',
            },
            {
              titulo: 'Aplicação',
              detalhe: 'Acompanhar as vendas de cada região, mês a mês.',
            },
          ],
          exemplos: ['o data mart de vendas', 'o total de vendas por região num painel'],
          fontes: [ENCONTRO, DESENHO, DATABRICKS_GOLD],
        },
        {
          tipo: 'definicao',
          id: 'staging',
          notas:
            '**Diga:** a Staging aparece muito em projetos de Data Warehouse, e muita gente a confunde com a Bronze. Ela é uma **área de apoio à carga**: guarda o que a carga precisa enquanto trabalha. **Pergunte:** "quem decide quanto tempo um dado fica na Staging?" (a arquitetura de cada projeto). Não diga que ela é sempre apagada: a retenção é uma decisão.',
          termo: 'Staging',
          frase:
            'A Staging é uma área de apoio à carga, que guarda dados recebidos ou resultados intermediários enquanto eles são preparados.',
          caracteristicas: [
            {
              titulo: 'Apoio à carga',
              detalhe:
                'Facilita limpar e consolidar dados que chegam de várias origens, antes de gravar o resultado.',
            },
            {
              titulo: 'Resultados intermediários',
              detalhe:
                'Guarda o meio do caminho, como o lote já convertido antes de ir para a Silver.',
            },
            {
              titulo: 'Retenção definida',
              detalhe: 'Para que ela serve e quanto tempo o dado fica são decisões da arquitetura.',
            },
            {
              titulo: 'Opcional',
              detalhe: 'Nem todo projeto tem uma, e ela não é uma etapa obrigatória do fluxo.',
            },
          ],
          exemplos: ['uma tabela temporária da carga', 'o lote convertido antes da validação'],
          fontes: [ENCONTRO, DESENHO, ORACLE_STAGING],
        },
        {
          tipo: 'contraste',
          id: 'staging-ou-bronze',
          notas:
            '**Diga:** a pergunta que separa as duas é "se eu apagar, perco alguma coisa?". Na Bronze, perde: é o registro do que a origem mandou. Na Staging, não deveria: é trabalho em andamento. **Lembre:** em alguns projetos a Staging guarda o recebido e faz o papel de entrada; aí ela precisa das regras da Bronze.',
          titulo: 'Staging é o mesmo que Bronze?',
          lados: [
            {
              rotulo: 'Staging',
              pergunta: '"Se eu apagar, perco alguma coisa?" Não deveria.',
              itens: [
                'Trabalho em andamento da carga',
                'Retenção curta, decidida pela arquitetura',
                'Usada pelo processo de carga',
              ],
            },
            {
              rotulo: 'Bronze',
              pergunta: '"Se eu apagar, perco alguma coisa?" Sim, o original.',
              itens: [
                'Registro do que a origem mandou',
                'Guarda o histórico e só acrescenta',
                'Usada para auditar e reprocessar',
              ],
            },
          ],
          conclusao:
            'A Staging ajuda a **carregar**; a Bronze **preserva**. Quando a Staging guarda o recebido, ela precisa das regras da Bronze.',
          fontes: [ENCONTRO, DESENHO, ORACLE_STAGING, DATABRICKS_BRONZE],
        },
        {
          tipo: 'comparacao',
          id: 'outros-termos',
          notas:
            '**Diga:** esses termos aparecem em documentação e em conversas, e é bom saber onde cada um cai na nossa proposta. Não são quatro etapas novas do fluxo. **Pergunte:** "o data mart de vendas fica em que área?" (na Gold).',
          titulo: 'Outros termos de armazenamento',
          colunas: ['O que é', 'Nesta proposta'],
          linhas: [
            {
              aspecto: 'Staging',
              valores: [
                'Apoio à carga, com resultados intermediários',
                'Opcional, ao lado da Bronze ou entre áreas',
              ],
            },
            {
              aspecto: 'ODS',
              valores: [
                'Dados integrados da operação atual, sem histórico longo',
                'Fora do fluxo; ex.: pedidos em aberto',
              ],
            },
            {
              aspecto: 'EDW',
              valores: [
                'Núcleo integrado e histórico, no maior detalhe',
                'Depende da arquitetura; não é sinônimo de Silver nem de Gold',
              ],
            },
            {
              aspecto: 'Data mart',
              valores: ['Dados de um assunto ou área do negócio', 'Na Gold: o data mart de vendas'],
            },
          ],
          conclusao: 'São termos complementares, e não quatro etapas obrigatórias do fluxo.',
          fontes: [ENCONTRO, DESENHO, ORACLE_TERMOS],
        },
        {
          tipo: 'quiz',
          id: 'em-que-area',
          exercicio: true,
          notas:
            '**Diga:** leia a situação e peça a resposta em coro. A pista é o objetivo: guardar como veio é Bronze; conferir e ligar é Silver; pronto para uma pergunta do negócio é Gold; trabalho temporário da carga é Staging.',
          titulo: 'Em que área fica?',
          instrucao: 'Para cada situação do caso de vendas, diga em que área o dado fica.',
          alternativas: ['Staging', 'Bronze', 'Silver', 'Gold'],
          situacoes: [
            {
              texto:
                'O arquivo `pedidos_2026-03-31.csv`, guardado como chegou, com origem, lote e data de ingestão.',
              correta: 1,
              explicacao: 'É o dado bruto preservado, com o registro de onde e quando veio.',
            },
            {
              texto: 'O PED-0004 com a data como data e ligado ao cliente C-04 do CRM.',
              correta: 2,
              explicacao: 'O pedido foi validado e relacionado com outra fonte.',
            },
            {
              texto: 'As vendas de fevereiro por região, para o painel da diretoria.',
              correta: 3,
              explicacao: 'É uma métrica pronta para uma pergunta do negócio.',
            },
            {
              texto:
                'Uma tabela temporária com o lote já convertido, apagada quando a carga termina.',
              correta: 0,
              explicacao: 'É trabalho em andamento da carga, com retenção curta.',
            },
            {
              texto: 'A exportação de clientes do CRM, com `doc 0004` escrito do jeito que veio.',
              correta: 1,
              explicacao: 'Nada foi corrigido: é o recebido, preservado.',
            },
            {
              texto: 'O PED-0006, de 30/02, separado para análise em vez de entrar como válido.',
              correta: 2,
              explicacao: 'É a regra de qualidade da Silver: data inválida fica separada.',
            },
            {
              texto: 'O data mart de vendas, com análise por mês, produto e região.',
              correta: 3,
              explicacao: 'Data mart por assunto é o que a Gold guarda nesta proposta.',
            },
            {
              texto:
                'Um arquivo intermediário que compara o lote novo com o anterior, só durante a carga.',
              correta: 0,
              explicacao: 'É um resultado intermediário de apoio à carga.',
            },
          ],
          fontes: [ENCONTRO],
        },
      ],
    },
    {
      id: 'contextos',
      titulo: 'Contextos e modelo canônico',
      tipo: 'conceitos',
      blocos: [
        {
          tipo: 'definicao',
          id: 'contexto-delimitado',
          notas:
            '**Diga:** a ideia vem do DDD, o *Domain-Driven Design*. Um sistema atende uma parte do negócio, e dentro dela as palavras têm um sentido combinado. **Mostre:** "cliente" no ERP é quem é faturado; no CRM, é quem é atendido. **Pergunte:** "qual dos dois está certo?" (os dois, cada um no seu contexto). Fique só em domínio e contexto: os padrões táticos do DDD não entram.',
          termo: 'Contexto delimitado',
          frase:
            'Um contexto delimitado (*bounded context*, do DDD) é a fronteira dentro da qual cada termo do negócio tem um só significado.',
          caracteristicas: [
            {
              titulo: 'Domínio',
              detalhe:
                'Cada contexto cobre uma parte do negócio: o Faturamento, no ERP, e o Relacionamento, no CRM.',
            },
            {
              titulo: 'Linguagem própria',
              detalhe:
                'Dentro da fronteira, o time e o sistema usam as mesmas palavras com o mesmo sentido.',
            },
            {
              titulo: 'O mesmo termo, outro sentido',
              detalhe:
                'Fora dela, a palavra pode mudar: o "cliente" do Faturamento não é o "cliente" do Relacionamento.',
            },
            {
              titulo: 'Mapa de contextos',
              detalhe: 'Um desenho simples mostra os contextos e como eles se relacionam.',
            },
          ],
          exemplos: ['o Faturamento, no ERP', 'o Relacionamento, no CRM'],
          fontes: [ENCONTRO, DDD_CONTEXTO, DDD_SENTIDO, DDD_MAPA],
        },
        {
          tipo: 'definicao',
          id: 'modelo-canonico',
          notas:
            '**Diga:** se cada contexto tem o seu "cliente", a integração precisa de um acordo: o **modelo canônico**. Ele não copia o ERP nem o CRM; cada fonte é traduzida para ele. **Lembre:** o padrão Canonical Data Model foi descrito para integração por mensagens; aqui a ideia é a mesma, aplicada à Silver. **Pergunte:** "onde o Studio Lúmen vira um cliente só?" (na Silver, pela tradução de cada lado).',
          termo: 'Modelo canônico',
          frase:
            'O modelo canônico é um formato comum, independente de cada sistema, para o qual cada fonte é traduzida na integração.',
          caracteristicas: [
            {
              titulo: 'Independente das fontes',
              detalhe:
                'Não copia o ERP nem o CRM: descreve o cliente e o pedido do jeito combinado pela empresa.',
            },
            {
              titulo: 'Uma tradução por fonte',
              detalhe: 'Cada sistema ganha uma regra que leva os dados dele para o formato comum.',
            },
            {
              titulo: 'Um acordo de significados',
              detalhe:
                'Diz o que cada campo quer dizer e de onde ele vem, como a chave pelo documento.',
            },
            {
              titulo: 'Onde vive',
              detalhe: 'Nesta proposta, na Silver, onde os dados das fontes são integrados.',
            },
          ],
          exemplos: ['o Cliente canônico, com a chave DOC0004', 'a regra de onde vem o nome'],
          fontes: [ENCONTRO, EIP_CANONICO, ORACLE_SILVER],
        },
        {
          tipo: 'contraste',
          id: 'um-cliente-dois-sentidos',
          notas:
            '**Diga:** é a mesma empresa, o Studio Lúmen, vista por dois contextos. Leia as perguntas de cada lado. **Pergunte:** "se o CRM mudar a região do cliente, o Faturamento precisa saber?" (não para faturar; para o painel por região, sim: é por isso que a região vem do CRM).',
          titulo: 'O "cliente" do Faturamento é o mesmo do Relacionamento?',
          lados: [
            {
              rotulo: 'Faturamento (ERP)',
              pergunta: '"Cliente" é quem compra e é faturado.',
              itens: [
                'E-104, "Studio Lúmen"',
                'Documento DOC-0004',
                'Importam pedidos, notas e cobrança',
              ],
            },
            {
              rotulo: 'Relacionamento (CRM)',
              pergunta: '"Cliente" é quem é atendido e acompanhado.',
              itens: [
                'C-04, "Studio Lumen"',
                'Documento `doc 0004`',
                'Importam cidade, região e atendimento',
              ],
            },
          ],
          conclusao:
            'É a **mesma empresa** com **dois sentidos** de "cliente". Nenhum está errado: cada um vale dentro do seu contexto.',
          fontes: [ENCONTRO, DDD_SENTIDO],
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
          id: 'ponto-a-ponto-ou-canonico',
          notas:
            '**Diga:** sem o modelo canônico, cada sistema traduz direto para cada outro. Com ele, cada um traduz só para o formato comum. **Mostre** a virada: com 2 sistemas, o direto ganha; com 3, empata; com 6, são 30 contra 12. A conta é a do padrão, que traduz nos dois sentidos. **Pergunte:** "o que acontece quando entra a loja online?" (pelo canônico, só as traduções dela).',
          titulo: 'Traduzir direto ou traduzir para o canônico?',
          colunas: ['Direto, sistema a sistema', 'Pelo modelo canônico'],
          linhas: [
            { aspecto: '2 sistemas', valores: ['2 traduções', '4 traduções'] },
            { aspecto: '3 sistemas', valores: ['6 traduções', '6 traduções'] },
            { aspecto: '6 sistemas', valores: ['30 traduções', '12 traduções'] },
            {
              aspecto: 'Uma fonte nova',
              valores: [
                'Traduções com cada sistema que já existe',
                'Só as traduções dela, de e para o canônico',
              ],
            },
            {
              aspecto: 'Onde fica o significado',
              valores: ['Espalhado pelas traduções', 'Num lugar só: o modelo canônico'],
            },
          ],
          conclusao:
            'Com poucos sistemas, a diferença é pequena. Ela cresce a cada fonte nova, e o significado fica num lugar só.',
          fontes: [ENCONTRO, EIP_CANONICO, EIP_CONTA],
        },
      ],
    },
    {
      id: 'analogias',
      titulo: 'Histórias da cozinha',
      tipo: 'analogias',
      blocos: [
        {
          tipo: 'analogia',
          id: 'analogia-cozinha',
          notas:
            '**Diga:** conte a história antes das correspondências. A nota do fornecedor é a origem registrada; a caixa de devolução é o PED-0006 separado; a bancada é a Staging. **Pergunte:** "se o cliente reclamar do peixe, onde a cozinha procura?" (na nota do recebimento: é a auditoria da Bronze). **Limite:** na cozinha o ingrediente vira prato e some; no armazenamento, cada área continua guardada.',
          conceito: 'Staging',
          rotulo: 'Bronze, Silver, Gold e Staging',
          titulo: 'A cozinha do restaurante',
          historia: [
            'De manhã, a mercadoria chega pela porta dos fundos e é guardada como veio, junto com a nota do fornecedor.',
            'No pré-preparo, tudo é lavado, cortado e porcionado do jeito da casa. O que chegou estragado vai para a caixa de devolução, e não para a panela.',
            'Na hora do serviço, o prato sai montado, do jeito do cardápio, pronto para o cliente.',
            'No meio da cozinha há uma bancada de apoio, limpa no fim do turno. Ninguém guarda nada ali para amanhã.',
          ],
          correspondencias: [
            {
              naHistoria: 'A mercadoria guardada como veio, com a nota',
              noConceito: 'Bronze: preservar, com a origem registrada',
            },
            {
              naHistoria: 'O pré-preparo do jeito da casa',
              noConceito: 'Silver: validar, padronizar e integrar',
            },
            {
              naHistoria: 'A caixa de devolução',
              noConceito: 'O pedido inválido separado para análise',
            },
            {
              naHistoria: 'O prato montado do cardápio',
              noConceito: 'Gold: pronto para o negócio',
            },
            {
              naHistoria: 'A bancada limpa no fim do turno',
              noConceito: 'Staging: apoio à carga, com retenção curta',
            },
          ],
          conclusao:
            'No caso de vendas, o PED-0004 passa pelas três áreas, e cada uma continua guardada.',
          fontes: [],
        },
        {
          tipo: 'analogia',
          id: 'analogia-ficha-tecnica',
          notas:
            '**Diga:** é a mesma cozinha, agora no recebimento. Cada fornecedor fala a sua língua; a cozinha não aprende todas: mantém uma ficha. **Pergunte:** "entrou um fornecedor novo; quem precisa mudar?" (só quem traduz a nota dele para a ficha). **Limite:** a ficha da cozinha é de uma casa só; o modelo canônico cobre o que as fontes integradas precisam combinar, e não a empresa inteira.',
          conceito: 'Modelo canônico',
          rotulo: 'Modelo canônico',
          titulo: 'A ficha técnica da cozinha',
          historia: [
            'Dois fornecedores mandam o mesmo ingrediente com nomes diferentes. Um chama de "cheiro-verde"; o outro, de "salsinha e cebolinha", em maço.',
            'Em vez de cada cozinheiro aprender a língua de cada fornecedor, a cozinha mantém uma ficha técnica, com o nome da casa e a medida da casa.',
            'Quem recebe a mercadoria traduz a nota de cada fornecedor para a ficha. Os cozinheiros só leem a ficha.',
            'Quando chega um fornecedor novo, ninguém reescreve a ficha: basta aprender a traduzir a nota dele.',
          ],
          correspondencias: [
            { naHistoria: 'Cada fornecedor', noConceito: 'Um contexto: ERP ou CRM' },
            { naHistoria: 'A ficha técnica', noConceito: 'O modelo canônico' },
            {
              naHistoria: 'Traduzir a nota de cada fornecedor',
              noConceito: 'Uma tradução por fonte',
            },
            {
              naHistoria: 'Um fornecedor novo',
              noConceito: 'Só mais uma tradução para a ficha',
            },
          ],
          conclusao:
            'No caso de vendas, o ERP e o CRM são traduzidos para o Cliente canônico, e a Silver só lê a ficha.',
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
          id: 'um-pedido-pelas-areas',
          notas:
            '**Diga:** siga um pedido só, o PED-0004 do Studio Lúmen. Em cada área, pare no cartão: o que fica, a regra de qualidade, quem consome e para que serve. **Mostre** na Silver os dois documentos (DOC-0004 e `doc 0004`) virando o mesmo cliente, e o PED-0006 indo para a caixa de separados. **Pergunte** na Gold: "por que o total de fevereiro não inclui o PED-0006?" (ele ficou separado na Silver, e a Gold só usa os válidos).',
          titulo: 'Um pedido pelas áreas',
          enunciado:
            'O PED-0004 é do Studio Lúmen: 4 headsets em 03/02/2026, R$ 1.280. No ERP, o cliente é E-104, com o documento DOC-0004; no CRM, é C-04, "Studio Lumen", com `doc 0004`.',
          interacao: 'areas-pedido',
          ilustrativo: false,
          cenarios: [
            {
              id: 'origem',
              rotulo: 'De onde vem',
              resultado: 'neutro',
              titulo: 'O pedido vem do ERP, e o cliente, do CRM',
              explicacao:
                'O ERP tem o pedido e o cliente E-104. O CRM tem o mesmo cliente como C-04, com o nome sem acento e o documento escrito de outro jeito.',
            },
            {
              id: 'bronze',
              rotulo: 'Na Bronze',
              resultado: 'ok',
              titulo: 'Na Bronze, tudo chega como veio',
              explicacao:
                'A linha do PED-0004 entra no lote 1, com origem, lote e data de ingestão. O cliente do CRM entra com `doc 0004`, sem correção.',
            },
            {
              id: 'silver',
              rotulo: 'Na Silver',
              resultado: 'ok',
              titulo: 'Na Silver, o pedido é validado e integrado',
              explicacao:
                'A data vira data e a quantidade vira número. Com o documento normalizado, DOC-0004 e `doc 0004` são o mesmo cliente, e o pedido ganha a cidade e a região do CRM. O PED-0006, de 30/02, fica separado para análise.',
            },
            {
              id: 'gold',
              rotulo: 'Na Gold',
              resultado: 'ok',
              titulo: 'Na Gold, o pedido vira parte de um total',
              explicacao:
                'As vendas de fevereiro do Centro-Oeste somam R$ 1.280: é o PED-0004. A conferência bate: o total de fevereiro na Gold é igual ao dos pedidos válidos na Silver.',
            },
            {
              id: 'consumo',
              rotulo: 'No painel',
              resultado: 'neutro',
              titulo: 'No painel, o pedido está dentro de uma barra',
              explicacao:
                'O painel de vendas mostra fevereiro por região. O pedido do Studio Lúmen não aparece sozinho, mas está dentro da barra do Centro-Oeste.',
            },
          ],
          refsCaso: ['PED-0004', 'E-104', 'C-04', 'P05', 'PED-0006'],
          conclusao:
            'O mesmo pedido, três jeitos de guardar: **como veio** na Bronze, **conferido e integrado** na Silver, **pronto para uma pergunta** na Gold.',
          fontes: [ENCONTRO, DESENHO, ORACLE_SILVER, DATABRICKS_LOGICO],
        },
        {
          tipo: 'exemplo',
          id: 'traducao-canonica',
          notas:
            '**Diga:** o mesmo Studio Lúmen, agora visto pelos dois contextos. No meio, a ficha do Cliente canônico da Silver. **Mostre** a chave: o documento normalizado, `DOC0004`. **Avise:** "o nome vem do ERP" é uma proposta deste exemplo, e não uma regra do DDD; a loja online do passo 4 é ilustrativa. **Pergunte:** "se a loja online entrar, a tradução do CRM muda?" (não).',
          titulo: 'A tradução para o canônico',
          enunciado:
            'No Faturamento (ERP), o cliente é E-104, "Studio Lúmen", com o documento DOC-0004. No Relacionamento (CRM), é C-04, "Studio Lumen", com `doc 0004`, de Goiânia, no Centro-Oeste. Na Silver, os dois viram um Cliente canônico.',
          interacao: 'traducao-canonica',
          ilustrativo: false,
          cenarios: [
            {
              id: 'contextos',
              rotulo: 'Dois contextos',
              resultado: 'neutro',
              titulo: 'Cada lado diz o que "cliente" quer dizer',
              explicacao:
                'No Faturamento, cliente é quem compra e é faturado. No Relacionamento, é quem é atendido e acompanhado. Os dois falam do Studio Lúmen.',
            },
            {
              id: 'chave',
              rotulo: 'A chave',
              resultado: 'ok',
              titulo: 'O documento normalizado vira a chave comum',
              explicacao:
                'Sem pontuação e em maiúsculas, DOC-0004 e `doc 0004` viram `DOC0004`. É a chave do Cliente canônico.',
            },
            {
              id: 'campos',
              rotulo: 'De onde vem cada campo',
              resultado: 'ok',
              titulo: 'Cada campo tem uma origem combinada',
              explicacao:
                'Os ids de origem vão para a ficha: E-104 e C-04. O nome vem do ERP, que fatura. Cidade e região vêm do CRM, que atende. A regra do nome é uma proposta do exemplo.',
            },
            {
              id: 'fonte-nova',
              rotulo: 'Uma fonte nova',
              resultado: 'neutro',
              titulo: 'Uma fonte nova pede só a tradução dela',
              explicacao:
                'Se entrar uma loja online, ela ganha uma tradução para o Cliente canônico. As traduções do ERP e do CRM não mudam. A loja online é só uma ilustração.',
            },
          ],
          refsCaso: ['E-104', 'C-04'],
          conclusao:
            'Dois contextos, um acordo: cada fonte é **traduzida** para o **Cliente canônico**, e a Silver guarda o resultado.',
          fontes: [ENCONTRO, DDD_SENTIDO, EIP_CANONICO, EIP_CONTA],
        },
        {
          tipo: 'exemplo',
          id: 'separar-corrigir-reprocessar',
          notas:
            '**Diga:** lembra do PED-0006, de 30/02, e do pedido sem ID? Na Silver, os dois ficaram separados. Agora acompanhe o que acontece depois. **Mostre:** ninguém corrige na Silver; quem corrige é a origem, que manda o lote 3. A Bronze guarda o lote 3 ao lado do lote 1, sem alterar nenhum. **Pergunte:** "o total de fevereiro mudou; a Gold ainda bate com a Silver?" (bate: R$ 2.645 dos dois lados).',
          titulo: 'Separar, corrigir, reprocessar',
          enunciado:
            'Na Silver, o PED-0006 (3 mouses sem fio em 30/02, Sudeste) e o pedido sem ID (1 monitor em 12/03, Nordeste) estão separados para análise. Fevereiro soma R$ 2.360 na Gold.',
          interacao: 'reprocessar',
          ilustrativo: false,
          cenarios: [
            {
              id: 'separados',
              rotulo: 'Separados',
              resultado: 'problema',
              titulo: 'Dois pedidos estão separados na Silver',
              explicacao:
                'O PED-0006 tem a data 30/02, que não existe. O pedido da posição 8 chegou sem ID. Nenhum dos dois entra nos totais: fevereiro soma R$ 2.360.',
            },
            {
              id: 'analise',
              rotulo: 'A análise',
              resultado: 'neutro',
              titulo: 'Os dois voltam para a origem como pendência',
              explicacao:
                'Ninguém corrige o dado na Silver. O time do ERP recebe os dois casos e corrige na origem.',
            },
            {
              id: 'correcao',
              rotulo: 'A correção chega',
              resultado: 'ok',
              titulo: 'O lote 3 entra na Bronze',
              explicacao:
                'O arquivo `pedidos_2026-03-31_correcao.csv` traz o PED-0006 com a data 28/02 e o pedido sem ID como PED-0008. A Bronze guarda o lote 3 ao lado do lote 1, e nenhum dos dois é alterado.',
            },
            {
              id: 'reprocessar',
              rotulo: 'Reprocessar',
              resultado: 'ok',
              titulo: 'A Silver relê a Bronze',
              explicacao:
                'Vale a ingestão mais recente: as linhas do lote 3 substituem as separadas. Os dois pedidos passam nas regras e saem da caixa de separados.',
            },
            {
              id: 'gold',
              rotulo: 'A Gold de novo',
              resultado: 'ok',
              titulo: 'Fevereiro passa a somar R$ 2.645',
              explicacao:
                'O PED-0006 soma R$ 285 ao Sudeste em fevereiro, e o PED-0008 soma R$ 950 ao Nordeste em março. A conferência com a Silver continua batendo.',
            },
          ],
          refsCaso: ['PED-0006', 'PED-0008', 'E-101', 'E-103', 'P04', 'P02'],
          conclusao:
            'O pedido inválido é **separado**, não apagado. A origem **corrige**, a Bronze guarda a correção, e a Silver **reprocessa**.',
          fontes: [ENCONTRO, DESENHO, DATABRICKS_BRONZE, DATABRICKS_SILVER],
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
          id: 'o-que-resolve',
          notas:
            '**Diga:** leia a situação e deixe a turma responder antes de revelar. As pegadinhas: a 6 (provar o que chegou parece coisa da Silver, onde o pedido foi separado, mas é a Bronze, que não é alterada) e a 8 (o cliente já traduzido e gravado parece o modelo canônico, mas o modelo é o acordo; o dado gravado fica na Silver).',
          titulo: 'Área ou conceito?',
          instrucao:
            'Para cada situação do caso de vendas, diga qual área ou conceito da sessão resolve.',
          alternativas: ['Staging', 'Bronze', 'Silver', 'Gold', 'Modelo canônico'],
          situacoes: [
            {
              texto: 'Guardar o lote de correção ao lado do lote 1, sem alterar nenhum dos dois.',
              correta: 1,
              explicacao: 'A Bronze só acrescenta: cada lote fica como chegou.',
            },
            {
              texto: 'Combinar que o nome do cliente vem do ERP, e a região, do CRM.',
              correta: 4,
              explicacao: 'É o acordo de significados: de onde vem cada campo do Cliente canônico.',
            },
            {
              texto: 'Somar as vendas de fevereiro por região para o painel.',
              correta: 3,
              explicacao: 'É uma métrica pronta para uma pergunta do negócio.',
            },
            {
              texto:
                'Uma tabela de trabalho que junta o lote 1 e o lote de correção enquanto a carga roda, apagada no fim.',
              correta: 0,
              explicacao: 'É trabalho em andamento da carga, com retenção curta.',
            },
            {
              texto: 'Deixar o pedido sem ID fora dos válidos, numa caixa de separados.',
              correta: 2,
              explicacao: 'É a regra de qualidade da Silver: separar, e não apagar.',
            },
            {
              texto:
                'Provar ao time do ERP que o PED-0006 chegou com 30/02, mesmo depois da correção.',
              correta: 1,
              explicacao:
                'Pegadinha: o pedido foi separado na Silver, mas o registro do que chegou é a Bronze, que não é alterada pela correção.',
            },
            {
              texto: 'Entra uma loja online, e ninguém quer mexer nas traduções do ERP e do CRM.',
              correta: 4,
              explicacao: 'Com o formato comum, a loja só ganha a tradução dela.',
            },
            {
              texto:
                'O Studio Lúmen gravado como um cliente só, com a chave `DOC0004`, o nome do ERP e a região do CRM.',
              correta: 2,
              explicacao:
                'Pegadinha: o modelo canônico é o acordo; o cliente já traduzido e gravado fica na Silver.',
            },
            {
              texto:
                'O total de fevereiro passa de R$ 2.360 para R$ 2.645 e continua batendo com a Silver.',
              correta: 3,
              explicacao: 'O total da Gold muda com o reprocessamento e confere com a Silver.',
            },
            {
              texto:
                'Um arquivo intermediário que compara o lote 1 com o lote de correção, só durante a carga.',
              correta: 0,
              explicacao: 'É um resultado intermediário de apoio à carga.',
            },
          ],
          fontes: [ENCONTRO, DESENHO, DDD_CONTEXTO, EIP_CANONICO, ORACLE_STAGING],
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
            '**Diga:** peça para a turma completar: "a Bronze preserva…", "a Silver valida e…", "a Gold prepara para…", "o modelo canônico é…". **Ponte:** na sessão 4, como a Gold é modelada para o negócio: fatos, dimensões e grão.',
          itens: [
            'A **Bronze** preserva o que chegou, a **Silver** valida e integra, e a **Gold** prepara para o negócio. A **Staging** apoia a carga e não é sinônimo de Bronze.',
            'Um **contexto delimitado** é a fronteira onde cada termo tem um só sentido: o "cliente" do Faturamento não é o do Relacionamento.',
            'O **modelo canônico** é o formato comum para o qual cada fonte é traduzida: uma tradução por fonte, e o significado num lugar só.',
            'O pedido inválido é **separado**, e não apagado: a origem corrige, a Bronze guarda a correção, e a Silver **reprocessa**.',
          ],
          proxima: 'Na sessão 4: a modelagem dimensional (fatos, dimensões, hierarquias e grão).',
          fontes: [ENCONTRO],
        },
        {
          tipo: 'cuidado',
          id: 'cuidado',
          notas:
            '**Diga:** escolha dois: Staging × Bronze e "separar não é apagar". Lembre que a regra do nome e a loja online são do exemplo.',
          itens: [
            'Bronze, Silver e Gold são nomes de referência, e não nomes universais: cada projeto pode chamar as áreas de outro jeito.',
            'Staging não é sinônimo de Bronze: uma apoia a carga, a outra preserva o original.',
            'O modelo canônico não é um modelo da empresa inteira: ele cobre o que as fontes integradas precisam combinar.',
            'Separar não é apagar: o pedido separado fica guardado para análise até a correção chegar.',
            'O padrão Canonical Data Model foi descrito para integração por mensagens; aqui, a ideia é usada na integração da Silver.',
            'A regra "o nome vem do ERP" é uma proposta do exemplo, e não uma regra do DDD. A loja online é ilustrativa.',
          ],
          fontes: [ENCONTRO, DATABRICKS_LOGICO, ORACLE_STAGING, EIP_CANONICO],
        },
      ],
    },
  ],
};
