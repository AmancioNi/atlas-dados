# Roadmap

As fases são pequenas de propósito. Cada uma pode ser entregue, revisada e testada sozinha, e ganha uma spec própria (`plan.md`, `requirements.md`, `validation.md`) antes de ser desenvolvida.

O escopo é a **camada de armazenamento**, o tema de todos os encontros do time. A ordem tem três blocos:

1. **Base e primeiras sessões (Fases 0 a 6):** fundação, motor dos dois modos e as sessões 0 e 1, ainda sem efeitos.
2. **Modo lição e camada visual (Fases 7 a 9):** o conteúdo passa a morar num só modo, a lição, com animação narrada e a estética de caderno; depois, os efeitos viram componentes reutilizáveis.
3. **Demais sessões (Fases 10 a 15):** sessões 2, 3 e 4, já direto no modo lição.

> **Mudança de 27/11/2026:** o modo estudo (leitura corrida) e o deck dão lugar ao **modo lição**, com o modo projetar para a sala. A antiga Fase 7 (teste e encerramento da sessão 1) entra na Fase 7 nova, porque o quiz final, o "Para levar" e o "Cuidado com" já existem no conteúdo. A antiga Fase 8 (rolagem narrativa no estudo) sai, porque a animação narrada da lição cumpre esse papel.

---

## Bloco 1 — Base e primeiras sessões

### Fase 0 — Fundação ✅ concluída em 19/11/2026
Spec: [`2026-11-19-fundacao/`](2026-11-19-fundacao/)
- `git init`, com o estado atual como primeiro commit
- Protótipos (v1, v2, v3 e `apresentacao.html`) movidos para `archive/`
- Projeto Vite + TypeScript criado, rodando na porta 8765
- Vitest e Playwright configurados, com um teste de exemplo passando em cada

**Pronto quando:** `npm run dev`, `npm test` e `npm run test:e2e` funcionam num projeto vazio.

### Fase 1 — Modelo de conteúdo e caso contínuo ✅ concluída em 19/11/2026
Spec: [`2026-11-19-modelo-de-conteudo/`](2026-11-19-modelo-de-conteudo/)
- Tipos em `src/content/types.ts`: sessão, conceito, comparação, exemplo, quiz, nota do apresentador, fonte
- Dados fictícios do caso de vendas em `src/content/caso-vendas.ts` (pedidos e produtos do ERP, clientes do CRM), usados por todas as sessões
- Conteúdo das sessões 0 e 1 em `src/content/sessao-0.ts` e `src/content/sessao-1.ts`
- Analogias da sessão 1, depois das definições: o balcão da padaria (OLTP) e a biblioteca (OLAP), contadas como uma história
- Testes que validam o conteúdo (definições presentes, quiz com resposta e explicação, toda fonte citada existe em `fontes.md`)

**Pronto quando:** o caso de vendas e o conteúdo das sessões 0 e 1 existem como dados tipados e os testes passam.

### Fase 2 — Casca, navegação e identidade visual ✅ concluída em 23/11/2026
Spec: [`2026-11-19-casca-e-identidade/`](2026-11-19-casca-e-identidade/)
- Capa de fichário (esboço em `assets/esboco-telas.webp`): título, índice breve e os dois cadernos para escolher qual abrir. Caderno 1 Fundacional disponível; caderno 2 como "em breve"
- Abertura de cada caderno com a lista das suas sessões
- Rotas `/sessao-N/apresentacao` e `/sessao-N/estudo`
- Capa com efeitos (decisão de 20/11/2026): fichários 3D em Three.js e glitch nos títulos, com alternativa plana para movimento reduzido e sem WebGL
- Tokens de design (cores, tipografia, espaçamento) e layout base, sem efeitos fora da capa. Visual de fichário na capa e nas aberturas dos cadernos; fonte cursiva só em títulos e notas à mão, corpo do texto em fonte legível
- Foco visível, navegação por teclado e HTML semântico desde o início

**Pronto quando:** dá para navegar entre a página inicial e os dois modos de cada sessão, com a identidade visual aplicada.

### Fase 3 — Motor de apresentação ✅ concluída em 23/11/2026
Spec: [`2026-11-23-motor-de-apresentacao/`](2026-11-23-motor-de-apresentacao/)
- Slides gerados do conteúdo: título, objetivos, abertura de cada parte e um slide por bloco
- Deck 16:9 que se ajusta à tela, com setas, espaço, Home/End e tela cheia (F)
- Endereço por slide (`#5`), barra de progresso e seção atual
- Notas do apresentador (tecla N) e janela do apresentador com o próximo slide (tecla P), sincronizada com o deck
- Visão geral dos slides (tecla O) e controle por toque

