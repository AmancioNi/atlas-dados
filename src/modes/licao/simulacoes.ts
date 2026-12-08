/**
 * As simulações do "Experimente" da sessão 1 (Fase 6): a marcação (com os textos
 * dos cenários já na página) e o comportamento, que usa `src/lib/simulacao`.
 * Em todos: escolhas com `aria-pressed`, estado em texto, região `aria-live`
 * e "Recomeçar".
 */
import { casoVendas } from '../../content/caso-vendas';
import type { Cenario, Exemplo, InteracaoId } from '../../content/types';
import {
  NOME,
  QUEM,
  avancar,
  formatar,
  novaDisputa,
  podeAvancar,
  proximoPasso,
  terminou,
  type EstadoDisputa,
  type Estrategia,
  type Quem,
} from '../../lib/simulacao/concorrencia';
import {
  AVISO_ILUSTRATIVO,
  PICO,
  VOLUMES,
  formatarTempo,
  linhasLidas,
  linhasPorExtenso,
  proporcaoLog,
  type Consulta,
} from '../../lib/simulacao/consultas';
import {
  ESTOQUE_INICIAL,
  PEDIDO_NOVO,
  cair,
  commit,
  executar,
  novaTransacao,
  podeConfirmar,
  proximoComando,
  rollback,
  visaoDaSessao,
  visaoDasOutras,
  type EstadoTransacao,
  type Modo,
  type Visao,
} from '../../lib/simulacao/transacao';
import {
  SCHEMA_ANTIGO,
  SCHEMA_NOVO,
  carregarNaTabela,
  lerDaRaw,
} from '../../lib/simulacao/schemas';
import {
  BLOCOS,
  COLUNAS,
  disponiveis,
  lerColunas,
  lerTabela,
  SNAPSHOTS,
} from '../../lib/simulacao/armazenamento';
import { escapar, textoParaHtml } from '../../lib/texto';
import { AREAS, NOME_DA_AREA, areaEscolhida, type Area } from './areas-pecas';
import { CAMPOS, NOME_DA_REGRA, campoEscolhido, reprocessoEscolhido } from './canonico-pecas';
import { graoEscolhido, niveisEscolhidos } from './estrela-pecas';
import {
  GRAOS,
  HIERARQUIAS,
  NIVEIS_DETALHADOS,
  NOME_DA_HIERARQUIA,
  NOME_DO_GRAO,
  NOME_DO_NIVEL,
  agregar,
  totalDe,
  trocarGrao,
  type Grao,
  type Niveis,
} from '../../lib/simulacao/dimensional';
import {
  REGRAS_PADRAO,
  TRADUCAO_DO_CLIENTE,
  naSilver,
  reais,
  reconciliar,
  type CampoCanonico,
  type RegrasDaSilver,
} from '../../lib/simulacao/areas';

const t = textoParaHtml;

// ---------- Marcação ----------

const botao = (acao: string, texto: string, contorno = false) =>
  `<button type="button" class="botao${contorno ? ' botao--contorno' : ''}" data-acao="${acao}">${texto}</button>`;

/** Botões de escolha de cenário (um de cada vez). */
const escolhas = (b: Exemplo, rotulo: string) =>
  `<div class="sim__escolhas" role="group" aria-label="${escapar(rotulo)}">${b.cenarios
    .map(
      (c) =>
        `<button type="button" class="sim__opcao" data-escolha="${escapar(c.id)}" aria-pressed="false">${escapar(c.rotulo)}</button>`,
    )
    .join('')}</div>`;

const cenarioOculto = (c: Cenario, comCodigo = false) =>
  `<div class="sim__cenario sim__cenario--${c.resultado}" data-cenario="${escapar(c.id)}" hidden>
    ${comCodigo && c.codigo ? `<pre class="bloco__codigo"><code>${escapar(c.codigo)}</code></pre>` : ''}
    <p class="bloco__cenario-titulo"><strong>${t(c.titulo)}</strong></p>
    <p>${t(c.explicacao)}</p>
  </div>`;

/** Onde aparece o resultado: um dos cenários ou uma mensagem. */
const resultado = (b: Exemplo, comCodigo = false) =>
  `<div class="sim__resultado">
    <p class="sim__mensagem" data-mensagem></p>
    ${b.cenarios.map((c) => cenarioOculto(c, comCodigo)).join('')}
  </div>`;

const rodape = `<p class="sr-only" aria-live="polite" data-aviso></p>
  <div class="interacao__controles">${botao('recomecar', 'Recomeçar', true)}</div>`;

const aviso = (b: Exemplo) =>
  b.ilustrativo ? `<p class="sim__aviso-ilustrativo">${escapar(AVISO_ILUSTRATIVO)}</p>` : '';

const painel = (titulo: string, chave: string) =>
  `<div class="sim__painel"><h4>${titulo}</h4><dl class="sim__visao" data-visao="${chave}"></dl></div>`;

