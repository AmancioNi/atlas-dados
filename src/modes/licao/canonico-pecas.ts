/**
 * As peças da segunda metade da sessão 3 (Fase 13), em HTML: os dois
 * contextos e a ficha do Cliente canônico, e a Bronze, a Silver e a Gold do
 * pedido inválido. A cena narrada e o "Experimente" usam as mesmas peças; os
 * valores vêm de `src/lib/simulacao/areas`.
 */
import { casoVendas, linhaDoArquivo } from '../../content/caso-vendas';
import {
  TRADUCAO_DO_CLIENTE,
  clienteCanonico,
  naSilver,
  reais,
  reconciliar,
  type CampoCanonico,
  type RegrasDaSilver,
} from '../../lib/simulacao/areas';
import { escapar } from '../../lib/texto';
import { mesCurto } from './areas-pecas';

/* ------------------------------------------------- A tradução canônica */

export const CLIENTE_ERP = 'E-104';
const erp = casoVendas.erp.clientes.find((c) => c.id === CLIENTE_ERP)!;
const canonico = clienteCanonico(CLIENTE_ERP);
const crm = casoVendas.crm.clientes.find((c) => c.id === canonico.origens.crm)!;

export const CAMPOS: CampoCanonico[] = ['chave', 'nome', 'regiao', 'origens'];

/** Que campo de cada contexto alimenta cada campo do canônico. */
const ORIGEM: Record<CampoCanonico, { erp: string[]; crm: string[] }> = {
  chave: { erp: ['documento'], crm: ['documento'] },
  nome: { erp: ['nome'], crm: [] },
  regiao: { erp: [], crm: ['cidade', 'regiao'] },
  origens: { erp: ['id'], crm: ['id'] },
};

const linhaDoContexto = (campo: string, rotulo: string, valor: string, codigo = false) =>
  `<div data-origem="${campo}"><dt>${escapar(rotulo)}</dt><dd>${codigo ? `<code>${escapar(valor)}</code>` : escapar(valor)}</dd></div>`;

export function contextoHtml(lado: 'erp' | 'crm'): string {
  if (lado === 'erp')
    return `<p class="cena__contexto-nome"><span class="mao">Faturamento</span> <small>ERP</small></p>
      <p class="cena__contexto-sentido">"cliente" = quem compra e é faturado</p>
      <dl class="cena__campos">
        ${linhaDoContexto('id', 'id', erp.id)}
        ${linhaDoContexto('nome', 'nome', erp.nome)}
        ${linhaDoContexto('documento', 'documento', erp.documento, true)}
      </dl>`;
  return `<p class="cena__contexto-nome"><span class="mao">Relacionamento</span> <small>CRM</small></p>
    <p class="cena__contexto-sentido">"cliente" = quem é atendido e acompanhado</p>
    <dl class="cena__campos">
      ${linhaDoContexto('id', 'id', crm.id)}
      ${linhaDoContexto('nome', 'nome', crm.nome)}
      ${linhaDoContexto('documento', 'documento', crm.documento, true)}
      ${linhaDoContexto('cidade', 'cidade', crm.cidade)}
      ${linhaDoContexto('regiao', 'região', crm.regiao)}
    </dl>`;
}

const VALOR_CANONICO: Record<CampoCanonico, string> = {
  chave: `<code>${escapar(canonico.chave)}</code>`,
  nome: escapar(canonico.nome),
  regiao: `${escapar(canonico.cidade)} · ${escapar(canonico.regiao)}`,
  origens: `${escapar(canonico.origens.erp)} · ${escapar(canonico.origens.crm)}`,
};

/** A ficha do Cliente canônico; na cena, cada linha aparece com o seu passo. */
export function fichaCanonicaHtml(): string {
  return `<p class="cena__contexto-nome"><span class="mao">Cliente canônico</span> <small>Silver</small></p>
    <dl class="cena__ficha-canonica">${CAMPOS.map(
      (c) =>
        `<div data-parte="canon-${c}" data-campo-canonico="${c}"><dt>${escapar(TRADUCAO_DO_CLIENTE[c].rotulo)} <small>de ${TRADUCAO_DO_CLIENTE[c].vemDe}</small></dt><dd>${VALOR_CANONICO[c]}</dd></div>`,
    ).join('')}</dl>`;
}

