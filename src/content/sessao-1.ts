import type { Sessao } from './types';

const DW_CONTRASTE = {
  id: 'oracle-dw-concepts',
  trecho: 'Seção "Contrasting OLTP and Data Warehousing Environments".',
} as const;

/**
 * Sessão 1 — OLTP × OLAP.
 * Fontes: encontro de 13/10 e a documentação do Oracle Database 19c.
 */
export const sessao1: Sessao = {
  id: 1,
  slug: 'sessao-1',
  titulo: 'OLTP × OLAP',
  subtitulo:
    'Dois jeitos de trabalhar com dados, e por que a análise ganha um armazenamento próprio.',
  encontro: '2026-10-13',
  duracaoMin: 40,
  objetivos: [
    'Definir OLTP e OLAP e dar um exemplo de cada no caso de vendas.',
    'Explicar o que uma transação garante (ACID).',
    'Explicar por que a análise costuma ir para um Data Warehouse.',
  ],
  partes: [
    {
      id: 'conceitos',
      titulo: 'Conceitos',
      tipo: 'conceitos',
      blocos: [
        {
          tipo: 'contraste',
          id: 'operar-analisar',
          notas:
            '**Diga:** toda empresa faz duas coisas com dados: opera o dia a dia e analisa o que aconteceu. Leia um item de cada lado. **Pergunte:** "o painel de vendas por mês é operar ou analisar?" **Ponte:** "esses dois trabalhos têm nome: OLTP e OLAP."',
          titulo: 'Uma empresa faz duas coisas com dados',
          lados: [
            {
              rotulo: 'Operar',
              pergunta: '"O que precisa acontecer agora?"',
              itens: [
                'Registrar o pedido de um cliente',
                'Baixar do estoque o produto vendido',
                'Atualizar o endereço de entrega de um cliente',
              ],
            },
            {
              rotulo: 'Analisar',
              pergunta: '"O que aconteceu, e por quê?"',
              itens: [
                'Como as vendas evoluíram mês a mês?',
                'Quais produtos mais vendem em cada categoria?',
                'Qual é o valor médio de um pedido por cliente?',
              ],
            },
          ],
          conclusao: 'O primeiro trabalho se chama **OLTP**. O segundo, **OLAP**.',
          fontes: [{ id: 'encontro-2026-10-13' }],
        },
        {
          tipo: 'definicao',
          id: 'oltp',
          notas:
            '**Diga:** a definição em uma frase, com o pedido no ERP como exemplo. Destaque o estado atual: o `UPDATE` troca o valor e o anterior some. ACID volta nos exemplos. O que define OLTP é o tipo de trabalho, não o tamanho do banco: um ERP pode ter bilhões de linhas e continuar sendo OLTP. **Pergunte:** "que outro sistema da empresa é OLTP?" (CRM, financeiro, site).',
          termo: 'OLTP',
          sigla: 'OLTP',
          expansao: 'Online Transaction Processing',
          traducao: 'processamento de transações',
          frase:
            'OLTP é o processamento das operações do dia a dia do negócio, como registrar um pedido, feito em transações curtas que mantêm os dados consistentes.',
          caracteristicas: [
            {
              titulo: 'Transações curtas',
              detalhe: 'Cada operação termina em milissegundos.',
            },
            {
              titulo: 'Poucas linhas por vez',
              detalhe: 'Busca pela chave: "o pedido PED-0001", "o produto P02".',
            },
            {
              titulo: 'Muitos usuários ao mesmo tempo',
              detalhe: 'Vendedores, site e financeiro gravando juntos.',
            },
            {
              titulo: 'Estado atual',
              detalhe: 'Um `UPDATE` troca o valor, e o valor anterior deixa de existir na tabela.',
            },
            {
              titulo: 'Garantias ACID',
              detalhe: 'Tudo ou nada, mesmo que o sistema caia no meio.',
            },
          ],
          exemplos: [
            'registrar um pedido',
            'emitir a nota fiscal',
            'baixar o estoque',
            'atualizar um cadastro',
          ],
          fontes: [{ id: 'encontro-2026-10-13' }, DW_CONTRASTE, { id: 'oracle-transacoes' }],
        },
        {
          tipo: 'definicao',
          id: 'olap',
          notas:
            '**Diga:** compare item a item com o slide anterior: poucas consultas pesadas em vez de muitas curtas, muitas linhas em vez de poucas, histórico em vez de estado atual, quase só leitura. **Pergunte:** "que pergunta da diretoria vocês já ouviram que é OLAP?" **Ponte:** "agora os dois lado a lado."',
          termo: 'OLAP',
          sigla: 'OLAP',
          expansao: 'Online Analytical Processing',
          traducao: 'processamento analítico',
          frase:
            'OLAP é o processamento que examina o conjunto dos dados, agregando muitos registros por várias perspectivas e ao longo do tempo, para responder perguntas de negócio.',
          caracteristicas: [
            {
              titulo: 'Consultas longas e pesadas',
              detalhe: 'Segundos ou minutos, não milissegundos.',
            },
            {
              titulo: 'Muitas linhas por vez',
              detalhe: 'Soma, conta e agrupa milhares ou milhões de registros.',
            },
            {
              titulo: 'Poucos usuários',
              detalhe: 'Analistas, gestores, diretoria.',
            },
            {
              titulo: 'Histórico',
              detalhe: 'Compara períodos: este trimestre com o mesmo trimestre do ano passado.',
            },
            {
              titulo: 'Quase só leitura',
              detalhe: 'Os dados chegam em cargas periódicas, não pelo usuário.',
            },
          ],
          exemplos: [
            'vendas por categoria e mês',
            'ranking dos produtos mais vendidos',
            'valor médio do pedido por cliente',
          ],
          fontes: [{ id: 'encontro-2026-10-13' }, DW_CONTRASTE],
        },
        {
          tipo: 'quiz',
          id: 'operar-ou-analisar',
          exercicio: true,
          notas:
            '**Diga:** um aquecimento rápido, antes da tabela. Leia a situação e peça a resposta em coro: "operar" ou "analisar". Só então avance para a resposta. Se alguém hesitar, volte à pergunta de cada lado: "o que precisa acontecer agora?" ou "o que aconteceu, e por quê?". **Ponte:** "agora os dois lado a lado."',
          titulo: 'Operar ou analisar?',
          instrucao:
            'Para cada situação do caso de vendas, diga se é operar (OLTP) ou analisar (OLAP).',
          alternativas: ['Operar (OLTP)', 'Analisar (OLAP)'],
          situacoes: [
            {
              texto: 'A expedição marca o PED-0011 como enviado.',
              correta: 0,
              explicacao: 'Muda a situação de um pedido, agora. É a operação em si.',
            },
            {
              texto: 'A diretoria compara as vendas de monitores de janeiro e fevereiro.',
              correta: 1,
              explicacao: 'Soma os pedidos de dois meses e compara períodos.',
            },
            {
              texto: 'O vendedor abre o cadastro do Escritório Horizonte para avisar de um atraso.',
              correta: 0,
              explicacao: 'Lê um registro só, pela chave, para agir agora.',
            },
            {
              texto: 'O financeiro quer saber quais regiões mais cresceram no último ano.',
              correta: 1,
              explicacao: 'Agrega um ano de pedidos por região e compara com o período anterior.',
            },
            {
              texto: 'O vendedor corrige a quantidade do PED-0012 antes do envio.',
              correta: 0,
              explicacao: 'Altera um pedido com o estado atual. O valor antigo é substituído.',
            },
            {
              texto: 'O marketing quer saber em que dia da semana os clientes mais compram.',
              correta: 1,
              explicacao: 'Olha o conjunto dos pedidos para entender um padrão, sem mudar nada.',
            },
          ],
          fontes: [{ id: 'encontro-2026-10-13' }],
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
          id: 'oltp-x-olap',
          notas:
            '**Diga:** não leia a tabela inteira. Escolha três linhas: quem usa, consulta típica e tempo. Feche com a conclusão: a diferença é o tipo de trabalho, não o tamanho do banco. A linha "Modelo" (normalizado × dimensional) volta na sessão 4.',
          titulo: 'OLTP × OLAP, lado a lado',
          colunas: ['OLTP · operação', 'OLAP · análise'],
          linhas: [
            { aspecto: 'Objetivo', valores: ['Executar o processo', 'Entender o negócio'] },
            {
              aspecto: 'Quem usa',
              valores: ['Vendedores, site, financeiro', 'Analistas, gestores, diretoria'],
            },
            {
              aspecto: 'Consulta típica',
              valores: ['Lê ou grava poucas linhas pela chave', 'Percorre e agrega muitas linhas'],
            },
            {
              aspecto: 'Como os dados mudam',
              valores: [
                'Os usuários inserem e alteram registros o tempo todo',
                'Cargas periódicas trazem os dados',
              ],
            },
            {
              aspecto: 'Modelo',
              valores: [
                'Normalizado: cada dado num lugar só',
                'Desnormalizado ou dimensional, como o esquema estrela',
              ],
            },
            {
              aspecto: 'Tempo',
              valores: ['O estado atual, às vezes semanas ou meses', 'Meses ou anos de histórico'],
            },
          ],
          conclusao: 'A diferença não está no tamanho do banco, mas no tipo de trabalho.',
          fontes: [DW_CONTRASTE],
        },
        {
          tipo: 'definicao',
          id: 'data-warehouse',
          notas:
            '**Diga:** é o armazenamento organizado para o trabalho OLAP. Um exemplo do caso para cada característica: organizado por vendas (assunto); o cliente do ERP e o do CRM viram um só (integrado); a carga não é alterada pela operação (não volátil); cinco anos de vendas (variante no tempo). **Pergunte:** "por que integrar o cliente do ERP com o do CRM?" (a região do cliente está no CRM).',
          termo: 'Data Warehouse',
          frase:
            'Um Data Warehouse é um banco de dados organizado para análise, que reúne dados de várias origens e guarda o histórico.',
          caracteristicas: [
            {
              titulo: 'Orientado por assunto',
              detalhe: 'Organizado pelos temas do negócio, como vendas, e não pelos sistemas.',
            },
            {
              titulo: 'Integrado',
              detalhe: 'O cliente do ERP e o do CRM viram um só, com o mesmo significado.',
            },
            {
              titulo: 'Não volátil',
              detalhe: 'Os dados carregados não são alterados pelo dia a dia da operação.',
            },
            {
              titulo: 'Variante no tempo',
              detalhe: 'Guarda o histórico para comparar períodos.',
            },
          ],
          exemplos: ['as vendas de cinco anos, por produto, cliente e região'],
          fontes: [
            {
              id: 'oracle-dw-concepts',
              trecho:
                'Características de um data warehouse: orientado por assunto, integrado, não volátil e variante no tempo.',
            },
          ],
        },
        {
          tipo: 'fluxo',
          id: 'por-que-separar',
          notas:
            '**Diga:** siga o fluxo da esquerda para a direita. **Mostre** a carga: o banco da operação se desmonta e vira o armazenamento analítico. Depois, uma seta por motivo: a disputa de recursos (volta na Black Friday), o modelo feito para operar e a falta de passado. **Pergunte**, antes de cada motivo: "o que dá errado se o relatório rodar no ERP?". No último passo, o mapa da sessão 0: a carga periódica é a aquisição e transformação, e o Data Warehouse fica no armazenamento. **Ponte:** "uma história para fixar."',
          titulo: 'Por que a análise ganha um armazenamento próprio',
          etapas: [
            {
              id: 'sistemas-oltp',
              rotulo: 'Sistemas OLTP',
              detalhe: 'ERP e CRM operando o negócio.',
            },
            {
              id: 'carga',
              rotulo: 'Carga periódica',
              detalhe: 'Copia e integra os dados das origens, por exemplo toda noite.',
            },
            {
              id: 'data-warehouse',
              rotulo: 'Data Warehouse',
              detalhe: 'Armazenamento analítico: integrado e com histórico.',
            },
            {
              id: 'analise',
              rotulo: 'Análise (OLAP)',
              detalhe: 'Painéis e consultas da diretoria.',
            },
          ],
          transversais: [],
          destaque: 'data-warehouse',
          transformacao: {
            titulo: 'A carga muda a forma dos dados',
            frases: [
              'A carga periódica copia os dados do banco da operação, feito para registrar um pedido de cada vez.',
              'No Data Warehouse, os mesmos dados ficam organizados por assunto e com o histórico, prontos para perguntas amplas.',
            ],
            de: 'banco da operação (OLTP)',
            para: 'Data Warehouse',
          },
          motivos: [
            {
              titulo: 'Disputa de recursos',
              detalhe:
                'O relatório pesado compete com os pedidos por processador, disco e memória, e a operação fica lenta.',
            },
            {
              titulo: 'Modelo para operar, não para analisar',
              detalhe:
                'O modelo normalizado guarda cada dado num lugar só; uma pergunta ampla precisa de muitas junções.',
            },
            {
              titulo: 'Sem passado',
              detalhe:
                'O banco da operação guarda o estado atual, e a análise quer comparar períodos.',
            },
          ],
          noMapa: ['origens', 'aquisicao-transformacao', 'armazenamento'],
          conclusao:
            '**A análise ganha um armazenamento próprio.** No mapa da sessão 0, é a passagem das origens para o armazenamento.',
          fontes: [{ id: 'encontro-2026-10-13' }, DW_CONTRASTE],
          aprofundamento: [
            'No mapa da sessão 0, o Data Warehouse está dentro do **armazenamento**, e a carga periódica é a **aquisição e transformação**.',
            '**OLAP** é o tipo de trabalho; o **Data Warehouse** é o armazenamento organizado para ele.',
          ],
        },
      ],
    },
    {
      id: 'analogias',
      titulo: 'Uma história: a padaria e a biblioteca',
      tipo: 'analogias',
      blocos: [
        {
          tipo: 'analogia',
          id: 'analogia-padaria',
          notas:
            '**Diga:** conte a história antes de mostrar as correspondências. O último sonho e a venda recusada voltam nos exemplos, como a última webcam (P06) e a queda no meio da transação. **Pergunte:** "o que no balcão é a transação?" (cada venda).',
          conceito: 'OLTP',
          titulo: 'O balcão da padaria',
          historia: [
            'Sábado de manhã, fila no balcão. Cada cliente pede, paga e leva: dois pães, um café, um bolo.',
            'O caixa registra uma venda por vez, em segundos, e a próxima pessoa já está esperando.',
            'Sobrou um único sonho na vitrine e duas pessoas pedem ao mesmo tempo. Só uma leva: o caixa não vende o que não tem.',
            'A maquininha recusou o cartão. A venda não acontece pela metade: o pão volta para a cesta.',
          ],
          correspondencias: [
            {
              naHistoria: 'Cada venda no balcão',
              noConceito: 'Uma transação curta, que grava poucas linhas',
            },
            { naHistoria: 'A fila de clientes', noConceito: 'Muitos usuários ao mesmo tempo' },
            {
              naHistoria: 'O último sonho, dois clientes',
              noConceito: 'Concorrência: o banco não vende o mesmo item duas vezes',
            },
            {
              naHistoria: 'A venda recusada não sai pela metade',
              noConceito: 'Atomicidade: tudo ou nada',
            },
            { naHistoria: 'O que está na vitrine agora', noConceito: 'O estado atual' },
          ],
          conclusao: 'No caso de vendas, o balcão é o **ERP** registrando cada pedido.',
          fontes: [],
        },
        {
          tipo: 'analogia',
          id: 'analogia-biblioteca',
          notas:
            '**Diga:** conte a história e pare na última frase: a cópia das vendas guardada na biblioteca é o Data Warehouse. **Pergunte:** "e se a dona fizesse a pergunta no balcão, no meio da fila?" (atrasa a fila: é o primeiro motivo para separar). Lembre o limite da analogia: uma biblioteca de verdade não soma vendas.',
          conceito: 'OLAP',
          titulo: 'A biblioteca',
          historia: [
            'Na biblioteca, ninguém escreve nos livros. As pessoas vão lá para ler, comparar e pesquisar.',
            'O acervo chega em lotes, é catalogado por assunto e fica guardado por anos.',
            'Quem pesquisa faz perguntas amplas, como "o que se publicou sobre pães nos últimos dez anos?". Para responder, consulta muita coisa de uma vez.',
            'Agora imagine guardar ali uma cópia de cada venda da padaria, organizada por produto e por mês. A dona pergunta "o bolo vende mais no inverno?" sem atrapalhar a fila do balcão.',
          ],
          correspondencias: [
            { naHistoria: 'Ler, não escrever', noConceito: 'Quase só leitura' },
            { naHistoria: 'O acervo chega em lotes', noConceito: 'Cargas periódicas' },
            {
              naHistoria: 'Catalogado por assunto',
              noConceito: 'Organizado pelos temas do negócio, como no Data Warehouse',
            },
            { naHistoria: 'Guardado por anos', noConceito: 'Histórico' },
            {
              naHistoria: 'Uma pergunta que consulta muita coisa',
              noConceito: 'Uma consulta que agrega muitas linhas',
            },
            {
              naHistoria: 'A biblioteca fica longe do balcão',
              noConceito: 'A análise tem armazenamento próprio e não disputa a operação',
            },
          ],
          conclusao: 'No caso de vendas, a biblioteca é o **Data Warehouse**.',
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
          id: 'transacao-do-pedido',
          notas:
            '**Diga:** registrar um pedido são dois comandos que precisam acontecer juntos. Mostre o SQL e avance: antes do `COMMIT`, ninguém mais vê as mudanças; depois, todos veem as duas ao mesmo tempo. **Pergunte:** "e se só o primeiro comando valesse?" **Ponte:** "é exatamente o próximo caso."',
          titulo: 'Registrar um pedido são dois comandos',
          enunciado:
            'O Café Bom Grão compra 1 monitor (P02). O ERP precisa gravar o pedido novo PED-0013 e baixar o estoque do monitor, que está em 32.',
          interacao: 'oltp-transacao',
          ilustrativo: false,
          codigo: `INSERT INTO pedido (pedido_id, cliente_id, produto_id, quantidade)
     VALUES ('PED-0013', 'E-102', 'P02', 1);
UPDATE produto SET estoque = estoque - 1
 WHERE produto_id = 'P02';
COMMIT;`,
          cenarios: [
            {
              id: 'antes-do-commit',
              rotulo: 'Antes do COMMIT',
              resultado: 'neutro',
              titulo: 'Nada está garantido ainda',
              explicacao:
                'As mudanças existem só dentro da transação. Outras sessões continuam vendo o estoque do monitor em 32 e não veem o PED-0013.',
            },
            {
              id: 'depois-do-commit',
              rotulo: 'Depois do COMMIT',
              resultado: 'ok',
              titulo: 'Pedido gravado, estoque em 31',
              explicacao:
                'O `COMMIT` torna as duas mudanças permanentes ao mesmo tempo, e todas as sessões passam a vê-las.',
            },
          ],
          refsCaso: ['E-102', 'P02'],
          fontes: [
            {
              id: 'oracle-transacoes',
              trecho:
                'COMMIT encerra a transação e torna as mudanças permanentes e visíveis para as outras sessões.',
            },
          ],
        },
        {
          tipo: 'exemplo',
          id: 'queda-no-meio',
          notas:
            '**Diga:** a seta mostra um jeito de cada vez. Primeiro, cada comando confirmado sozinho: deixe a turma achar o problema (o pedido ficou gravado e o estoque não baixou). Depois, com transação, o banco desfaz tudo. Dê o nome: atomicidade, tudo ou nada. Lembre a maquininha que recusou o cartão na padaria.',
          titulo: 'E se o sistema cair no meio?',
          enunciado:
            'O `INSERT` do PED-0013 rodou. Antes do `UPDATE` do estoque, o servidor do ERP reinicia.',
          interacao: 'oltp-queda',
          ilustrativo: false,
          cenarios: [
            {
              id: 'sem-transacao',
              rotulo: 'Cada comando confirmado sozinho',
              resultado: 'problema',
              titulo: 'Inconsistente',
              explicacao:
                'O pedido ficou gravado, mas o estoque do monitor continua em 32. O sistema acha que ainda tem um monitor que já foi vendido.',
            },
            {
              id: 'com-transacao',
              rotulo: 'Os dois comandos numa transação',
              resultado: 'ok',
              titulo: 'Nada aconteceu',
              explicacao:
                'Ao voltar, o banco desfaz o que não foi confirmado: nem o pedido, nem a baixa no estoque. O vendedor registra de novo. Isso é **atomicidade**: tudo ou nada.',
            },
          ],
          refsCaso: ['P02'],
          fontes: [
            {
              id: 'oracle-transacoes',
              trecho:
                'Uma transação é atômica: ou todas as mudanças são confirmadas, ou todas são desfeitas (rollback).',
            },
          ],
        },
        {
          tipo: 'exemplo',
          id: 'ultimo-item',
          notas:
            '**Diga:** é o último sonho da padaria. Primeiro "ler e depois gravar", passo a passo, até o estoque −1. Depois a condição dentro do `UPDATE`. No Oracle, quem espera é a segunda **gravação** na mesma linha; uma consulta comum não bloqueia nem é bloqueada. **Pergunte:** "onde está o erro do primeiro jeito?" (decidiu com um dado que já estava velho).',
          titulo: 'A última webcam, duas vendas',
          enunciado:
            'Resta 1 Webcam Full HD (P06) em estoque. A loja e o site tentam vendê-la ao mesmo tempo.',
          interacao: 'oltp-ultimo-item',
          ilustrativo: false,
          cenarios: [
            {
              id: 'ler-depois-gravar',
              rotulo: 'Ler e depois gravar',
              resultado: 'problema',
              titulo: 'Estoque negativo: −1',
              passos: [
                'Loja: `SELECT estoque` → 1, tem estoque',
                'Site: `SELECT estoque` → 1, tem estoque',
                'Loja: grava o pedido e baixa o estoque → 0, `COMMIT`',
                'Site: grava o pedido e baixa o estoque → −1, `COMMIT`',
              ],
              explicacao:
                'As duas leram 1 antes de qualquer uma gravar e decidiram com um dado que já estava velho.',
            },
            {
              id: 'gravar-com-condicao',
              rotulo: 'Gravar com condição',
              resultado: 'ok',
              titulo: 'Correto: estoque 0',
              codigo: `UPDATE produto SET estoque = estoque - 1
 WHERE produto_id = 'P06' AND estoque >= 1;`,
              passos: [
                'Loja: `UPDATE … estoque >= 1` → 1 linha, bloqueia a linha do P06',
                'Site: o mesmo `UPDATE` → espera o bloqueio',
                'Loja: grava o pedido e faz `COMMIT` → estoque 0, libera o P06',
                'Site: retoma, a condição agora é falsa → 0 linhas, "sem estoque"',
              ],
              explicacao:
                'A condição e a gravação estão no mesmo comando. A segunda sessão espera o bloqueio da linha, reavalia a condição e não vende o que não existe.',
            },
          ],
          refsCaso: ['P06'],
          fontes: [
            {
              id: 'oracle-concorrencia',
              trecho:
                'Um UPDATE bloqueia a linha até o fim da transação; quem tenta alterar a mesma linha espera e, se ela mudou, o comando é reavaliado.',
            },
          ],
        },
        {
          tipo: 'definicao',
          id: 'acid',
          notas:
            '**Diga:** as quatro letras, cada uma ligada a um exemplo já visto: A, a queda no meio; I, a última webcam; D, o `COMMIT` do PED-0013. C: as regras declaradas no banco continuam valendo, mas o banco não corrige uma quantidade digitada errada. Não entre em níveis de isolamento.',
          termo: 'ACID',
          sigla: 'ACID',
          expansao: 'Atomicity, Consistency, Isolation, Durability',
          traducao: 'atomicidade, consistência, isolamento e durabilidade',
          frase:
            'ACID é o conjunto de quatro garantias que um banco transacional dá a cada transação.',
          caracteristicas: [
            {
              titulo: 'Atomicidade',
              detalhe: 'Tudo ou nada: se cair no meio, o banco desfaz o que não foi confirmado.',
            },
            {
              titulo: 'Consistência',
              detalhe:
                'Ao fim da transação, as regras declaradas no banco (chaves e restrições) continuam valendo.',
            },
            {
              titulo: 'Isolamento',
              detalhe:
                'Transações ao mesmo tempo não atropelam uma à outra, como na disputa pela última webcam.',
            },
            {
              titulo: 'Durabilidade',
              detalhe:
                'Depois do `COMMIT`, a mudança sobrevive a uma queda. No Oracle, o redo log garante isso.',
            },
          ],
          exemplos: [
            'a queda no meio (atomicidade)',
            'a última webcam (isolamento)',
            'o COMMIT do PED-0013 (durabilidade)',
          ],
          fontes: [
            {
              id: 'oracle-transacoes',
              trecho: 'Propriedades ACID das transações e o papel do redo log na recuperação.',
            },
          ],
        },
        {
          tipo: 'exemplo',
          id: 'duas-consultas',
          notas:
            '**Diga:** mesma tabela de pedidos, duas perguntas, uma por passo. A do vendedor vai direto a uma linha pelo índice (lê 1 de 12); a da diretoria percorre tudo e junta com o produto (lê as 12). Aponte o detalhe: por região ainda não dá, porque a região está no CRM. Mais um motivo para integrar no Data Warehouse.',
          titulo: 'Mesma tabela, outra pergunta',
          enunciado:
            'O vendedor quer saber a situação de um pedido. A diretoria quer o valor vendido por categoria em cada mês.',
          interacao: 'olap-consultas',
          ilustrativo: false,
          cenarios: [
            {
              id: 'consulta-oltp',
              rotulo: 'Vendedor · OLTP',
              resultado: 'neutro',
              titulo: '"O PED-0001 já foi entregue?"',
              codigo: `SELECT situacao
  FROM pedido
 WHERE pedido_id = 'PED-0001';`,
              explicacao:
                'Vai direto à linha pelo índice da chave primária (o identificador único de cada pedido). Lê 1 linha.',
            },
            {
              id: 'consulta-olap',
              rotulo: 'Diretoria · OLAP',
              resultado: 'neutro',
              titulo: '"Quanto vendemos por categoria em cada mês?"',
              codigo: `SELECT pr.categoria,
       TRUNC(p.data_pedido, 'MM') AS mes,
       SUM(p.quantidade * pr.preco_unitario) AS valor
  FROM pedido p
  JOIN produto pr ON pr.produto_id = p.produto_id
 GROUP BY pr.categoria, TRUNC(p.data_pedido, 'MM');`,
              explicacao:
                'Percorre todos os pedidos, junta cada um com o seu produto e soma. Lê todas as linhas do período. Por região ainda não dá: a região do cliente está no CRM, outro sistema.',
            },
          ],
          refsCaso: ['PED-0001'],
          fontes: [
            {
              id: 'oracle-dw-concepts',
              trecho:
                'Operações típicas: o OLTP acessa poucos registros; o data warehouse percorre milhares ou milhões de linhas.',
            },
          ],
        },
        {
          tipo: 'exemplo',
          id: 'volume',
          notas:
            '**Diga:** avance pelos volumes: a consulta do vendedor não muda, a da diretoria cresce com a tabela. Avise que os tempos são ilustrativos. **Pergunte:** "e se 20 analistas rodarem isso ao mesmo tempo, no banco do ERP?"',
          titulo: 'Aumente o volume',
          enunciado:
            'Com os 12 pedidos do nosso caso, as duas consultas parecem iguais. Veja o que acontece quando a tabela cresce.',
          interacao: 'olap-volume',
          ilustrativo: true,
          cenarios: [
            {
              id: 'v12',
              rotulo: '12 pedidos',
              resultado: 'neutro',
              titulo: 'OLTP: 1 linha · OLAP: 12 linhas',
              explicacao: 'As duas respondem na hora. O exemplo pequeno esconde a diferença.',
            },
            {
              id: 'v12-mil',
              rotulo: '12 mil',
              resultado: 'neutro',
              titulo: 'OLTP: 1 linha, cerca de 1 ms · OLAP: 12 mil linhas, cerca de 10 ms',
              explicacao: 'A consulta do vendedor não muda. A da diretoria começa a crescer.',
            },
            {
              id: 'v1-milhao',
              rotulo: '1,2 milhão',
              resultado: 'neutro',
              titulo: 'OLTP: 1 linha, cerca de 1 ms · OLAP: 1,2 milhão de linhas, cerca de 0,5 s',
              explicacao: 'A consulta analítica cresce junto com a tabela.',
            },
            {
              id: 'v12-milhoes',
              rotulo: '12 milhões',
              resultado: 'problema',
              titulo: 'OLTP: 1 linha, cerca de 1 ms · OLAP: 12 milhões de linhas, cerca de 5 s',
              explicacao:
                'A consulta do vendedor continua lendo 1 linha pelo índice. A da diretoria lê a tabela inteira.',
            },
          ],
          refsCaso: [],
          conclusao:
            'Tempos ilustrativos, num banco organizado por linhas, sem partição nem agregados prontos.',
          fontes: [DW_CONTRASTE],
        },
        {
          tipo: 'exemplo',
          id: 'horario-de-pico',
          notas:
            '**Diga:** monte a cena: Black Friday, centenas de pedidos por minuto. Avance: sem relatório; relatório no banco do ERP (tudo fica lento, mas nada trava, porque no Oracle a leitura não bloqueia a gravação); relatório no Data Warehouse. É o primeiro motivo para separar, agora com números ilustrativos.',
          titulo: 'Black Friday, 10h da manhã',
          enunciado:
            'O site registra centenas de pedidos por minuto. A diretoria pede o relatório de vendas agora. Onde ele roda?',
          interacao: 'olap-pico',
          ilustrativo: true,
          cenarios: [
            {
              id: 'sem-relatorio',
              rotulo: 'Sem relatório',
              resultado: 'ok',
              titulo: 'Cerca de 1 ms por pedido',
              explicacao: 'Cada pedido toca poucas linhas e termina em milissegundos.',
            },
            {
              id: 'mesmo-banco',
              rotulo: 'No banco do ERP',
              resultado: 'problema',
              titulo: 'Cerca de 900 ms por pedido',
              explicacao:
                'O relatório lê milhões de linhas e disputa processador, disco e memória com os pedidos. Ninguém fica travado, porque a leitura não bloqueia a gravação, mas tudo fica lento.',
            },
            {
              id: 'no-dw',
              rotulo: 'No Data Warehouse',
              resultado: 'ok',
              titulo: 'Cerca de 1 ms por pedido',
              explicacao:
                'A consulta pesada roda no Data Warehouse, abastecido por cargas periódicas. O ERP nem percebe.',
            },
          ],
          refsCaso: [],
          fontes: [
            {
              id: 'oracle-concorrencia',
              trecho: 'No Oracle, consultas não bloqueiam gravações (consistência de leitura).',
            },
            DW_CONTRASTE,
          ],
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
          id: 'quiz-oltp-olap',
          notas:
            '**Diga:** leia a situação, deixe a turma votar (mão levantada para OLTP ou para OLAP) e só então revele. As pegadinhas são a 6 (conferir o estoque) e a 8 (a lista da expedição): parecem OLAP, mas são OLTP, porque são pontuais, usam o estado atual e servem para agir agora.',
          titulo: 'OLTP ou OLAP?',
          instrucao: 'Classifique cada trabalho. Atenção: contar linhas não torna algo OLAP.',
          alternativas: ['OLTP', 'OLAP'],
          situacoes: [
            {
              texto: 'Registrar o pedido PED-0013 do Café Bom Grão.',
              correta: 0,
              explicacao: 'Grava uma linha e precisa de `COMMIT` imediato. É a operação em si.',
            },
            {
              texto: 'Comparar o valor vendido por categoria entre o 1º e o 2º semestre.',
              correta: 1,
              explicacao: 'Agrega todos os pedidos de dois períodos.',
            },
            {
              texto: 'Emitir a nota fiscal de um pedido.',
              correta: 0,
              explicacao: 'Operação sobre um pedido, com o estado atual.',
            },
            {
              texto: 'Ranking dos produtos mais vendidos nos últimos 3 anos.',
              correta: 1,
              explicacao: 'Histórico mais agregação. O banco da operação nem guarda tanto passado.',
            },
            {
              texto: 'Atualizar o endereço de entrega de um cliente.',
              correta: 0,
              explicacao: 'Altera um cadastro. O `UPDATE` substitui o valor anterior.',
            },
            {
              texto: 'Conferir se ainda tem webcam em estoque antes de vender.',
              correta: 0,
              explicacao:
                'Parece uma contagem, mas é pontual, precisa do dado atual e decide uma operação.',
            },
            {
              texto: 'Valor médio do pedido por cliente, mês a mês.',
              correta: 1,
              explicacao: 'Agrega muitos pedidos e compara períodos.',
            },
            {
              texto: 'Lista dos pedidos de hoje ainda não enviados, para a expedição.',
              correta: 0,
              explicacao:
                'É um relatório, mas operacional: poucas linhas, estado atual, para agir agora. Relatório não é sinônimo de OLAP.',
            },
          ],
          fontes: [{ id: 'encontro-2026-10-13' }],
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
            '**Diga:** peça para a turma completar cada frase antes de mostrar: "OLTP executa…", "OLAP examina…", "a análise vai para…". **Ponte:** na sessão 2, o dado bruto chegando ao armazenamento.',
          itens: [
            '**OLTP** executa a operação: muitas transações curtas, poucas linhas por vez, estado atual e garantias ACID.',
            '**OLAP** examina o conjunto: poucas consultas pesadas, muitas linhas e histórico.',
            'Quando volume, várias origens ou histórico pesam, a análise vai para um **Data Warehouse**, abastecido pelos sistemas OLTP.',
          ],
          proxima:
            'Na sessão 2: como o dado bruto chega e é guardado no armazenamento (RAW, schemas e formatos).',
          fontes: [],
        },
        {
          tipo: 'cuidado',
          id: 'cuidado',
          notas:
            '**Diga:** escolha dois pontos: OLTP e OLAP são tipos de trabalho, não produtos; e a consistência do ACID não corrige dado digitado errado. Para quem vai mexer em ferramentas, mencione o autocommit.',
          itens: [
            'OLTP e OLAP são **tipos de trabalho**, não produtos. O mesmo Oracle pode fazer os dois.',
            'Com pouco volume, um relatório no banco da operação é aceitável. A separação se justifica com volume, várias origens ou necessidade de histórico.',
            'OLTP não é "banco pequeno": o que o define são transações curtas, frequentes e simultâneas.',
            'A padaria e a biblioteca ajudam a lembrar, mas têm limite: uma biblioteca de verdade não soma vendas. Na dúvida, volte à definição.',
            'Consistência, no ACID, é respeitar as regras declaradas. Se alguém digitar a quantidade errada, o banco grava a quantidade errada.',
            'O banco Oracle não confirma sozinho os comandos de dados (`INSERT`, `UPDATE`, `DELETE`), mas muitas ferramentas e drivers ligam a confirmação automática (autocommit). Vale conferir.',
          ],
          fontes: [{ id: 'oracle-transacoes' }],
        },
      ],
    },
  ],
};