**Pronto quando:** um deck de teste com 3 slides navega por teclado e mostra as notas.

### Fase 4 — Sessão 0: onde fica o armazenamento ✅ concluída em 23/11/2026
Spec: [`2026-11-23-sessao-0/`](2026-11-23-sessao-0/)
Abertura curta (cerca de 10 minutos), baseada no encontro de 06/10.
- O mapa da arquitetura, como no desenho do time: origens → aquisição e transformação → **armazenamento** → acesso e disponibilização de dados, com AI + Gen AI + ML lendo e gravando no armazenamento, governança (orquestração e catálogos) atravessando tudo e segurança envolvendo o conjunto
- Zoom no armazenamento: o que entra nele (dados das fontes) e o que sai (consumo)
- A jornada das próximas sessões, marcada no mapa
- Componente do mapa reutilizável: abaixo dos fichários na capa, no lugar do índice breve, e marcador de "você está aqui" em cada sessão
- Passos nos slides: o exemplo do pedido acende uma etapa por seta; o quiz mostra uma situação e depois a resposta
- Modo estudo completo: todos os blocos, com fontes, aprofundamento, exemplo interativo e quiz com correção

**Pronto quando:** a sessão 0 está completa nos dois modos e o mapa é usado pela página inicial.

### Fase 5 — Sessão 1: conceitos de OLTP × OLAP ✅ concluída em 23/11/2026
Spec: [`2026-11-23-sessao-1-conceitos/`](2026-11-23-sessao-1-conceitos/)
- "Uma empresa faz duas coisas com dados" (operar × analisar)
- Definição de OLTP e definição de OLAP
- Tabela de comparação e "Por que separar?", terminando em "a análise ganha um armazenamento próprio"

**Pronto quando:** a parte conceitual da sessão 1 está completa nos dois modos.

### Fase 6 — Sessão 1: exemplos ✅ concluída em 27/11/2026
Spec: [`2026-11-23-sessao-1-exemplos/`](2026-11-23-sessao-1-exemplos/)
- OLTP: a transação de um pedido no ERP (gravar o pedido e baixar o estoque juntos), atomicidade e concorrência pelo último item em estoque, quadro ACID
- OLAP: as duas consultas lado a lado (um pedido × vendas por mês e região), controle de volume e horário de pico

**Pronto quando:** os exemplos funcionam nos dois modos, têm testes da lógica e os números ilustrativos estão sinalizados.

---

## Bloco 2 — Modo lição e camada visual

### Fase 7 — Modo lição: motor e sessão 1 ✅ concluída em 27/11/2026
Spec: [`2026-11-27-modo-licao/`](2026-11-27-modo-licao/)
- Modo lição: palco com a cena do passo, folha de caderno com o texto e abas de fichário para os passos, uma lição por bloco
- Folha que se escreve: cada passo soma ao anterior e, no último, a folha tem a explicação inteira do bloco
- Animação narrada nos exemplos: pacotes andam pelas setas e o estado muda quando chegam, com a frase do texto destacada; pausar, "de novo" e movimento reduzido
- Um palco para cada tipo de bloco (definição, contraste, comparação, fluxo, analogia, quiz, encerramento)
- Modo projetar para a sala, com a janela do apresentador
- A sessão 1 inteira na lição, incluindo o quiz final, o "Para levar" e o "Cuidado com"; o estudo e o deck da sessão 1 levam à lição

**Pronto quando:** a sessão 1 inteira está na lição, com os exemplos narrados e o modo projetar, e a sessão 0 continua funcionando como antes.

### Fase 8 — Sessão 0 na lição e redesign do site ✅ concluída em 27/11/2026
Spec: [`2026-11-27-sessao-0-e-redesign/`](2026-11-27-sessao-0-e-redesign/)
- A sessão 0 na lição, com o caminho do pedido narrado no mapa da arquitetura
- Remoção do modo estudo e do deck antigos
- A estética de caderno na capa e na página do caderno
- Movimento reduzido respeitado em tudo

**Pronto quando:** as sessões 0 e 1 estão completas no modo lição e todo o site tem a mesma estética.

### Fase 9 — 3D e microinterações ✅ concluída em 30/11/2026
Spec: [`2026-11-27-3d-e-microinteracoes/`](2026-11-27-3d-e-microinteracoes/)
- Cena 3D de abertura, carregada sob demanda, reaproveitando o carregamento e as alternativas do fichário 3D da capa (Fase 2)
- Imagem que vira wireframe numa transição-chave (por exemplo, o banco da operação se transformando no armazenamento analítico)
- Cursor personalizado e microinterações em botões, cartões e controles
- Alternativas para quando não houver WebGL e para movimento reduzido
- Efeitos empacotados como componentes, para as sessões seguintes

