# Fase 7 — Modo lição: motor e sessão 1 · Requisitos

Fase 7 do [roadmap](../roadmap.md). Cria o **modo lição** e leva a **sessão 1 inteira** para ele. A lição passa a ser o único lugar do conteúdo da sessão 1: o modo estudo (leitura corrida) e o deck dão lugar a ela.

A lição junta, numa tela, um **palco** (o diagrama ou a cena do passo) e uma **folha de caderno** (o texto do passo), com **abas de fichário** para os passos. Nos exemplos, uma **animação narrada** conta o que acontece: os pacotes andam pelas setas e, quando chegam, o estado muda.

A direção visual vem do protótipo aprovado em 27/11/2026 (`mockup-modo-licao-v2.png` e o protótipo animado da transação). Ele foi inspirado no formato de "explicação explorável" e redesenhado com a identidade do Atlas (caderno, fichário, letra à mão), para não lembrar nenhum site de referência.

Branch: `phase-7-modo-licao`.

## Decisões da entrevista (27/11/2026)

| Pergunta | Decisão |
|---|---|
| Onde fica o modo lição? | **No lugar do estudo.** A leitura corrida sai, e todo o conteúdo passa a morar na lição. |
| E a apresentação em sala? | **Lição com modo projetar.** Um só modo: a lição ganha "projetar" (tela cheia, letra grande, notas do apresentador à parte). O deck sai. |
| Como dividir o trabalho? | **Duas fases.** Fase 7: o motor da lição e a sessão 1 inteira. Fase 8: a sessão 0, a remoção do estudo e do deck antigos e o redesign do resto do site. |
| Como aparecem os blocos que não são exemplos? | **Cada um com o seu palco.** Todo bloco vira passos com algo acontecendo no palco. Só os exemplos têm pacotes andando. |

## Escopo

### Inclui

| Item | Onde | Detalhe |
|---|---|---|
| Rota e motor da lição | `src/modes/licao/` | `/sessao-N/licao`, uma lição por bloco, passos, endereço, teclado, pausa e "de novo" |
| Estética de caderno | `src/modes/licao/licao.css` | Palco quadriculado, folha pautada com margem e furos, abas de fichário, post-its, ficha pautada, fita |
| Palco por tipo de bloco | `src/modes/licao/palcos/` | Definição, contraste, comparação, fluxo, analogia, quiz e encerramento |
| Exemplos narrados | `src/modes/licao/palcos/exemplos.ts` | Os 6 exemplos da sessão 1, com roteiro, pacotes e estado vindos de `src/lib/simulacao/` |
| "Experimente" | último passo de cada exemplo | A exploração livre da Fase 6 (a ordem da loja e do site, derrubar o servidor, o volume) |
| Modo projetar | `src/modes/licao/` | Tela cheia e letra grande, com as notas e o próximo passo na janela do apresentador |
| Sessão 1 migrada | rotas e caderno | `/sessao-1/estudo` e `/sessao-1/apresentacao` levam à lição; o caderno aponta para a lição |
| Testes | `tests/unit/`, `tests/e2e/` | Roteiros, motor, palcos, projetar, redirecionamentos, celular e movimento reduzido |

### Não inclui

- Sessão 0: continua no estudo e no deck atuais até a Fase 8.
- Remover o código do estudo e do deck: na Fase 8, quando nenhuma sessão os usar.
- Redesign da capa e da página do caderno: Fase 8.
- Conteúdo novo: os blocos, os textos e as notas da sessão 1 continuam os mesmos. Muda como aparecem.
- Ilustrações isométricas ou 3D.

## Estrutura

- **Sessão:** as lições em ordem, agrupadas pelas partes da sessão (Conceitos, Comparação, Analogias, Exemplos, Teste, Encerramento).
- **Lição:** um bloco do conteúdo. Abre com uma **lição de abertura** (título, objetivos e o mapa "você está aqui").
- **Passo:** um momento da lição. Cada passo tem as frases da folha e o que o palco mostra.
- **Endereço:** `/sessao-1/licao#<id-do-bloco>.<passo>`, por exemplo `#transacao-do-pedido.2`. Sem passo, abre no 1.
- **Índice da sessão:** um botão "índice" abre a lista de lições por parte, com a atual marcada, e leva a qualquer uma.

## A tela

| Área | O que tem |
|---|---|
| Cabeçalho | Logo, trilha, parte e "lição N de M", título na letra à mão, enunciado e tempo estimado escrito à mão |
| Palco (esquerda) | Papel quadriculado com a cena do passo; "↻ de novo" e "pausar" escritos no papel |
| Folha (direita) | Pauta, margem vermelha e furos; "Passo N de M", título do passo, frases, anotação na margem, pergunta para a turma, "voltar" e "próximo passo", atalhos |
| Abas | Uma aba de fichário por passo, na borda da folha; a atual destacada, as vistas com ✓ |
| Rodapé da folha | "depois desta:" e o nome da próxima lição |

