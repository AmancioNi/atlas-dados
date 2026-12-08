# Fase 10 — Sessão 2: RAW e schemas · Requisitos

Fase 10 do [roadmap](../roadmap.md). Escreve a **primeira metade da sessão 2** (encontro de 20/10) direto no modo lição. São três ideias: a área **RAW**, que guarda o dado como chegou; o **schema**; e o contraste entre **schema-on-write** e **schema-on-read**, com o mesmo arquivo de pedidos do ERP lido dos dois jeitos. A segunda metade (HDFS, Spark, Parquet, Iceberg, teste e encerramento) fica para a Fase 11.

Branch: `phase-10-sessao-2-raw-e-schemas`.

## Decisões da entrevista (30/11/2026)

| Pergunta | Decisão |
|---|---|
| Como mostrar schema-on-write × schema-on-read? | **Dois caminhos.** O arquivo de pedidos entra no palco e se divide. Num caminho, uma portaria confere o schema antes de gravar. No outro, tudo é guardado e o schema só é aplicado na leitura. Os dois lados animam passo a passo. |
| Qual campo novo chega no arquivo de pedidos? | **`canal_venda`**: por onde a venda entrou (loja, site ou telefone). O campo volta na sessão 4, na análise. |
| O que fazer com a sessão 2 até a Fase 11? | **Publicar já.** O caderno 2 sai do "em breve", e a sessão 2 mostra as lições de RAW e schemas com uma nota de que os formatos vêm a seguir. |

O "Pronto quando" do roadmap fala em "nos dois modos", mas isso é de antes do modo lição. Aqui, ele vale como **no modo lição e no modo projetar**.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Sessão 2, primeira metade | `src/content/sessao-2.ts` | Abertura, conceitos, comparação, analogia, exemplos e um exercício (veja abaixo) |
| Lotes do arquivo de pedidos | `src/content/caso-vendas.ts` | Dois lotes do arquivo de pedidos do ERP, com origem, lote e data de ingestão; o segundo traz `canal_venda` |
| Os dois caminhos narrados | `src/modes/licao/exemplos.ts` | Cena nova: o mesmo arquivo passa pela portaria (on-write) e pela gaveta (on-read) |
| O campo novo narrado | `src/modes/licao/exemplos.ts` | Cena nova: o lote 2 chega com `canal_venda`, e cada caminho reage; no fim, "Experimente" |
| Nota "continua" | `src/content/types.ts`, sumário e lição | A sessão pode dizer o que ainda vem; aparece no sumário e no último passo da lição |
| Publicação | `src/content/cadernos.ts` | A sessão 2 ganha `conteudo`; o caderno 2 deixa de estar "em breve" |
| Fontes | `src/content/fontes.ts`, `specs/fontes.md` | O encontro de 20/10 e as fontes web de schema, registradas e conferidas antes de citar |
| Testes | `tests/unit/`, `tests/e2e/` | Conteúdo, caso de vendas, cenas narradas, sumário e lição de ponta a ponta |

### Não inclui

- HDFS, Spark (como processamento distribuído), Parquet e Iceberg: Fase 11.
- O teste final, o "Para levar" e o "Cuidado com" da sessão 2: Fase 11, como na sessão 1.
- Cena 3D nova. As lições da sessão 2 usam a abertura 3D da Fase 9, que já vale para toda sessão.
- Mudanças nas sessões 0 e 1, exceto no texto do "Para levar" da sessão 1, se ele anunciar a próxima sessão de outro jeito.

## O conteúdo

A ordem segue o princípio da missão: definição, analogia, depois exemplos. Toda afirmação técnica tem fonte.

| Parte | Bloco | Tipo | O que diz |
|---|---|---|---|
| Conceitos | `raw` | definição | **RAW (dado bruto)**: a área que guarda o dado exatamente como chegou da origem, sem corrigir nada. Características: como chegou (até os defeitos), origem, lote, data de ingestão, só acrescenta, permite reprocessar |
| Conceitos | `schema` | definição | **Schema**: o contrato que diz quais colunas um dado tem, de que tipo e com que regras. Exemplo: o schema do arquivo de pedidos |
| Conceitos | `onde-entra-o-schema` | contraste | **Schema-on-write × schema-on-read**: confere antes de gravar × guarda tudo e confere ao ler. Uma pergunta e três itens de cada lado |
| Conceitos | `guarda-ou-corrige` | quiz (exercício) | "Guarda na RAW como chegou ou corrige antes?" Quatro situações do caso de vendas |
| Comparação | `write-x-read` | comparação | Lado a lado: quando o erro aparece, custo na escrita e na leitura, o que acontece com um campo novo, onde costuma aparecer (banco relacional, Data Warehouse × data lake, Spark) |
| Analogia | `analogia-mudanca` | analogia | **A mudança de casa**: etiquetar e conferir cada caixa antes de fechar (on-write) × encaixotar tudo e organizar ao desembalar (on-read) |
| Exemplos | `dois-caminhos` | exemplo narrado | O mesmo arquivo do ERP lido dos dois jeitos (veja abaixo) |
| Exemplos | `campo-novo` | exemplo narrado | O lote 2 chega com `canal_venda` (veja abaixo) |

