# Protótipos arquivados

Versões anteriores do Atlas de Dados, guardadas **só como referência de conteúdo**. Não fazem parte do projeto atual e não são mantidas.

| Versão | O que é |
|---|---|
| `v1/` | Primeira versão: história em cenas e uma área de exploração (`index.html`, `story.js`, `explore.js`) |
| `v2/` | Jornada em cenas com bancada interativa (`v2.js`, `v2-scenes.js`, `v2-workbench.js`). O texto das lições está em `v2-content.js` |
| `v3/public/` | Jornada em 8 cenas da matrícula da Ana (`index.html`, `v3.js`, `v3.css`), mais a apresentação em slides OLTP × OLAP (`apresentacao.html`) |
| `v3/checks/` | Scripts de verificação da v3 em Playwright. Dependem de um Playwright de fora do projeto e não rodam no setup atual |

A v3 foi avaliada como confusa e rasa, e essa avaliação deu origem aos princípios de conteúdo em [`specs/mission.md`](../specs/mission.md). O caso da matrícula da Ana foi substituído pelo caso de vendas (ERP + CRM).

## Como abrir uma versão

Os protótipos são HTML, CSS e JavaScript puros, sem build. Para abrir a v3, rode no WSL:

```bash
python3 -m http.server 8766 --directory archive/v3/public
```

Depois abra `http://localhost:8766/?v=3` ou `http://localhost:8766/apresentacao.html`. A porta 8766 evita conflito com o projeto atual, que usa a 8765.
