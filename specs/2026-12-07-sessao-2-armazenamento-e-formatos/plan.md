# Fase 11 — Sessão 2: armazenamento distribuído e formatos · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-11-sessao-2-armazenamento-e-formatos`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Fontes e o arquivo de um ano
1.1. Conferir as fontes da seção 6 de `specs/fontes.md` (HDFS Architecture, Cluster Mode Overview do Spark, documentação do Parquet, Iceberg: Reliability, evolução de schema e viagem no tempo) e anotar os trechos de cada afirmação das cenas.
1.2. Registrar as fontes em `src/content/fontes.ts` e marcar ✅ em `specs/fontes.md`.
1.3. O arquivo de um ano em `caso-vendas.ts`: tamanho, linhas e blocos ilustrativos, com o tamanho de bloco e o fator de réplica das fontes.
1.4. Testes unitários do caso: o número de blocos bate com o tamanho, as linhas mostradas são pedidos do caso.
1.5. Commit: "Registra as fontes e o arquivo de um ano da sessão 2".

## 2. Conteúdo da segunda metade
2.1. `src/content/sessao-2.ts`: os blocos de [requirements.md](requirements.md) (definições, contraste, comparação, analogia, os quatro exemplos com `cenarios`, teste e encerramento), com notas, fontes e trechos.
2.2. Objetivos e `duracaoMin` revistos; a sessão 2 perde `continua`.
2.3. Novas `InteracaoId` para as cenas com "Experimente".
2.4. Testes unitários da sessão 2: fontes registradas, ids únicos, ordem definição → analogia → exemplos, cada alternativa do quiz é certa em pelo menos uma situação, sem `continua`.
2.5. Commit: "Escreve a segunda metade da sessão 2".

## 3. Lições da segunda metade
3.1. Conferir os palcos dos blocos que não são exemplos (definição, contraste, comparação com quatro colunas, analogia, quiz com 5 alternativas, para levar e cuidado com) e ajustar o que não couber.
3.2. Testes unitários: toda lição da sessão 2 tem passos e palco; os invariantes da Fase 7 valem para ela.
3.3. Commit: "Leva a segunda metade da sessão 2 para a lição".

## 4. Mockup das cenas
4.1. Os passos principais das quatro cenas, em 1280 × 720 e em 375 px, na pasta do usuário. Como na Fase 10, o mockup pode ser a própria cena em código, com a lógica do grupo 5 já pronta.
4.2. **Aprovação antes de fechar as cenas**: ajustar até o "sim".

## 5. Lógica das cenas
5.1. `src/lib/simulacao/` (arquivo novo): dividir em blocos, distribuir réplicas, máquinas paradas e blocos disponíveis; tarefas por bloco e combinação dos parciais; colunas lidas por formato; snapshots, schema por snapshot e leitura de um snapshot.
5.2. Testes unitários dessa lógica.

## 6. As quatro cenas narradas
6.1. Arquivo novo em `src/modes/licao/` com as quatro cenas, registrado em `palcos.ts` como os narrados da Fase 10.
6.2. HDFS: 5 passos e "Experimente" (máquinas paradas).
6.3. Spark: 5 passos.
6.4. Parquet: 5 passos e "Experimente" (colunas da consulta).
6.5. Iceberg: 5 passos e "Experimente" (snapshot).
6.6. Testes unitários: frases iguais aos cenários do conteúdo, códigos do caso de vendas, estados finais coerentes com a lógica do grupo 5.
6.7. Commit: "Narra as quatro etapas do arquivo de pedidos".

## 7. Testes de ponta a ponta
7.1. `tests/e2e/sessao-2.spec.ts`: a sessão 2 completa, as quatro cenas novas (estado final de cada passo e os três "Experimente"), o quiz, o encerramento e a ausência da nota "continua" no sumário e na lição.
7.2. Projetar sem transbordar em 1280 × 720 e 1920 × 1080, 375 px sem rolagem horizontal, só com o teclado, movimento reduzido, nenhum erro no console.
7.3. Commit: "Testa a sessão 2 completa".

## 8. Fechamento
8.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
8.2. Marcar a Fase 11 como concluída no [roadmap](../roadmap.md).
8.3. Commit: "Conclui a Fase 11" e merge de `phase-11-sessao-2-armazenamento-e-formatos` em `main`.

## Desvios registrados

- **Fontes conferidas em 07/12/2026.** Foram 15 fontes web: HDFS Architecture (Hadoop 3.3.5) e `hdfs-default.xml`, Cluster Mode Overview, RDD Programming Guide, Tuning e Parquet Files (Spark 4.3.0), Overview, Concepts, File Format e Page Index (Parquet), e Introduction, Reliability, Evolution, Queries e a Table Spec (Iceberg 1.12.0). O bloco de 128 MB e as 3 cópias vêm do `hdfs-default.xml`: a página de arquitetura só diz "typical". As páginas do Parquet não dizem que o schema vai no arquivo, então essa característica cita a página do Spark ("automatically preserves the schema").
- **A comparação põe as peças nas linhas.** O tipo `Comparacao` tem duas colunas. As colunas viraram "O que resolve" e "Sem ela", e cada peça é uma linha, com a camada no rótulo ("HDFS · guardar").
- **A analogia ganhou `rotulo`.** O guarda-móveis cobre as quatro peças, mas `conceito` precisa ser o termo de uma definição. O conceito ficou "Iceberg", a última definição, e o novo campo opcional `rotulo` mostra "HDFS, Spark, Parquet e Iceberg" na lição.
- **Objetivos mais curtos.** Com cinco objetivos, o post-it da abertura transbordava no modo projetar. Os textos foram encurtados, e a folhinha aperta as linhas quando tem cinco ou mais.
- **`duracaoMin` revista para 110.**
- **Parquet com bytes reais da amostra.** As barras e o "Experimente" medem os bytes dos 12 pedidos do caso, como texto e sem compressão, e não números inventados. Os grupos de linhas são os mesmos 4 blocos de 3 pedidos.
- **Iceberg: a coluna nova cria metadados, não snapshot.** A cena tem os metadados v1 (lote 1), v2 (`ALTER TABLE`, ainda no snapshot 1) e v3 (lote 2, snapshot 2), como no exemplo da documentação de consultas do Iceberg.
- **Quatro tipos de pacote novos:** bloco do arquivo, tarefa, resultado parcial e metadados.
- **O Spark termina numa conclusão.** Como nos dois caminhos da Fase 10, a cena sem "Experimente" ganha um último passo com a conclusão do exemplo.
- **No celular, o desenho de setas sai do fluxo.** Nas quatro cenas, o SVG só tem setas e ficava como uma caixa vazia no topo. No celular, ele continua na página para os pacotes andarem, mas não ocupa espaço.
- **O mockup foi a própria cena.** Como na Fase 10, as cenas foram escritas em código, e as capturas (`mockup-s2b-*.png`, na pasta do usuário) serviram de mockup. Aprovado em 07/12/2026.
- **A lógica teve commit próprio.** A lógica (grupo 5) entrou em "Calcula blocos, tarefas, colunas lidas e snapshots do arquivo de um ano". As cenas e os três "Experimente" (grupo 6) entraram juntos depois da aprovação.
- **A sessão 2 tem 23 lições.** O teste da capa que contava as lições da sessão 2 foi atualizado.