- Objetivo da sessão, da missão: "explica a diferença entre schema-on-write e schema-on-read e por que guardar o dado bruto". Os objetivos da sessão listam só o que esta fase cobre, mais os da Fase 11 com a nota "continua".
- A `duracaoMin` é provisória (60) e é revista na Fase 11.
- Cada bloco tem notas do apresentador e, onde couber, a pergunta para a turma.

## O caso de vendas: lotes do arquivo de pedidos

- O ERP exporta os pedidos num arquivo por lote. **Lote 1**: `pedidos_2026-01.csv`, com as colunas de hoje (`id`, `data`, `cliente_id`, `produto_id`, `quantidade`, `situacao`). **Lote 2**: `pedidos_2026-02.csv`, com a coluna nova `canal_venda` (`loja`, `site` ou `telefone`).
- Cada lote na RAW tem **origem** (`erp`), **número do lote** e **data de ingestão**. As datas são fictícias e coerentes com as datas dos pedidos.
- O lote 1 mantém os defeitos que já existem: o PED-0006 com 30/02/2026 e o pedido sem ID. A RAW guarda os dois como chegaram.
- Os pedidos do lote 2 são novos, com códigos que continuam a numeração (PED-0009 em diante), clientes e produtos do caso. Os testes do caso continuam conferindo que não há defeitos além dos listados.

## Os dois caminhos narrados

- O palco é uma folha com o **arquivo de pedidos** (o lote 1, em linhas legíveis) no alto e **dois caminhos** abaixo, lado a lado: à esquerda, a **portaria** (schema-on-write) com a tabela de pedidos do banco; à direita, a **gaveta da RAW** (schema-on-read) com a consulta que lê o arquivo.
- Passos:
  1. O arquivo chega e se copia para os dois caminhos.
  2. **Portaria**: cada linha é conferida contra o schema. O PED-0006 (30/02) e o pedido sem ID são barrados; as outras linhas entram na tabela.
  3. **Gaveta**: o arquivo inteiro entra como está, com origem, lote e data de ingestão. Nada é barrado.
  4. **Leitura na gaveta**: a consulta aplica o schema. As linhas boas viram colunas; o PED-0006 aparece com a data vazia (ou marcado como registro ruim), e o problema aparece **só agora**.
  5. A conclusão: o mesmo arquivo, dois momentos em que o erro aparece.
- As frases da folha vêm do conteúdo (`cenarios` do bloco), como nas cenas da Fase 8.
- O que a leitura faz com a linha ruim segue o comportamento documentado de leitores de CSV como o do Spark (modo permissivo: campo nulo ou coluna de registro corrompido). O texto diz isso sem prometer que todo leitor faz igual.

## O campo novo narrado

- Mesmo palco dos dois caminhos, agora com o **lote 2**, que traz `canal_venda`.
- Passos:
  1. O lote 2 chega com uma coluna a mais, destacada.
  2. **Portaria**: o schema da tabela não tem `canal_venda`. A carga para (ou descarta a coluna, conforme a configuração) até alguém mudar a tabela. O palco mostra a carga parada e o `ALTER TABLE` que resolveria.
  3. **Gaveta**: o lote 2 entra inteiro, ao lado do lote 1. Nada para.
  4. **Leitura antiga**: a consulta de antes continua funcionando e simplesmente não vê `canal_venda`.
  5. **Leitura nova**: quem quer o canal lê com o schema novo. Os pedidos do lote 1 aparecem com `canal_venda` vazio, porque o dado não existia.
- No último passo, **"Experimente"**: escolher um caminho e um lote mostra o que a tabela ou a consulta devolve.
- Com movimento reduzido, cada passo abre direto no estado final.

## Nota "continua"

- `Sessao` ganha `continua?: Texto`. Na sessão 2: os formatos e o armazenamento distribuído (HDFS, Spark, Parquet e Iceberg) e o teste vêm a seguir.
- O sumário do caderno mostra a nota na linha da sessão 2, como anotação à mão. O último passo da última lição também a mostra.
- Na Fase 11 o campo sai da sessão 2.

## Fontes

- **Encontro de 20/10** entra em `fontes.ts` como fonte interna.
- Para schema-on-write e schema-on-read, pelo menos uma fonte web conferida, com o trecho anotado no conteúdo, por exemplo: a documentação de leitura de CSV do Spark (schema, modos `PERMISSIVE`, `DROPMALFORMED` e `FAILFAST`) e a do Oracle Database para restrições e `ALTER TABLE`. Cada fonte nova entra em `specs/fontes.md` antes de ser citada.
- O material local de Spark (`aulas/apache-spark`) pode ser usado como apoio, mas não como única fonte de uma afirmação.

## Requisitos gerais

- Tudo funciona só com o teclado.
- O modo projetar não transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 2.
- Sem rolagem horizontal em 375 px.
- Movimento reduzido respeitado: a lição abre os passos prontos.
- Nenhum erro no console.
- `npm run revisao` gera o roteiro também da sessão 2.
- O visual não lembra o site de referência.