**Pronto quando:** os efeitos rodam a 60 fps num notebook comum, têm alternativa estática e estão prontos para reuso.

---

## Bloco 3 — Demais sessões

### Fase 10 — Sessão 2: RAW e schemas ✅ concluída em 03/12/2026
Spec: [`2026-11-30-sessao-2-raw-e-schemas/`](2026-11-30-sessao-2-raw-e-schemas/)
Baseada no encontro de 20/10.
- RAW: guardar o dado como chegou, com origem, lote e data de ingestão
- Schema-on-write × schema-on-read, com o mesmo arquivo do ERP lido dos dois jeitos
- Exemplo: um campo novo chega no arquivo de pedidos. O que acontece em cada abordagem?

**Pronto quando:** a primeira metade da sessão 2 está completa nos dois modos.

### Fase 11 — Sessão 2: armazenamento distribuído e formatos ✅ concluída em 07/12/2026
Spec: [`2026-12-07-sessao-2-armazenamento-e-formatos/`](2026-12-07-sessao-2-armazenamento-e-formatos/)
- HDFS: arquivos divididos em blocos e replicados entre máquinas
- Spark: processamento distribuído sobre esses arquivos
- Parquet: formato colunar. Por que ler só as colunas da consulta economiza
- Iceberg: formato de tabela sobre os arquivos (transações, evolução de schema, viagem no tempo)
- Teste e encerramento da sessão 2

**Pronto quando:** a sessão 2 está completa de ponta a ponta.

### Fase 12 — Sessão 3: as áreas lógicas ✅ concluída em 07/12/2026
Spec: [`2026-12-07-sessao-3-areas-logicas/`](2026-12-07-sessao-3-areas-logicas/)
Baseada no encontro de 27/10 e no desenho do time.
- Staging: área de trabalho temporária (e por que não é sinônimo de Bronze)
- Bronze (Raw / Entrada): preservar. Silver (tratados e integrados): validar e integrar. Gold (prontos para o negócio): preparar para análise
- Para cada área: o que fica armazenado, regra de qualidade, quem consome e aplicação no exemplo, como no desenho

**Pronto quando:** as áreas estão completas nos dois modos, com o mesmo pedido acompanhado de ponta a ponta.

### Fase 13 — Sessão 3: modelo canônico, DDD e teste ✅ concluída em 07/12/2026
Spec: [`2026-12-07-sessao-3-canonico-ddd-e-teste/`](2026-12-07-sessao-3-canonico-ddd-e-teste/)
- DDD: domínios e contextos delimitados. O "cliente" do ERP (quem compra e é faturado) e o do CRM (quem é atendido e acompanhado) são o mesmo termo em contextos diferentes
- Modelo canônico: um acordo de significados na integração da Silver, que concilia esses contextos
- Blocos curtos e visuais (princípio 10 da missão): mapa de contextos, tradução para o modelo canônico
- Exemplo interativo: pedido com ID ou data inválida separado para análise
- Teste e encerramento da sessão 3

**Pronto quando:** a sessão 3 está completa de ponta a ponta.

### Fase 14 — Sessão 4: modelagem dimensional ✅ concluída em 07/12/2026
Spec: [`2026-12-07-sessao-4-modelagem-dimensional/`](2026-12-07-sessao-4-modelagem-dimensional/)
Baseada no encontro de 03/11.
- Grão primeiro: o que uma linha da fato representa
- Fatos e medidas, dimensões e hierarquias (dia → mês → ano, produto → categoria, cidade → região)
- Exemplo: vendas por mês, produto e região, montadas a partir da Gold
- Teste e encerramento da sessão 4

**Pronto quando:** a sessão 4 está completa de ponta a ponta.

### Fase 15 — Polimento e ensaio
- Revisão de acessibilidade e do layout no celular
- Orçamento de desempenho verificado
- Exportação dos slides para PDF
- Ensaio da jornada completa, com os ajustes que surgirem

**Pronto quando:** as cinco sessões estão prontas para serem apresentadas aos estagiários.

---

## Fora do roadmap

Temas das versões anteriores (v1 a v3) que não vieram dos encontros do time e ficam de fora:
- Normalização formal (1FN, 2FN, 3FN). Na sessão 1 aparece só a ideia de "modelo normalizado" × "dimensional".
- SCD tipo 1 e tipo 2 e snapshots. Na sessão 3 aparece só "histórico conforme a modelagem".
- DDD além de domínios e contextos delimitados (agregados, eventos de domínio, arquitetura de software). Na sessão 3, DDD entra só no que explica o modelo canônico.
