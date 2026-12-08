# Fase 1 — Modelo de conteúdo e caso contínuo · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros. Um bloco sem campo obrigatório quebra aqui |
| `npm test` | Passar todos os testes unitários, listados abaixo |
| `npm run test:e2e` | Continuar passando (a página inicial não muda nesta fase) |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

### O que os testes unitários precisam cobrir

- **Texto:** as três marcações, combinações, escape de HTML, link `javascript:` recusado, marcação sem fechamento mantida como texto.
- **Fontes:** todo título do registro aparece em `specs/fontes.md`; toda fonte da web tem link `https://`; ids únicos.
- **Caso de vendas:** 6 produtos, 5 clientes no ERP, 5 no CRM e 12 pedidos; ids únicos; integridade dos pedidos válidos; cada um dos 4 defeitos declarados existe nos dados; nenhum defeito fora da lista.
- **Validação:** `validarSessao` aponta cada regra quebrada numa sessão de teste e não aponta nada numa sessão correta.
- **Sessões 0 e 1:** `validarSessao` devolve lista vazia; o quiz da sessão 0 tem 5 situações e o da sessão 1 tem 8; os exemplos citam ids do caso de vendas que existem.

## Manual

### Conteúdo
- [ ] Cada sessão abre com definições, e os exemplos vêm depois.
- [ ] Toda definição se lê em uma frase, sem ressalva. As ressalvas estão no bloco "Cuidado com", no fim.
- [ ] Nenhum texto menciona matrícula, escola ou a Ana. O caso é sempre vendas.
- [ ] Os números ilustrativos (tempos, linhas lidas) estão marcados como tal.
- [ ] Todo termo técnico é explicado na primeira vez que aparece, e toda sigla aparece uma vez por extenso.

### Revisão técnica (instrutor)
- [ ] O instrutor leu `revisao.md` e confirmou as definições de OLTP, OLAP, ACID e Data Warehouse.
- [ ] As afirmações específicas do Oracle batem com o trecho citado da documentação.
- [ ] O fluxo da sessão 0 usa os mesmos blocos e nomes do desenho de arquitetura (incluindo AI + Gen AI + ML e "Acesso e Disponibilização de Dados").
- [ ] `specs/assets/arquitetura.png` existe no projeto.

### Dados
- [ ] Os dados do caso de vendas não usam nomes de empresas reais nem documentos em formato real.
- [ ] Dá para acompanhar um pedido do ERP até o cliente do CRM só lendo `caso-vendas.ts`.

## Tom
- [ ] Português do Brasil, direto, frases curtas, sem jargão sem explicação.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados, incluindo a revisão técnica.
- A Fase 1 está marcada como concluída no `roadmap.md`.
- `phase-1-modelo-de-conteudo` foi mesclada em `main`.
