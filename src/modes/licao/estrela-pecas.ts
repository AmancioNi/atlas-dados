/**
 * As peças da sessão 4 (Fase 14), em HTML: o grão, as três dimensões e a fato
 * da estrela de vendas, e as tabelas da subida nas hierarquias. A cena narrada
 * e o "Experimente" usam as mesmas peças; os valores vêm de
 * `src/lib/simulacao/dimensional`.
 */
import { reais } from '../../lib/simulacao/areas';
import {
  HIERARQUIAS,
  NOME_DA_HIERARQUIA,
  NOME_DO_GRAO,
  NOME_DO_NIVEL,
  agregar,
  conferirComGold,
  diaLegivel,
  linhaDoPedido,
  mesLegivel,
  montarEstrela,
  tempoLegivel,
  totalDe,
  trocarGrao,
  type Grao,
  type Niveis,
} from '../../lib/simulacao/dimensional';
import { escapar } from '../../lib/texto';

export const PEDIDO_DA_ESTRELA = 'PED-0004';
export const MES_CONFERIDO = '2026-02';

const l = linhaDoPedido(PEDIDO_DA_ESTRELA);

const linha = (rotulo: string, valor: string, extra = '') =>
  `<div${extra}><dt>${escapar(rotulo)}</dt><dd>${escapar(valor)}</dd></div>`;

const cabecalho = (nome: string, papel: string) =>
  `<p class="cena__contexto-nome"><span class="mao">${escapar(nome)}</span> <small>${escapar(papel)}</small></p>`;

/* ------------------------------------------------------ A estrela de vendas */

/** O grão: a frase e a linha do pedido que vira uma linha da fato. */
export function graoHtml(): string {
  return `${cabecalho('O grão', 'antes das tabelas')}
    <p class="cena__grao-frase">1 linha da fato = 1 pedido</p>
    <code class="cena__grao-linha">${escapar(
      `${l.fato.pedido} · ${diaLegivel(l.data.dia)} · ${l.cliente.cliente} · ${l.produto.produto} · ${l.fato.quantidade}`,
    )}</code>`;
}

export type QualDimensao = 'data' | 'produto' | 'cliente';

const DIMENSAO: Record<QualDimensao, { nome: string; papel: string; caminho: string }> = {
  data: { nome: 'dim_data', papel: 'quando', caminho: 'dia → mês → ano' },
  produto: { nome: 'dim_produto', papel: 'o quê', caminho: 'produto → categoria' },
  cliente: { nome: 'dim_cliente', papel: 'quem e onde', caminho: 'cidade → região' },
};

/** Uma dimensão com a linha do pedido e, escondida, a hierarquia. */
export function dimensaoHtml(qual: QualDimensao): string {
  const d = DIMENSAO[qual];
  const linhas =
    qual === 'data'
      ? [
          linha('sk', String(l.data.sk), ' data-chave'),
          linha('dia', diaLegivel(l.data.dia)),
          linha('mês', mesLegivel(l.data.mes)),
          linha('ano', l.data.ano),
        ]
      : qual === 'produto'
        ? [
            linha('sk', String(l.produto.sk), ' data-chave'),
            linha('produto', l.produto.produto),
            linha('categoria', l.produto.categoria),
          ]
        : [
            linha('sk', String(l.cliente.sk), ' data-chave'),
            linha('cliente', l.cliente.cliente),
            linha('cidade', l.cliente.cidade),
            linha('região', l.cliente.regiao),
          ];
  return `${cabecalho(d.nome, d.papel)}
    <dl class="cena__campos">${linhas.join('')}</dl>
    <p class="cena__hierarquia" data-parte="hier-${qual}">${escapar(d.caminho)}</p>`;
}

/** A linha da fato do pedido: as três chaves e as duas medidas. */
export function fatoHtml(): string {
  const chaves: [string, number][] = [
    ['sk_data', l.data.sk],
    ['sk_produto', l.produto.sk],
    ['sk_cliente', l.cliente.sk],
  ];
  return `${cabecalho('fato_vendas', 'o centro')}
    <div class="cena__fato">
      <p class="cena__chaves" data-parte="chaves">${chaves
        .map(([k, v]) => `<span class="cena__chave"><b>${k}</b> ${v}</span>`)
        .join('')}</p>
      <p>pedido <b>${escapar(l.fato.pedido)}</b></p>
      <p class="cena__medidas" data-parte="medidas">quantidade <b>${l.fato.quantidade}</b> · valor <b>${reais(l.fato.valor)}</b></p>
    </div>`;
}

