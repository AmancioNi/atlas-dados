/**
 * Os exemplos narrados da sessão 2 (Fase 10): o arquivo de pedidos do ERP
 * passa por dois caminhos. À esquerda, a tabela do banco confere o schema antes
 * de gravar (schema-on-write); à direita, a área RAW guarda tudo e o schema
 * vem na leitura (schema-on-read). O estado vem de `src/lib/simulacao/schemas`.
 */
import { casoVendas, type LoteDePedidos } from '../../content/caso-vendas';
import type { Exemplo } from '../../content/types';
import {
  SCHEMA_ANTIGO,
  SCHEMA_NOVO,
  carregarNaTabela,
  lerDaRaw,
  type LinhaLida,
} from '../../lib/simulacao/schemas';
import { escapar } from '../../lib/texto';
import {
  carimbar,
  cenaAte,
  explicacaoFinal,
  peca,
  preencher,
  quadro,
  selo,
  sentencas,
  seta,
  svg,
  texto,
  type Selo,
} from './exemplos';
import type { Cena, Momento, PassoLicao } from './modelo';
import { experimente, passoExperimente, type Montagem } from './montagem';
import { estadoFinal } from './motor';

const LOTES = casoVendas.erp.lotes;

export interface EstadoSchemas {
  /** O lote no alto do palco (índice em `LOTES`), ou nenhum. */
  arquivo: number | null;
  /** As linhas que a tabela recusou aparecem riscadas no arquivo. */
  barradas: boolean;
  /** Os ids gravados na tabela do banco. */
  tabela: string[];
  /** A anotação de erro na tabela: as linhas recusadas ou a coluna que falta. */
  aviso: string | null;
  selo: Selo | null;
  /** Os números dos lotes guardados na RAW. */
  gaveta: number[];
  consulta: { colunas: number; linhas: LinhaLida[]; de: number } | null;
}

const VAZIO: EstadoSchemas = {
  arquivo: null,
  barradas: false,
  tabela: [],
  aviso: null,
  selo: null,
  gaveta: [],
  consulta: null,
};

/** "2026-04-01 03:00" → "01/04/2026, 3h". */
export function quandoIngerido(l: LoteDePedidos): string {
  const [data, hora] = l.ingeridoEm.split(' ');
  const [ano, mes, dia] = data!.split('-');
  return `${dia}/${mes}/${ano}, ${Number(hora!.split(':')[0])}h`;
}

// ---------- Desenho ----------

/** O desenho: o arquivo no alto, a portaria à esquerda, o arquivo da RAW à direita. */
function desenho(): string {
  // A portaria: dois postes e a cancela listrada.
  const portaria = `<path d="M150 204 v58 M290 204 v58" stroke-width="4"/>
    <rect x="150" y="212" width="140" height="16" rx="5" fill="#fdfaf6"/>
    <path d="M168 212 l-12 16 M196 212 l-12 16 M224 212 l-12 16 M252 212 l-12 16 M280 212 l-12 16" stroke="#c2412f" stroke-width="5"/>`;
  // O arquivo da RAW: um móvel com duas gavetas.
  const movel = `<rect x="600" y="200" width="150" height="62" rx="8" fill="#d9cbef"/>
    <path d="M600 231 h150" stroke-width="2"/>
    <path d="M660 216 h30 M660 247 h30" stroke-width="4"/>`;
  return svg(
    `${portaria}${movel}
     ${seta('s-tabela', 'M300 166 C 262 176, 236 186, 222 198')}
     ${seta('s-raw', 'M600 166 C 640 174, 664 182, 674 192')}
     ${seta('s-ler', 'M760 244 C 846 262, 872 340, 860 406', true)}`,
    `${texto(220, 286, 'tabela do banco', 'cena__nome')}
     ${texto(220, 310, 'schema-on-write', 'cena__nome cena__nome--menor cena__nome--roxo')}
     ${texto(675, 286, 'área RAW', 'cena__nome')}
     ${texto(675, 310, 'schema-on-read', 'cena__nome cena__nome--menor cena__nome--roxo')}`,
  );
}

const vazio = '<i class="cena__vazio">vazio</i>';

