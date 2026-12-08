import type { Sessao } from './types';

const ENCONTRO = { id: 'encontro-2026-11-03' } as const;

const KIMBALL_GRAO = {
  id: 'kimball-grao',
  trecho:
    '"The grain establishes exactly what a single fact table row represents."; o grão é declarado antes de escolher dimensões ou fatos.',
} as const;

const KIMBALL_ATOMICO = {
  id: 'kimball-grao',
  trecho: '"We strongly encourage you to start by focusing on atomic-grained data."',
} as const;

const KIMBALL_PASSOS = {
  id: 'kimball-quatro-passos',
  trecho:
    'Os quatro passos: "Select the business process.", "Declare the grain.", "Identify the dimensions.", "Identify the facts."',
} as const;

const KIMBALL_ADITIVAS = {
  id: 'kimball-aditivas',
  trecho:
    '"additive measures can be summed across any of the dimensions associated with the fact table"; razões são "completely non-additive", e se guardam as partes aditivas.',
} as const;

const ORACLE_ESTRELA = {
  id: 'oracle-dw-logico',
  trecho: 'Seção 2.4.1: "Star schemas divide data into facts and dimensions."',
} as const;

const ORACLE_FATO = {
  id: 'oracle-dw-logico',
  trecho: 'Seção 2.4.1.1: "Fact tables have measurement data."',
} as const;

const ORACLE_DIMENSAO = {
  id: 'oracle-dw-logico',
  trecho:
    'Seções 2.4.1.2 e 2.4.2: "Dimension tables provide category data to give context to the fact data."; chaves substitutas "are recommended for dimension tables".',
} as const;

const ORACLE_HIERARQUIA = {
  id: 'oracle-dw-logico',
  trecho:
    'Seção 2.4.1.2: "These natural rollups or aggregations within a dimension table are called hierarchies".',
} as const;

const ORACLE_NORMALIZADO = {
  id: 'oracle-dw-logico',
  trecho:
    'Seções 2.3 e 2.4: o modelo em terceira forma normal reduz a repetição; o esquema estrela divide o dado em fatos e dimensões para as consultas de análise.',
} as const;

/**
 * Sessão 4 — Modelagem dimensional (Fase 14). O grão vem primeiro; depois, a
 * fato com as medidas, as dimensões com o contexto e as hierarquias de cada
 * uma. O exemplo monta a estrela de vendas na Gold, a partir dos pedidos
 * válidos da Silver reprocessada, e responde à pergunta da sessão 3: vendas
 * por mês, produto e região. Fontes: encontro de 03/11, o capítulo de desenho
 * lógico do Oracle 19c e as técnicas do Kimball Group.
 */