/** A normalização do documento, que vira a chave comum. */
export const normalizacaoHtml = () =>
  `<p><code>${escapar(erp.documento)}</code> → <code>${escapar(canonico.chave)}</code> ← <code>${escapar(crm.documento)}</code></p>
   <small>sem pontuação, em maiúsculas</small>`;

/** A fonte nova do passo 4: só uma ilustração. */
export const lojaOnlineHtml = () =>
  `<p class="cena__contexto-nome"><span class="mao">Loja online</span> <small>fonte nova · ilustrativa</small></p>
   <p class="cena__contexto-sentido">ganha só a tradução dela para o canônico</p>`;

/** Os campos de cada contexto que alimentam um campo do canônico. */
export const origemDoCampo = (campo: CampoCanonico) => ORIGEM[campo];

/** A escolha do "Experimente" da tradução: de onde vem o campo e com qual regra. */
export function campoEscolhido(campo: CampoCanonico): string {
  const t = TRADUCAO_DO_CLIENTE[campo];
  const o = ORIGEM[campo];
  const valores = (lado: 'erp' | 'crm', nomes: string[]) =>
    nomes
      .map((n) => {
        const fonte = (lado === 'erp' ? erp : crm) as unknown as Record<string, string>;
        return `<code>${escapar(fonte[n] ?? '')}</code>`;
      })
      .join(' · ') || '<small>não entra</small>';
  return `<div class="cena__contexto cena__ficha-livre">
      <p class="cena__contexto-nome"><span class="mao">${escapar(t.rotulo)}</span> <small>Cliente canônico</small></p>
      <p class="cena__canon-valor">${VALOR_CANONICO[campo]}</p>
      <dl class="cena__campos">
        <div><dt>vem de</dt><dd>${t.vemDe}</dd></div>
        <div><dt>regra</dt><dd>${escapar(t.regra)}</dd></div>
      </dl>
    </div>
    <div class="cena__contexto cena__ficha-livre">
      <p class="cena__contexto-nome"><span class="mao">Nos contextos</span></p>
      <dl class="cena__campos">
        <div><dt>Faturamento</dt><dd>${valores('erp', o.erp)}</dd></div>
        <div><dt>Relacionamento</dt><dd>${valores('crm', o.crm)}</dd></div>
      </dl>
    </div>`;
}

/* --------------------------------------------- Separar, corrigir, reprocessar */

export const MES_DA_CORRECAO = '2026-02';
const lote1 = casoVendas.erp.lotes[0]!;
const correcao = casoVendas.erp.loteDeCorrecao;
const dataBr = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const ingestao = (quando: string) => `${dataBr(quando.slice(0, 10))} ${quando.slice(11)}`;

/** As linhas do lote 1 que a Silver separa, como vieram. */
const separadosDoLote1 = naSilver().separados.map((s) => lote1.pedidos[s.posicao - 1]!);

export const NOME_DA_REGRA: Record<keyof RegrasDaSilver, string> = {
  idObrigatorio: 'ID obrigatório',
  dataValida: 'data válida',
  correcao: 'lote de correção',
};

const loteHtml = (numero: number, arquivo: string, quando: string, linhas: string[], parte = '') =>
  `<div class="cena__lote"${parte ? ` data-parte="${parte}"` : ''}>
    <p class="cena__lote-nome"><b>lote ${numero}</b> · ${escapar(arquivo)} <small>${ingestao(quando)}</small></p>
    ${linhas.map((l) => `<code>${escapar(l)}</code>`).join('')}
  </div>`;

