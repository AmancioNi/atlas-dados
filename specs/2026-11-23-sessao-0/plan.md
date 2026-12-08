# Fase 4 — Sessão 0: onde fica o armazenamento · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-4-sessao-0`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Mapa da arquitetura
1.1. Criar `src/components/mapa.ts` e `mapa.css`: `mapaDaArquitetura(etapas, opcoes)` devolve o SVG no arranjo do desenho, com `destaque`, `acesas`, `jornada`, `aqui` e `tamanho`.
1.2. Acrescentar a `SessaoDaJornada` o lugar de cada sessão no mapa (tabela de [requirements.md](requirements.md)).
1.3. Criar `tests/unit/mapa.test.ts`: todas as etapas do fluxo da sessão 0 têm lugar no arranjo; nome acessível; destaque, etapas acesas, marcador e links da jornada (só para sessões disponíveis).
1.4. Commit: "Cria o mapa da arquitetura".

## 2. Conteúdo novo da sessão 0
2.1. Tipo `Jornada` em `types.ts`, regra em `validar.ts` (precisa de fonte, como o fluxo) e renderização em `scripts/gerar-revisao.mjs`.
2.2. Parte "O armazenamento de perto" com o contraste "O que entra" × "O que sai" e o bloco `jornada`.
2.3. Atualizar os testes da sessão 0 e de `validar`.
2.4. Commit: "Acrescenta o zoom no armazenamento e a jornada à sessão 0".

## 3. Passos no deck
3.1. `deck.ts`: estado com slide e passo; `proximo` e `anterior` passam pelos passos; voltar de um slide seguinte mostra o anterior completo; hash `#N.P`.
3.2. `Slide.passos` e o atributo `data-passo` no slide; CSS que mostra os elementos com `data-de`/`data-ate` conforme o passo.
3.3. Janela do apresentador e sincronização com o passo.
3.4. Testes unitários do deck com passos e do hash.
3.5. Commit: "Acrescenta passos aos slides".

## 4. Slides da sessão 0
4.1. Fluxo, jornada e contraste com o mapa: slide do mapa com o armazenamento destacado; slide da jornada.
4.2. Exemplo `mapa-caminho` com 5 passos.
4.3. Quiz com 2 passos por situação.
4.4. Mapa pequeno com "você está aqui" no slide de título.
4.5. Conferir que nenhum slide transborda.
4.6. Commit: "Monta os slides da sessão 0".

## 5. Modo estudo
5.1. Criar `src/modes/estudo/blocos.ts`: a versão de leitura de cada tipo de bloco, com aprofundamento e fonte.
5.2. Reescrever `src/modes/estudo/pagina.ts`: cabeçalho, "você está aqui", partes com os blocos e navegação do fim.
5.3. Exemplo interativo (`mapa-caminho`) com os botões e a região `aria-live`; exemplos ainda sem interação mostram os cenários em texto.
5.4. Quiz interativo com correção e placar.
5.5. Commit: "Monta o modo estudo".

## 6. Capa
6.1. Trocar o índice breve pelo mapa da jornada abaixo dos fichários, com a lista das sessões como legenda (links para as disponíveis).
6.2. Ajustar `casca.spec.ts`.
6.3. Commit: "Põe o mapa da jornada na capa".

## 7. Testes de ponta a ponta
7.1. Criar `tests/e2e/sessao-0.spec.ts`:
   - o estudo mostra todas as partes e blocos, com fontes e aprofundamento, sem notas do apresentador;
   - o exemplo avança, volta e recomeça pelos botões, e a explicação muda;
   - o quiz corrige cada resposta e mostra o placar; "Refazer" limpa;
   - no deck, a seta passa pelos 5 passos do exemplo antes do próximo slide; voltar mostra o slide completo; `#N.P` abre no passo;
   - o quiz no deck revela a resposta no passo certo;
   - a janela do apresentador acompanha os passos;
   - a capa mostra o mapa e os links das sessões disponíveis;
   - sem rolagem horizontal em 375 px; nenhum erro no console.
7.2. Commit: "Testa a sessão 0".

## 8. Fechamento
8.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
8.2. Marcar a Fase 4 como concluída no [roadmap](../roadmap.md).
8.3. Commit: "Conclui a Fase 4" e merge de `phase-4-sessao-0` em `main`.

## Desvios registrados

- Os grupos 3 (passos) e 4 (slides da sessão 0) foram feitos num commit só: a janela do apresentador e o teste de "nenhum slide transborda" precisavam dos dois juntos. Os grupos 6 (capa) e 7 (testes) também.
- O "você está aqui" da sessão 0 fica no armazenamento, e não no canto do mapa: a pergunta da sessão é "onde fica o armazenamento?". Na jornada, a marca da sessão 0 continua no canto (o mapa inteiro).
- Os slides do mapa e da jornada mostram o mapa sem links (um link dentro de uma miniatura da visão geral viraria texto e quebraria o SVG). Os links ficam no modo estudo e na capa.
- A parte nova da sessão 0 usa o tipo de parte `contexto`, criado para ela.
- O teste do glitch da capa espera 1 s antes de conferir que ele terminou: com a capa mais pesada (o mapa), o glitch às vezes terminava antes de o teste ver o começo.
- O JavaScript inicial passou de 15 KB para 25 KB gzip (mapa, modo estudo e interações), ainda abaixo do limite de 200 KB.