export const sessao4: Sessao = {
  id: 4,
  slug: 'sessao-4',
  titulo: 'Modelagem dimensional',
  subtitulo:
    'Grão primeiro: o que uma linha da fato representa decide as perguntas que a Gold responde.',
  encontro: '2026-11-03',
  duracaoMin: 100,
  objetivos: [
    'Declarar o grão antes das dimensões e das medidas.',
    'Separar medida de dimensão.',
    'Subir e descer nas hierarquias.',
    'Montar as vendas por mês, produto e região na Gold.',
  ],
  partes: [
    {
      id: 'conceitos',
      titulo: 'Grão, fatos e dimensões',
      tipo: 'conceitos',
      blocos: [
        {
          tipo: 'definicao',
          id: 'grao',
          notas:
            '**Diga:** antes de qualquer tabela, uma pergunta: o que uma linha vai representar? É o grão. **Mostre** os quatro passos do Kimball: o processo, o grão, as dimensões e os fatos, nessa ordem. **Pergunte:** "se a linha for o total do mês, dá para saber quanto vendemos num dia?" (não: o detalhe não foi guardado).',
          termo: 'Grão',
          frase: 'O grão diz exatamente o que uma linha da tabela fato representa.',
          caracteristicas: [
            {
              titulo: 'Vem primeiro',
              detalhe:
                'É declarado antes de escolher as dimensões e as medidas. Os outros passos dependem dele.',
            },
            {
              titulo: 'O mais detalhado possível',
              detalhe:
                'Começar pelo detalhe atômico, como um pedido, guarda todas as perguntas. Agregar depois é fácil; desagregar, não.',
            },
            {
              titulo: 'Um grão por fato',
              detalhe:
                'Todas as linhas da mesma fato têm o mesmo grão. Misturar pedidos com totais do mês soma tudo errado.',
            },
            {
              titulo: 'Decide as perguntas',
              detalhe:
                'Uma fato por mês responde por mês. Para responder por dia ou por cliente, o grão precisa guardar o dia e o cliente.',
            },
          ],
          exemplos: [
            'Uma linha por pedido',
            'Uma linha por item da nota',
            'Uma linha por dia e produto',
          ],
          fontes: [ENCONTRO, KIMBALL_GRAO, KIMBALL_ATOMICO, KIMBALL_PASSOS],
        },
        {
          tipo: 'definicao',
          id: 'fato',
          notas:
            '**Diga:** a fato é o centro: uma linha por grão, com as medidas e as chaves para as dimensões. **Mostre** a linha do PED-0004: três chaves, 4 headsets, R$ 1.280. **Pergunte:** "o que cresce mais rápido, a fato ou a dimensão de produtos?" (a fato: uma linha a cada pedido).',
          termo: 'Fato',
          expansao: 'fact table',
          traducao: 'tabela fato',
          frase: 'A tabela fato guarda as medidas de um processo de negócio, uma linha por grão.',
          caracteristicas: [
            {
              titulo: 'Medidas numéricas',
              detalhe: 'Quantidade e valor: o que se conta e se soma.',
            },
            {
              titulo: 'Chaves para as dimensões',
              detalhe: 'Cada linha aponta para a data, o produto e o cliente do pedido.',
            },
            {
              titulo: 'Cresce a cada evento',
              detalhe: 'Cada pedido novo é uma linha nova. É a tabela com mais linhas.',
            },
            {
              titulo: 'O centro da estrela',
              detalhe: 'As dimensões ficam em volta, e a consulta parte da fato.',
            },
          ],
          exemplos: ['fato_vendas', 'Quantidade', 'Valor'],
          fontes: [ENCONTRO, ORACLE_FATO, ORACLE_ESTRELA],
        },
        {
          tipo: 'definicao',
          id: 'dimensao',
          notas:
            '**Diga:** a dimensão responde quem, o quê, quando e onde. **Mostre** a chave substituta: um número da própria estrela (1, 2, 3…), e não o id do ERP. **Pergunte:** "por que não usar o E-104 como chave?" (porque o cliente vem de duas fontes; a chave da estrela não depende de nenhuma).',
          termo: 'Dimensão',
          frase: 'A dimensão é a tabela que dá o contexto das medidas: quem, o quê, quando e onde.',
          caracteristicas: [
            {
              titulo: 'Atributos descritivos',
              detalhe:
                'Nome do produto, categoria, cidade, região, mês: texto para filtrar e agrupar.',
            },
            {
              titulo: 'Chave substituta',
              detalhe:
                'Um número da própria estrela, separado dos ids das fontes. É a recomendação do Oracle para as dimensões.',
            },
            {
              titulo: 'Poucas linhas',
              detalhe: 'Seis produtos e cinco clientes, contra uma linha por pedido na fato.',
            },
            {
              titulo: 'Filtra e agrupa',
              detalhe:
                '"Só fevereiro", "por região": as perguntas usam os atributos das dimensões.',
            },
          ],
          exemplos: ['Data', 'Produto', 'Cliente'],
          fontes: [ENCONTRO, ORACLE_DIMENSAO],
        },
        {
          tipo: 'definicao',
          id: 'hierarquia',
          notas:
            '**Diga:** dentro de cada dimensão há um caminho para subir: dia → mês → ano. Subir junta linhas; descer abre o detalhe. **Mostre** Goiânia dentro do Centro-Oeste. **Pergunte:** "subir de cidade para região muda o total?" (não: só junta as linhas).',
          termo: 'Hierarquia',
          frase:
            'A hierarquia é o caminho de agregação dentro de uma dimensão, do detalhe ao total.',
          caracteristicas: [
            {
              titulo: 'Tempo',
              detalhe: 'Dia → mês → ano.',
            },
            {
              titulo: 'Produto',
              detalhe: 'Produto → categoria: o headset está em Áudio e vídeo.',
            },
            {
              titulo: 'Local',
              detalhe: 'Cidade → região: Goiânia está no Centro-Oeste.',
            },
            {
              titulo: 'Subir e descer',
              detalhe:
                'Subir junta as linhas e mantém o total. Descer abre o detalhe, se o grão guardou.',
            },
          ],
          exemplos: ['dia → mês → ano', 'produto → categoria', 'cidade → região'],
          fontes: [ENCONTRO, ORACLE_HIERARQUIA],
        },
        {
          tipo: 'contraste',
          id: 'medida-que-soma',
          notas:
            '**Diga:** nem toda medida se soma. Valor e quantidade, sim, em qualquer dimensão. O preço médio, não: é uma razão. **Mostre** a conta: soma-se o valor e a quantidade, e divide-se no fim. **Pergunte:** "a média de janeiro mais a de fevereiro dá a média do bimestre?" (não).',
          titulo: 'Toda medida se soma?',
          lados: [
            {
              rotulo: 'Soma em qualquer dimensão',
              pergunta: 'Aditiva: pode somar por mês, produto ou região.',
              itens: [
                'Valor: R$ 1.280 + R$ 1.080 = R$ 2.360',
                'Quantidade: 4 + 6 = 10 itens',
                'O total de fevereiro é a soma dos dias',
              ],
            },
            {
              rotulo: 'Não soma',
              pergunta: 'Não aditiva: é uma razão, calculada depois.',
              itens: [
                'Preço médio: R$ 320 e R$ 180 não somam R$ 500',
                'Guarda-se valor e quantidade',
                'Preço médio = soma do valor ÷ soma da quantidade',
              ],
            },
          ],
          conclusao:
            'A fato guarda as partes **aditivas**. A razão se calcula **depois de somar**: R$ 2.360 ÷ 10 = R$ 236.',
          fontes: [ENCONTRO, KIMBALL_ADITIVAS],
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
          id: 'normalizado-ou-estrela',
          notas:
            '**Diga:** o ERP é normalizado para registrar sem repetir. A Gold é dimensional para responder. **Mostre** a categoria repetida em cada produto da dimensão: a estrela aceita repetir para juntar menos tabelas. **Ponte** com a sessão 1: é o mesmo contraste entre OLTP e OLAP.',
          titulo: 'Modelo normalizado ou esquema estrela?',
          colunas: ['Modelo normalizado (ERP)', 'Esquema estrela (Gold)'],
          linhas: [
            {
              aspecto: 'Objetivo',
              valores: ['Registrar cada operação sem repetir', 'Responder perguntas de análise'],
            },
            {
              aspecto: 'Tabelas',
              valores: ['Muitas, ligadas entre si', 'Uma fato no centro e as dimensões em volta'],
            },
            {
              aspecto: 'Consulta típica',
              valores: ['Um pedido, pelo id', 'Somar muitos pedidos por mês, produto e região'],
            },
            {
              aspecto: 'Repetição',
              valores: [
                'Evita: a categoria fica numa tabela só',
                'Aceita: a categoria se repete em cada produto da dimensão',
              ],
            },
            {
              aspecto: 'Quem usa',
              valores: ['O sistema da operação', 'O painel e quem analisa'],
            },
          ],
          conclusao:
            'Os dois estão certos no seu lugar: o normalizado **registra**, e a estrela **responde**.',
          fontes: [ENCONTRO, ORACLE_NORMALIZADO, ORACLE_ESTRELA],
        },
      ],
    },
    {
      id: 'analogias',
      titulo: 'Histórias',
      tipo: 'analogias',
      blocos: [
        {
          tipo: 'analogia',
          id: 'analogia-nota-fiscal',
          notas:
            '**Diga:** todo mundo já guardou nota de mercado. **Pergunte:** "se você guardasse só o total de cada nota, saberia quanto gastou com pão no mês?" (não: o grão era a nota, e não o item). **Limite:** a nota é um papel; a fato é uma tabela com chaves para as dimensões.',
          conceito: 'Hierarquia',
          rotulo: 'Grão, fato, dimensão e hierarquia',
          titulo: 'A nota fiscal do mercado',
          historia: [
            'A nota do mercado tem uma linha por item comprado: o pão, o leite, o café.',
            'Cada linha tem a quantidade e o valor pago, e o total da nota é a soma das linhas.',
            'Cada linha também diz o quê, quando e onde: o produto, a data e a loja.',
            'No fim do mês, você junta as notas e soma por seção (padaria, hortifrúti) e por mês.',
            'Se tivesse guardado só o total de cada nota, não saberia quanto gastou com pão.',
          ],
          correspondencias: [
            { naHistoria: 'Uma linha por item', noConceito: 'O grão' },
            { naHistoria: 'Quantidade e valor pago', noConceito: 'As medidas da fato' },
            { naHistoria: 'O produto, a data e a loja', noConceito: 'As dimensões' },
            {
              naHistoria: 'Item → seção, dia → mês',
              noConceito: 'As hierarquias',
            },
          ],
          conclusao:
            'No caso de vendas, a linha é o **pedido**, as medidas são **quantidade e valor**, e as dimensões são **data, produto e cliente**.',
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
          id: 'estrela-de-vendas',
          notas:
            '**Diga:** a Gold da sessão 3 somava vendas por mês, produto e região. Agora ela vira uma estrela. Siga o PED-0004. **Mostre** a ordem: primeiro o grão, depois as dimensões, a fato e as hierarquias. **Avise:** a dimensão Data do exemplo tem só os dias com pedido; numa estrela de verdade, ela tem o calendário inteiro.',
          titulo: 'A estrela de vendas',
          enunciado:
            'Os pedidos válidos da Silver, já com o lote de correção, vão para a Gold. O PED-0004 é do Studio Lúmen: 4 headsets em 03/02/2026, R$ 1.280, em Goiânia.',
          interacao: 'estrela-grao',
          ilustrativo: false,
          cenarios: [
            {
              id: 'grao',
              rotulo: 'O grão',
              resultado: 'neutro',
              titulo: 'Uma linha por pedido',
              explicacao:
                'Antes das tabelas, o combinado: cada linha da fato é um pedido. No caso, um pedido tem um produto, um cliente e um dia.',
            },
            {
              id: 'dimensoes',
              rotulo: 'As dimensões',
              resultado: 'ok',
              titulo: 'Data, Produto e Cliente dão o contexto',
              explicacao:
                'Cada dimensão ganha uma chave substituta, um número da própria estrela. O cliente vem do Cliente canônico, com a cidade e a região do CRM.',
            },
            {
              id: 'fato',
              rotulo: 'A fato',
              resultado: 'ok',
              titulo: 'A linha da fato tem três chaves e duas medidas',
              explicacao:
                'No centro, a linha do PED-0004 aponta para a data, o produto e o cliente. As medidas são a quantidade, 4, e o valor, R$ 1.280.',
            },
            {
              id: 'hierarquias',
              rotulo: 'As hierarquias',
              resultado: 'neutro',
              titulo: 'Cada dimensão tem um caminho para subir',
              explicacao:
                'A data sobe de dia para mês e ano. O produto sobe para a categoria. O cliente sobe de cidade para região.',
            },
          ],
          refsCaso: ['PED-0004', 'E-104', 'C-04', 'P05'],
          conclusao:
            'Grão primeiro: **uma linha por pedido**. Em volta, as **dimensões** dão o contexto, e cada uma tem a sua **hierarquia**.',
          fontes: [ENCONTRO, KIMBALL_PASSOS, ORACLE_ESTRELA, ORACLE_DIMENSAO],
        },
        {
          tipo: 'exemplo',
          id: 'vendas-por-mes-produto-regiao',
          notas:
            '**Diga:** é a pergunta da Gold da sessão 3, agora respondida pela estrela. **Mostre** as linhas se juntando a cada subida, e o total sempre igual. **Pergunte** no fim: "o total de fevereiro bate com o da sessão 3?" (bate: R$ 2.645, com o lote de correção).',
          titulo: 'Vendas por mês, produto e região',
          enunciado:
            'A pergunta do painel: quanto vendemos por mês, por categoria de produto e por região? A fato tem uma linha por pedido.',
          interacao: 'subir-descer',
          ilustrativo: false,
          cenarios: [
            {
              id: 'pergunta',
              rotulo: 'A pergunta',
              resultado: 'neutro',
              titulo: 'A fato tem uma linha por pedido',
              explicacao:
                'Cada linha mostra o dia, o produto, a cidade e o valor. Ainda não dá para ler o mês de uma vez.',
            },
            {
              id: 'tempo',
              rotulo: 'Subir no tempo',
              resultado: 'ok',
              titulo: 'Do dia para o mês',
              explicacao:
                'Os dias sobem para o mês, e as linhas do mesmo mês, produto e cidade se juntam. O total não muda.',
            },
            {
              id: 'produto-local',
              rotulo: 'Subir no produto e no local',
              resultado: 'ok',
              titulo: 'Da cidade para a região, do produto para a categoria',
              explicacao:
                'O produto sobe para a categoria, e a cidade sobe para a região. Agora cada linha responde à pergunta do painel.',
            },
            {
              id: 'confere',
              rotulo: 'Conferir',
              resultado: 'ok',
              titulo: 'Fevereiro soma R$ 2.645, como na Gold da sessão 3',
              explicacao:
                'O total de fevereiro na estrela é igual ao da Gold reprocessada. A estrela é outro jeito de guardar os mesmos pedidos.',
            },
          ],
          refsCaso: ['PED-0004', 'PED-0006', 'PED-0008'],
          conclusao:
            'Subir na hierarquia **junta linhas** e **mantém o total**. A pergunta da sessão 3 é uma consulta sobre a estrela.',
          fontes: [ENCONTRO, ORACLE_HIERARQUIA, KIMBALL_ADITIVAS],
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
          id: 'o-que-e',
          notas:
            '**Diga:** leia a situação e deixe a turma responder antes de revelar. As pegadinhas: a 9 (a data parece uma medida porque cada pedido tem a sua, mas não se soma: é o "quando", uma dimensão) e a 10 (fala de mês, o que lembra a hierarquia, mas o problema é o grão escolhido).',
          titulo: 'Grão, medida, dimensão ou hierarquia?',
          instrucao:
            'Para cada situação do caso de vendas, diga qual conceito da sessão ela mostra.',
          alternativas: ['Grão', 'Medida', 'Dimensão', 'Hierarquia'],
          situacoes: [
            {
              texto: 'Combinar que cada linha da fato_vendas é um pedido.',
              correta: 0,
              explicacao: 'É o que uma linha representa: o grão.',
            },
            {
              texto: 'O valor do pedido, R$ 1.280, que se soma por mês, região ou produto.',
              correta: 1,
              explicacao: 'É uma medida aditiva: soma em qualquer dimensão.',
            },
            {
              texto: 'A tabela de produtos, com nome e categoria, usada para filtrar e agrupar.',
              correta: 2,
              explicacao: 'Dá o contexto "o quê" das vendas: é uma dimensão.',
            },
            {
              texto: 'Somar os dias para ver o mês, e os meses para ver o ano.',
              correta: 3,
              explicacao: 'É o caminho de agregação da dimensão Data.',
            },
            {
              texto: 'A quantidade, 4 headsets.',
              correta: 1,
              explicacao: 'É uma medida: se conta e se soma.',
            },
            {
              texto:
                'Antes de escolher as colunas, decidir que a tabela guarda pedidos, e não totais por mês.',
              correta: 0,
              explicacao: 'É declarar o grão, o primeiro passo.',
            },
            {
              texto: 'O Studio Lúmen, com Goiânia e Centro-Oeste, para saber onde foi a venda.',
              correta: 2,
              explicacao: 'Dá o contexto "quem" e "onde": é a dimensão Cliente.',
            },
            {
              texto: 'Ver Goiânia dentro do Centro-Oeste.',
              correta: 3,
              explicacao: 'Cidade → região é a hierarquia de local.',
            },
            {
              texto: 'A data do pedido, 03/02/2026.',
              correta: 2,
              explicacao:
                'Pegadinha: cada pedido tem a sua, como uma medida, mas a data não se soma. Ela diz "quando": é um atributo da dimensão Data.',
            },
            {
              texto:
                'Uma tabela com o total de vendas por mês, que não responde quanto vendemos num dia.',
              correta: 0,
              explicacao:
                'Pegadinha: fala de mês, como a hierarquia, mas o problema é o grão. A tabela guardou o mês, e o detalhe do dia se perdeu.',
            },
          ],
          fontes: [],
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
            '**Diga:** peça para a turma completar: "o grão é…", "a fato guarda…", "a dimensão dá…", "subir na hierarquia…". **Feche** a jornada: da origem à Gold, a mesma venda virou uma resposta.',
          itens: [
            'O **grão** vem primeiro: ele diz o que uma linha da fato representa e decide as perguntas.',
            'A **fato** guarda as medidas, e a **dimensão** dá o contexto: quem, o quê, quando e onde.',
            'A **hierarquia** é o caminho para subir: subir junta linhas e mantém o total das medidas aditivas.',
            'A estrela da Gold responde à pergunta da sessão 3: **vendas por mês, produto e região**.',
          ],
          fontes: [ENCONTRO],
        },
        {
          tipo: 'cuidado',
          id: 'cuidado',
          notas:
            '**Diga:** escolha dois: "o grão vem primeiro" e "a razão se calcula depois de somar". Lembre que a dimensão Data do exemplo é reduzida.',
          itens: [
            'Não comece pelas colunas: sem o grão combinado, a fato mistura linhas que não se somam.',
            'Preço médio, percentual e outras razões não se somam: guarde as partes e calcule depois.',
            'A dimensão Data do exemplo tem só os dias com pedido; numa estrela de verdade, ela tem o calendário inteiro.',
            'Snowflake, dimensões conformadas e histórico de dimensões (SCD) ficaram fora desta sessão.',
            'Os pedidos e os valores são fictícios, do caso de vendas.',
          ],
          fontes: [ENCONTRO, KIMBALL_GRAO, KIMBALL_ADITIVAS],
        },
      ],
    },
  ],
};
