# Fase 4 — Sessão 0: onde fica o armazenamento · Requisitos

Fase 4 do [roadmap](../roadmap.md). Completa a **sessão 0** nos dois modos e cria o **mapa da arquitetura**, o componente que situa o armazenamento e acompanha o estagiário pelo Atlas: na capa, como índice da jornada, e em cada sessão, com o marcador "você está aqui".

É também a primeira sessão com o **modo estudo de verdade**: os blocos deixam de ser só uma lista de partes e passam a aparecer inteiros, com fontes, aprofundamento, o exemplo interativo e o teste.

Branch: `phase-4-sessao-0`.

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Mapa da arquitetura | `src/components/mapa.ts` | SVG próprio no arranjo do desenho do time, com destaque, etapas acesas e marcadores |
| Lugar de cada sessão no mapa | `src/content/cadernos.ts` | Onde cada sessão da jornada acontece no mapa |
| Conteúdo novo da sessão 0 | `src/content/sessao-0.ts` | Zoom no armazenamento (o que entra e o que sai) e a jornada das próximas sessões |
| Bloco `jornada` | `src/content/types.ts`, `validar.ts`, `gerar-revisao.mjs` | O mapa com as sessões marcadas |
| Passos no deck | `src/modes/apresentacao/` | Um slide pode ter passos: a seta revela o próximo passo antes de ir ao próximo slide |
| Exemplo "o caminho de um pedido" | os dois modos | O pedido acende as etapas do mapa uma a uma, com a explicação de cada etapa |
| Quiz | os dois modos | Uma situação por passo na apresentação; alternativas com correção na hora no estudo |
| Modo estudo | `src/modes/estudo/` | Página de leitura com todos os blocos, fontes e aprofundamento |
| Capa | `src/modes/capa.ts` | O mapa da jornada abaixo dos fichários, no lugar do índice breve em texto |
| "Você está aqui" | estudo e slide de título | Mapa pequeno com o lugar da sessão |
| Testes | `tests/unit/`, `tests/e2e/` | Mapa, passos, blocos do estudo, exemplo, quiz, capa |

### O mapa

Desenho próprio em SVG, no arranjo de `specs/assets/arquitetura.png` (ver [fontes.md](../fontes.md)):

- **Origens** numa coluna à esquerda.
- **Aquisição e Transformação** numa coluna ao lado das origens e numa faixa por cima do armazenamento (a mesma responsabilidade em dois momentos).
- **Armazenamento** no centro, maior que os outros blocos.
- **AI + Gen AI + ML** numa faixa logo abaixo do armazenamento, com seta nos dois sentidos.
- **Acesso e Disponibilização de Dados** numa coluna à direita.
- **Governança (Orquestração, Catálogos)** numa faixa embaixo de tudo, e **Segurança** envolvendo o conjunto (faixa em cima e coluna à direita).

Opções do componente:

| Opção | Para quê |
|---|---|
| `destaque` | Uma etapa em evidência (o armazenamento, na sessão 0) |
| `acesas` | Etapas acesas em ordem, para o exemplo do pedido |
| `jornada` | As sessões 1 a 4 marcadas onde acontecem, como links quando a sessão está disponível |
| `aqui` | O marcador "você está aqui" de uma sessão |
| `tamanho` | `grande` (blocos de conteúdo) ou `pequeno` (capa, "você está aqui") |

O texto do mapa vem do conteúdo (rótulos das etapas do bloco `fluxo` da sessão 0); o arranjo é do componente. O SVG tem `role="img"` e um nome acessível que descreve o mapa; os blocos que o usam também mostram o conteúdo em texto (lista de etapas, explicações).

### O lugar de cada sessão no mapa

| Sessão | Onde | Rótulo |
|---|---|---|
| 0 | O mapa inteiro, com o armazenamento destacado | Onde fica o armazenamento |
| 1 | A passagem das origens para o armazenamento | Por que a análise ganha um lugar próprio |
| 2 | A entrada do armazenamento | O dado bruto (RAW) |
| 3 | O meio do armazenamento | As áreas lógicas |
| 4 | A saída do armazenamento, para o consumo | A modelagem para o negócio |

### Conteúdo novo da sessão 0

A ordem das partes passa a ser: Conceitos → **O armazenamento de perto** → Exemplo → Teste → Encerramento.

- **Zoom no armazenamento** (bloco `contraste`, na parte nova): "O que entra" (pedidos e produtos do ERP, clientes do CRM, previsões gravadas pelos modelos) × "O que sai" (painéis e relatórios, dados para outras aplicações, histórico para os modelos). Fonte: desenho de arquitetura e encontro de 06/10.
- **A jornada** (bloco `jornada`, logo depois): o mapa com as sessões 1 a 4 marcadas, e uma frase por sessão.

### Passos no deck

