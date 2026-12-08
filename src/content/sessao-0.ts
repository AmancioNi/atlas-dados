import type { Sessao } from './types';

/**
 * Sessão 0 — Onde fica o armazenamento.
 * Fontes: desenho de arquitetura do time e encontro de 06/10.
 */
export const sessao0: Sessao = {
  id: 0,
  slug: 'sessao-0',
  titulo: 'Onde fica o armazenamento',
  subtitulo:
    'O mapa da arquitetura de dados e o lugar, bem no centro, onde as próximas sessões acontecem.',
  encontro: '2026-10-06',
  duracaoMin: 10,
  objetivos: [
    'Reconhecer os blocos de uma arquitetura de dados e o que cada um faz.',
    'Apontar onde fica a camada de armazenamento e por que ela está no centro.',
    'Saber que governança e segurança valem para todos os blocos.',
  ],
  partes: [
    {
      id: 'conceitos',
      titulo: 'Conceitos',
      tipo: 'conceitos',
      blocos: [
        {
          tipo: 'definicao',
          id: 'arquitetura-de-dados',
          notas:
            '**Diga:** comece pela pergunta de negócio: "como foram as vendas por região este mês?". Nenhum sistema sozinho responde. A arquitetura é o caminho que torna a resposta possível. Dê um exemplo para cada característica. **Pergunte:** "quem aqui já precisou juntar dados de dois sistemas?" **Ponte:** "vamos ver as partes desse caminho no mapa."',
          termo: 'Arquitetura de dados',
          frase:
            'Arquitetura de dados é a organização das partes que levam um dado de onde ele nasce até quem decide com ele.',
          caracteristicas: [
            {
              titulo: 'Cada parte tem uma responsabilidade',
              detalhe: 'Uma recebe dados, outra guarda, outra entrega. Ninguém faz tudo.',
            },
            {
              titulo: 'As partes se ligam por fluxos',
              detalhe: 'O dado passa de uma parte para outra, e às vezes volta.',
            },
            {
              titulo: 'Algumas regras valem para todas as partes',
              detalhe: 'Quem pode ver o quê, de onde veio cada dado, quando cada rotina roda.',
            },
          ],
          exemplos: ['o pedido gravado no ERP aparecendo no painel de vendas da diretoria'],
          fontes: [{ id: 'encontro-2026-10-06' }, { id: 'desenho-arquitetura' }],
        },
        {
          tipo: 'fluxo',
          id: 'mapa-da-arquitetura',
          notas:
            '**Diga:** percorra o mapa da esquerda para a direita: origens, aquisição e transformação, armazenamento, acesso. Depois AI + ML embaixo, lendo e gravando. A aquisição aparece duas vezes: na chegada e por cima do armazenamento, transformando o que já está guardado. Governança e segurança não são etapas: envolvem tudo. **Pergunte:** "por que o armazenamento está no centro?" (todos gravam nele ou leem dele). **Ponte:** "vamos definir esse bloco do centro."',
          titulo: 'O mapa da arquitetura',
          etapas: [
            {
              id: 'origens',
              rotulo: 'Origens',
              detalhe:
                'Os sistemas onde os dados nascem. No nosso caso, o **ERP** (Enterprise Resource Planning, o sistema de gestão: pedidos e produtos) e o **CRM** (Customer Relationship Management, o sistema de relacionamento com clientes).',
            },
            {
              id: 'aquisicao-transformacao',
              rotulo: 'Aquisição e Transformação',
              detalhe:
                'Traz os dados das origens e os transforma: valida, padroniza, integra. Atua na chegada e também sobre o que já está armazenado.',
            },
            {
              id: 'armazenamento',
              rotulo: 'Armazenamento',
              detalhe:
                'Onde os dados ficam guardados, organizados em áreas, para serem transformados e consultados.',
            },
            {
              id: 'ai-gen-ai-ml',
              rotulo: 'AI + Gen AI + ML',
              detalhe:
                'Modelos de inteligência artificial (AI), inclusive a generativa (Gen AI), e de aprendizado de máquina (ML, de machine learning). Leem os dados armazenados e gravam de volta o que produzem, como previsões.',
            },
            {
              id: 'acesso-disponibilizacao',
              rotulo: 'Acesso e Disponibilização de Dados',
              detalhe:
                'Entrega os dados para quem vai usar: painéis, relatórios, outras aplicações.',
            },
          ],
          ligacoes: [
            { de: 'origens', para: 'aquisicao-transformacao', rotulo: 'os dados saem das origens' },
            {
              de: 'aquisicao-transformacao',
              para: 'armazenamento',
              rotulo: 'grava o que chegou e transforma o que já está guardado',
              doisSentidos: true,
            },
            {
              de: 'armazenamento',
              para: 'ai-gen-ai-ml',
              rotulo: 'lê o histórico e grava previsões',
              doisSentidos: true,
            },
            {
              de: 'armazenamento',
              para: 'acesso-disponibilizacao',
              rotulo: 'entrega para o consumo',
            },
          ],
          transversais: [
            {
              id: 'governanca',
              rotulo: 'Governança (Orquestração, Catálogos)',
              detalhe:
                'Organiza o conjunto: a **orquestração** define quando e em que ordem cada rotina roda; os **catálogos** registram que dados existem, o que significam e de onde vieram.',
            },
            {
              id: 'seguranca',
              rotulo: 'Segurança',
              detalhe: 'Controla quem acessa cada dado, em todos os blocos, do começo ao fim.',
            },
          ],
          destaque: 'armazenamento',
          conclusao:
            'O armazenamento fica no centro: todos os outros blocos gravam nele, leem dele ou os dois.',
          fontes: [
            {
              id: 'desenho-arquitetura',
              trecho: 'Blocos e setas do desenho, com o armazenamento circulado.',
            },
            { id: 'encontro-2026-10-06' },
          ],
        },
        {
          tipo: 'definicao',
          id: 'camada-de-armazenamento',
          notas:
            '**Diga:** é onde o dado fica entre a chegada e o uso. Três papéis: preserva o que chegou (para auditar e refazer uma carga), guarda versões tratadas e atende vários consumidores. Cite o lema: armazenar para transformar, transformar para decidir. **Ponte:** "vamos olhar de perto o que entra e o que sai."',
          termo: 'Camada de armazenamento',
          frase:
            'A camada de armazenamento é onde os dados ficam guardados entre a chegada e o uso, organizados para serem transformados e consultados.',
          caracteristicas: [
            {
              titulo: 'Preserva o que chegou',
              detalhe:
                'Guarda o dado como veio da origem, para auditar e para refazer uma carga sem buscar tudo de novo.',
            },
            {
              titulo: 'Guarda versões tratadas',
              detalhe:
                'O mesmo dado evolui entre áreas: recebido, depois validado e integrado, depois pronto para o negócio.',
            },
            {
              titulo: 'Atende vários consumidores',
              detalhe: 'Painéis, relatórios e modelos de AI e ML leem da mesma base.',
            },
          ],
          exemplos: [
            'os pedidos do ERP guardados como chegaram',
            'as vendas por mês, produto e região, prontas para o painel',
          ],
          fontes: [{ id: 'desenho-armazenamento' }, { id: 'desenho-arquitetura' }],
          aprofundamento: [
            'O lema do desenho de armazenamento do time resume a ideia: **armazenar para transformar, transformar para decidir**.',
            'As áreas desse armazenamento (Bronze, Silver e Gold) são o tema da sessão 3.',
          ],
        },
      ],
    },
    {
      id: 'de-perto',
      titulo: 'O armazenamento de perto',
      tipo: 'contexto',
      blocos: [
        {
          tipo: 'contraste',
          id: 'entra-e-sai',
          notas:
            '**Diga:** aponte no mapa: as setas que chegam ao armazenamento são o que entra; as que saem, o que sai. A transformação e os modelos aparecem dos dois lados. **Pergunte:** "a previsão de um modelo entra ou sai?" (os dois: ele lê o histórico e grava a previsão). **Ponte:** "o resto do Atlas acontece aqui dentro."',
          titulo: 'O que entra e o que sai do armazenamento',
          lados: [
            {
              rotulo: 'O que entra',
              pergunta: '"De onde vêm os dados?"',
              itens: [
                'Pedidos e produtos do **ERP**, trazidos pela aquisição',
                'Clientes do **CRM**, com cidade e região',
                'Versões tratadas, gravadas pela transformação',
                'Previsões gravadas pelos modelos de AI e ML',
              ],
            },
            {
              rotulo: 'O que sai',
              pergunta: '"Quem usa os dados?"',
              itens: [
                'Painéis e relatórios da diretoria',
                'Dados para outras aplicações',
                'Histórico para os modelos de AI e ML aprenderem',
              ],
            },
          ],
          conclusao: 'Tudo o que entra fica guardado ali; tudo o que sai é lido dali.',
          fontes: [
            {
              id: 'desenho-arquitetura',
              trecho: 'Setas que chegam ao armazenamento e saem dele.',
            },
            { id: 'encontro-2026-10-06' },
          ],
        },
        {
          tipo: 'jornada',
          id: 'jornada',
          notas:
            '**Diga:** mostre que o resto do Atlas é um zoom no bloco do centro, na ordem dos encontros do time. Uma frase por sessão. A sessão 1 vem logo a seguir: por que a análise precisa de um lugar próprio. **Ponte:** "antes, vamos seguir um pedido pelo mapa."',
          titulo: 'A jornada pelo armazenamento',
          itens: [
            {
              sessao: 1,
              texto:
                'Por que a análise ganha um armazenamento próprio, separado dos sistemas que operam o negócio.',
            },
            { sessao: 2, texto: 'Como o dado bruto (RAW) é guardado: schemas e formatos.' },
            {
              sessao: 3,
              texto:
                'As áreas lógicas do armazenamento (staging, Bronze, Silver e Gold), com modelo canônico e DDD.',
            },
            { sessao: 4, texto: 'Como modelar os dados para o negócio: fatos e dimensões.' },
          ],
          conclusao: 'Da sessão 2 em diante, todas acontecem dentro do armazenamento.',
          fontes: [{ id: 'desenho-armazenamento' }, { id: 'desenho-arquitetura' }],
        },
      ],
    },
    {
      id: 'exemplo',
      titulo: 'Exemplo',
      tipo: 'exemplos',
      blocos: [
        {
          tipo: 'exemplo',
          id: 'caminho-do-pedido',
          notas:
            '**Diga:** leia o enunciado e avance uma seta por etapa. Antes de cada seta, deixe a turma dizer o que acontece. Na etapa do armazenamento, destaque que o mesmo pedido existe em três versões: como chegou, validado e somado no total. **Pergunte:** "em quantas etapas o pedido passa pelo armazenamento?" **Ponte:** "agora é com vocês."',
          titulo: 'O caminho de um pedido pelo mapa',
          enunciado:
            'A Papelaria Ponto Azul comprou 2 monitores (pedido PED-0001). Acompanhe esse pedido até o painel da diretoria.',
          interacao: 'mapa-caminho',
          ilustrativo: false,
          cenarios: [
            {
              id: 'origens',
              rotulo: 'Origens',
              resultado: 'neutro',
              titulo: 'O pedido nasce no ERP',
              explicacao:
                'O vendedor registra o PED-0001 no ERP. O cliente E-101 está no cadastro do ERP; a cidade e a região dele estão no CRM, como C-01.',
            },
            {
              id: 'aquisicao-transformacao',
              rotulo: 'Aquisição e Transformação',
              resultado: 'neutro',
              titulo: 'Uma rotina traz o pedido',
              explicacao:
                'No fim do dia, uma rotina copia os pedidos novos do ERP e os clientes do CRM para o ambiente analítico.',
            },
            {
              id: 'armazenamento',
              rotulo: 'Armazenamento',
              resultado: 'neutro',
              titulo: 'O pedido é guardado e tratado',
              explicacao:
                'Primeiro, o PED-0001 fica guardado como chegou. Depois, é validado e ligado ao cliente do CRM. Por fim, entra no total de vendas de janeiro da região Sudeste.',
            },
            {
              id: 'ai-gen-ai-ml',
              rotulo: 'AI + Gen AI + ML',
              resultado: 'neutro',
              titulo: 'Um modelo aprende com o histórico',
              explicacao:
                'Um modelo de previsão de demanda lê meses de pedidos como esse e grava, no armazenamento, quantos monitores devem ser vendidos no próximo mês.',
            },
            {
              id: 'acesso-disponibilizacao',
              rotulo: 'Acesso e Disponibilização de Dados',
              resultado: 'ok',
              titulo: 'O pedido vira decisão',
              explicacao:
                'O painel da diretoria mostra as vendas por região. O PED-0001 está lá, somado aos outros pedidos do Sudeste em janeiro.',
            },
          ],
          refsCaso: ['PED-0001', 'E-101', 'C-01', 'P02'],
          conclusao:
            'Em quase todo o caminho, o pedido passa pelo armazenamento ou volta para ele.',
          fontes: [{ id: 'desenho-arquitetura' }, { id: 'desenho-armazenamento' }],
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
          id: 'quiz-blocos',
          notas:
            '**Diga:** mostre a situação, deixe a turma responder em voz alta e só então avance para a resposta. Se confundirem a 2 com a 3 (copiar × guardar), reforce: trazer é aquisição, guardar é armazenamento.',
          titulo: 'Em que bloco isso acontece?',
          instrucao: 'Para cada situação, escolha o bloco do mapa.',
          alternativas: [
            'Origens',
            'Aquisição e Transformação',
            'Armazenamento',
            'AI + Gen AI + ML',
            'Acesso e Disponibilização de Dados',
          ],
          situacoes: [
            {
              texto: 'O vendedor grava um novo pedido no ERP.',
              correta: 0,
              explicacao: 'O ERP é um sistema de origem: é onde o pedido nasce.',
            },
            {
              texto: 'Uma rotina copia os pedidos do dia do ERP para o ambiente analítico.',
              correta: 1,
              explicacao: 'Trazer dados das origens é aquisição.',
            },
            {
              texto:
                'Os pedidos copiados ficam guardados exatamente como chegaram, para auditoria.',
              correta: 2,
              explicacao: 'Guardar, inclusive o dado bruto, é responsabilidade do armazenamento.',
            },
            {
              texto: 'Um modelo prevê a demanda de cada produto a partir do histórico de pedidos.',
              correta: 3,
              explicacao: 'Previsão a partir de dados históricos é trabalho de ML.',
            },
            {
              texto: 'A diretoria abre um painel com as vendas por região.',
              correta: 4,
              explicacao: 'Entregar os dados para quem vai usar é acesso e disponibilização.',
            },
          ],
          fontes: [{ id: 'desenho-arquitetura' }],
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
            '**Diga:** leia os três pontos e peça para alguém explicar, com as próprias palavras, por que o armazenamento está no centro. **Ponte:** "na sessão 1: por que a análise precisa de um armazenamento separado da operação?"',
          itens: [
            'Uma arquitetura de dados tem **origens**, **aquisição e transformação**, **armazenamento**, **AI + Gen AI + ML** e **acesso e disponibilização**.',
            'O **armazenamento** fica no centro: todos os outros blocos gravam nele ou leem dele.',
            '**Governança** e **segurança** não são etapas: valem para todos os blocos, do começo ao fim.',
          ],
          proxima:
            'Na sessão 1, a primeira pergunta: por que a análise precisa de um armazenamento separado dos sistemas que operam o negócio?',
          fontes: [],
        },
        {
          tipo: 'cuidado',
          id: 'cuidado',
          notas:
            '**Diga:** o mapa é lógico: um bloco não é um servidor nem uma equipe. Os nomes mudam de empresa para empresa; a responsabilidade de cada bloco é o que importa.',
          itens: [
            'O mapa é **lógico**: um bloco não é necessariamente um servidor, um produto ou uma equipe.',
            'Os nomes dos blocos mudam de empresa para empresa. O que importa é a responsabilidade de cada um.',
            'O caminho nem sempre é de mão única: a transformação e os modelos de AI e ML também gravam no armazenamento.',
          ],
          fontes: [],
        },
      ],
    },
  ],
};