function corpoDaSimulacao(b: Exemplo): string {
  switch (b.interacao) {
    case 'oltp-transacao':
      return `<div class="sim__acoes" role="group" aria-label="Comandos da transação">
          ${botao('insert', 'Executar o INSERT')}${botao('update', 'Executar o UPDATE')}${botao('commit', 'COMMIT')}${botao('rollback', 'Desfazer (ROLLBACK)', true)}
        </div>
        <div class="sim__paineis">${painel('Na sessão do vendedor', 'sessao')}${painel('Nas outras sessões', 'outras')}</div>
        ${resultado(b)}`;
    case 'oltp-queda':
      return `${escolhas(b, 'Como os comandos são confirmados')}
        <div class="sim__acoes" role="group" aria-label="O que acontece">
          ${botao('insert', 'Executar o INSERT')}${botao('cair', 'Derrubar o servidor')}
        </div>
        <div class="sim__paineis">${painel('Confirmado no banco', 'banco')}</div>
        ${resultado(b)}`;
    case 'oltp-ultimo-item':
      return `${escolhas(b, 'Estratégia das duas sessões')}
        ${b.cenarios
          .filter((c) => c.codigo)
          .map(
            (c) =>
              `<pre class="bloco__codigo" data-codigo-de="${escapar(c.id)}" hidden><code>${escapar(c.codigo!)}</code></pre>`,
          )
          .join('')}
        <p class="sim__estoque" data-estoque></p>
        <div class="sim__paineis">${QUEM.map(
          (q) => `<div class="sim__painel" data-sessao="${q}">
            <h4>${NOME[q]}</h4>
            <p data-situacao></p>
            <button type="button" class="botao" data-acao="avancar-${q}">${NOME[q]}: próximo passo</button>
          </div>`,
        ).join('')}</div>
        <h4>O que aconteceu</h4>
        <ol class="sim__registro" data-registro></ol>
        ${resultado(b)}`;
    case 'olap-consultas':
      return `${escolhas(b, 'Qual consulta')}
        ${resultado(b, true)}
        <p class="sim__contagem" data-contagem></p>
        <div class="bloco__tabela-rolagem" tabindex="0" role="region" aria-label="Tabela de pedidos do ERP">
          <table class="bloco__tabela sim__pedidos">
            <thead><tr><th scope="col">Pedido</th><th scope="col">Cliente</th><th scope="col">Produto</th><th scope="col">Quantidade</th><th scope="col">Lida?</th></tr></thead>
            <tbody>${casoVendas.erp.pedidos
              .map(
                (p, i) =>
                  `<tr data-linha="${i}"><th scope="row">${escapar(p.id) || '—'}</th><td>${escapar(p.clienteId)}</td><td>${escapar(p.produtoId)}</td><td>${p.quantidade}</td><td data-lida></td></tr>`,
              )
              .join('')}</tbody>
          </table>
        </div>`;
    case 'olap-volume':
      return `${escolhas(b, 'Quantos pedidos na tabela')}
        <div class="sim__barras">
          ${barra('Vendedor · OLTP', 'oltp')}${barra('Diretoria · OLAP', 'olap')}
        </div>
        ${aviso(b)}
        ${resultado(b)}`;
    case 'olap-pico':
      return `${escolhas(b, 'Onde roda o relatório')}
        <div class="sim__barras">${barra('Tempo de cada pedido', 'pedido')}</div>
        ${aviso(b)}
        ${resultado(b)}`;
    case 'schema-campo-novo':
      return `<div class="sim__escolhas" role="group" aria-label="Para onde vai o lote">${ONDE.map(
        ([id, rotulo]) =>
          `<button type="button" class="sim__opcao" data-escolha="onde:${id}" aria-pressed="false">${rotulo}</button>`,
      ).join('')}</div>
        <div class="sim__escolhas" role="group" aria-label="Qual lote">${casoVendas.erp.lotes
          .map(
            (l) =>
              `<button type="button" class="sim__opcao" data-escolha="lote:${l.numero}" aria-pressed="false">Lote ${l.numero} · ${escapar(l.arquivo)}</button>`,
          )
          .join('')}</div>
        <div class="sim__resultado">
          <p class="sim__mensagem" data-mensagem></p>
          <div class="bloco__tabela-rolagem" tabindex="0" role="region" aria-label="O resultado" data-resultado-schema></div>
        </div>`;
    case 'hdfs-blocos':
      return `<div class="sim__escolhas" role="group" aria-label="Desligue máquinas">${casoVendas.erp.arquivoDoAno.maquinas
        .map(
          (nome, m) =>
            `<button type="button" class="sim__opcao" data-escolha="maquina:${m}" aria-pressed="false">Desligar a ${escapar(nome)}</button>`,
        )
        .join('')}</div>
        <div class="sim__resultado">
          <p class="sim__mensagem" data-mensagem></p>
          <div class="bloco__tabela-rolagem" tabindex="0" role="region" aria-label="Os blocos" data-resultado-blocos></div>
        </div>`;
    case 'parquet-colunas':
      return `<div class="sim__escolhas" role="group" aria-label="Colunas da consulta">${COLUNAS.map(
        (c) =>
          `<button type="button" class="sim__opcao" data-escolha="coluna:${escapar(c)}" aria-pressed="false">${escapar(c)}</button>`,
      ).join('')}</div>
        <div class="sim__barras">
          ${barra('CSV, por linha', 'csv')}${barra('Parquet, por coluna', 'parquet')}
        </div>
        <p class="sim__aviso-ilustrativo">Bytes dos 12 pedidos do caso, como texto, sem compressão.</p>
        <div class="sim__resultado"><p class="sim__mensagem" data-mensagem></p></div>`;
    case 'iceberg-snapshots':
      return `<div class="sim__escolhas" role="group" aria-label="Qual snapshot ler">${SNAPSHOTS.map(
        (sn, i) =>
          `<button type="button" class="sim__opcao" data-escolha="snapshot:${sn.id}" aria-pressed="false">${
            i === SNAPSHOTS.length - 1
              ? `Snapshot ${sn.id} (atual)`
              : `Snapshot ${sn.id} · VERSION AS OF ${sn.id}`
          }</button>`,
      ).join('')}</div>
        <div class="sim__resultado">
          <p class="sim__mensagem" data-mensagem></p>
          <div class="bloco__tabela-rolagem" tabindex="0" role="region" aria-label="O resultado" data-resultado-iceberg></div>
        </div>`;
    case 'areas-pedido':
      return `<div class="sim__escolhas" role="group" aria-label="Em que área ver o pedido">${AREAS.map(
        (a) =>
          `<button type="button" class="sim__opcao" data-escolha="area:${a}" aria-pressed="false">${escapar(NOME_DA_AREA[a].nome)}</button>`,
      ).join('')}</div>
        <div class="sim__area" data-resultado-area></div>`;
    case 'traducao-canonica':
      return `<div class="sim__escolhas" role="group" aria-label="Qual campo do Cliente canônico">${CAMPOS.map(
        (c) =>
          `<button type="button" class="sim__opcao" data-escolha="campo:${c}" aria-pressed="false">${escapar(TRADUCAO_DO_CLIENTE[c].rotulo)}</button>`,
      ).join('')}</div>
        <div class="sim__area" data-resultado-campo></div>`;
    case 'reprocessar':
      return `<div class="sim__escolhas" role="group" aria-label="Regras da Silver e correção">${(
        Object.keys(NOME_DA_REGRA) as (keyof RegrasDaSilver)[]
      )
        .map(
          (r) =>
            `<button type="button" class="sim__opcao" data-escolha="regra:${r}" aria-pressed="false">${escapar(NOME_DA_REGRA[r])}</button>`,
        )
        .join('')}</div>
        <div class="sim__area" data-resultado-reprocesso></div>`;
    case 'estrela-grao':
      return `<div class="sim__escolhas" role="group" aria-label="O grão da fato_vendas">${GRAOS.map(
        (g) =>
          `<button type="button" class="sim__opcao" data-escolha="grao:${g}" aria-pressed="false">${escapar(NOME_DO_GRAO[g])}</button>`,
      ).join('')}</div>
        <div class="sim__area" data-resultado-grao></div>`;
    case 'subir-descer':
      return `${(Object.keys(HIERARQUIAS) as (keyof Niveis)[])
        .map(
          (h) =>
            `<div class="sim__escolhas" role="group" aria-label="Nível de ${escapar(NOME_DA_HIERARQUIA[h])}"><span class="sim__grupo-nome">${escapar(NOME_DA_HIERARQUIA[h])}</span>${HIERARQUIAS[
              h
            ]
              .map(
                (n) =>
                  `<button type="button" class="sim__opcao" data-escolha="${h}:${n}" aria-pressed="false">${escapar(NOME_DO_NIVEL[n])}</button>`,
              )
              .join('')}</div>`,
        )
        .join('')}
        <div class="sim__area" data-resultado-niveis></div>`;
    default:
      return '';
  }
}