function linhasDoArquivo(i: number, barradas: boolean): string {
  const l = LOTES[i]!;
  const novo = l.colunas.includes('canal_venda');
  const cab = `<li class="cena__arquivo-cabecalho"><code>id,data,…${novo ? ',<mark>canal_venda</mark>' : ''}</code></li>`;
  const recusas = new Map(carregarNaTabela(LOTES[0]!).recusados.map((r) => [r.pedido, r.motivo]));
  return (
    cab +
    l.pedidos
      .map((p) => {
        const motivo = barradas ? recusas.get(p) : undefined;
        const canal = novo ? `,<mark>${escapar(p.canalVenda ?? '')}</mark>` : '';
        return `<li${motivo ? ` class="cena__linha--recusada" title="${motivo}"` : ''}><code>${escapar(p.id)},${escapar(p.data)},…${canal}</code>${motivo ? '<span class="mao" aria-hidden="true"> ✗</span>' : ''}</li>`;
      })
      .join('')
  );
}

function tabelaDaConsulta(c: NonNullable<EstadoSchemas['consulta']>): string {
  const comCanal = c.colunas === SCHEMA_NOVO.length;
  const celula = (v: string | null | undefined) => (v ? escapar(v) : vazio);
  return `<thead><tr><th scope="col">id</th><th scope="col">data</th>${comCanal ? '<th scope="col">canal_venda</th>' : ''}</tr></thead>
    <tbody>${c.linhas
      .map(
        (l) =>
          `<tr${!l.id || !l.data ? ' class="cena__linha--vazia"' : ''}><td>${celula(l.id)}</td><td>${celula(l.data)}</td>${comCanal ? `<td>${celula(l.canal)}</td>` : ''}</tr>`,
      )
      .join('')}</tbody>`;
}

function desenharSchemas(raiz: HTMLElement, e: EstadoSchemas, animar: boolean): void {
  const l = e.arquivo === null ? null : LOTES[e.arquivo]!;
  preencher(raiz, 'arquivo-nome', l ? `${escapar(l.arquivo)} · lote ${l.numero}` : '…', animar);
  preencher(
    raiz,
    'arquivo-linhas',
    e.arquivo === null ? '' : linhasDoArquivo(e.arquivo, e.barradas),
    animar,
  );
  // Em duas colunas quando o lote é comprido, para caber no alto do quadro.
  raiz
    .querySelector('.cena__arquivo-linhas')
    ?.classList.toggle('cena__arquivo-linhas--colunas', (l?.pedidos.length ?? 0) > 5);
  preencher(
    raiz,
    'tabela',
    e.tabela.length
      ? e.tabela.map((id) => `<span class="cena__chip">${escapar(id)}</span>`).join('')
      : '…',
    animar,
  );
  preencher(raiz, 'aviso', e.aviso ? `✗ ${escapar(e.aviso)}` : '', animar);
  preencher(
    raiz,
    'gaveta',
    e.gaveta.length
      ? e.gaveta
          .map((n) => {
            const lote = LOTES.find((x) => x.numero === n)!;
            return `<li><b>lote ${n}</b> · ${lote.origem} · ${quandoIngerido(lote)} · ${lote.pedidos.length} linhas</li>`;
          })
          .join('')
      : '<li>…</li>',
    animar,
  );
  if (e.consulta) {
    preencher(
      raiz,
      'consulta-titulo',
      `lendo com ${e.consulta.colunas} colunas <small>(${e.consulta.linhas.length} de ${e.consulta.de} linhas)</small>`,
      animar,
    );
    preencher(raiz, 'consulta', tabelaDaConsulta(e.consulta), animar);
  }
  raiz.querySelectorAll<HTMLElement>('[data-peca]').forEach((el) => {
    const mostrar =
      el.dataset['peca'] === 'aviso'
        ? !!e.aviso
        : el.dataset['peca'] === 'consulta'
          ? !!e.consulta
          : true;
    el.hidden = !mostrar;
  });
  carimbar(raiz, e.selo, animar);
}

