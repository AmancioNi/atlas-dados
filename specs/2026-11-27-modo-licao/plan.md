# Fase 7 — Modo lição: motor e sessão 1 · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-7-modo-licao`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Motor da lição
1.1. Rota `/sessao-N/licao` em `src/lib/rotas.ts`, ativa só para a sessão 1.
1.2. `src/modes/licao/`: a sessão vira uma lista de lições (abertura e um bloco por lição) e cada lição, uma lista de passos.
1.3. Layout: cabeçalho, palco, folha e abas; índice da sessão; "depois desta"; celular com o palco em cima.
1.4. Navegação: endereço `#bloco.passo`, ← →, Page Up e Page Down, "voltar" e "próximo passo".
1.5. Motor dos roteiros: momentos, pacotes por seta, frase destacada, pausa, "de novo", interrupção ao trocar de passo e movimento reduzido.
1.6. Estética de caderno em `licao.css`, com os tokens existentes.
1.7. Testes unitários do motor (passos, endereço, roteiro com o relógio controlado).
1.8. Commit: "Cria o motor do modo lição".

## 2. Palcos dos blocos
2.1. Abertura, definição, contraste, comparação e fluxo.
2.2. Analogia, quiz e exercício, Para levar e Cuidado com.
2.3. Commit: "Monta os palcos dos blocos da sessão 1".

## 3. Exemplos narrados
3.1. Roteiros dos 6 exemplos, com o estado vindo de `src/lib/simulacao/`.
3.2. Cena desenhada à mão (traço tremido) para os exemplos, com post-its, ficha pautada, carimbo e mapa "você está aqui".
3.3. "Experimente" no último passo, reaproveitando as simulações da Fase 6.
3.4. Selo e aviso dos números ilustrativos.
3.5. Testes unitários: o estado final de cada passo bate com a simulação e com o conteúdo.
3.6. Commit: "Narra os exemplos da sessão 1 na lição".

## 4. Modo projetar
4.1. Botão "projetar" e tecla F: tela cheia, letra grande, sem o cabeçalho do site.
4.2. Janela do apresentador sincronizada com a lição: passo atual, notas e próximo passo.
4.3. Conferir que nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo.
4.4. Commit: "Projeta a lição em sala".

## 5. Sessão 1 migrada
5.1. `/sessao-1/estudo` e `/sessao-1/apresentacao` levam à lição, mantendo o bloco quando possível.
5.2. O caderno e a capa apontam para a lição da sessão 1; a sessão 0 continua como está.
5.3. Roteiro do apresentador (`npm run revisao`) gerado a partir das lições.
5.4. Commit: "Leva a sessão 1 para a lição".

## 6. Testes de ponta a ponta
6.1. Em `tests/e2e/licao.spec.ts`:
   - navegação por passos, lições, índice e endereço;
   - transação: depois da narração do passo 2, o vendedor vê 31 e os outros, 32; no passo 3, todos veem 31;
   - última webcam: termina em −1 e depois em 0; "Experimente" aceita qualquer ordem;
   - quiz: responde, mostra o carimbo e a explicação, e o placar no fim;
   - pausar, "de novo" e movimento reduzido (estado final direto);
   - projetar e a janela do apresentador sincronizada;
   - redirecionamentos de `/sessao-1/estudo` e `/sessao-1/apresentacao`;
   - só com o teclado; 375 px sem rolagem horizontal; nenhum erro no console.
6.2. Testes da sessão 1 no estudo e no deck substituídos pelos da lição; os da sessão 0 continuam.
6.3. Commit: "Testa o modo lição".

## 7. Fechamento
7.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
7.2. Marcar a Fase 7 como concluída no [roadmap](../roadmap.md).
7.3. Commit: "Conclui a Fase 7" e merge de `phase-7-modo-licao` em `main`.

## Desvios registrados

- **Queda no meio:** dois passos narrados (um por cenário), cada um começando pelo `INSERT`, em vez de um passo só para o `INSERT` antes dos cenários. Cada cenário conta a história inteira e fica mais claro.
- **Roteiro do apresentador (5.3):** `npm run revisao` continua gerando o roteiro a partir do conteúdo, que não mudou nesta fase. Gerar a partir das lições fica para a Fase 8, junto com a sessão 0.
- **Abas:** só a aba atual mostra o nome do passo; as outras mostram o número (o nome fica no nome acessível e aparece ao passar o mouse). Com 10 passos, os nomes não cabiam.
- **Para levar e Cuidado com:** o item atual aparece inteiro, e os já vistos encolhem para uma linha. Com 6 itens longos, a lista não cabia no modo projetar.
- **Por que separar:** quando o mapa entra, o fluxo e os motivos saem do palco, como no deck da Fase 5.
- **Celular:** na cena narrada, as peças (post-its, ficha, tabela) ficam numa grade abaixo do desenho, em vez de por cima dele.
- **Testes do deck:** passaram a usar a sessão 0, que continua no deck até a Fase 8. O arquivo `tests/e2e/sessao-1.spec.ts` deu lugar a `tests/e2e/licao.spec.ts`.
- **Servidor de desenvolvimento:** durante a fase, o servidor serviu uma cópia antiga do CSS do deck. Os testes de ponta a ponta reaproveitam o servidor que está rodando; se algo falhar sem motivo, reinicie o `npm run dev`.
