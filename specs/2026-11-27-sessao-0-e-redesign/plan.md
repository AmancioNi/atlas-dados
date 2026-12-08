# Fase 8 — Sessão 0 na lição e redesign do site · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-8-sessao-0-e-redesign`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Sessão 0 na lição
1.1. Sessão 0 em `SESSOES_NA_LICAO`; conferir os palcos dos blocos da sessão 0 (definição, fluxo do mapa, contraste, jornada, quiz, encerramento) e ajustar o que não couber.
1.2. Palco do fluxo para o mapa da arquitetura (as etapas acendendo no desenho, sem os motivos de "por que separar").
1.3. Testes unitários: toda lição da sessão 0 tem passos e palco; os invariantes da Fase 7 valem para a sessão 0.
1.4. Commit: "Leva a sessão 0 para a lição".

## 2. O caminho do pedido narrado
2.1. Cena do mapa à mão com as 5 etapas e as setas como caminhos do SVG.
2.2. Roteiro: um passo por etapa, o pacote PED-0001, as três versões no armazenamento e a volta da previsão.
2.3. Fichas com o estado do pedido, com os códigos vindos do caso de vendas.
2.4. "Experimente": clicar numa etapa mostra a ficha do pedido nela.
2.5. Testes unitários: frases iguais aos cenários do conteúdo, cada seta existe no palco, códigos do caso de vendas.
2.6. Commit: "Narra o caminho do pedido no mapa".

## 3. Remoção do estudo e do deck
3.1. Mudar para `src/modes/licao/` ou `src/components/` o que a lição usa do estudo e do deck.
3.2. Redirecionamentos de `/estudo`, `/apresentacao` e `/apresentador` para a lição, mantendo o bloco.
3.3. Apagar `src/modes/estudo/`, `src/modes/apresentacao/`, `modoDeEstudar` e `SESSOES_NA_LICAO`, e os testes que dependem deles.
3.4. Conferir que nenhum link aponta para `/estudo` ou `/apresentacao`.
3.5. Commit: "Remove o modo estudo e o deck".

## 4. Mockup do redesign
4.1. Imagem da capa de caderno e do sumário do caderno, em 1280 × 720 e em 375 px, na pasta do usuário.
4.2. **Aprovação antes de codificar**: ajustar o mockup até o "sim".

## 5. Capa e sumário
5.1. Capa de caderno: cartão, etiqueta à mão, elástico, estante e jornada na folha quadriculada.
5.2. Sumário do caderno: folha pautada, abas por sessão, linhas do sumário e a dica na margem.
5.3. Celular e movimento reduzido.
5.4. Commit: "Redesenha a capa e o caderno".

## 6. Roteiro do apresentador
6.1. `scripts/gerar-revisao.mjs` lê as lições das sessões e escreve os passos, as frases e as notas.
6.2. Teste unitário da função que monta o Markdown a partir das lições.
6.3. Commit: "Gera o roteiro do apresentador a partir das lições".

## 7. Testes de ponta a ponta
7.1. Em `tests/e2e/licao.spec.ts`: a sessão 0 de ponta a ponta, o pedido narrado (estado final de cada passo e "Experimente"), projetar sem transbordar nos dois tamanhos, 375 px.
7.2. Redirecionamentos das sessões 0 e 1, com e sem bloco no endereço.
7.3. Capa e sumário: links para as lições, abas, 375 px sem rolagem horizontal, só com o teclado, nenhum erro no console.
7.4. Commit: "Testa a sessão 0 na lição e o redesign".

## 8. Fechamento
8.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
8.2. Marcar a Fase 8 como concluída no [roadmap](../roadmap.md).
8.3. Commit: "Conclui a Fase 8" e merge de `phase-8-sessao-0-e-redesign` em `main`.

## Desvios registrados

- **Grupos 1 e 2 num commit só.** O mapa da arquitetura e o caminho do pedido mexem nos mesmos arquivos (`palcos.ts`, `exemplos.ts`), então saíram juntos em "Leva a sessão 0 para a lição".
- **Grupo 6 antes do mockup.** O roteiro do apresentador dependia só da remoção do deck, então foi feito enquanto o mockup esperava aprovação.
- **O deck não volta ao mesmo bloco.** Os endereços do deck numeravam slides (`#N`), não blocos, então `/apresentacao` e `/apresentador` abrem a lição no começo. Só o endereço do estudo (`#bloco-<id>`) leva ao bloco certo.
- **Testes da capa e do sumário em arquivo próprio.** Ficaram em `tests/e2e/capa-e-sumario.spec.ts`, e os da sessão 0, em `tests/e2e/sessao-0.spec.ts`, em vez de tudo em `licao.spec.ts`.
- **`.botao` foi para `base.css`.** A classe era definida em `caderno.css` e usada pelas simulações da lição; com o sumário novo ela deixou de ter lugar ali.