function palcoDaCena(n: number, livre = ''): string {
  const pecas = [
    peca(
      230,
      6,
      440,
      `<p class="cena__ficha-titulo mao" data-campo="arquivo-nome"></p><ol class="cena__arquivo-linhas" data-campo="arquivo-linhas"></ol>`,
      'cena__arquivo',
    ),
    peca(
      20,
      326,
      420,
      `<p class="cena__ficha-titulo mao">tabela pedido</p><p class="cena__chips" data-campo="tabela"></p><p class="cena__recusadas mao" data-campo="aviso" data-peca="aviso" hidden></p>`,
      'cena__tabela-banco',
    ),
    peca(
      480,
      326,
      330,
      `<p class="cena__ficha-titulo mao">guardado</p><ul class="cena__gaveta-lotes" data-campo="gaveta"></ul>`,
      'cena__gaveta',
    ),
    peca(
      480,
      414,
      400,
      `<p class="cena__ficha-titulo mao" data-campo="consulta-titulo"></p><table class="cena__consulta-tabela" data-campo="consulta"></table>`,
      'cena__consulta',
      ' data-peca="consulta" hidden',
    ),
    selo(300, 220),
  ].join('');
  return `${cenaAte(n, quadro(`${desenho()}${pecas}`, ['pedido', 'leitura']))}${livre}`;
}

const codigoExtra = (codigo?: string) =>
  codigo ? { extra: `<pre class="licao__codigo"><code>${escapar(codigo)}</code></pre>` } : {};

type Roteiros = Record<string, Momento<EstadoSchemas>[]>;

/** Um passo por cenário: o rótulo vira o título, e o título e as frases da explicação, as frases. */
function passosDosCenarios(
  b: Exemplo,
  inicio: EstadoSchemas,
  roteiros: Roteiros,
): PassoLicao<EstadoSchemas>[] {
  let estado = structuredClone(inicio);
  return b.cenarios.map((c) => {
    const passo: PassoLicao<EstadoSchemas> = {
      titulo: c.rotulo,
      frases: [c.titulo, ...sentencas(c.explicacao)],
      inicio: structuredClone(estado),
      roteiro: roteiros[c.id] ?? [],
      ...codigoExtra(c.codigo),
    };
    estado = estadoFinal(passo);
    return passo;
  });
}

const lote = (i: number, rotulo = `lote ${LOTES[i]!.numero}`) => ({
  rotulo,
  tipo: 'pedido' as const,
});

// ---------- 1. O mesmo arquivo, dois caminhos ----------

export function doisCaminhos(b: Exemplo): Montagem {
  const carga = carregarNaTabela(LOTES[0]!);
  const lidas = lerDaRaw(LOTES[0]!, SCHEMA_ANTIGO);
  // A consulta mostra o trecho com o PED-0006 e o pedido sem ID.
  const inicioDoTrecho = Math.max(0, LOTES[0]!.pedidos.findIndex((p) => p.id === 'PED-0006') - 1);
  const trecho = lidas.slice(inicioDoTrecho, inicioDoTrecho + 4);

  const roteiros: Roteiros = {
    'arquivo-chega': [
      { frase: 0, pausa: 300, depois: (e) => void (e.arquivo = 0) },
      { frase: 1, pausa: 700 },
    ],
    portaria: [
      { frase: 1, pacote: { caminho: 's-tabela', ...lote(0) } },
      { frase: 1, pausa: 300, depois: (e) => void (e.barradas = true) },
      {
        frase: 2,
        pausa: 500,
        depois: (e) => {
          e.tabela = carga.gravados.map((p) => p.id);
          e.aviso = `recusadas: ${carga.recusados
            .map((r) => `${r.pedido.id || 'sem ID'} (${r.motivo})`)
            .join(', ')}`;
          e.selo = { texto: `${carga.recusados.length} recusadas`, tipo: 'problema' };
        },
      },
    ],
    gaveta: [
      { frase: 1, pacote: { caminho: 's-raw', ...lote(0) }, depois: (e) => void (e.gaveta = [1]) },
      { frase: 2, pausa: 700 },
      explicacaoFinal(3),
    ],
    leitura: [
      { frase: 1, pacote: { caminho: 's-ler', rotulo: 'SELECT', tipo: 'leitura' } },
      {
        frase: 2,
        pacote: { caminho: 's-ler', rotulo: 'linhas', tipo: 'leitura', volta: true },
        depois: (e) =>
          void (e.consulta = { colunas: SCHEMA_ANTIGO.length, linhas: trecho, de: lidas.length }),
      },
      explicacaoFinal(3),
    ],
  };

  const passos = passosDosCenarios(b, VAZIO, roteiros);
  const final = estadoFinal(passos[passos.length - 1]!);
  passos.push({
    titulo: 'Dois momentos',
    frases: b.conclusao ? [b.conclusao] : [],
    nota: 'o mesmo arquivo, dois momentos',
    pergunta: 'Qual dos dois caminhos ainda tem o PED-0006 como chegou?',
    inicio: final,
    roteiro: [{ frase: 0, pausa: 600 }],
  });

  return {
    enunciado: b.enunciado,
    palco: palcoDaCena(passos.length),
    passos: passos as PassoLicao[],
    cena: { desenhar: desenharSchemas } as Cena,
  };
}

