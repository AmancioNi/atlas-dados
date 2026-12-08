# Fase 1 — Modelo de conteúdo e caso contínuo · Requisitos

Fase 1 do [roadmap](../roadmap.md). Define **como o conteúdo é escrito** e escreve o das sessões 0 e 1, junto com os dados fictícios de vendas usados por todas as sessões. Nada é exibido na tela nesta fase: os modos apresentação e estudo (Fases 2 e 3) vão ler estes dados.

Branch: `phase-1-modelo-de-conteudo`.

## Escopo

### Inclui

| Item | Arquivo | Detalhe |
|---|---|---|
| Tipos do conteúdo | `src/content/types.ts` | Sessão, parte, blocos (definição, contraste, comparação, fluxo, exemplo, quiz, cuidado, para levar), nota do apresentador, aprofundamento e referência a fonte |
| Texto com marcação mínima | `src/lib/texto.ts` | Converte `**negrito**`, `` `código` `` e `[texto](url)` em HTML seguro. Todo o resto é escapado |
| Registro de fontes | `src/content/fontes.ts` | As fontes de [`fontes.md`](../fontes.md) que o conteúdo cita, cada uma com um id |
| Caso de vendas | `src/content/caso-vendas.ts` | Clientes, produtos e pedidos fictícios do ERP e do CRM, com defeitos de propósito |
| Sessão 0 | `src/content/sessao-0.ts` | Onde fica o armazenamento |
| Sessão 1 | `src/content/sessao-1.ts` | OLTP × OLAP, completa: conceitos, exemplos, teste e encerramento |
| Validação do conteúdo | `src/content/validar.ts` | Função que confere uma sessão contra os princípios da [missão](../mission.md). Usada pelos testes |
| Testes | `tests/unit/` | Tipos, texto, fontes, caso de vendas e as duas sessões |

### Não inclui

- Renderização na tela, rotas e estilos (Fases 2 e 3)
- A lógica dos exemplos interativos. Nesta fase o exemplo guarda só o texto e os dados que vai mostrar; o comportamento vem nas Fases 5 a 7
- Conteúdo das sessões 2, 3 e 4
- Dependências novas

### Estrutura do conteúdo

```
Sessão
├── id, título, subtítulo, encontro (data), duração sugerida, objetivos
└── partes[]           conceitos · comparação · exemplos · teste · encerramento
    └── blocos[]       cada bloco tem um id único, as fontes que o sustentam,
                       notas do apresentador (opcional) e aprofundamento
                       do modo estudo (opcional)
```

| Bloco | Campos principais | Usado para |
|---|---|---|
| `definicao` | termo, sigla e expansão, frase (uma só), características, exemplos | "O que é OLTP" |
| `contraste` | dois lados, cada um com rótulo, pergunta e itens | "Operar × analisar" |
| `comparacao` | duas colunas e linhas de aspecto | Tabela OLTP × OLAP |
| `fluxo` | etapas em ordem e camadas transversais | Mapa da arquitetura |
| `analogia` | conceito já definido, história em parágrafos, correspondências história → conceito | Padaria (OLTP) e biblioteca (OLAP). Incluído em 19/11/2026, a partir do esboço das telas |
| `exemplo` | enunciado, id da interação, cenários com resultado, `ilustrativo` | "Queda no meio da transação" |
| `quiz` | situações, alternativas, resposta certa e explicação | Teste da sessão |
| `cuidado` | itens | Ressalvas no fim |
| `paraLevar` | itens | Encerramento |

### Caso de vendas

| Fonte | Conteúdo | Tamanho |
|---|---|---|
| ERP | Produtos (com estoque), clientes do ERP e pedidos | 6 produtos, 5 clientes, 12 pedidos |
| CRM | Clientes, com cidade e região | 5 clientes |

Defeitos de propósito, **declarados numa lista `defeitos`** para que os testes confiram que existem:

| Defeito | Onde | Serve para |
|---|---|---|
| Pedido com data inválida (30/02) | ERP, pedidos | Regra de qualidade da Silver (sessão 3) |
| Pedido sem ID | ERP, pedidos | Regra de qualidade da Silver (sessão 3) |
| Mesmo cliente com o documento e o nome escritos de jeitos diferentes no ERP e no CRM (`DOC-0004` × `doc 0004`). Os códigos já são sempre diferentes entre os sistemas (`E-104` × `C-04`); o defeito é que a chave de ligação não bate sem normalizar | ERP × CRM | Integração e modelo canônico (sessão 3) |
| Produto com 1 unidade em estoque | ERP, produtos | Disputa pelo último item (sessão 1) |