/** A Bronze: o lote 1 (só as linhas com defeito) e, depois, o lote 3 ao lado. */
export function bronzeDoReprocessoHtml(): string {
  return `${loteHtml(
    lote1.numero,
    lote1.arquivo,
    lote1.ingeridoEm,
    separadosDoLote1.map((p) => linhaDoArquivo(p, lote1.colunas)),
  )}
  ${loteHtml(
    correcao.numero,
    correcao.arquivo,
    correcao.ingeridoEm,
    correcao.pedidos.map((p) => linhaDoArquivo(p, correcao.colunas)),
    'bronze-lote3',
  )}`;
}

/** A Silver com as regras dadas: as regras, os separados e os avisos. */
export function silverDoReprocessoHtml(regras: Partial<RegrasDaSilver>): string {
  const r = { idObrigatorio: true, dataValida: true, correcao: false, ...regras };
  const { validos, separados, avisos } = naSilver(r);
  const corrigidos = validos.filter((p) => p.lote === correcao.numero);
  const regra = (k: 'idObrigatorio' | 'dataValida') =>
    `<li${r[k] ? '' : ' data-desligada'}>${r[k] ? '✓' : '✗'} ${NOME_DA_REGRA[k]}</li>`;
  return `<ul class="cena__regras">${regra('idObrigatorio')}${regra('dataValida')}</ul>
    <p class="cena__validos">${validos.length} pedidos válidos</p>
    <div class="cena__separados"${separados.length ? '' : ' data-vazia'}>
      <p class="mao">separados para análise</p>
      ${
        separados.length
          ? `<ul>${separados
              .map(
                (s) =>
                  `<li><b>${escapar(s.id || `posição ${s.posicao}`)}</b> · ${escapar(s.motivo)}</li>`,
              )
              .join('')}</ul>`
          : '<p class="cena__nada">nenhum</p>'
      }
    </div>
    ${corrigidos.length ? `<p class="cena__corrigidos">do lote 3: ${corrigidos.map((p) => `<b>${escapar(p.id)}</b>`).join(', ')}</p>` : ''}
    ${avisos.map((a) => `<p class="cena__aviso-data">⚠ ${escapar(a.id)} entrou com uma data que não existe</p>`).join('')}`;
}

/** A Gold de fevereiro e a conferência com a Silver. */
export function goldDoReprocessoHtml(regras: Partial<RegrasDaSilver>): string {
  const r = reconciliar(MES_DA_CORRECAO, regras);
  const avisos = naSilver(regras).avisos;
  return `<p class="cena__mart mao">vendas de ${mesCurto(MES_DA_CORRECAO)}</p>
    <p class="cena__total">${reais(r.gold)}</p>
    <p class="cena__conferencia">Silver ${reais(r.silver)} = Gold ${reais(r.gold)} ${r.bate ? '✓' : '✗'}</p>
    ${avisos.length ? `<p class="cena__aviso-data">⚠ o total inclui ${avisos.map((a) => escapar(a.id)).join(', ')}, com uma data que não existe</p>` : ''}`;
}

/** As pendências que voltam ao ERP. */
export function pendenciasHtml(): string {
  return `<p class="cena__contexto-nome"><span class="mao">ERP</span> <small>pendências</small></p>
    <ul class="cena__pendencias">${naSilver()
      .separados.map(
        (s) => `<li><b>${escapar(s.id || `posição ${s.posicao}`)}</b> · ${escapar(s.motivo)}</li>`,
      )
      .join('')}</ul>
    <p class="cena__corrigido mao" data-parte="erp-corrigido">corrigido na origem → lote 3</p>`;
}

/** O resultado do "Experimente" do reprocessamento. */
export function reprocessoEscolhido(regras: RegrasDaSilver): string {
  return `<div class="cena__area cena__area--silver cena__area--livre">
      <p class="cena__area-nome"><span class="mao">Silver</span> <small>validar e integrar</small></p>
      <div class="cena__area-corpo">${silverDoReprocessoHtml(regras)}</div>
    </div>
    <div class="cena__area cena__area--gold cena__area--livre">
      <p class="cena__area-nome"><span class="mao">Gold</span> <small>preparar para análise</small></p>
      <div class="cena__area-corpo">${goldDoReprocessoHtml(regras)}</div>
    </div>`;
}
