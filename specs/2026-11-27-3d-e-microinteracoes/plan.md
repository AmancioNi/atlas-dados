# Fase 9 — 3D e microinterações · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-9-3d-e-microinteracoes`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Base 3D compartilhada
1.1. Extrair de `src/effects/fichario-3d.ts` o que é comum: carregar o three.js, criar o renderizador, ler as cores dos tokens, pausar fora da tela, descartar tudo.
1.2. Função `podeRodar3d()` (WebGL e movimento não reduzido) e o contrato de uma cena: montar, ir para um passo, descartar.
1.3. O fichário da capa passa a usar a base, sem mudar o que se vê.
1.4. Testes unitários da decisão "3D ou alternativa" e do descarte.
1.5. Commit: "Extrai a base 3D compartilhada".

## 2. Protótipo das cenas
2.1. Protótipo da abertura (caderno se abrindo) e do banco que vira wireframe, em `node_modules/.prototipos/`.
2.2. Quadros da animação (início, meio, fim) e um GIF curto de cada uma, na pasta do usuário.
2.3. **Aprovação antes de integrar**: ajustar até o "sim".

## 3. Cena de abertura na lição
3.1. Cena do caderno na mesa, com a capa do Atlas e o número da sessão; a abertura termina no enquadramento do palco plano.
3.2. Integração com o motor da lição: o passo 1 anima, passos posteriores abrem prontos, voltar repete.
3.3. Alternativa estática e modo projetar nos dois tamanhos.
3.4. Commit: "Abre cada sessão com o caderno 3D".

## 4. Banco que vira wireframe
4.1. Cena do banco OLTP: desmontar em arestas, reorganizar, preencher como armazenamento analítico.
4.2. Integração com o passo da carga em `por-que-separar`; alternativa com os dois desenhos planos.
4.3. Commit: "Transforma o banco da operação no armazenamento analítico".

## 5. Cursor e microinterações
5.1. Cursor de lápis (`pointer: fine`), com a ponta nos links e o cursor do sistema nos campos.
5.2. Ponteiro laser no modo projetar, com rastro curto e sumindo parado.
5.3. Microinterações em CSS: botões, abas, post-its, fichas do "Experimente", carimbo do quiz.
5.4. Movimento reduzido: nada anima.
5.5. Commit: "Adiciona o cursor e as microinterações".

## 6. Desempenho e testes de ponta a ponta
6.1. `scripts/medir-quadros.mjs`: abre cada cena 3D e mede os quadros por segundo.
6.2. E2E: cena de abertura e wireframe com e sem WebGL, com movimento reduzido, só com o teclado, canvas descartado ao sair, projetar sem transbordar, 375 px, nenhum erro no console.
6.3. Commit: "Testa o 3D e as microinterações".

## 7. Fechamento
7.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
7.2. Marcar a Fase 9 como concluída no [roadmap](../roadmap.md).
7.3. Commit: "Conclui a Fase 9" e merge de `phase-9-3d-e-microinteracoes` em `main`.

## Desvios registrados

- **2.2, vídeos em vez de GIF**: o ambiente não tem ferramenta para montar GIF; a animação foi entregue em vídeos `.webm` curtos (e uma folha de quadros), aprovados em 30/11/2026.
- **2 e 3, módulos das cenas escritos no protótipo**: `abertura.ts` e `wireframe.ts` nasceram no grupo 2 e entram nos commits dos grupos 3 e 4.
- **3.1, página copiada do palco**: em vez de redesenhar o palco, a página 3D copia o palco plano medido na hora (fundo, quadriculado, cartão inclinado, fita, legenda e mapa). O mapa vira imagem com as fontes do site embutidas, para a troca para o palco plano não mudar as letras.
- **3.2, espera ao carregar**: enquanto o three.js carrega no passo 1, o palco plano fica escondido; se passar de 2,5 s, ele aparece e a cena entra já terminada. Se o palco muda de largura (projetar, girar o celular), a cena é remontada no tamanho novo, sem animar.
- **4.2, passo novo da carga**: a lição `por-que-separar` não tinha um passo só para a carga nem os dois desenhos planos. Ganhou o passo 2, "A carga muda a forma dos dados" (campo `transformacao` do fluxo), com o banco e o cubo desenhados planos lado a lado; os motivos passaram para os passos 3 a 5. Com 3D, a cena cobre a caixa dos desenhos e só ela.
- **3 e 4, `cena3d` com passo**: a lição diz qual passo anima (`{ passo, montar }`), para o palco plano só esperar escondido nesse passo enquanto a cena carrega.
- **6.1, medição com a placa de vídeo**: no WSL, o Chromium desenha na CPU (llvmpipe, cerca de 45 fps). O script ganhou `--canal=chrome` para rodar no Windows com o Chrome instalado; lá, em 30/11/2026, numa Intel Arc a 1280 × 800: abertura 60,0 fps e wireframe 59,2 fps de média.
- **6.2, three.js na capa**: a capa baixa o three.js desde a Fase 8, para os fichários 3D. O teste confere o que é desta fase: o caderno e as lições sem cena 3D não o baixam.
