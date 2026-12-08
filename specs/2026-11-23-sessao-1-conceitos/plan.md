# Fase 5 — Sessão 1: conceitos de OLTP × OLAP · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-5-sessao-1-conceitos`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Tabela de comparação em passos
1.1. Em `src/modes/apresentacao/blocos.ts`, a comparação marca cada linha com `data-de` e a conclusão com o passo seguinte; `passos = linhas + 1`.
1.2. CSS: linhas ainda não reveladas ficam invisíveis sem sair do lugar (`visibility`), para a tabela não pular.
1.3. Testes unitários do slide da comparação (número de passos, `data-de` de cada linha).
1.4. Commit: "Revela a tabela de comparação linha a linha".

## 2. Motivos e mapa no bloco `fluxo`
2.1. `types.ts`: `motivos?: { titulo; detalhe }[]` e `noMapa?: EtapaDoMapa[]` no `Fluxo`.
2.2. `validar.ts`: etapas de `noMapa` existem no mapa; `motivos` com ao menos 2 itens. `gerar-revisao.mjs` mostra os motivos e as etapas acesas.
2.3. Conteúdo: os três motivos, `noMapa` e a nova conclusão em "Por que separar"; nota do apresentador atualizada.
2.4. Apresentação: fluxo no passo 0, um motivo por passo, mapa e conclusão no último passo.
2.5. Estudo: fluxo, motivos numerados, mapa com as etapas acesas e conclusão.
2.6. Testes unitários (validar, slide do fluxo) e conferência de que nenhum slide transborda.
2.7. Commit: "Mostra os motivos para separar e o mapa".

## 3. Exercício "Operar ou analisar?"
3.1. Bloco `quiz` `operar-ou-analisar` na parte Conceitos, depois da definição de OLAP, com as 6 situações de [requirements.md](requirements.md) e a nota do apresentador.
3.2. Atualizar os testes que contam os slides da sessão 1 (26 → 27).
3.3. Commit: "Acrescenta o exercício Operar ou analisar à sessão 1".

## 4. Testes de ponta a ponta
4.1. Criar `tests/e2e/sessao-1.spec.ts`:
   - na apresentação, a seta revela a tabela linha a linha e a conclusão por último; `#N.P` abre no passo;
   - "Por que separar" mostra um motivo por passo e o mapa no último;
   - o exercício corrige as respostas no estudo e revela a resposta no passo certo na apresentação;
   - no estudo, a tabela, os motivos e o mapa aparecem inteiros;
   - sem rolagem horizontal em 375 px; nenhum erro no console.
4.2. Commit: "Testa a parte conceitual da sessão 1".

## Desvios registrados

- O quiz ganhou o campo opcional `exercicio`: "Operar ou analisar?" aparece com a etiqueta "Exercício", e não "Teste", porque fica no meio dos conceitos.
- O mapa ganhou a opção `acesas` (etapas acesas sem passos), usada no fim de "Por que separar" nos dois modos.
- No último passo de "Por que separar", o mapa fica um pouco menor que nos outros slides (44cqi), para caber com o título de duas linhas e a conclusão.
- As linhas ainda não reveladas da tabela mostram as bordas vazias: a tabela fica com o tamanho final desde o passo 0.

## 5. Fechamento
5.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
5.2. Marcar a Fase 5 como concluída no [roadmap](../roadmap.md).
5.3. Commit: "Conclui a Fase 5" e merge de `phase-5-sessao-1-conceitos` em `main`.
