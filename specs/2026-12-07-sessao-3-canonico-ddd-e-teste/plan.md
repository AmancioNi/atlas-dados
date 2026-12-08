# Fase 13 — Sessão 3: modelo canônico, DDD e teste · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-13-sessao-3-canonico-ddd-e-teste`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Fontes e caso de vendas
1.1. Registrar as fontes em `src/content/fontes.ts` e `specs/fontes.md`, com os trechos de [requirements.md](requirements.md):
- o artigo de DDD, com autor e data;
- o padrão Canonical Data Model.

1.2. Marcar os artigos de Felipe Firmo como fora do ar em 07/12/2026.
1.3. Acrescentar o lote 3 de correção em `caso-vendas.ts`. Testes do caso:
- as linhas de correção são válidas;
- elas usam clientes e produtos do caso;
- os defeitos continuam sendo só os listados.

1.4. Commit: "Registra as fontes e o lote de correção da sessão 3".

## 2. Conteúdo da segunda metade
2.1. Escrever em `src/content/sessao-3.ts` as partes e os blocos de [requirements.md](requirements.md), incluindo o teste e o encerramento, e tirar a nota `continua`.
2.2. Testes unitários da sessão 3:
- a ordem das partes;
- as definições;
- as alternativas do teste equilibradas;
- os números da comparação iguais aos do padrão;
- `continua` ausente.

2.3. Commit: "Escreve a segunda metade da sessão 3".

## 3. Lições
3.1. Conferir os palcos dos blocos que não são exemplos.
3.2. Rodar a varredura de transbordo da sessão 3 em 1280 × 720, 1920 × 1080 e 375 px, e ajustar o que não couber.
3.3. Commit: "Leva a segunda metade da sessão 3 para a lição".

## 4. Lógica
4.1. Em `areas.ts`:
- `clienteCanonico` (a chave, os ids de origem e a origem de cada campo);
- `naSilver` com regras ligáveis e o lote de correção;
- `reconciliar` com as mesmas opções.

4.2. Testes:
- a chave `DOC0004`;
- o nome vem do ERP, e a região, do CRM;
- com a correção, fevereiro soma R$ 2.645 e março ganha o PED-0008;
- sem a regra de data e sem a correção, o PED-0006 entra em fevereiro;
- a Gold sempre confere com a Silver nas mesmas regras.

4.3. Commit: "Calcula a tradução canônica e o reprocessamento".

## 5. Mockup das cenas
5.1. Fazer as capturas das duas cenas em código, em 1280 × 720, 1920 × 1080 e 375 px, na pasta do usuário.
5.2. **Aprovação antes de fechar as cenas.**

## 6. As duas cenas narradas
6.1. Fazer a cena da tradução e o "Experimente" dos campos.
6.2. Fazer a cena de separar, corrigir e reprocessar, e o "Experimente" das regras.
6.3. Testes unitários:
- as frases são as dos cenários;
- as setas existem;
- cada passo começa onde o anterior terminou;
- os valores vêm de `areas.ts`.

6.4. Commit: "Narra a tradução canônica e o reprocessamento".

## 7. Testes de ponta a ponta
7.1. Em `tests/e2e/sessao-3.spec.ts`:
- a sessão completa, terminando em "fim da sessão 3." e sem "Continua";
- as duas cenas novas e os "Experimente" só com o teclado;
- o teste final com as cinco alternativas.

7.2. Na capa e no sumário, a sessão 3 aparece sem a nota "continua" e com a nova contagem de lições.
7.3. Conferir em toda a sessão 3:
- o modo projetar sem transbordo;
- 375 px sem rolagem horizontal;
- o uso só com o teclado;
- o movimento reduzido;
- nenhum erro no console.

7.4. Commit: "Testa a sessão 3 completa".

## 8. Fechamento
8.1. Rodar a validação de [validation.md](validation.md).
8.2. Marcar a Fase 13 como concluída no [roadmap](../roadmap.md).
8.3. Fazer o commit "Conclui a Fase 13" e o merge em `main`.

## Desvios registrados

- **As fontes do Felipe Firmo estão fora do ar.** Em 07/12/2026, a parte 1, o texto de normalização e o estudo de caso não abriram. Em `fontes.md`, eles ficam marcados como "❌ fora do ar", e a legenda ganhou essa marca. O modelo canônico cita o padrão Canonical Data Model, do Enterprise Integration Patterns. O contexto delimitado cita o artigo de DDD da Raa Labs (Anders Gill, 09/11/2019).
- **O lote de correção é um campo separado.** O lote 3 (`pedidos_2026-03-31_correcao.csv`) fica em `erp.loteDeCorrecao`, fora de `erp.lotes`. Assim as cenas e os testes da sessão 2, que percorrem os lotes, não mudam.
- **O nome do cliente integrado vem do ERP.** Em `areas.ts`, `PedidoIntegrado.cliente` passou a usar o nome do ERP, como diz a regra do Cliente canônico. Os totais não mudam.
- **As regras da Silver viraram parâmetro.** `naSilver`, `naGold`, `vendasPorRegiao` e `reconciliar` recebem as regras (`REGRAS_PADRAO` quando nada é passado). É isso que o "Experimente" do reprocessamento liga e desliga.
- **"Para levar" e "Cuidado" não transbordam mais.** Os itens ainda escondidos esticavam o palco na largura e criavam rolagem horizontal em 375 px, também na sessão 2. Agora cortam o excesso enquanto estão apagados, em todas as sessões.
- **A cena de tradução tem o tipo de pacote "campo".** A legenda mostra "campo do cliente" para os campos que vão de cada contexto até o Cliente canônico.