No celular (até 768 px): o palco fica em cima, a folha embaixo, e as abas viram uma fileira horizontal acima da folha.

## Animação narrada

- Cada passo tem um **roteiro**: uma lista de momentos. Cada momento marca uma frase da folha e pode mover um pacote por uma seta. Quando o pacote chega, o estado do palco muda (post-it, ficha, carimbo).
- Enquanto um momento acontece, a frase que o explica fica destacada; as já vistas ficam escuras, e as próximas, suaves.
- **Pacotes:** bolinhas com um rótulo escrito à mão (`INSERT`, `SELECT`, `32`), numa cor por tipo (pedido, comando sem `COMMIT`, leitura, desfazer). A legenda das cores aparece no palco.
- **Controles:** "pausar" congela no meio, e "de novo" (R) repete o passo. Trocar de passo interrompe o roteiro anterior.
- **Movimento reduzido:** o passo abre direto no estado final, com todas as frases visíveis e nenhuma animação.
- O estado de cada exemplo vem de `src/lib/simulacao/`, a mesma lógica testada na Fase 6. O roteiro não inventa números.

## Palco por tipo de bloco

| Bloco | Passos e palco |
|---|---|
| Abertura | O título e os objetivos escritos um por passo; o mapa da arquitetura com a etapa da sessão acesa |
| Definição | O termo escrito à mão no palco (com a sigla expandida); um post-it por característica, um por passo; os exemplos no fim |
| Contraste | Duas colunas no papel; um item de cada lado por passo; a conclusão no fim |
| Comparação | A tabela desenhada no quadriculado, uma linha por passo, sem a tabela pular; a conclusão no fim |
| Fluxo (por que separar) | As etapas; um motivo por passo; no fim, o mapa com o trecho aceso |
| Analogia | A história na folha; no palco, um cartão por correspondência ("na história" ↔ "no conceito"), ligados por uma linha à mão, um por passo |
| Exemplo | A animação narrada (veja abaixo) e, no último passo, "Experimente" |
| Quiz e exercício | Uma situação por passo, num cartão no palco; as alternativas na folha; ao responder, um carimbo "certo" ou "não é esse" e a explicação; o placar no último passo |
| Para levar e Cuidado com | Os itens escritos à mão no palco, um por passo; no fim, a chamada para a sessão 2 |

## Os exemplos narrados

Os roteiros seguem o protótipo aprovado. Os números vêm da simulação.

| Exemplo | Passos |
|---|---|
| Transação do pedido | O pedido chega → antes do `COMMIT` (`INSERT` e `UPDATE` chegam; os outros perguntam e recebem 32) → depois do `COMMIT` (os outros recebem 31) → `ROLLBACK` (desfeito; volta a 32) → experimente |
| Queda no meio | O `INSERT` chega → cada comando confirmado sozinho: cai, volta inconsistente → numa transação: cai, nada aconteceu → experimente |
| Última webcam | Ler e depois gravar, com 4 pacotes alternando loja e site até o estoque −1 → gravar com condição: o site espera o bloqueio e termina em 0 → experimente (a ordem livre) |
| Duas consultas | A consulta do vendedor acende 1 linha da tabela → a da diretoria percorre as 12 → experimente |
| Volume | Um volume por passo, com as barras crescendo e o aviso de números ilustrativos → experimente |
| Black Friday | Sem relatório → relatório no ERP (os pedidos ficam lentos) → relatório no Data Warehouse → experimente |

Os exemplos com `ilustrativo: true` mantêm o selo "Números ilustrativos" no título e o aviso abaixo dos números.

## Modo projetar

- Botão "projetar" e a tecla F: a lição ocupa a tela inteira, sem o cabeçalho do site, com letra maior para ler do fundo da sala.
- A janela do apresentador (tecla P) mostra a lição e o passo atuais, as notas do bloco e o próximo passo, sincronizada com a lição, como na Fase 3.
- As notas do apresentador não aparecem na tela projetada.
- Nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo.

## Requisitos gerais

- Tudo funciona só com o teclado: ← → para os passos, Page Up e Page Down para as lições, R para "de novo", Espaço para pausar, F para projetar, P para a janela do apresentador.
- Cada passo anuncia a frase atual numa região `aria-live`. O palco tem equivalente em texto: post-its, cartões e fichas são texto, não imagem.
- Sem rolagem horizontal em 375 px.
- Nenhum erro no console.
- Os roteiros são dados testáveis, separados do desenho. Os testes conferem que o estado final de cada passo bate com a simulação e com os títulos dos cenários do conteúdo.
- O protótipo fora do repositório (`node_modules/.prototipos/`) é só referência e não é commitado.