/** Os caminhos do "Experimente" do campo novo. */
const ONDE = [
  ['tabela', 'Tabela do banco'],
  ['raw6', 'RAW, lendo com 6 colunas'],
  ['raw7', 'RAW, lendo com 7 colunas'],
] as const;
type Onde = (typeof ONDE)[number][0];

const barra = (rotulo: string, chave: string) =>
  `<div class="sim__barra" data-barra="${chave}">
    <p class="sim__barra-rotulo"><strong>${rotulo}:</strong> <span data-valor></span></p>
    <div class="sim__barra-trilho" aria-hidden="true"><div class="sim__barra-preenchida"></div></div>
  </div>`;

/** A simulação livre do "Experimente". */
export function simulacaoInterativa(b: Exemplo): string {
  return `<div class="interacao sim" data-interacao="${b.interacao}">
      ${corpoDaSimulacao(b)}
      ${rodape}
    </div>`;
}

// ---------- Comportamento ----------

interface Simulacao {
  recomecar(): void;
  /** Trata a ação; devolve o texto a anunciar. */
  agir(acao: string): string | void;
  escolher?(id: string): string | void;
  desenhar(): void;
}

const $ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) =>
  el.querySelector<T>(sel)!;
const $$ = <T extends HTMLElement = HTMLElement>(el: HTMLElement, sel: string) => [
  ...el.querySelectorAll<T>(sel),
];

function ativar(el: HTMLElement, acao: string, ligado: boolean): void {
  $<HTMLButtonElement>(el, `[data-acao="${acao}"]`).disabled = !ligado;
}

function marcarEscolha(el: HTMLElement, id: string | null): void {
  $$(el, '[data-escolha]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset['escolha'] === id)),
  );
}

/** Mostra um cenário (pelo id) ou uma mensagem. */
function mostrar(el: HTMLElement, o: { cenario?: string; mensagem?: string }): void {
  $$(el, '[data-cenario]').forEach((c) => (c.hidden = c.dataset['cenario'] !== o.cenario));
  const m = $(el, '[data-mensagem]');
  m.textContent = o.mensagem ?? '';
  m.hidden = !o.mensagem;
}

const textoDoCenario = (el: HTMLElement, id: string) =>
  $(el, `[data-cenario="${id}"] .bloco__cenario-titulo`).textContent?.trim() ?? '';

function desenharVisao(dl: HTMLElement, v: Visao, outra?: Visao): void {
  const mudou = (a: boolean) => (a ? ' class="sim__valor--diferente"' : '');
  dl.innerHTML = `<div><dt>${PEDIDO_NOVO}</dt><dd${mudou(!!outra && outra.pedidoGravado !== v.pedidoGravado)}>${v.pedidoGravado ? 'gravado' : 'não existe'}</dd></div>
    <div><dt>Estoque do monitor (P02)</dt><dd${mudou(!!outra && outra.estoque !== v.estoque)}>${v.estoque}</dd></div>`;
}

const resumo = (v: Visao) =>
  `${PEDIDO_NOVO} ${v.pedidoGravado ? 'gravado' : 'não existe'}, estoque ${v.estoque}`;