/** O resultado do "Experimente" do grão: as linhas e as perguntas. */
export function graoEscolhido(grao: Grao): string {
  const r = trocarGrao(grao);
  return `<div class="cena__contexto cena__contexto--canonico cena__grao-livre">
    ${cabecalho(`Grão: ${NOME_DO_GRAO[grao]}`, 'fato_vendas')}
    <p class="cena__total">${r.linhas} linhas</p>
    <ul class="cena__perguntas">${r.respostas
      .map(
        (x) =>
          `<li${x.responde ? '' : ' data-nao'}>${x.responde ? '✓' : '✗'} ${escapar(x.pergunta.texto)}</li>`,
      )
      .join('')}</ul>
  </div>`;
}

/* ------------------------------------------------- Subir nas hierarquias */

/** A fato inteira, uma linha por pedido: dia, produto, cidade e valor. */
export function fatoListaHtml(): string {
  const e = montarEstrela();
  const linhas = e.fato.map((f) => {
    const d = e.data.find((x) => x.sk === f.skData)!;
    const p = e.produto.find((x) => x.sk === f.skProduto)!;
    const c = e.cliente.find((x) => x.sk === f.skCliente)!;
    return `<tr data-mes="${d.mes}"><td>${diaLegivel(d.dia).slice(0, 5)}</td><td>${escapar(p.produto)}</td><td>${escapar(c.cidade)}</td><td>${reais(f.valor)}</td></tr>`;
  });
  return `${cabecalho('fato_vendas', `${e.fato.length} linhas`)}
    <table class="cena__tabela-dim"><thead><tr><th>dia</th><th>produto</th><th>cidade</th><th>valor</th></tr></thead>
    <tbody>${linhas.join('')}</tbody></table>`;
}

/** Os níveis escolhidos em cada hierarquia, com o caminho inteiro. */
export function niveisHtml(n: Niveis): string {
  return `<ul class="cena__niveis">${(Object.keys(HIERARQUIAS) as (keyof Niveis)[])
    .map(
      (h) =>
        `<li><b>${NOME_DA_HIERARQUIA[h]}</b> ${HIERARQUIAS[h]
          .map((nivel) =>
            nivel === n[h]
              ? `<mark>${NOME_DO_NIVEL[nivel]}</mark>`
              : `<span>${NOME_DO_NIVEL[nivel]}</span>`,
          )
          .join(' → ')}</li>`,
    )
    .join('')}</ul>`;
}

/** A tabela agregada nos níveis dados. Colunas no nível "tudo" saem da tabela. */
export function agregadoHtml(n: Niveis, destaque?: string): string {
  const linhas = agregar(n);
  const comProduto = n.produto !== 'todos';
  const comLocal = n.local !== 'todos';
  const corpo = linhas
    .map((x) => {
      const mes = n.tempo === 'ano' ? '' : x.tempo.slice(0, 7);
      const realce = destaque && mes === destaque ? ' data-realce' : '';
      return `<tr${realce}><td>${tempoLegivel(n.tempo, x.tempo)}</td>${
        comProduto ? `<td>${escapar(x.produto)}</td>` : ''
      }${comLocal ? `<td>${escapar(x.local)}</td>` : ''}<td>${reais(x.valor)}</td></tr>`;
    })
    .join('');
  return `<div class="cena__tabela-rolagem" tabindex="0" role="region" aria-label="A tabela somada"><table class="cena__tabela-dim"><thead><tr><th>${NOME_DO_NIVEL[n.tempo]}</th>${
    comProduto ? `<th>${NOME_DO_NIVEL[n.produto]}</th>` : ''
  }${comLocal ? `<th>${NOME_DO_NIVEL[n.local]}</th>` : ''}<th>valor</th></tr></thead>
    <tbody>${corpo}</tbody></table></div>
    <p class="cena__total-linha">${linhasPorExtenso(linhas.length)} · total <b>${reais(totalDe(linhas))}</b></p>`;
}

const linhasPorExtenso = (n: number) => `${n} ${n === 1 ? 'linha' : 'linhas'}`;

/** A conferência do mês com a Gold da sessão 3. */
export function conferenciaHtml(): string {
  const c = conferirComGold(MES_CONFERIDO);
  return `<p class="cena__conferencia">${mesLegivel(MES_CONFERIDO)}: estrela ${reais(c.estrela)} = Gold ${reais(c.gold)} ${c.bate ? '✓' : '✗'}</p>`;
}

/** O resultado do "Experimente" dos níveis: os caminhos e a tabela. */
export function niveisEscolhidos(n: Niveis): string {
  return `<div class="cena__contexto cena__contexto--canonico cena__subida-livre">
    ${agregadoHtml(n)}
  </div>`;
}