// ---------- 2. Um campo novo chega ----------

export function campoNovo(b: Exemplo): Montagem {
  const [lote1, lote2] = LOTES as [LoteDePedidos, LoteDePedidos];
  const ultimoDoLote1 = (schema: readonly string[]) => lerDaRaw(lote1, schema).slice(-1);
  const consulta = (schema: readonly string[]) => ({
    colunas: schema.length,
    linhas: [...ultimoDoLote1(schema), ...lerDaRaw(lote2, schema)],
    de: lote1.pedidos.length + lote2.pedidos.length,
  });
  const inicio: EstadoSchemas = {
    ...VAZIO,
    tabela: carregarNaTabela(lote1).gravados.map((p) => p.id),
    gaveta: [lote1.numero],
  };
  const parada = carregarNaTabela(lote2).parada;

  const roteiros: Roteiros = {
    'lote-2-chega': [
      { frase: 0, pausa: 300, depois: (e) => void (e.arquivo = 1) },
      { frase: 1, pausa: 600 },
      { frase: 2, pausa: 600 },
    ],
    'portaria-para': [
      { frase: 1, pacote: { caminho: 's-tabela', ...lote(1) } },
      {
        frase: 1,
        pausa: 300,
        depois: (e) => {
          e.selo = { texto: 'carga parada', tipo: 'problema' };
          e.aviso = `a tabela não tem a coluna ${parada.join(', ')}`;
        },
      },
      explicacaoFinal(2),
    ],
    'gaveta-aceita': [
      {
        frase: 1,
        pacote: { caminho: 's-raw', ...lote(1) },
        depois: (e) => void (e.gaveta = [lote1.numero, lote2.numero]),
      },
      explicacaoFinal(2),
    ],
    'leitura-antiga': [
      { frase: 1, pacote: { caminho: 's-ler', rotulo: 'SELECT', tipo: 'leitura' } },
      {
        frase: 2,
        pacote: { caminho: 's-ler', rotulo: '6 colunas', tipo: 'leitura', volta: true },
        depois: (e) => void (e.consulta = consulta(SCHEMA_ANTIGO)),
      },
    ],
    'leitura-nova': [
      { frase: 1, pacote: { caminho: 's-ler', rotulo: 'SELECT', tipo: 'leitura' } },
      {
        frase: 1,
        pacote: { caminho: 's-ler', rotulo: '7 colunas', tipo: 'leitura', volta: true },
        depois: (e) => void (e.consulta = consulta(SCHEMA_NOVO)),
      },
      explicacaoFinal(2),
    ],
  };

  const passos = passosDosCenarios(b, inicio, roteiros);
  passos[1]!.nota = 'a tabela precisa mudar antes';
  passos[4]!.nota = 'o lote 1 não tinha o canal';
  const n = passos.length;
  return {
    enunciado: b.enunciado,
    palco: palcoDaCena(n, experimente(b, n + 1)),
    passos: [...(passos as PassoLicao[]), passoExperimente(b)],
    cena: { desenhar: desenharSchemas } as Cena,
  };
}

/** Os exemplos narrados da sessão 2, por interação. */
export const NARRADOS_DOS_SCHEMAS: Partial<Record<Exemplo['interacao'], (b: Exemplo) => Montagem>> =
  {
    'schema-dois-caminhos': doisCaminhos,
    'schema-campo-novo': campoNovo,
  };
