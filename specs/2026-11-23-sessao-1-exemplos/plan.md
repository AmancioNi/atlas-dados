# Fase 6 — Sessão 1: exemplos · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-6-sessao-1-exemplos`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Simulação
1.1. `src/lib/simulacao/transacao.ts`: estado do pedido e do estoque visto pela sessão e pelas outras; `executar`, `commit`, `rollback`, `cair` (com ou sem transação).
1.2. `src/lib/simulacao/concorrencia.ts`: duas sessões (loja e site), duas estratégias, passos em qualquer ordem, bloqueio da linha e estoque final.
1.3. `src/lib/simulacao/consultas.ts`: linhas lidas pela consulta pontual e pela analítica sobre os pedidos do caso; tempos ilustrativos por volume e por cenário de pico, lidos do conteúdo.
1.4. Testes unitários, incluindo a conferência com os títulos dos cenários do conteúdo.
1.5. Commit: "Cria a simulação dos exemplos da sessão 1".

## 2. Exemplos no estudo
2.1. Uma interação por exemplo em `src/modes/estudo/` (marcação em `blocos.ts`, comportamento em `interacoes.ts` ou num módulo por exemplo).
2.2. Região `aria-live`, "Recomeçar" e estado em texto em todas.
2.3. Commit: "Monta os exemplos interativos da sessão 1 no estudo".

## 3. Exemplos no deck
3.1. Cenários e passos de cada cenário revelados pela seta, com o estado ao lado.
3.2. Conferir que nenhum slide transborda.
3.3. Notas do apresentador atualizadas.
3.4. Commit: "Mostra os exemplos da sessão 1 em passos".

## 4. Números ilustrativos
4.1. Selo no título e aviso abaixo dos números, nos dois modos.
4.2. Commit: "Sinaliza os números ilustrativos".

## 5. Testes de ponta a ponta
5.1. Em `tests/e2e/sessao-1.spec.ts`:
   - transação: o estoque muda para a sessão antes do `COMMIT` e para todos depois; o `ROLLBACK` desfaz;
   - queda: os dois resultados;
   - última webcam: a ordem "loja lê, site lê, loja grava, site grava" chega a −1; com a condição, a segunda espera e termina em 0;
   - consultas: 1 linha × 12 linhas;
   - volume e pico: os números mudam e o selo e o aviso aparecem;
   - no deck, a seta passa pelos passos de cada exemplo antes do próximo slide;
   - só com o teclado; sem rolagem horizontal em 375 px; nenhum erro no console.
5.2. Commit: "Testa os exemplos da sessão 1".

## 6. Fechamento
6.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
6.2. Marcar a Fase 6 como concluída no [roadmap](../roadmap.md).
6.3. Commit: "Conclui a Fase 6" e merge de `phase-6-sessao-1-exemplos` em `main`.