function transacao(el: HTMLElement): Simulacao {
  let e: EstadoTransacao = novaTransacao();
  let desfeito = false;
  const comando = { insert: 'INSERT', update: 'UPDATE' } as const;
  return {
    recomecar() {
      e = novaTransacao();
      desfeito = false;
    },
    agir(acao) {
      if (acao === 'insert' || acao === 'update') {
        e = executar(e, acao);
        desfeito = false;
      } else if (acao === 'commit') e = commit(e);
      else if (acao === 'rollback') {
        e = rollback(e);
        desfeito = true;
      } else return;
      const feito =
        acao === 'commit'
          ? 'COMMIT feito'
          : acao === 'rollback'
            ? 'ROLLBACK feito'
            : `${comando[acao as 'insert' | 'update']} executado`;
      return `${feito}. Na sessão do vendedor: ${resumo(visaoDaSessao(e))}. Nas outras sessões: ${resumo(visaoDasOutras(e))}.`;
    },
    desenhar() {
      const proximo = proximoComando(e);
      ativar(el, 'insert', proximo === 'insert');
      ativar(el, 'update', proximo === 'update');
      ativar(el, 'commit', podeConfirmar(e));
      ativar(el, 'rollback', podeConfirmar(e));
      desenharVisao($(el, '[data-visao="sessao"]'), visaoDaSessao(e), visaoDasOutras(e));
      desenharVisao($(el, '[data-visao="outras"]'), visaoDasOutras(e));
      if (e.pendente) mostrar(el, { cenario: 'antes-do-commit' });
      else if (e.confirmado.pedidoGravado) mostrar(el, { cenario: 'depois-do-commit' });
      else if (desfeito)
        mostrar(el, {
          mensagem:
            'ROLLBACK: as mudanças da transação foram desfeitas. Nenhuma outra sessão chegou a vê-las.',
        });
      else mostrar(el, { mensagem: 'Execute os comandos na ordem: INSERT, UPDATE e COMMIT.' });
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled =
        e.executados.length === 0 && !desfeito;
    },
  };
}

const MODO_DO_CENARIO: Record<string, Modo> = {
  'sem-transacao': 'sozinho',
  'com-transacao': 'transacao',
};

function queda(el: HTMLElement): Simulacao {
  let escolha: string | null = null;
  let e: EstadoTransacao | null = null;
  return {
    recomecar() {
      escolha = null;
      e = null;
    },
    escolher(id) {
      const modo = MODO_DO_CENARIO[id];
      if (!modo) return;
      escolha = id;
      e = novaTransacao(modo);
      return `${$(el, `[data-escolha="${id}"]`).textContent}. Execute o INSERT.`;
    },
    agir(acao) {
      if (!e) return;
      if (acao === 'insert') {
        e = executar(e, 'insert');
        return `INSERT executado. Confirmado no banco: ${resumo(e.confirmado)}.`;
      }
      if (acao === 'cair') {
        e = cair(e);
        return `O servidor reiniciou. Confirmado no banco: ${resumo(e.confirmado)}. ${textoDoCenario(el, escolha!)}.`;
      }
    },
    desenhar() {
      marcarEscolha(el, escolha);
      ativar(el, 'insert', !!e && proximoComando(e) === 'insert');
      ativar(el, 'cair', !!e && !e.caiu && e.executados.includes('insert'));
      desenharVisao(
        $(el, '[data-visao="banco"]'),
        e?.confirmado ?? { pedidoGravado: false, estoque: ESTOQUE_INICIAL },
      );
      if (!e) mostrar(el, { mensagem: 'Escolha como os comandos são confirmados.' });
      else if (e.caiu) mostrar(el, { cenario: escolha! });
      else if (e.executados.length === 0) mostrar(el, { mensagem: 'Execute o INSERT do pedido.' });
      else
        mostrar(el, {
          mensagem:
            e.modo === 'sozinho'
              ? 'O INSERT já foi confirmado sozinho. Antes do UPDATE, derrube o servidor.'
              : 'O INSERT está na transação, sem COMMIT. Antes do UPDATE, derrube o servidor.',
        });
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = !e;
    },
  };
}

function situacaoDa(e: EstadoDisputa, q: Quem): string {
  const s = e.sessoes[q];
  if (s.vendeu) return 'Vendeu a webcam.';
  if (s.semEstoque) return 'Sem estoque: não vendeu.';
  if (s.esperando) return 'Esperando o bloqueio da linha do P06.';
  const leu = s.lido !== undefined ? ` Leu ${s.lido}.` : '';
  return `Próximo passo: ${proximoPasso(e, q)}.${leu}`;
}

function ultimoItem(el: HTMLElement): Simulacao {
  let e: EstadoDisputa | null = null;
  return {
    recomecar() {
      e = null;
    },
    escolher(id) {
      if (id !== 'ler-depois-gravar' && id !== 'gravar-com-condicao') return;
      e = novaDisputa(id as Estrategia);
      return `${$(el, `[data-escolha="${id}"]`).textContent}. Avance a loja e o site na ordem que quiser.`;
    },
    agir(acao) {
      const q = acao.replace('avancar-', '') as Quem;
      if (!e || !QUEM.includes(q)) return;
      const antes = e.registro.length;
      e = avancar(e, q);
      const novas = e.registro.slice(antes).join('. ');
      return terminou(e) ? `${novas}. Fim: estoque ${formatar(e.estoque)}.` : novas;
    },
    desenhar() {
      marcarEscolha(el, e?.estrategia ?? null);
      $$(el, '[data-codigo-de]').forEach(
        (c) => (c.hidden = c.dataset['codigoDe'] !== e?.estrategia),
      );
      $(el, '[data-estoque]').innerHTML =
        `Estoque da webcam (P06) no banco: <strong>${e ? formatar(e.estoque) : 1}</strong>`;
      for (const q of QUEM) {
        const p = $(el, `[data-sessao="${q}"]`);
        $(p, '[data-situacao]').textContent = e ? situacaoDa(e, q) : 'Aguardando a estratégia.';
        ativar(el, `avancar-${q}`, !!e && podeAvancar(e, q));
      }
      $(el, '[data-registro]').innerHTML = (e?.registro ?? [])
        .map((r) => `<li>${escapar(r)}</li>`)
        .join('');
      if (!e) mostrar(el, { mensagem: 'Escolha uma estratégia.' });
      else if (!terminou(e)) mostrar(el, { mensagem: '' });
      else if (e.estrategia === 'gravar-com-condicao' || e.estoque < 0)
        mostrar(el, { cenario: e.estrategia });
      else
        mostrar(el, {
          mensagem:
            'Deu certo por sorte: uma sessão terminou antes de a outra ler. Recomece e tente a ordem "loja lê, site lê, loja grava, site grava".',
        });
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = !e;
    },
  };
}

