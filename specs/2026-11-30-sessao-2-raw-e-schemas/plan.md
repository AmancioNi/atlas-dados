# Fase 10 — Sessão 2: RAW e schemas · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-10-sessao-2-raw-e-schemas`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Fontes e caso de vendas
1.1. Conferir as fontes web de schema-on-write e schema-on-read (leitura de CSV do Spark; restrições e `ALTER TABLE` no Oracle Database 19c) e anotar os trechos.
1.2. Registrar o encontro de 20/10 e as fontes novas em `src/content/fontes.ts` e `specs/fontes.md`.
1.3. Lotes do arquivo de pedidos em `caso-vendas.ts`: lote 1 com os pedidos de hoje e lote 2 com `canal_venda`, cada um com origem, lote e data de ingestão.
1.4. Testes unitários do caso: códigos únicos, o lote 2 só com clientes e produtos do caso, nenhum defeito além dos listados.
1.5. Commit: "Registra as fontes e os lotes de pedidos da sessão 2".

## 2. Conteúdo da sessão 2
2.1. `src/content/sessao-2.ts`: as partes e os blocos de [requirements.md](requirements.md), com notas, fontes e trechos.
2.2. Campo `continua` em `Sessao`; a sessão 2 em `JORNADA`, com `conteudo`.
2.3. Testes unitários da sessão 2 (como os da sessão 1): fontes registradas, ids únicos, ordem definição → analogia → exemplos, refs do caso existentes.
2.4. Commit: "Escreve a primeira metade da sessão 2".

## 3. Lições da sessão 2
3.1. Conferir os palcos da Fase 7 para os blocos que não são exemplos (definição, contraste, quiz, comparação, analogia) e ajustar o que não couber.
3.2. A nota "continua" no último passo da lição e no sumário do caderno.
3.3. Testes unitários: toda lição da sessão 2 tem passos e palco; os invariantes da Fase 7 valem para ela.
3.4. Commit: "Leva a sessão 2 para a lição".

## 4. Mockup das cenas
4.1. Imagem dos dois caminhos (portaria e gaveta) nos passos principais, em 1280 × 720 e em 375 px, na pasta do usuário.
4.2. **Aprovação antes de codificar**: ajustar até o "sim".

## 5. Os dois caminhos narrados
5.1. Cena com o arquivo, a portaria com a tabela e a gaveta com a consulta, desenhadas à mão.
5.2. Roteiro dos 5 passos, com as linhas barradas na portaria e a linha ruim aparecendo só na leitura.
5.3. Testes unitários: frases iguais aos cenários do conteúdo, as linhas barradas são os defeitos do caso, códigos do caso de vendas.
5.4. Commit: "Narra os dois caminhos do arquivo de pedidos".

## 6. O campo novo narrado
6.1. O lote 2 com `canal_venda` destacado no mesmo palco.
6.2. Roteiro dos 5 passos: a carga parada com o `ALTER TABLE`, a gaveta que aceita, a leitura antiga e a nova.
6.3. "Experimente": caminho × lote mostra o resultado.
6.4. Testes unitários: frases, colunas de cada lote, `canal_venda` vazio nos pedidos do lote 1.
6.5. Commit: "Narra o campo novo no arquivo de pedidos".

## 7. Testes de ponta a ponta
7.1. `tests/e2e/sessao-2.spec.ts`: a sessão 2 de ponta a ponta, as duas cenas narradas (estado final de cada passo e "Experimente"), a nota "continua".
7.2. Capa e sumário: o caderno 2 deixa de estar "em breve"; a sessão 2 tem link, e as 3 e 4 continuam "em breve".
7.3. Projetar sem transbordar em 1280 × 720 e 1920 × 1080, 375 px sem rolagem horizontal, só com o teclado, movimento reduzido, nenhum erro no console.
7.4. Commit: "Testa a sessão 2".

## 8. Fechamento
8.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
8.2. Marcar a Fase 10 como concluída no [roadmap](../roadmap.md).
8.3. Commit: "Conclui a Fase 10" e merge de `phase-10-sessao-2-raw-e-schemas` em `main`.

## Desvios registrados

- **Os lotes dividem os 12 pedidos que já existem, sem pedidos novos.** O PED-0009 a PED-0012 já existiam. O lote 1 (`pedidos_2026-03-31.csv`) tem os 9 pedidos até março, com os dois defeitos; o lote 2 (`pedidos_2026-04-30.csv`) tem os 3 de abril, que ganham `canal_venda`. Assim o caso continua do mesmo tamanho.
- **Fontes conferidas.** Leitura de CSV do Spark (versão 4.3.0), e Data Integrity e Tables and Table Clusters do Oracle Database 19c Concepts. A doc do Spark diz que uma linha com mais colunas que o schema é tratada como registro corrompido: no modo `PERMISSIVE` ela é lida mesmo assim, e o valor a mais é descartado. O texto da leitura antiga diz isso, sem afirmar que ela "simplesmente ignora" a coluna.
- **O exercício pergunta "Na entrada ou na leitura?"**, e não "Guarda na RAW ou corrige antes?". Na RAW a resposta seria sempre "guarda", então o exercício passou a treinar o contraste da sessão (id `na-entrada-ou-na-leitura`). O contraste ficou com o id `quando-conferir`.
- **Objetivos só desta metade.** Os objetivos da sessão 2 listam o que a Fase 10 cobre; a Fase 11 acrescenta os dela, e a nota `continua` diz o que vem.
- **O mockup foi a própria cena.** As duas cenas foram escritas em código e as capturas (`mockup-s2-*.png`, na pasta do usuário) serviram de mockup, como o protótipo da Fase 9. Aprovado em 02/12/2026.
- **Grupos 5 e 6 num commit só.** As duas cenas dividem o mesmo palco, o mesmo estado e o mesmo arquivo (`src/modes/licao/schemas.ts`); a lógica de carga e leitura ficou em `src/lib/simulacao/schemas.ts`.
- **Os dois caminhos terminam na conclusão, sem "Experimente".** O "Experimente" (caminho × lote) ficou só no campo novo, onde cobre também o lote 1.
- **As recusas viraram uma anotação na tabela**, e não um post-it separado, para caber no quadro em 1280 × 720.
- **Mais folga no teste do fichário 3D da capa** (de 20 para 30 segundos, como os testes das cenas 3D). Com os testes da sessão 2 rodando em paralelo, o 3D desenhado na CPU passou a demorar mais que 20 segundos na suíte completa; sozinho, o teste passou 3 vezes em 3.
