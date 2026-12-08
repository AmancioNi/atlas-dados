# Fase 6 — Sessão 1: exemplos · Requisitos

Fase 6 do [roadmap](../roadmap.md). Dá vida aos **seis exemplos da sessão 1** nos dois modos: a transação do pedido, a queda no meio, a última webcam, as duas consultas, o volume e a Black Friday.

O conteúdo dos exemplos (enunciados, cenários, SQL e explicações) já existe desde a Fase 1. Hoje o slide só mostra o enunciado e o estudo só lista os cenários em texto, com o aviso "a versão interativa chega em breve". Esta fase troca isso por passos na apresentação e por uma simulação leve no estudo.

Branch: `phase-6-sessao-1-exemplos`.

## Decisões da entrevista (23/11/2026)

| Pergunta | Decisão |
|---|---|
| Como os exemplos aparecem na apresentação? | **Cenários em passos.** Cada seta mostra o próximo cenário ou o próximo passo dele, com o estado do pedido e do estoque ao lado, como o exemplo do pedido na sessão 0. |
| Quanto da lógica é simulada no estudo? | **Simulação leve.** Um modelo pequeno de pedidos e estoque calcula o resultado: o estudante escolhe a ordem da loja e do site, derruba o sistema no meio, muda o volume. Com testes da lógica. |
| Como sinalizar os números ilustrativos? | **Selo e aviso.** Selo "números ilustrativos" no título do exemplo e um aviso curto logo abaixo dos números, nos dois modos. |

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Simulação | `src/lib/simulacao/` | Funções puras: transação com `COMMIT` e `ROLLBACK`, queda, duas sessões disputando a última unidade, linhas lidas por consulta, tempos ilustrativos |
| Exemplos no estudo | `src/modes/estudo/` | Uma interação por exemplo, com botões, região `aria-live` e "Recomeçar" |
| Exemplos no deck | `src/modes/apresentacao/blocos.ts` | Os cenários (e os passos de cada cenário) revelados pela seta |
| Números ilustrativos | os dois modos | Selo no título e aviso abaixo dos números |
| Notas do apresentador | `src/content/sessao-1.ts` | Atualizadas para os passos novos |
| Testes | `tests/unit/`, `tests/e2e/` | Lógica da simulação, interações no estudo, passos no deck, nenhum slide transbordando |

### Não inclui

- Quiz final, "Para levar" e "Cuidado com": Fase 7.
- Um banco SQL de verdade no navegador: a simulação só reproduz o que os exemplos ensinam.
- Os defeitos do caso de vendas (data inválida, pedido sem id): ficam para a sessão 2.

## Os seis exemplos

Em todos, o estado aparece em texto (tabela ou lista), não só em cor, e cada mudança é anunciada na região `aria-live`.

### 1. Registrar um pedido são dois comandos (`oltp-transacao`)

- **Estudo:** os comandos aparecem em ordem (`INSERT`, `UPDATE`, `COMMIT`), cada um com um botão "Executar". Dois painéis mostram o estado:
  - "Na sessão do vendedor": vê as próprias mudanças antes do `COMMIT`.
  - "Nas outras sessões": só vê depois do `COMMIT`.
- Há também "Desfazer (ROLLBACK)", que volta o estoque a 32 e tira o PED-0013.
- **Deck:** passo 1, antes do `COMMIT` (estoque 32 para os outros); passo 2, depois do `COMMIT` (estoque 31 para todos).

### 2. E se o sistema cair no meio? (`oltp-queda`)

- **Estudo:** o estudante escolhe "Cada comando confirmado sozinho" ou "Os dois comandos numa transação", executa o `INSERT` e clica em "Derrubar o servidor". O resultado mostra o pedido e o estoque depois de o banco voltar:
  - confirmado sozinho: PED-0013 gravado e estoque em 32 (inconsistente);
  - numa transação: nem o pedido nem a baixa (nada aconteceu).
- **Deck:** um cenário por passo, com o estado do pedido e do estoque.

### 3. A última webcam, duas vendas (`oltp-ultimo-item`)

- **Estudo:** o estudante escolhe a estratégia ("Ler e depois gravar" ou "Gravar com condição") e avança a loja e o site **na ordem que quiser**, com os botões "Loja: próximo passo" e "Site: próximo passo". A simulação calcula:
  - o que cada sessão leu;
  - quem espera o bloqueio da linha do P06 (só na estratégia com condição);
  - o estoque final, e se ficou negativo.
- As ordens possíveis chegam aos resultados do conteúdo: −1 quando as duas leem antes de qualquer gravação, 0 com a condição em qualquer ordem.
- **Deck:** os passos de cada cenário, um por seta (4 passos em "Ler e depois gravar", depois 4 em "Gravar com condição"), com o estoque ao lado.

### 4. Mesma tabela, outra pergunta (`olap-consultas`)

- **Estudo:** os 12 pedidos do caso de vendas numa tabela. "Rodar a consulta do vendedor" destaca a única linha lida (PED-0001); "Rodar a consulta da diretoria" destaca todas. Um contador mostra as linhas lidas: 1 × 12.
- **Deck:** passo 1, a consulta do vendedor; passo 2, a da diretoria.

### 5. Aumente o volume (`olap-volume`) — números ilustrativos

- **Estudo:** um controle com os quatro volumes do conteúdo (12, 12 mil, 1,2 milhão, 12 milhões). Duas barras mostram as linhas lidas e o tempo de cada consulta; a do vendedor fica em 1 linha.
- **Deck:** um volume por passo.

### 6. Black Friday, 10h da manhã (`olap-pico`) — números ilustrativos

- **Estudo:** três opções ("Sem relatório", "No banco do ERP", "No Data Warehouse") e o tempo de cada pedido, com a explicação.
- **Deck:** um cenário por passo.

## Números ilustrativos

- O selo "Números ilustrativos" aparece junto ao título dos exemplos com `ilustrativo: true` (volume e Black Friday), nos dois modos.
- Logo abaixo dos números, um aviso curto: "Tempos ilustrativos: mostram a ordem de grandeza, não uma medição." (no estudo, junto da conclusão do conteúdo).
- Os exemplos sem números ilustrativos não têm selo.

## Requisitos gerais

- A simulação não depende do DOM: funções puras, testadas com Vitest.
- Os resultados da simulação batem com os títulos dos cenários do conteúdo (testado).
- Tudo funciona só com o teclado; os botões têm nomes que dizem o que fazem.
- Nenhum slide transborda em 1280 × 720 e 1920 × 1080, em nenhum passo.
- O aviso "a versão interativa chega em breve" some da sessão 1.