const CONSULTA_DO_CENARIO: Record<string, Consulta> = {
  'consulta-oltp': 'pontual',
  'consulta-olap': 'analitica',
};

function consultas(el: HTMLElement): Simulacao {
  const pedidos = [...casoVendas.erp.pedidos];
  let escolha: string | null = null;
  return {
    recomecar() {
      escolha = null;
    },
    escolher(id) {
      const c = CONSULTA_DO_CENARIO[id];
      if (!c) return;
      escolha = id;
      return `${textoDoCenario(el, id)} Lê ${linhasPorExtenso(linhasLidas(c, pedidos).length)} de ${pedidos.length}.`;
    },
    agir() {},
    desenhar() {
      marcarEscolha(el, escolha);
      const lidas = escolha ? linhasLidas(CONSULTA_DO_CENARIO[escolha]!, pedidos) : [];
      $$(el, '[data-linha]').forEach((tr) => {
        const lida = lidas.includes(Number(tr.dataset['linha']));
        tr.classList.toggle('sim__linha--lida', lida);
        $(tr, '[data-lida]').textContent = lida ? 'sim' : '';
      });
      $(el, '[data-contagem]').textContent = escolha
        ? `Linhas lidas: ${lidas.length} de ${pedidos.length}.`
        : '';
      mostrar(
        el,
        escolha
          ? { cenario: escolha }
          : { mensagem: 'Escolha a consulta do vendedor ou a da diretoria.' },
      );
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = !escolha;
    },
  };
}

function preencherBarra(el: HTMLElement, chave: string, proporcao: number, valor: string): void {
  const b = $(el, `[data-barra="${chave}"]`);
  $(b, '.sim__barra-preenchida').style.setProperty('--proporcao', String(proporcao));
  $(b, '[data-valor]').textContent = valor;
}

const tempo = (ms: number | null) => (ms === null ? 'na hora' : `cerca de ${formatarTempo(ms)}`);

function volume(el: HTMLElement): Simulacao {
  const inicial = VOLUMES[0]!.id;
  const maximo = Math.max(...VOLUMES.map((v) => v.pedidos));
  let escolha = inicial;
  return {
    recomecar() {
      escolha = inicial;
    },
    escolher(id) {
      if (!VOLUMES.some((v) => v.id === id)) return;
      escolha = id;
      return `${textoDoCenario(el, id)}.`;
    },
    agir() {},
    desenhar() {
      const v = VOLUMES.find((x) => x.id === escolha)!;
      marcarEscolha(el, escolha);
      preencherBarra(
        el,
        'oltp',
        proporcaoLog(1, maximo),
        `${linhasPorExtenso(1)}, ${tempo(v.msOltp)}`,
      );
      preencherBarra(
        el,
        'olap',
        proporcaoLog(v.pedidos, maximo),
        `${linhasPorExtenso(v.pedidos)}, ${tempo(v.msOlap)}`,
      );
      mostrar(el, { cenario: escolha });
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = escolha === inicial;
    },
  };
}

function pico(el: HTMLElement): Simulacao {
  const ids = Object.keys(PICO);
  const inicial = ids[0]!;
  const maximo = Math.max(...Object.values(PICO));
  let escolha = inicial;
  return {
    recomecar() {
      escolha = inicial;
    },
    escolher(id) {
      if (!(id in PICO)) return;
      escolha = id;
      return `${$(el, `[data-escolha="${id}"]`).textContent}: ${textoDoCenario(el, id)}.`;
    },
    agir() {},
    desenhar() {
      marcarEscolha(el, escolha);
      const ms = PICO[escolha]!;
      preencherBarra(el, 'pedido', proporcaoLog(ms, maximo), tempo(ms));
      mostrar(el, { cenario: escolha });
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = escolha === inicial;
    },
  };
}

