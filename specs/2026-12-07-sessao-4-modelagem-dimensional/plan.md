# Fase 14 — Sessão 4: modelagem dimensional · Plano

Os comandos rodam no terminal do WSL, em `atlas-dados/`, na branch `phase-14-sessao-4-modelagem-dimensional`. Cada grupo termina com `bash scripts/verificar.sh` passando e com um commit.

## 1. Fontes
1.1. Registrar em `src/content/fontes.ts` e em `specs/fontes.md`:
- o encontro de 03/11;
- o capítulo de desenho lógico do Oracle 19c;
- as três páginas do Kimball Group.

1.2. Commit: "Registra as fontes da sessão 4".

## 2. Lógica
2.1. Criar `src/lib/simulacao/dimensional.ts` com:
- as dimensões;
- a fato;
- a agregação por nível;
- a troca de grão;
- a conferência com a Gold.

2.2. Testes:
- uma linha da fato por pedido válido;
- as chaves existem nas dimensões;
- o total não muda com o nível;
- cada mês confere com a Gold da sessão 3;
- o grão mensal não responde por dia.

2.3. Commit: "Monta a estrela de vendas".

## 3. Conteúdo
3.1. Escrever `src/content/sessao-4.ts` e ligar a sessão à jornada.
3.2. Testes unitários da sessão 4:
- o validador;
- a ordem das partes;
- as definições;
- as alternativas do teste;
- as fontes.

3.3. Commit: "Escreve a sessão 4".

## 4. Cenas
4.1. Fazer a cena da estrela, com o "Experimente" do grão.
4.2. Fazer a cena das vendas por mês, produto e região, com o "Experimente" dos níveis.
4.3. Testes unitários das cenas.
4.4. Rodar a varredura de transbordo da sessão 4 e ajustar o que não couber.
4.5. Gerar as capturas das cenas, na pasta do usuário.
4.6. Commit: "Narra a estrela de vendas e a subida nas hierarquias".

## 5. Testes de ponta a ponta
5.1. Em `tests/e2e/sessao-4.spec.ts`:
- a sessão completa;
- as duas cenas;
- os "Experimente" só com o teclado;
- o transbordo.

5.2. Na capa e no sumário, a sessão 4 tem link e mostra a contagem de lições.
5.3. Commit: "Testa a sessão 4".

## 6. Fechamento
6.1. Rodar a validação de [validation.md](validation.md).
6.2. Marcar a Fase 14 como concluída no [roadmap](../roadmap.md).
6.3. Fazer o commit "Conclui a Fase 14" e o merge em `main`.

## Desvios registrados

- **Sem entrevista.** O usuário pediu para seguir direto e deu aprovação para as opções recomendadas. As decisões estão em [requirements.md](requirements.md), e as capturas das cenas (`mockup-s4-*.png`) foram salvas na pasta do usuário sem uma rodada de aprovação.
- **Os fichários da capa foram corrigidos nesta branch.** O usuário pediu a correção no meio da fase. Com o desenho em resolução maior, as etiquetas ficam nítidas. A inclinação diminuiu, as letras cresceram e a estante ganhou espaço.
- **As hierarquias de produto e de local ganharam o nível "tudo".** Sem ele, subir de dia para mês quase não junta linhas (são 12 pedidos em 12 combinações). Por isso a cena sobe só no tempo (4 linhas, uma por mês) e depois desce para categoria e região (11 linhas). O total não muda em nenhum nível.
- **Um tipo de pacote novo, "chave".** Na estrela, as chaves substitutas andam como pacotes cor de mostarda, com a legenda "chave substituta". A legenda "campo do cliente" não servia ali.
- **Os objetivos ficaram mais curtos.** Os quatro textos longos faziam o post-it da abertura transbordar no modo projetar.
- **A tabela do "Experimente" dos níveis rola dentro de uma região.** Com 12 linhas, ela não cabia em 1280 × 720. A região tem `tabindex="0"`, como as outras tabelas que rolam.
- **A sessão 4 fecha a jornada sem "próxima".** O "Para levar" não tem a linha da próxima sessão.
- **Não existe mais sessão "em breve".** O teste da página não encontrada usa `/sessao-9`. O teste do mapa marca a sessão 4 sem link para manter o caso coberto.