Os dados não usam nomes de empresas reais nem documentos com formato real (CPF, CNPJ). Os documentos usam um formato próprio, como `DOC-0001`.

## Decisões

| Decisão | Escolha | Por quê |
|---|---|---|
| Tamanho do caso | Pequeno, com defeitos de propósito | Dá para acompanhar linha a linha nos slides, e a Silver e o modelo canônico têm problemas reais para corrigir |
| Texto | Marcação mínima, convertida por uma função própria | Sem dependência nova. É fácil de testar, incluindo o escape de HTML |
| Origem do texto | **Escrito do zero a partir das fontes** | Os protótipos não são usados como base. Servem, no máximo, para lembrar quais temas já apareceram |
| Formato | Objetos TypeScript tipados | Definido na [tech stack](../tech-stack.md). Um bloco sem campo obrigatório quebra o typecheck |
| Princípios como testes | `validar.ts` confere os princípios da missão que dá para checar no código | Os princípios deixam de ser só intenção |
| Interações | O exemplo aponta para a interação por um id (`'oltp-queda'`) | O conteúdo fica separado do comportamento, que vem nas Fases 5 a 7 |

### Princípios verificados por `validar.ts`

| Princípio da missão | Regra verificável |
|---|---|
| 1. Conceito, analogia, exemplo | Na sessão, o primeiro bloco `definicao` vem antes do primeiro `exemplo`. Cada `analogia` vem depois da definição do seu conceito e antes do primeiro `exemplo` |
| 2. Afirmar antes de ressalvar | Blocos `cuidado` só aparecem na última parte da sessão |
| 2. Definição em uma frase | `definicao.frase` termina em ponto e não tem outro ponto final no meio |
| 7. Números ilustrativos sinalizados | Todo `exemplo` declara `ilustrativo: true` ou `false`, sem padrão |
| 8. Fonte rastreável | Blocos `definicao`, `comparacao`, `fluxo` e `exemplo` citam ao menos uma fonte. Toda fonte citada existe no registro. Toda fonte da web citada tem link |
| Quiz utilizável | Toda situação tem resposta certa válida e explicação não vazia |
| Ids | Os ids dos blocos são únicos na sessão |

## Contexto

- **Fontes da sessão 0:** o **desenho de arquitetura do time**, descrito em `fontes.md` (o arquivo deve ser salvo como `specs/assets/arquitetura.png`), o encontro de 06/10 (pelos temas registrados, já que o e-mail em si não está acessível) e o desenho de armazenamento. O mapa não é uma sequência linear: o armazenamento fica no centro, com AI + Gen AI + ML lendo e gravando nele, a aquisição e transformação aparece duas vezes (vindo das origens e sobre o próprio armazenamento) e governança e segurança envolvem tudo.
- **Fontes da sessão 1:** o encontro de 13/10 e o [Oracle Data Warehousing Concepts](https://docs.oracle.com/en/database/oracle/oracle-database/19/dwhsg/introduction-data-warehouse-concepts.html). As afirmações específicas do Oracle citam o trecho da documentação no campo `trecho` da fonte.
- **Fontes sem link (🔗 em `fontes.md`):** não podem ser citadas até terem link. Os testes barram isso.
- **Revisão técnica:** como o texto é novo, o instrutor revisa as sessões 0 e 1 antes do merge. É o único item da validação que depende de uma pessoa.
- **Tom:** português do Brasil, direto, frases curtas. Cada termo técnico é explicado na primeira vez que aparece. Siglas são escritas por extenso uma vez.
- **Caso contínuo:** vendas (ERP + CRM), decidido em 19/11/2026. Nada de matrícula ou escola.
- **Padrões a seguir:** [mission.md](../mission.md), [tech-stack.md](../tech-stack.md), [fontes.md](../fontes.md) e o código da Fase 0 (TypeScript estrito, Prettier, testes em `tests/unit/`).