/** O campo novo: escolher o caminho e o lote mostra o que a tabela ou a leitura devolve. */
function campoNovo(el: HTMLElement): Simulacao {
  const inicial: { onde: Onde; lote: number } = { onde: 'tabela', lote: 2 };
  let e = { ...inicial };
  const vazio = '<i class="cena__vazio">vazio</i>';
  const celula = (v: string | null | undefined) => (v ? escapar(v) : vazio);

  function calcular(): { mensagem: string; tabela: string } {
    const lote = casoVendas.erp.lotes.find((l) => l.numero === e.lote)!;
    if (e.onde === 'tabela') {
      const carga = carregarNaTabela(lote);
      if (carga.parada.length) {
        return {
          mensagem: `Carga parada: a tabela não tem a coluna ${carga.parada.join(', ')}. Antes, alguém precisa acrescentá-la com ALTER TABLE.`,
          tabela: '',
        };
      }
      const linhas = [
        ...carga.gravados.map((p) => [p.id, p.data, 'gravada'] as const),
        ...carga.recusados.map(
          (r) => [r.pedido.id, r.pedido.data, `recusada: ${r.motivo}`] as const,
        ),
      ];
      return {
        mensagem: `${carga.gravados.length} linhas gravadas e ${carga.recusados.length} recusadas na entrada.`,
        tabela: `<table class="bloco__tabela"><thead><tr><th scope="col">id</th><th scope="col">data</th><th scope="col">na carga</th></tr></thead><tbody>${linhas
          .map(
            ([id, data, s]) =>
              `<tr><td>${celula(id)}</td><td>${escapar(data)}</td><td>${escapar(s)}</td></tr>`,
          )
          .join('')}</tbody></table>`,
      };
    }
    const schema = e.onde === 'raw7' ? SCHEMA_NOVO : SCHEMA_ANTIGO;
    const lidas = lerDaRaw(lote, schema);
    const comCanal = schema.includes('canal_venda');
    const vazios = lidas.filter((l) => !l.id || !l.data || (comCanal && !l.canal)).length;
    return {
      mensagem: `${lidas.length} linhas lidas com ${schema.length} colunas${vazios ? `, ${vazios} com campo vazio` : ''}. Nada foi recusado: o arquivo continua guardado como chegou.`,
      tabela: `<table class="bloco__tabela"><thead><tr><th scope="col">id</th><th scope="col">data</th>${comCanal ? '<th scope="col">canal_venda</th>' : ''}</tr></thead><tbody>${lidas
        .map(
          (l) =>
            `<tr><td>${celula(l.id)}</td><td>${celula(l.data)}</td>${comCanal ? `<td>${celula(l.canal)}</td>` : ''}</tr>`,
        )
        .join('')}</tbody></table>`,
    };
  }

  return {
    recomecar() {
      e = { ...inicial };
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      if (chave === 'onde' && ONDE.some(([o]) => o === valor)) e.onde = valor as Onde;
      else if (chave === 'lote') e.lote = Number(valor);
      else return;
      return calcular().mensagem;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) => {
        const [chave, valor] = b.dataset['escolha']!.split(':');
        const ligado = chave === 'onde' ? valor === e.onde : Number(valor) === e.lote;
        b.setAttribute('aria-pressed', String(ligado));
      });
      const r = calcular();
      $(el, '[data-mensagem]').textContent = r.mensagem;
      $(el, '[data-resultado-schema]').innerHTML = r.tabela;
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled =
        e.onde === inicial.onde && e.lote === inicial.lote;
    },
  };
}

// ---------- Sessão 2, segunda metade (Fase 11) ----------

function hdfs(el: HTMLElement): Simulacao {
  let paradas: number[] = [];
  const nome = (m: number) => casoVendas.erp.arquivoDoAno.maquinas[m]!;

  function calcular() {
    const d = disponiveis(new Set(paradas));
    const perdidos = d.filter((x) => !x.disponivel).map((x) => x.numero);
    const n = paradas.length;
    const mensagem =
      n === 0
        ? `Todas as máquinas ligadas: cada um dos ${BLOCOS.length} blocos tem ${BLOCOS[0]!.maquinas.length} cópias.`
        : perdidos.length === 0
          ? `Com ${n} ${n === 1 ? 'máquina parada' : 'máquinas paradas'}, todos os ${BLOCOS.length} blocos continuam disponíveis. O NameNode refaz as cópias que faltam.`
          : `Com ${n} máquinas paradas, ${perdidos.length === 1 ? `o bloco ${perdidos[0]} ficou` : `os blocos ${perdidos.join(' e ')} ficaram`} sem nenhuma cópia: o arquivo não pode ser lido inteiro.`;
    const tabela = `<table class="bloco__tabela"><thead><tr><th scope="col">bloco</th><th scope="col">cópias ligadas</th><th scope="col">onde</th></tr></thead><tbody>${d
      .map(
        (x) =>
          `<tr><td>bloco ${x.numero}</td><td>${x.vivas.length}</td><td>${x.vivas.length ? x.vivas.map((m) => escapar(nome(m))).join(', ') : '<strong>indisponível</strong>'}</td></tr>`,
      )
      .join('')}</tbody></table>`;
    return { mensagem, tabela };
  }

  return {
    recomecar() {
      paradas = [];
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      if (chave !== 'maquina') return;
      const m = Number(valor);
      paradas = paradas.includes(m) ? paradas.filter((x) => x !== m) : [...paradas, m];
      return calcular().mensagem;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          String(paradas.includes(Number(b.dataset['escolha']!.split(':')[1]))),
        ),
      );
      const r = calcular();
      $(el, '[data-mensagem]').textContent = r.mensagem;
      $(el, '[data-resultado-blocos]').innerHTML = r.tabela;
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = paradas.length === 0;
    },
  };
}

function parquet(el: HTMLElement): Simulacao {
  const inicial = ['produto_id', 'quantidade'];
  let colunas = [...inicial];

  const calcular = () => (colunas.length === 0 ? null : lerColunas(colunas));
  const mensagem = () => {
    const l = calcular();
    if (!l) return 'Escolha ao menos uma coluna.';
    const pct = Math.round((l.parquet / l.total) * 100);
    return `Com ${colunas.length} de ${COLUNAS.length} colunas, o CSV lê o arquivo inteiro e o Parquet lê ${pct}% dele.`;
  };

  return {
    recomecar() {
      colunas = [...inicial];
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      if (chave !== 'coluna' || !valor || !COLUNAS.includes(valor)) return;
      colunas = colunas.includes(valor)
        ? colunas.filter((c) => c !== valor)
        : COLUNAS.filter((c) => c === valor || colunas.includes(c));
      return mensagem();
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          String(colunas.includes(b.dataset['escolha']!.split(':')[1]!)),
        ),
      );
      const l = calcular();
      const total = l?.total ?? 1;
      for (const [chave, valor] of [
        ['csv', l?.csv ?? 0],
        ['parquet', l?.parquet ?? 0],
      ] as const) {
        const b = $(el, `[data-barra="${chave}"]`);
        $(b, '[data-valor]').textContent = l
          ? `${valor} de ${total} bytes (${Math.round((valor / total) * 100)}%)`
          : '—';
        $(b, '.sim__barra-preenchida').style.width = `${(valor / total) * 100}%`;
      }
      $(el, '[data-mensagem]').textContent = mensagem();
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled =
        colunas.join() === inicial.join();
    },
  };
}

