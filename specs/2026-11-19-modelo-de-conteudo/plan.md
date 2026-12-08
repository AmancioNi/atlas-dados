# Fase 1 — Modelo de conteúdo e caso contínuo · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-1-modelo-de-conteudo`. Cada grupo termina com os testes passando e um commit.

## 1. Tipos do conteúdo
1.1. Criar `src/content/types.ts` com `Texto` (string com marcação mínima), `FonteRef` (`id` e `trecho` opcional) e `BlocoBase` (`id`, `fontes`, `notas?`, `aprofundamento?`).
1.2. Criar os blocos como uma união discriminada por `tipo`: `definicao`, `contraste`, `comparacao`, `fluxo`, `exemplo`, `quiz`, `cuidado` e `paraLevar`, com os campos da tabela em [requirements.md](requirements.md).
1.3. Criar `Parte` (`id`, `titulo`, `tipo`, `blocos`) e `Sessao` (`id`, `slug`, `titulo`, `subtitulo`, `encontro`, `duracaoMin`, `objetivos`, `partes`).
1.4. Em `exemplo`, tornar `ilustrativo: boolean` obrigatório e `interacao` um tipo literal com os ids previstos para as sessões 0 e 1.
1.5. Commit: "Define os tipos do conteúdo".

## 2. Texto com marcação mínima
2.1. Criar `src/lib/texto.ts` com `textoParaHtml(texto)`. Ela escapa todo o HTML e depois converte `**negrito**` em `<strong>`, `` `código` `` em `<code>` e `[texto](url)` em `<a>`, aceitando só links `https://` e caminhos relativos.
2.2. Criar `tests/unit/texto.test.ts`: cada marcação, combinações, escape de `<script>`, link `javascript:` recusado, marcação sem fechamento deixada como texto.
2.3. Commit: "Converte o texto com marcação mínima".

## 3. Registro de fontes
3.1. Criar `src/content/fontes.ts` com as fontes citadas pelas sessões 0 e 1: `encontro-2026-10-06`, `encontro-2026-10-13`, `desenho-arquitetura`, `desenho-armazenamento` e `oracle-dw-concepts`, cada uma com `titulo`, `tipo` (`interna` ou `web`) e `url` quando for da web.
3.2. Criar `tests/unit/fontes.test.ts`: todo título do registro aparece em `specs/fontes.md`, toda fonte da web tem `url` com `https://` e não há ids repetidos.
3.3. Commit: "Registra as fontes das sessões 0 e 1".

## 4. Caso de vendas
4.1. Criar `src/content/caso-vendas.ts` com `erp` (produtos, clientes, pedidos) e `crm` (clientes), nos tamanhos da tabela em [requirements.md](requirements.md).
4.2. Incluir os quatro defeitos de propósito e a lista `defeitos`, cada um com `id`, `descricao`, onde está e a sessão que o usa.
4.3. Criar `tests/unit/caso-vendas.test.ts`: tamanhos, ids únicos, todo pedido válido aponta para produto e cliente existentes, cada defeito declarado existe de fato nos dados e não há defeitos que não estejam declarados.
4.4. Commit: "Cria o caso de vendas com defeitos declarados".

## 5. Validação do conteúdo
5.1. Criar `src/content/validar.ts` com `validarSessao(sessao)`, que devolve a lista de problemas encontrados (vazia quando está tudo certo), cobrindo a tabela "Princípios verificados" de [requirements.md](requirements.md).
5.2. Criar `tests/unit/validar.test.ts` com sessões de teste pequenas: uma correta e uma para cada regra quebrada, conferindo que o problema certo é apontado.
5.3. Commit: "Valida as sessões contra os princípios da missão".

## 6. Sessão 0 — Onde fica o armazenamento
6.1. Escrever `src/content/sessao-0.ts` do zero, a partir das fontes. As partes:
   - **Conceitos:** o que é uma arquitetura de dados (`definicao`); o mapa do desenho do time (`fluxo`): origens → aquisição e transformação → armazenamento → acesso e disponibilização de dados, com AI + Gen AI + ML lendo e gravando no armazenamento, governança (orquestração e catálogos) e segurança como transversais; o que é a camada de armazenamento e por que ela fica no centro (`definicao`)
   - **Exemplo:** o caminho de um pedido do ERP pelas etapas (`exemplo`, interação `mapa-caminho`)
   - **Teste:** 5 situações do tipo "em que etapa fica isso?" (`quiz`)
   - **Encerramento:** a jornada das sessões 1 a 4 (`paraLevar`) e `cuidado` no fim
6.2. Citar o desenho de arquitetura (`desenho-arquitetura`) no `fluxo`, usando os nomes dos blocos exatamente como estão no desenho.
6.3. Criar `tests/unit/sessao-0.test.ts`: `validarSessao` não aponta problemas.
6.4. Commit: "Escreve a sessão 0".

## 7. Sessão 1 — OLTP × OLAP
7.1. Escrever `src/content/sessao-1.ts` do zero, a partir das fontes e usando o caso de vendas. As partes:
   - **Conceitos:** operar × analisar (`contraste`), OLTP e OLAP (`definicao`), comparação (`comparacao`), por que separar e o caminho até um armazenamento analítico (`fluxo`)
   - **Exemplos de OLTP:** a transação de um pedido (gravar o pedido e baixar o estoque); a queda no meio, com e sem transação; a disputa pelo último item em estoque; o quadro ACID
   - **Exemplos de OLAP:** um pedido × vendas por mês e região; o volume crescendo; o relatório no horário de pico, no banco da operação × no armazenamento analítico
   - **Teste:** 8 situações do caso de vendas (`quiz`)
   - **Encerramento:** três frases para levar e `cuidado` no fim
7.2. Os exemplos com números (tempos, linhas lidas) declaram `ilustrativo: true`. As afirmações específicas do Oracle citam `oracle-dw-concepts` com o trecho.
7.3. Criar `tests/unit/sessao-1.test.ts`: `validarSessao` não aponta problemas, o quiz tem 8 situações e os exemplos usam ids do caso de vendas que existem.
7.4. Commit: "Escreve a sessão 1".

## 8. Revisão e fechamento
8.1. Rodar a validação automática de [validation.md](validation.md).
8.2. Gerar `specs/2026-11-19-modelo-de-conteudo/revisao.md` com o texto das sessões 0 e 1 em leitura corrida, para a revisão técnica do instrutor.
8.3. Aplicar as correções da revisão.
8.4. Marcar a Fase 1 como concluída no [roadmap](../roadmap.md).
8.5. Commit: "Conclui a Fase 1" e merge de `phase-1-modelo-de-conteudo` em `main`.
