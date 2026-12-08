# Fase 12 — Sessão 3: as áreas lógicas · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-12-sessao-3-areas-logicas`. Cada grupo termina com `bash scripts/verificar.sh` passando e um commit.

## 1. Fontes
1.1. Registrar o encontro de 27/10 e as fontes do medalhão (Oracle AI Data Platform e Databricks) em `src/content/fontes.ts` e `specs/fontes.md`, com os trechos de [requirements.md](requirements.md).
1.2. Em `specs/fontes.md`, acrescentar a Sessão 3 ao uso dos conceitos de DW da Oracle, com os trechos de Staging, ODS, EDW e data mart.
1.3. Commit: "Registra as fontes da sessão 3".

## 2. Conteúdo da sessão 3
2.1. `src/content/sessao-3.ts`: as partes e os blocos de [requirements.md](requirements.md), com notas, fontes e trechos, e a nota `continua`.
2.2. A sessão 3 em `JORNADA`, com `conteudo`.
2.3. Testes unitários da sessão 3, como os da sessão 2:
- as fontes estão registradas;
- os ids são únicos;
- a ordem é definição → analogia → exemplos;
- as referências ao caso existem;
- as quatro características do cartão aparecem nas três áreas.
2.4. Commit: "Escreve a primeira metade da sessão 3".

## 3. Lições da sessão 3
3.1. Conferir os palcos dos blocos que não são exemplos e ajustar o que não couber. São quatro definições, então o resumo pode precisar de espaço para mais itens.
3.2. Testes unitários: toda lição da sessão 3 tem passos e palco.
3.3. Commit: "Leva a sessão 3 para a lição".

## 4. Lógica das áreas
4.1. `src/lib/simulacao/areas.ts` com `naBronze`, `naSilver` (conciliação pelo documento e pedidos separados), `naGold` (vendas por mês e região) e `reconcilia`.
4.2. Testes unitários:
- O PED-0004 é associado ao C-04.
- O PED-0006 e o pedido sem ID ficam separados.
- Fevereiro no Centro-Oeste soma R$ 1.280.
- O total da Gold é igual ao da Silver válida.
4.3. Commit: "Calcula o pedido em cada área".

## 5. Mockup da cena
5.1. Capturas da cena em código nos passos 2 a 6, em 1280 × 720 e em 375 px, na pasta do usuário, como nas Fases 10 e 11.
5.2. **Aprovação antes de fechar a cena**: ajustar até o "sim".

## 6. A cena narrada
6.1. A cena com as fontes, as três áreas, a bancada pontilhada da Staging, o consumo e o cartão de cada área.
6.2. Roteiro dos 5 passos e o "Experimente" (a área escolhida mostra o pedido guardado e o cartão).
6.3. Testes unitários:
- as frases são iguais aos cenários;
- os valores vêm de `areas.ts`;
- o cartão tem o mesmo texto das definições.
6.4. Commit: "Narra o pedido pelas áreas".

## 7. Testes de ponta a ponta
7.1. `tests/e2e/sessao-3.spec.ts` cobre:
- a sessão 3 de ponta a ponta;
- a cena (estado final de cada passo e o "Experimente" com o teclado);
- a nota "continua".
7.2. Capa e sumário: a sessão 3 tem link e a nota "continua"; a sessão 4 continua "em breve".
7.3. Conferências gerais:
- o modo projetar não transborda em 1280 × 720 e 1920 × 1080;
- não há rolagem horizontal em 375 px;
- tudo funciona só com o teclado;
- o movimento reduzido é respeitado;
- nenhum erro no console.
7.4. Commit: "Testa a primeira metade da sessão 3".

## 8. Fechamento
8.1. Rodar a validação de [validation.md](validation.md), incluindo os itens manuais.
8.2. Marcar a Fase 12 como concluída no [roadmap](../roadmap.md).
8.3. Commit "Conclui a Fase 12" e merge de `phase-12-sessao-3-areas-logicas` em `main`.

## Desvios registrados

- **Fontes conferidas em 07/12/2026.** São três: About Medallion Architecture (Oracle AI Data Platform, sem número de versão na página), What is the medallion lakehouse architecture? (Databricks) e as seções 1.1 e 1.4 de Data Warehousing Concepts (Oracle Database 19c), que já estava registrada. A página da Oracle não fala em staging nem em agregados, então a Staging cita só os conceitos de DW, e a Gold "agregada" cita a Databricks.
- **O termo das definições é Bronze, Silver e Gold.** O nome descritivo do desenho (Raw / Entrada, tratados e integrados, prontos para o negócio) entra entre parênteses, na frase da definição. Assim o termo do bloco é curto, e a analogia tem um conceito para citar.
- **A analogia ancora na Staging.** A cozinha cobre as quatro definições, mas `conceito` precisa ser o termo de uma delas. O conceito é "Staging", a última, e `rotulo` mostra "Bronze, Silver, Gold e Staging", como no guarda-móveis da Fase 11.
- **A exportação do CRM foi criada na lógica.** O caso só registra os lotes do ERP. Para a Bronze mostrar o cliente com origem, lote e data de ingestão, `areas.ts` tem `EXPORTACAO_DO_CRM` (`clientes_2026-03-31.csv`, lote 1, 01/04/2026 03:05), sem mudar o caso.
- **O motivo da separação é curto.** Na Silver, os separados aparecem como "data inválida" e "sem ID", sem a data entre parênteses, para caber no cartão da área.
- **As áreas são peças em HTML, e o desenho só tem setas.** Como nas cenas da Fase 11: no celular, as áreas viram blocos empilhados, e o SVG sai do fluxo. A seta para o painel só aparece no passo do painel.
- **O cartão e o painel ocupam a mesma faixa.** O cartão da área fica aberto da Bronze à Gold, e o painel o substitui no último passo. Assim os dois cabem em 1280 × 720.
- **No "Experimente", a mensagem fica só para leitor de tela.** O texto repetia o cartão e fazia o palco transbordar em 1280 × 720. Ele continua no aviso `aria-live`, e os botões mostram só o nome da área.
- **Alternativas do quiz quebram linha.** Com as quatro áreas, os post-its das alternativas passavam de 375 px. Agora eles quebram linha, em todas as sessões.
- **Um tipo de pacote novo:** total agregado, para a soma que vai da Silver à Gold.
- **O mockup foi a própria cena.** Como nas Fases 10 e 11, as capturas (`mockup-s3-*.png`, na pasta do usuário) serviram de mockup. Aprovado em 07/12/2026.
- **Testes antigos atualizados.** A capa agora tem 4 sessões com link, o caderno 2 tem só a sessão 4 em breve, e a página "em preparação" usa a sessão 4. O mapa da capa tem 4 links, e os testes unitários de cadernos e do mapa contam a sessão 3.