function iceberg(el: HTMLElement): Simulacao {
  const atual = SNAPSHOTS.at(-1)!.id;
  let escolhido = atual;
  const vazio = '<i class="cena__vazio">vazio</i>';

  function calcular() {
    const { colunas, linhas } = lerTabela(escolhido === atual ? undefined : escolhido);
    const mostrar = [
      'id',
      'data',
      'quantidade',
      ...(colunas.includes('canal_venda') ? ['canal_venda'] : []),
    ];
    const semCanal = linhas.filter((l) => l['canal_venda'] === null).length;
    const mensagem =
      escolhido === atual
        ? `Snapshot ${escolhido}, o atual: ${linhas.length} pedidos e ${colunas.length} colunas. ${semCanal} pedidos aparecem com canal_venda vazio, porque o arquivo deles não tem a coluna.`
        : `Snapshot ${escolhido}, lido com VERSION AS OF: ${linhas.length} pedidos e ${colunas.length} colunas. Naquele momento, canal_venda ainda não existia.`;
    const tabela = `<table class="bloco__tabela"><thead><tr>${mostrar.map((c) => `<th scope="col">${escapar(c)}</th>`).join('')}</tr></thead><tbody>${linhas
      .map(
        (l) =>
          `<tr>${mostrar.map((c) => `<td>${l[c] === null || l[c] === undefined ? vazio : escapar(String(l[c]))}</td>`).join('')}</tr>`,
      )
      .join('')}</tbody></table>`;
    return { mensagem, tabela };
  }

  return {
    recomecar() {
      escolhido = atual;
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      const n = Number(valor);
      if (chave !== 'snapshot' || !SNAPSHOTS.some((x) => x.id === n)) return;
      escolhido = n;
      return calcular().mensagem;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) =>
        b.setAttribute(
          'aria-pressed',
          String(Number(b.dataset['escolha']!.split(':')[1]) === escolhido),
        ),
      );
      const r = calcular();
      $(el, '[data-mensagem]').textContent = r.mensagem;
      $(el, '[data-resultado-iceberg]').innerHTML = r.tabela;
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = escolhido === atual;
    },
  };
}

/** O mesmo pedido, guardado de um jeito em cada área. */
const MENSAGEM_DA_AREA: Record<Area, string> = {
  bronze: 'Na Bronze, o PED-0004 é a linha que veio do ERP, com origem, lote e data de ingestão.',
  silver: 'Na Silver, o PED-0004 tem tipos e está ligado ao cliente C-04 do CRM.',
  gold: 'Na Gold, o PED-0004 está somado nas vendas de fevereiro do Centro-Oeste.',
};

function areas(el: HTMLElement): Simulacao {
  let escolhida: Area = 'bronze';
  return {
    recomecar() {
      escolhida = 'bronze';
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      if (chave !== 'area' || !AREAS.includes(valor as Area)) return;
      escolhida = valor as Area;
      return MENSAGEM_DA_AREA[escolhida];
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset['escolha'] === `area:${escolhida}`)),
      );
      const alvo = $(el, '[data-resultado-area]');
      if (alvo.dataset['area'] !== escolhida) {
        alvo.innerHTML = areaEscolhida(escolhida);
        alvo.dataset['area'] = escolhida;
      }
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = escolhida === 'bronze';
    },
  };
}

/** Escolhe um campo do Cliente canônico e mostra de onde ele vem. */
function traducao(el: HTMLElement): Simulacao {
  let escolhido: CampoCanonico = 'chave';
  return {
    recomecar() {
      escolhido = 'chave';
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      if (chave !== 'campo' || !CAMPOS.includes(valor as CampoCanonico)) return;
      escolhido = valor as CampoCanonico;
      const t = TRADUCAO_DO_CLIENTE[escolhido];
      return `${t.rotulo}: vem de ${t.vemDe}. ${t.regra}`;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset['escolha'] === `campo:${escolhido}`)),
      );
      const alvo = $(el, '[data-resultado-campo]');
      if (alvo.dataset['campo'] !== escolhido) {
        alvo.innerHTML = campoEscolhido(escolhido);
        alvo.dataset['campo'] = escolhido;
      }
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = escolhido === 'chave';
    },
  };
}

/** Liga e desliga as regras da Silver e a correção, e mostra a Silver e a Gold. */
function reprocesso(el: HTMLElement): Simulacao {
  let regras: RegrasDaSilver = { ...REGRAS_PADRAO };
  const igualAoPadrao = () =>
    (Object.keys(REGRAS_PADRAO) as (keyof RegrasDaSilver)[]).every(
      (k) => regras[k] === REGRAS_PADRAO[k],
    );
  return {
    recomecar() {
      regras = { ...REGRAS_PADRAO };
    },
    escolher(id) {
      const [chave, valor] = id.split(':') as [string, keyof RegrasDaSilver];
      if (chave !== 'regra' || !(valor in REGRAS_PADRAO)) return;
      regras = { ...regras, [valor]: !regras[valor] };
      const { separados, avisos } = naSilver(regras);
      const r = reconciliar('2026-02', regras);
      return `${NOME_DA_REGRA[valor]} ${regras[valor] ? 'ligado' : 'desligado'}. ${
        separados.length
          ? `${separados.length} ${separados.length === 1 ? 'pedido separado' : 'pedidos separados'}`
          : 'Nenhum pedido separado'
      }. Fevereiro soma ${reais(r.gold)}.${avisos.length ? ' Atenção: um pedido entrou com uma data que não existe.' : ''}`;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) => {
        const k = b.dataset['escolha']!.split(':')[1] as keyof RegrasDaSilver;
        b.setAttribute('aria-pressed', String(regras[k]));
      });
      const alvo = $(el, '[data-resultado-reprocesso]');
      const chave = JSON.stringify(regras);
      if (alvo.dataset['regras'] !== chave) {
        alvo.innerHTML = reprocessoEscolhido(regras);
        alvo.dataset['regras'] = chave;
      }
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = igualAoPadrao();
    },
  };
}