- Um slide pode declarar `passos`. A seta para a frente (e Espaço, PageDown, toque) revela o próximo passo; só depois do último passo vai para o próximo slide. A seta para trás desfaz um passo.
- Ao voltar de um slide seguinte, o slide com passos aparece completo (todos os passos revelados).
- O endereço guarda o passo: `#12.3` é o terceiro passo do slide 12. `#12` é o slide 12 sem passos revelados.
- A janela do apresentador acompanha os passos e mostra "passo X de Y".
- Com movimento reduzido nada muda: os passos não têm animação.

### O exemplo "o caminho de um pedido pelo mapa"

| Modo | Como |
|---|---|
| Apresentação | Um slide com 5 passos. Cada passo acende a próxima etapa no mapa (as anteriores continuam acesas, mais suaves) e mostra a explicação dela |
| Estudo | O mesmo mapa com os botões "Etapa anterior", "Próxima etapa" e "Recomeçar". A explicação fica numa região `aria-live` |

Os ids do caso de vendas (PED-0001, E-101, C-01, P02) aparecem como no conteúdo.

### O quiz "Em que bloco isso acontece?"

| Modo | Como |
|---|---|
| Apresentação | Um slide com 10 passos: para cada situação, um passo mostra a situação (a turma responde em voz alta) e o seguinte revela a resposta e a explicação |
| Estudo | Cada situação com as 5 alternativas como botões. Ao escolher, aparece "Certo" ou "Não é esse", a resposta certa e a explicação. No fim, "Você acertou X de 5" e o botão "Refazer". Nada é guardado |

O resultado não depende só de cor: há texto e ícone.

### O modo estudo

Página de leitura, uma coluna, com:

- cabeçalho da sessão e o "você está aqui";
- cada parte com seu título e os blocos inteiros: definição (com características, detalhes e exemplos), contraste, fluxo (com o mapa), jornada, exemplo, quiz, para levar e cuidado com;
- o **aprofundamento** de cada bloco, abaixo do bloco;
- a **fonte** de cada bloco, numa linha discreta ("Fonte: Desenho de arquitetura do time");
- no fim, links para o modo apresentação, a próxima sessão e o caderno.

As notas do apresentador não aparecem no estudo.

**Sessão 1 no modo estudo:** já usa os mesmos componentes. Os tipos que só ela tem (`comparacao`, `analogia`) ganham uma versão de leitura simples, e os exemplos dela mostram os cenários em texto, com o aviso de que a interação chega nas Fases 6 e 7. Assim a sessão 1 não fica com uma página pior do que a de hoje.

### Não inclui

- Rolagem narrativa, parallax e text reveal no modo estudo (Fase 8)
- O mapa se desenhando com a rolagem (Fase 8)
- As interações dos exemplos da sessão 1 (Fases 6 e 7)
- Guardar o resultado do quiz

## Decisões

| Decisão | Escolha | Por quê |
|---|---|---|
| Mapa na capa | **Abaixo dos fichários**, no lugar do índice breve em texto | Escolha da entrevista de 23/11/2026. Os fichários continuam sendo a primeira coisa; o mapa mostra onde cada sessão acontece |
| Exemplo na apresentação | **A seta avança a etapa** (passos) | Escolha da entrevista. Mantém o exemplo num slide só ("um conceito por tela") e o ritmo na mão de quem apresenta |
| Quiz | **Uma situação por passo** na apresentação; alternativas com correção no estudo | Escolha da entrevista. A turma pensa antes de ver a resposta |
| Passos | Atributos `data-de` e `data-ate` nos elementos do slide; o deck guarda o passo atual | Um mecanismo só para o exemplo, o quiz e as sessões seguintes |
| Mapa | SVG próprio, montado por código, cores dos tokens | Escala sem perder qualidade, projeta bem, muda de estado sem imagem nova |
| Sessão 0 é só a abertura | Os blocos que não são do armazenamento ficam rasos | [Missão](../mission.md), "Fora do escopo": as outras camadas aparecem só para situar o armazenamento |

Sem dependências novas.

## Contexto

- **Encontro de 06/10** e **desenho de arquitetura do time** (`specs/assets/arquitetura.png`): o mapa e o armazenamento circulado no centro.
- **Sessão 0 dura cerca de 10 minutos:** o deck fica curto (cerca de 15 slides). O conteúdo novo não pode alongar a sessão: um slide para o zoom, um para a jornada.
- **Como saber que deu certo** ([missão](../mission.md)): o estagiário aponta onde o armazenamento fica no mapa, entre a aquisição e o acesso.
- **Acessibilidade:** o mapa tem nome acessível; os passos e as respostas do quiz são anunciados; tudo funciona pelo teclado; o resultado do quiz não depende só de cor.
- **Padrões a seguir:** [mission.md](../mission.md), [tech-stack.md](../tech-stack.md), o código das Fases 2 e 3 e as regras de `validar.ts`.
