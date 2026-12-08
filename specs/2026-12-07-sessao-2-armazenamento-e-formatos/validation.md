# Fase 11 — Sessão 2: armazenamento distribuído e formatos · Validação

A fase pode ser mesclada em `main` quando todos os itens abaixo passarem. Os comandos rodam no terminal do WSL, em `atlas-dados/`.

## Automática

`bash scripts/verificar.sh` termina com `falhas: 0`, o que cobre:

| Comando | Precisa |
|---|---|
| `npm run typecheck` | Terminar sem erros |
| `npm test` | Passar os testes unitários, incluindo os da segunda metade da sessão 2, do arquivo de um ano, da lógica das cenas e das quatro cenas narradas |
| `npm run test:e2e` | Passar todos os arquivos, incluindo `sessao-2.spec.ts` |
| `npm run build` | Gerar `dist/` sem erros |
| `npx prettier --check .` | Não apontar arquivos fora do padrão |

E também:

- `npm run revisao -- /tmp/revisao.md sessao-2` gera o roteiro da sessão 2 completa.

### O que os testes precisam cobrir

- **Pronto quando do roadmap:** a sessão 2 está completa de ponta a ponta, no modo lição e no modo projetar, com teste e encerramento e sem a nota "continua".
- **Ponta a ponta:** a lista do grupo 7 de [plan.md](plan.md).
- **Modo projetar:** nada transborda em 1280 × 720 e 1920 × 1080, em nenhum passo da sessão 2.
- **Fontes:** toda fonte citada pela sessão 2 está em `fontes.ts` e em `specs/fontes.md`.

## Manual

Com `npm run dev`, em `http://localhost:8765/`, no navegador do Windows.

### Conteúdo
- [x] Depois da lição, dá para dizer o que HDFS, Spark, Parquet e Iceberg resolvem, cada um em uma frase.
- [x] Fica claro por que ler só as colunas da consulta economiza.
- [x] Fica clara a diferença entre formato de arquivo (Parquet) e formato de tabela (Iceberg).
- [x] As afirmações técnicas batem com as fontes citadas, e os números ilustrativos estão avisados.

### Cenas
- [x] As quatro cenas se leem como etapas do mesmo arquivo de pedidos.
- [x] No HDFS, fica claro por que uma máquina parada não perde o arquivo.
- [x] No Spark, fica claro que cada tarefa trabalha numa parte e que os parciais se combinam.
- [x] No Iceberg, fica claro por que o `canal_venda` entra sem reescrever os arquivos e sem parar a carga.
- [x] Nos três "Experimente", cada escolha mostra um resultado que faz sentido.

### Teste e encerramento
- [x] O quiz "Qual peça resolve?" tem respostas defensáveis, e as pegadinhas são explicadas.
- [x] O "Para levar" resume as duas metades e anuncia a sessão 3.

### Site
- [x] A sessão 2 aparece completa no sumário, sem a nota "continua".
- [x] No modo projetar, dá para ler do fundo da sala, e a janela do apresentador mostra as notas.
- [x] No celular (375 px), a lição cabe e se lê.
- [x] Com "reduzir movimento" ligado no Windows, nada se mexe.
- [x] O visual não lembra o site de referência.

## Definição de pronto

- Todos os comandos automáticos passam.
- Todos os itens manuais estão marcados.
- A Fase 11 está marcada como concluída no `roadmap.md`.
- `phase-11-sessao-2-armazenamento-e-formatos` foi mesclada em `main`.