/** Troca o grão da fato e mostra as linhas e as perguntas que sobram. */
function grao(el: HTMLElement): Simulacao {
  let escolhido: Grao = 'pedido';
  return {
    recomecar() {
      escolhido = 'pedido';
    },
    escolher(id) {
      const [chave, valor] = id.split(':');
      if (chave !== 'grao' || !GRAOS.includes(valor as Grao)) return;
      escolhido = valor as Grao;
      const r = trocarGrao(escolhido);
      const sim = r.respostas.filter((x) => x.responde).length;
      return `Grão: ${NOME_DO_GRAO[escolhido]}. ${r.linhas} linhas. Responde ${sim} de ${r.respostas.length} perguntas.`;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.dataset['escolha'] === `grao:${escolhido}`)),
      );
      const alvo = $(el, '[data-resultado-grao]');
      if (alvo.dataset['grao'] !== escolhido) {
        alvo.innerHTML = graoEscolhido(escolhido);
        alvo.dataset['grao'] = escolhido;
      }
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = escolhido === 'pedido';
    },
  };
}

/** Escolhe o nível de cada hierarquia e mostra a tabela somada. */
function subida(el: HTMLElement): Simulacao {
  let niveis: Niveis = { ...NIVEIS_DETALHADOS };
  const igual = () =>
    (Object.keys(niveis) as (keyof Niveis)[]).every((h) => niveis[h] === NIVEIS_DETALHADOS[h]);
  return {
    recomecar() {
      niveis = { ...NIVEIS_DETALHADOS };
    },
    escolher(id) {
      const [h, n] = id.split(':') as [keyof Niveis, string];
      if (!(h in HIERARQUIAS) || !(HIERARQUIAS[h] as readonly string[]).includes(n)) return;
      niveis = { ...niveis, [h]: n };
      const linhas = agregar(niveis);
      return `${NOME_DA_HIERARQUIA[h]}: ${NOME_DO_NIVEL[n as keyof typeof NOME_DO_NIVEL]}. ${linhas.length} ${linhas.length === 1 ? 'linha' : 'linhas'}. Total ${reais(totalDe(linhas))}.`;
    },
    agir() {},
    desenhar() {
      $$(el, '[data-escolha]').forEach((b) => {
        const [h, n] = b.dataset['escolha']!.split(':') as [keyof Niveis, string];
        b.setAttribute('aria-pressed', String(niveis[h] === n));
      });
      const alvo = $(el, '[data-resultado-niveis]');
      const chave = JSON.stringify(niveis);
      if (alvo.dataset['niveis'] !== chave) {
        alvo.innerHTML = niveisEscolhidos(niveis);
        alvo.dataset['niveis'] = chave;
      }
      $<HTMLButtonElement>(el, '[data-acao="recomecar"]').disabled = igual();
    },
  };
}

const CRIAR: Partial<Record<InteracaoId, (el: HTMLElement) => Simulacao>> = {
  'oltp-transacao': transacao,
  'oltp-queda': queda,
  'oltp-ultimo-item': ultimoItem,
  'olap-consultas': consultas,
  'olap-volume': volume,
  'olap-pico': pico,
  'schema-campo-novo': campoNovo,
  'hdfs-blocos': hdfs,
  'parquet-colunas': parquet,
  'iceberg-snapshots': iceberg,
  'areas-pedido': areas,
  'traducao-canonica': traducao,
  reprocessar: reprocesso,
  'estrela-grao': grao,
  'subir-descer': subida,
};

/** Liga cada simulação da página; devolve a função de limpeza. */
export function montarSimulacoes(main: HTMLElement): () => void {
  const limpezas = $$(main, '.sim[data-interacao]').map((el) => {
    const criar = CRIAR[el.dataset['interacao'] as InteracaoId];
    if (!criar) return () => {};
    const sim = criar(el);
    const avisar = (texto: string | void) => {
      if (texto) $(el, '[data-aviso]').textContent = texto.replace(/\s+/g, ' ').trim();
    };
    sim.desenhar();

    const aoClicar = (ev: MouseEvent) => {
      const alvo = ev.target as HTMLElement;
      const opcao = alvo.closest<HTMLElement>('[data-escolha]');
      const acao = alvo.closest<HTMLButtonElement>('[data-acao]');
      if (opcao) avisar(sim.escolher?.(opcao.dataset['escolha']!));
      else if (acao?.dataset['acao'] === 'recomecar') {
        sim.recomecar();
        avisar('Exemplo recomeçado.');
      } else if (acao) avisar(sim.agir(acao.dataset['acao']!));
      else return;
      sim.desenhar();
      // Se o botão usado ficou desativado, o foco vai para o próximo botão ativo.
      const focado = document.activeElement as HTMLButtonElement | null;
      if (focado && el.contains(focado) && focado.disabled) {
        const botoes = $$<HTMLButtonElement>(el, 'button');
        const depois = botoes.slice(botoes.indexOf(focado) + 1).concat(botoes);
        depois.find((b) => !b.disabled)?.focus();
      }
    };
    el.addEventListener('click', aoClicar);
    return () => el.removeEventListener('click', aoClicar);
  });
  return () => limpezas.forEach((l) => l());
}
