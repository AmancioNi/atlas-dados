# Missão

O **Atlas de Dados** existe para firmar a base de conhecimento da equipe sobre a **camada de armazenamento** de uma arquitetura de dados. Cobre por que a análise precisa de um armazenamento próprio, como os dados brutos chegam e são guardados, como evoluem entre áreas lógicas e como são modelados para o negócio.

O ponto de partida é concreto: os encontros "Conhecimento técnico AIDP" trataram, um a um, os temas da camada de armazenamento. Os novos estagiários perderam as primeiras sessões. O Atlas precisa deixá-los no mesmo ponto que o restante da equipe, sem depender de alguém repetir cada encontro.

> **Armazenar para transformar. Transformar para decidir.**
> — lema do desenho de armazenamento do time (`specs/assets/armazenamento-visual-v3.png`)

## O que o Atlas é

Um único projeto com **dois modos sobre o mesmo conteúdo**:

| Modo | Para quê | Como se usa |
|---|---|---|
| **Apresentação** | Conduzir uma sessão ao vivo | Slides 16:9, navegados pelo teclado, um conceito por slide |
| **Estudo** | Rever, aprofundar e consultar depois | Página de leitura com rolagem narrativa, exemplos interativos e aprofundamento |

O conteúdo é escrito uma vez e os dois modos o consomem. Uma correção feita no conteúdo aparece nos slides e no material de estudo.

## Os cadernos

A entrada do Atlas é uma **capa de fichário**: um título, um índice breve e dois cadernos para a pessoa escolher qual abrir (esboço em `specs/assets/esboco-telas.webp`).

| Caderno | O que reúne | Sessões |
|---|---|---|
| **1 — Fundacional** | A base: onde fica o armazenamento, o que são OLTP e OLAP, para que servem e o que resolvem | 0 e 1 |
| **2 — Camada de armazenamento** | O que acontece dentro do armazenamento: RAW e formatos, arquitetura medalhão, modelo canônico, DDD e modelagem dimensional | 2, 3 e 4 |

## A jornada

Cada sessão do Atlas corresponde a um encontro do time:

| Sessão | Caderno | Tema | Encontro |
|---|---|---|---|
| 0 | 1 | Onde fica o armazenamento (abertura curta) | 06/10 |
| 1 | 1 | OLTP × OLAP: por que a análise precisa de um lugar próprio | 13/10 |
| 2 | 2 | RAW, schemas e formatos: como o dado bruto é guardado | 20/10 |
| 3 | 2 | Áreas lógicas: staging, Bronze, Silver, modelo canônico, DDD e Gold | 27/10 |
| 4 | 2 | Modelagem dimensional: fatos, dimensões, hierarquias e grão | 03/11 |

## Para quem

- **Estagiários de dados**: iniciantes, que precisam entender o porquê antes do como. São o público principal.
- **Instrutor**: quem conduz as sessões. Precisa de slides que se sustentem ao vivo e de notas para não depender da memória.
- **Equipe**: quem já participou dos encontros e quer um lugar para consultar definições e exemplos.

## Princípios de conteúdo

Estes princípios vieram da avaliação das versões anteriores (v1 a v3). Elas foram consideradas confusas e rasas porque misturavam muitos assuntos por tela e explicavam mais o que o conceito não é do que o que ele é.

1. **Conceito, analogia, exemplo.** Cada sessão abre com definições diretas. Depois vem uma analogia do dia a dia, contada como história (o balcão da padaria para OLTP, a biblioteca para OLAP). Por último, os exemplos do caso de vendas mostram o conceito em ação. A analogia ajuda a lembrar, mas não substitui a definição.
2. **Afirmar antes de ressalvar.** A definição vem primeiro, em uma frase, sem ressalva. As nuances ficam num bloco "Cuidado com", no fim.
3. **Um conceito por tela.** Um slide, ou uma etapa da rolagem, carrega uma ideia principal.
4. **Um caso contínuo.** O mesmo exemplo atravessa todas as sessões: vendas, com pedidos e produtos vindos do ERP e clientes vindos do CRM, como no desenho do time. Isso inclui a sessão 4: os exemplos escolares do e-mail de 03/11 são adaptados para vendas. Os dados são fictícios e isso é sempre sinalizado.
5. **Interação que demonstra.** Toda interação faz o estagiário ver uma diferença que o texto sozinho não mostra. Nenhuma é decorativa.
6. **Efeito a serviço do conteúdo.** Os efeitos visuais (3D, parallax, text reveal) guiam a atenção e marcam transições. Nunca escondem texto nem atrasam a leitura.
7. **Precisão técnica.** As afirmações sobre bancos e formatos de dados são corretas e marcadas quando são específicas de um produto (Oracle, Spark, Iceberg). Números ilustrativos são sinalizados como tal.
8. **Fonte rastreável.** Toda afirmação técnica pode ser ligada a uma fonte de [`fontes.md`](fontes.md). A sequência e o escopo das sessões seguem os encontros do time.
9. **Nomes como referência.** Bronze, Silver e Gold são nomes de referência para áreas lógicas, não nomes universais. Não exigem serviços nem cópias físicas separadas.
10. **Caderno 2 em blocos menores.** É a parte mais complexa (medalhão, canônico, DDD). O texto vem em blocos curtos e cada ideia tem uma visualização gráfica que a ilustra.

## Como saber que deu certo

- **Sessão 0:** o estagiário aponta onde o armazenamento fica no mapa, entre a aquisição e o acesso.
- **Sessão 1:** explica a diferença entre OLTP e OLAP e por que a análise ganha um armazenamento próprio.
- **Sessão 2:** explica a diferença entre schema-on-write e schema-on-read e por que guardar o dado bruto.
- **Sessão 3:** diz, para um dado do caso de vendas, em que área ele fica, qual regra de qualidade se aplica e quem o consome. Explica por que o "cliente" do ERP e o do CRM pertencem a contextos diferentes (DDD) e como o modelo canônico os concilia.
- **Sessão 4:** declara o grão de uma tabela fato e separa fatos de dimensões.
- O estagiário acerta pelo menos 80% do teste de cada sessão.
- O instrutor conduz cada sessão só com o modo apresentação.
- Um estagiário que faltou consegue estudar a sessão sozinho no modo estudo.

## Fora do escopo

- Outras camadas da arquitetura em profundidade (origens, aquisição e transformação, acesso e disponibilização, AI + Gen AI + ML, segurança e governança). Aparecem só na abertura, para situar o armazenamento.
- Configuração e operação de ferramentas (instalar Spark, criar clusters, tunar Iceberg).
- Login, contas ou acompanhamento centralizado do progresso de cada estagiário.
- Publicação na internet. O Atlas roda localmente.

## Em aberto

- Duração-alvo das sessões ao vivo (sugestão: 10 minutos para a sessão 0 e 30 a 45 para as demais).
- Se o modo estudo deve guardar o progresso do estagiário no navegador.
