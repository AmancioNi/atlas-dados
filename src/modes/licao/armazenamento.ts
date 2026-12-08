/**
 * Os exemplos narrados da segunda metade da sessão 2 (Fase 11): o arquivo de
 * pedidos de um ano passa pelo HDFS, pelo Spark, pelo Parquet e pelo Iceberg.
 * As máquinas aparecem nas duas primeiras cenas no mesmo lugar, para que se
 * leiam como etapas do mesmo arquivo. O estado vem de
 * `src/lib/simulacao/armazenamento`.
 */
import { casoVendas, linhaDoArquivo } from '../../content/caso-vendas';
import type { Exemplo } from '../../content/types';
import {
  BLOCOS,
  COLUNAS,
  GRUPOS,
  METADADOS,
  SNAPSHOTS,
  descreverTotais,
  juntar,
  lerColunas,
  lerTabela,
  planejarTarefas,
  recompor,
  unidadesPorProduto,
  type LinhaDaTabela,
} from '../../lib/simulacao/armazenamento';
import { escapar } from '../../lib/texto';
import {
  carimbar,
  cenaAte,
  cenario,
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

const ano = casoVendas.erp.arquivoDoAno;
const [lote1, lote2] = casoVendas.erp.lotes;

// ---------- Peças comuns ----------

/** As cinco máquinas, na mesma posição nas cenas do HDFS e do Spark. */
const MAQ_X = [22, 197, 372, 547, 722];
const MAQ_W = 156;
const MAQ_Y = 322;
const centro = (m: number) => MAQ_X[m]! + MAQ_W / 2;

const AVISO = `<p class="cena__aviso">Tamanho e linhas ilustrativos.</p>`;

const maquinas = () =>
  ano.maquinas
    .map((nome, m) =>
      peca(
        MAQ_X[m]!,
        MAQ_Y,
        MAQ_W,
        `<p class="cena__maquina-nome mao">${escapar(nome)}</p><p class="cena__blocos" data-campo="maq-${m}"></p><p class="cena__tarefa" data-campo="tarefa-${m}"></p>`,
        'cena__maquina',
        ` data-maquina="${m}"`,
      ),
    )
    .join('');

const chipDeBloco = (numero: number, rotulo = `bloco ${numero}`, nova = false) =>
  `<span class="cena__bloco${nova ? ' cena__bloco--nova' : ''}" data-bloco="${numero}">${escapar(rotulo)}</span>`;

const codigoExtra = (codigo?: string) =>
  codigo ? { extra: `<pre class="licao__codigo"><code>${escapar(codigo)}</code></pre>` } : {};

type Roteiros<E> = Record<string, Momento<E>[]>;

/** Um passo por cenário, como nas cenas da Fase 10; o código do exemplo vai no primeiro. */
function passosDosCenarios<E>(b: Exemplo, inicio: E, roteiros: Roteiros<E>): PassoLicao<E>[] {
  let estado = structuredClone(inicio);
  return b.cenarios.map((c, i) => {
    const passo: PassoLicao<E> = {
      titulo: c.rotulo,
      frases: [c.titulo, ...sentencas(c.explicacao)],
      inicio: structuredClone(estado),
      roteiro: roteiros[c.id] ?? [],
      ...codigoExtra(c.codigo ?? (i === 0 ? b.codigo : undefined)),
    };
    estado = estadoFinal(passo);
    return passo;
  });
}

/** A última frase de um cenário (o título é a frase 0). */
const ultima = (b: Exemplo, id: string) => sentencas(cenario(b, id).explicacao).length;
/** A frase `i` do cenário, sem passar da última. */
const frase = (b: Exemplo, id: string, i: number) => Math.min(i, ultima(b, id));

function montar<E>(
  b: Exemplo,
  passos: PassoLicao<E>[],
  palco: (n: number, livre?: string) => string,
  desenhar: (raiz: HTMLElement, e: E, animar: boolean) => void,
  comExperimente: boolean,
): Montagem {
  const n = passos.length;
  if (!comExperimente) {
    passos.push({
      titulo: 'Conclusão',
      frases: b.conclusao ? [b.conclusao] : [],
      inicio: estadoFinal(passos[n - 1]!),
      roteiro: [{ frase: 0, pausa: 600 }],
    });
    return {
      enunciado: b.enunciado,
      palco: palco(passos.length),
      passos: passos as PassoLicao[],
      cena: { desenhar } as Cena,
    };
  }
  return {
    enunciado: b.enunciado,
    palco: palco(n, experimente(b, n + 1)),
    passos: [...(passos as PassoLicao[]), passoExperimente(b)],
    cena: { desenhar } as Cena,
  };
}

function mostrarPecas(raiz: HTMLElement, visiveis: Record<string, boolean>): void {
  raiz.querySelectorAll<HTMLElement>('[data-peca]').forEach((el) => {
    const v = visiveis[el.dataset['peca']!];
    if (v !== undefined) el.hidden = !v;
  });
}

// ---------- 1. Blocos e cópias (HDFS) ----------

export interface EstadoHdfs {
  arquivo: 'nenhum' | 'inteiro' | 'blocos';
  /** O arquivo inteiro numa máquina só (o primeiro passo). */
  inteiroEm: number | null;
  /** Para cada bloco, as máquinas com cópia na tela. */
  lugares: number[][];
  mapa: boolean;
  paradas: number[];
  /** Cópias feitas depois da máquina parada: "bloco:máquina". */
  novas: string[];
  selo: Selo | null;
}

const HDFS_VAZIO: EstadoHdfs = {
  arquivo: 'nenhum',
  inteiroEm: null,
  lugares: BLOCOS.map(() => []),
  mapa: false,
  paradas: [],
  novas: [],
  selo: null,
};

function desenhoHdfs(): string {
  return svg(
    `${ano.maquinas.map((_, m) => seta(`h-m${m}`, `M450 112 C 450 210, ${centro(m)} 220, ${centro(m)} 312`)).join('')}
     <g data-mostra="mapa">${seta('h-mapa', 'M140 262 C 150 290, 190 300, 230 316', true)}</g>`,
    `${texto(450, 486, 'DataNodes: as máquinas que guardam os blocos', 'cena__nome cena__nome--menor')}`,
  );
}

function desenharHdfs(raiz: HTMLElement, e: EstadoHdfs, animar: boolean): void {
  preencher(
    raiz,
    'arquivo',
    e.arquivo === 'nenhum'
      ? '…'
      : e.arquivo === 'inteiro'
        ? `<span class="cena__arquivo-inteiro">um arquivo só · ${ano.tamanhoMb} MB</span>`
        : BLOCOS.map((b) => chipDeBloco(b.numero, `bloco ${b.numero} · ${b.tamanhoMb} MB`)).join(
            '',
          ),
    animar,
  );
  ano.maquinas.forEach((_, m) => {
    const chips =
      e.inteiroEm === m
        ? `<span class="cena__arquivo-inteiro">${ano.tamanhoMb} MB</span>`
        : e.paradas.includes(m)
          ? BLOCOS.filter((b) => b.maquinas.includes(m))
              .map((b) => chipDeBloco(b.numero))
              .join('')
          : BLOCOS.filter((_, i) => e.lugares[i]!.includes(m))
              .map((b) =>
                chipDeBloco(b.numero, `bloco ${b.numero}`, e.novas.includes(`${b.numero}:${m}`)),
              )
              .join('');
    preencher(raiz, `maq-${m}`, chips, animar);
    preencher(raiz, `tarefa-${m}`, e.paradas.includes(m) ? '✗ parada' : '', animar);
    raiz
      .querySelector<HTMLElement>(`[data-maquina="${m}"]`)
      ?.toggleAttribute('data-parada', e.paradas.includes(m));
  });
  preencher(
    raiz,
    'mapa',
    BLOCOS.map((b, i) => {
      const lista = e.lugares[i]!.map((m) =>
        e.paradas.includes(m) ? `<s>${m + 1}</s>` : String(m + 1),
      ).join(', ');
      return `<li>${chipDeBloco(b.numero)} → máquinas ${lista || '…'}</li>`;
    }).join(''),
    animar,
  );
  raiz
    .querySelectorAll<SVGElement>('[data-mostra="mapa"]')
    .forEach((g) => (g.style.visibility = e.mapa ? 'visible' : 'hidden'));
  mostrarPecas(raiz, { mapa: e.mapa });
  carimbar(raiz, e.selo, animar);
}

function palcoHdfs(n: number, livre = ''): string {
  const pecas = [
    peca(
      230,
      8,
      440,
      `<p class="cena__ficha-titulo mao">${escapar(ano.arquivo)} · ${ano.tamanhoMb} MB · ~${(ano.linhas / 1e6).toLocaleString('pt-BR')} milhões de linhas</p><p class="cena__blocos" data-campo="arquivo"></p>`,
      'cena__arquivo',
    ),
    peca(
      20,
      132,
      250,
      `<p class="cena__ficha-titulo mao">NameNode · o mapa</p><ul class="cena__mapa-blocos" data-campo="mapa"></ul>`,
      'cena__namenode',
      ' data-peca="mapa" hidden',
    ),
    maquinas(),
    selo(700, 170),
  ].join('');
  return `${cenaAte(n, quadro(`${desenhoHdfs()}${pecas}`, ['bloco', 'leitura'], AVISO))}${livre}`;
}

export function blocosECopias(b: Exemplo): Montagem {
  const parada = 1;
  const recompostos = recompor(new Set([parada]));
  const novas = recompostos.flatMap((r, i) =>
    r.maquinas.filter((m) => !BLOCOS[i]!.maquinas.includes(m)).map((m) => `${r.numero}:${m}`),
  );
  const f = (id: string, i: number) => frase(b, id, i);

  const roteiros: Roteiros<EstadoHdfs> = {
    'arquivo-grande': [
      { frase: 0, pausa: 300, depois: (e) => void (e.arquivo = 'inteiro') },
      {
        frase: f('arquivo-grande', 1),
        pacote: { caminho: 'h-m0', rotulo: `${ano.tamanhoMb} MB`, tipo: 'bloco' },
        depois: (e) => {
          e.inteiroEm = 0;
          e.selo = { texto: 'tudo numa máquina', tipo: 'problema' };
        },
      },
      explicacaoFinal(ultima(b, 'arquivo-grande')),
    ],
    blocos: [
      {
        frase: 0,
        pausa: 300,
        depois: (e) => {
          e.arquivo = 'blocos';
          e.inteiroEm = null;
          e.selo = null;
        },
      },
      explicacaoFinal(ultima(b, 'blocos')),
    ],
    copias: [
      ...BLOCOS.map((bl, i): Momento<EstadoHdfs> => ({
        frase: f('copias', 1),
        pacote: {
          caminho: `h-m${bl.maquinas[0]}`,
          rotulo: `bloco ${bl.numero}`,
          tipo: 'bloco',
          duracao: 700,
        },
        depois: (e) => void (e.lugares[i] = [...bl.maquinas]),
      })),
      {
        frase: ultima(b, 'copias'),
        pausa: 400,
        depois: (e) => void (e.selo = { texto: `${ano.copias} cópias de cada bloco`, tipo: 'ok' }),
      },
    ],
    mapa: [
      {
        frase: 0,
        pausa: 300,
        depois: (e) => {
          e.mapa = true;
          e.selo = null;
        },
      },
      {
        frase: f('mapa', 1),
        pacote: { caminho: 'h-mapa', rotulo: 'onde está o bloco 1?', tipo: 'leitura', volta: true },
      },
      explicacaoFinal(ultima(b, 'mapa')),
    ],
    'maquina-para': [
      {
        frase: f('maquina-para', 1),
        pausa: 300,
        depois: (e) => void (e.paradas = [parada]),
      },
      {
        frase: ultima(b, 'maquina-para'),
        pacote: {
          caminho: `h-m${novas[0]?.split(':')[1] ?? 0}`,
          rotulo: 'nova cópia',
          tipo: 'bloco',
        },
        depois: (e) => {
          e.lugares = recompostos.map((r) => [...r.maquinas]);
          e.novas = novas;
          e.selo = { texto: 'arquivo inteiro', tipo: 'ok' };
        },
      },
    ],
  };

  const passos = passosDosCenarios(b, HDFS_VAZIO, roteiros);
  passos[2]!.nota = `${ano.copias} cópias, máquinas diferentes`;
  passos[4]!.nota = 'nenhum bloco ficou sem cópia';
  return montar(b, passos, palcoHdfs, desenharHdfs, true);
}

// ---------- 2. Tarefas em paralelo (Spark) ----------

export interface EstadoSpark {
  consulta: boolean;
  /** Tarefas listadas no driver. */
  planejadas: boolean;
  /** Índices das tarefas que já chegaram à máquina. */
  rodando: number[];
  parciais: boolean;
  /** Quantos parciais já chegaram ao shuffle. */
  juntados: number;
  final: boolean;
  selo: Selo | null;
}

const SPARK_VAZIO: EstadoSpark = {
  consulta: false,
  planejadas: false,
  rodando: [],
  parciais: false,
  juntados: 0,
  final: false,
  selo: null,
};

const TAREFAS = planejarTarefas();

function desenhoSpark(): string {
  return svg(
    `${TAREFAS.map((t, i) => seta(`s-t${i}`, `M190 150 C 190 230, ${centro(t.maquina) - 12} 230, ${centro(t.maquina) - 12} 312`)).join('')}
     ${TAREFAS.map((t, i) => seta(`s-p${i}`, `M${centro(t.maquina) + 14} 312 C ${centro(t.maquina) + 14} 250, 720 240, 720 196`, true)).join('')}
     ${seta('s-res', 'M580 96 C 500 84, 440 84, 372 92')}`,
    `${texto(450, 486, 'executores: um em cada máquina', 'cena__nome cena__nome--menor')}`,
  );
}

const linhasDeTotais = (t: ReturnType<typeof juntar>) =>
  descreverTotais(t)
    .split(' · ')
    .filter(Boolean)
    .map((l) => `<li>${escapar(l)}</li>`)
    .join('') || '<li>…</li>';

function desenharSpark(raiz: HTMLElement, e: EstadoSpark, animar: boolean): void {
  preencher(
    raiz,
    'driver',
    `${e.consulta ? '<li>unidades por situação do pedido</li>' : '<li>…</li>'}${
      e.planejadas
        ? TAREFAS.map(
            (t) => `<li>tarefa ${t.bloco}: ${chipDeBloco(t.bloco)} → máquina ${t.maquina + 1}</li>`,
          ).join('')
        : ''
    }${e.final ? `<li class="cena__resultado"><b>resultado:</b> ${escapar(descreverTotais(juntar(TAREFAS.map((t) => t.parcial))))}</li>` : ''}`,
    animar,
  );
  ano.maquinas.forEach((_, m) => {
    preencher(
      raiz,
      `maq-${m}`,
      BLOCOS.filter((bl) => bl.maquinas.includes(m))
        .map((bl) => chipDeBloco(bl.numero))
        .join(''),
      animar,
    );
    const i = TAREFAS.findIndex((t) => t.maquina === m);
    const tarefa = i < 0 ? null : TAREFAS[i]!;
    const html =
      !tarefa || !e.rodando.includes(i)
        ? e.rodando.length && !tarefa
          ? '<i class="cena__vazio">sem tarefa</i>'
          : ''
        : e.parciais
          ? `<b>tarefa ${tarefa.bloco}</b><br>${escapar(descreverTotais(tarefa.parcial))}`
          : `<b>tarefa ${tarefa.bloco}</b><br>lendo o bloco ${tarefa.bloco}…`;
    preencher(raiz, `tarefa-${m}`, html, animar);
    raiz
      .querySelector<HTMLElement>(`[data-maquina="${m}"]`)
      ?.toggleAttribute('data-trabalhando', !!tarefa && e.rodando.includes(i));
  });
  preencher(
    raiz,
    'juntar',
    linhasDeTotais(juntar(TAREFAS.slice(0, e.juntados).map((t) => t.parcial))),
    animar,
  );
  mostrarPecas(raiz, { juntar: e.juntados > 0 });
  carimbar(raiz, e.selo, animar);
}

function palcoSpark(n: number, livre = ''): string {
  const pecas = [
    peca(
      20,
      8,
      350,
      `<p class="cena__ficha-titulo mao">driver</p><ul class="cena__driver-linhas" data-campo="driver"></ul>`,
      'cena__driver',
    ),
    peca(
      580,
      8,
      300,
      `<p class="cena__ficha-titulo mao">shuffle · juntar</p><ul class="cena__driver-linhas" data-campo="juntar"></ul>`,
      'cena__juntar',
      ' data-peca="juntar" hidden',
    ),
    maquinas(),
    selo(400, 210),
  ].join('');
  return `${cenaAte(n, quadro(`${desenhoSpark()}${pecas}`, ['tarefa', 'parcial'], AVISO))}${livre}`;
}

export function tarefasEmParalelo(b: Exemplo): Montagem {
  const f = (id: string, i: number) => frase(b, id, i);
  const roteiros: Roteiros<EstadoSpark> = {
    plano: [
      { frase: 0, pausa: 300, depois: (e) => void (e.consulta = true) },
      { frase: f('plano', 1), pausa: 500, depois: (e) => void (e.planejadas = true) },
      explicacaoFinal(ultima(b, 'plano')),
    ],
    'perto-do-bloco': [
      ...TAREFAS.map((t, i): Momento<EstadoSpark> => ({
        frase: f('perto-do-bloco', 1),
        pacote: { caminho: `s-t${i}`, rotulo: `tarefa ${t.bloco}`, tipo: 'tarefa', duracao: 700 },
        depois: (e) => void e.rodando.push(i),
      })),
      explicacaoFinal(ultima(b, 'perto-do-bloco')),
    ],
    parciais: [
      { frase: f('parciais', 1), pausa: 400, depois: (e) => void (e.parciais = true) },
      explicacaoFinal(ultima(b, 'parciais')),
    ],
    juntar: [
      ...TAREFAS.map((t, i): Momento<EstadoSpark> => ({
        frase: f('juntar', 1),
        pacote: { caminho: `s-p${i}`, rotulo: `parcial ${t.bloco}`, tipo: 'parcial', duracao: 700 },
        depois: (e) => void (e.juntados = i + 1),
      })),
      {
        frase: ultima(b, 'juntar'),
        pacote: { caminho: 's-res', rotulo: 'resultado', tipo: 'parcial' },
        depois: (e) => void (e.final = true),
      },
    ],
    'em-paralelo': [
      {
        frase: 0,
        pausa: 300,
        depois: (e) =>
          void (e.selo = { texto: `${TAREFAS.length} tarefas ao mesmo tempo`, tipo: 'ok' }),
      },
      explicacaoFinal(ultima(b, 'em-paralelo')),
    ],
  };
  const passos = passosDosCenarios(b, SPARK_VAZIO, roteiros);
  passos[1]!.nota = 'a tarefa vai até o dado';
  passos[3]!.nota = 'shuffle: troca entre máquinas';
  return montar(b, passos, palcoSpark, desenharSpark, false);
}

// ---------- 3. Só as colunas da consulta (Parquet) ----------

export interface EstadoParquet {
  consulta: 'nenhuma' | 'colunas' | 'filtro';
  csvLido: boolean;
  metadados: boolean;
  parquetLido: boolean;
  /** As estatísticas aparecem e os grupos fora do filtro ficam riscados. */
  pulados: boolean;
  resposta: boolean;
  selo: Selo | null;
}

const PARQUET_VAZIO: EstadoParquet = {
  consulta: 'nenhuma',
  csvLido: false,
  metadados: false,
  parquetLido: false,
  pulados: false,
  resposta: false,
  selo: null,
};

export const DA_CONSULTA = ['produto_id', 'quantidade'];
export const DESDE = '2026-04-01';
const CURTO: Record<string, string> = {
  id: 'id',
  data: 'data',
  cliente_id: 'cliente',
  produto_id: 'produto',
  quantidade: 'qtd',
  situacao: 'situação',
  canal_venda: 'canal',
};

const colunasLidas = (e: EstadoParquet) =>
  e.consulta === 'filtro' ? ['data', ...DA_CONSULTA] : DA_CONSULTA;

const dataCurta = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;

function medidas(e: EstadoParquet) {
  const todas = lerColunas(colunasLidas(e));
  if (e.consulta !== 'filtro')
    return { csv: todas.csv, parquet: todas.parquet, total: todas.total };
  const lidos = GRUPOS.filter((g) => g.max >= DESDE).flatMap((g) => g.pedidos);
  return {
    csv: todas.csv,
    parquet: lerColunas(colunasLidas(e), lidos).parquet,
    total: todas.total,
  };
}

function desenharParquet(raiz: HTMLElement, e: EstadoParquet, animar: boolean): void {
  const usadas = colunasLidas(e);
  preencher(
    raiz,
    'consulta',
    e.consulta === 'nenhuma'
      ? '…'
      : `usa ${usadas.map((c) => `<code>${escapar(c)}</code>`).join(', ')}${
          e.consulta === 'filtro' ? ' · só abril' : ''
        }`,
    animar,
  );
  // CSV: as linhas inteiras, em grupos de 3, como no arquivo.
  preencher(
    raiz,
    'csv',
    GRUPOS.map(
      (g) =>
        `<li class="cena__csv-grupo">${g.pedidos
          .map(
            (p) =>
              `<code${e.csvLido ? ' class="cena__lido"' : ''}>${escapar(linhaDoArquivo(p, COLUNAS))}</code>`,
          )
          .join('')}</li>`,
    ).join(''),
    animar,
  );
  // Parquet: um grupo por linha, um pedaço por coluna.
  preencher(
    raiz,
    'parquet',
    `<li class="cena__pq-cabeca"><span></span>${COLUNAS.map((c) => `<span${usadas.includes(c) && e.consulta !== 'nenhuma' ? ' class="cena__pq-usada"' : ''}>${escapar(CURTO[c] ?? c)}</span>`).join('')}</li>${GRUPOS.map(
      (g) => {
        const pulado = e.pulados && g.max < DESDE;
        return `<li class="cena__pq-grupo${pulado ? ' cena__pq-grupo--pulado' : ''}"><span class="mao">grupo ${g.numero}${
          e.pulados ? ` <small>${dataCurta(g.min)}–${dataCurta(g.max)}</small>` : ''
        }</span>${COLUNAS.map(
          (c) =>
            `<i class="cena__pq-pedaco${e.parquetLido && usadas.includes(c) && !pulado ? ' cena__lido' : ''}"></i>`,
        ).join('')}</li>`;
      },
    ).join(
      '',
    )}<li class="cena__pq-meta${e.metadados ? ' cena__lido' : ''}">metadados: onde começa cada coluna${e.pulados ? ', menor e maior valor' : ''}</li>`,
    animar,
  );
  const m = medidas(e);
  const pct = (v: number) => `${Math.round((v / m.total) * 100)}%`;
  preencher(
    raiz,
    'medidor',
    `<li><span>CSV</span><b class="cena__barrinha" style="--p:${e.csvLido ? m.csv / m.total : 0}"></b><span>${e.csvLido ? `${m.csv} de ${m.total} bytes · ${pct(m.csv)}` : '…'}</span></li>
     <li><span>Parquet</span><b class="cena__barrinha cena__barrinha--pq" style="--p:${e.parquetLido ? m.parquet / m.total : 0}"></b><span>${e.parquetLido ? `${m.parquet} de ${m.total} bytes · ${pct(m.parquet)}` : '…'}</span></li>
     ${
       e.resposta
         ? `<li class="cena__resultado"><span>resposta</span><span>${Object.entries(
             unidadesPorProduto(casoVendas.erp.pedidos),
           )
             .sort()
             .map(([p, q]) => `${escapar(p)}: ${q}`)
             .join(' · ')}</span></li>`
         : ''
     }`,
    animar,
  );
  carimbar(raiz, e.selo, animar);
}

function palcoParquet(n: number, livre = ''): string {
  const pecas = [
    peca(
      170,
      6,
      510,
      `<p class="cena__ficha-titulo mao">a consulta</p><p data-campo="consulta"></p>`,
      'cena__consulta-pq',
    ),
    peca(
      20,
      120,
      420,
      `<p class="cena__ficha-titulo mao">pedidos_2026.csv · por linha</p><ul class="cena__csv" data-campo="csv"></ul>`,
      'cena__csv-arquivo',
    ),
    peca(
      460,
      120,
      420,
      `<p class="cena__ficha-titulo mao">pedidos.parquet · por coluna</p><ul class="cena__pq" data-campo="parquet"></ul>`,
      'cena__pq-arquivo',
    ),
    peca(
      20,
      452,
      860,
      `<p class="cena__ficha-titulo mao">quanto foi lido <small>(bytes da amostra, sem compressão)</small></p><ul class="cena__medidor" data-campo="medidor"></ul>`,
      'cena__medidor-peca',
    ),
    selo(700, 30),
  ].join('');
  const desenho = svg(
    `${seta('q-csv', 'M300 96 C 260 104, 240 108, 230 116')}${seta('q-pq', 'M600 96 C 640 104, 660 108, 670 116')}`,
    '',
  );
  return `${cenaAte(n, quadro(`${desenho}${pecas}`, ['leitura']))}${livre}`;
}

export function soAsColunas(b: Exemplo): Montagem {
  const f = (id: string, i: number) => frase(b, id, i);
  const roteiros: Roteiros<EstadoParquet> = {
    consulta: [
      { frase: 0, pausa: 300, depois: (e) => void (e.consulta = 'colunas') },
      explicacaoFinal(ultima(b, 'consulta')),
    ],
    'por-linha': [
      {
        frase: f('por-linha', 1),
        pacote: { caminho: 'q-csv', rotulo: 'SELECT', tipo: 'leitura' },
        depois: (e) => {
          e.csvLido = true;
          e.selo = { texto: 'CSV: leu tudo', tipo: 'problema' };
        },
      },
      explicacaoFinal(ultima(b, 'por-linha')),
    ],
    'por-coluna': [
      {
        frase: f('por-coluna', 1),
        pacote: { caminho: 'q-pq', rotulo: 'SELECT', tipo: 'leitura' },
        depois: (e) => {
          e.metadados = true;
          e.selo = null;
        },
      },
      {
        frase: ultima(b, 'por-coluna'),
        pausa: 600,
        depois: (e) => {
          e.parquetLido = true;
          e.selo = { texto: `Parquet: ${DA_CONSULTA.length} colunas`, tipo: 'ok' };
        },
      },
    ],
    'pular-grupos': [
      {
        frase: 0,
        pausa: 300,
        depois: (e) => {
          e.consulta = 'filtro';
          e.csvLido = false;
          e.parquetLido = false;
          e.selo = null;
        },
      },
      { frase: f('pular-grupos', 1), pausa: 600, depois: (e) => void (e.pulados = true) },
      {
        frase: ultima(b, 'pular-grupos'),
        pacote: { caminho: 'q-pq', rotulo: 'abril', tipo: 'leitura' },
        depois: (e) => {
          e.parquetLido = true;
          e.csvLido = true;
          e.selo = {
            texto: `${GRUPOS.filter((g) => g.max >= DESDE).length} grupo de ${GRUPOS.length}`,
            tipo: 'ok',
          };
        },
      },
    ],
    'mesma-resposta': [
      {
        frase: 0,
        pausa: 300,
        depois: (e) => {
          e.consulta = 'colunas';
          e.pulados = false;
          e.csvLido = true;
          e.parquetLido = true;
          e.resposta = true;
          e.selo = { texto: 'mesma resposta', tipo: 'ok' };
        },
      },
      explicacaoFinal(ultima(b, 'mesma-resposta')),
    ],
  };
  const passos = passosDosCenarios(b, PARQUET_VAZIO, roteiros);
  passos[2]!.nota = 'só os pedaços das colunas usadas';
  passos[3]!.nota = 'grupos inteiros nem são abertos';
  return montar(b, passos, palcoParquet, desenharParquet, true);
}

// ---------- 4. A tabela com história (Iceberg) ----------

export interface EstadoIceberg {
  /** Quantas versões dos metadados já existem (0 a 3). */
  versoes: number;
  /** A versão para a qual a tabela aponta. */
  atual: number | null;
  /** Quantos arquivos de dados existem (0 a 2). */
  arquivos: number;
  /** Sem `snapshot`, a consulta atual; com ele, `VERSION AS OF`. */
  consulta: { snapshot?: number } | null;
  selo: Selo | null;
}

const ICEBERG_VAZIO: EstadoIceberg = {
  versoes: 0,
  atual: null,
  arquivos: 0,
  consulta: null,
  selo: null,
};

const META_X = [30, 330, 630];
const ARQ_X = [130, 510];

/** As linhas que a consulta mostra: as últimas do lote 1 e, se houver, o lote 2. */
export function trechoDaConsulta(snapshot?: number) {
  const { colunas, linhas } = lerTabela(snapshot);
  const trecho = snapshot === 1 ? linhas.slice(-4) : linhas.slice(lote1!.pedidos.length - 2);
  return { colunas, linhas: trecho, de: linhas.length };
}

const vazio = '<i class="cena__vazio">vazio</i>';
const celula = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === '' ? vazio : escapar(String(v));

function tabelaIceberg(colunas: readonly string[], linhas: LinhaDaTabela[]): string {
  const mostrar = [
    'id',
    'data',
    'quantidade',
    ...(colunas.includes('canal_venda') ? ['canal_venda'] : []),
  ];
  return `<thead><tr>${mostrar.map((c) => `<th scope="col">${escapar(c)}</th>`).join('')}</tr></thead>
    <tbody>${linhas
      .map(
        (l) =>
          `<tr${mostrar.some((c) => l[c] === null) ? ' class="cena__linha--vazia"' : ''}>${mostrar.map((c) => `<td>${celula(l[c])}</td>`).join('')}</tr>`,
      )
      .join('')}</tbody>`;
}

function desenharIceberg(raiz: HTMLElement, e: EstadoIceberg, animar: boolean): void {
  preencher(
    raiz,
    'ponteiro',
    e.atual === null ? '…' : `aponta para os <b>metadados v${e.atual}</b>`,
    animar,
  );
  METADADOS.forEach((m, i) => {
    preencher(
      raiz,
      `meta-${i}`,
      `<li>schema: ${m.colunas.length} colunas</li><li>snapshot ${m.snapshot}: ${SNAPSHOTS.find((s) => s.id === m.snapshot)!.arquivos.length} arquivo(s)</li><li class="mao">${escapar(m.mudanca)}</li>`,
      animar,
    );
    raiz
      .querySelector<HTMLElement>(`[data-peca="meta-${i}"]`)
      ?.toggleAttribute('data-atual', e.atual === m.versao);
  });
  const destaque = e.consulta?.snapshot;
  raiz.querySelectorAll<SVGElement>('[data-aponta]').forEach((g) => {
    g.style.visibility = Number(g.dataset['aponta']) === e.atual ? 'visible' : 'hidden';
  });
  raiz.querySelectorAll<SVGElement>('[data-desde]').forEach((g) => {
    g.style.visibility = Number(g.dataset['desde']) <= e.versoes ? 'visible' : 'hidden';
  });
  if (e.consulta) {
    const c = trechoDaConsulta(e.consulta.snapshot);
    preencher(
      raiz,
      'consulta-titulo',
      `${destaque ? `VERSION AS OF ${destaque}` : 'consulta atual'} · ${c.colunas.length} colunas <small>(${c.linhas.length} de ${c.de} linhas)</small>`,
      animar,
    );
    preencher(raiz, 'consulta', tabelaIceberg(c.colunas, c.linhas), animar);
  }
  mostrarPecas(raiz, {
    'meta-0': e.versoes >= 1,
    'meta-1': e.versoes >= 2,
    'meta-2': e.versoes >= 3,
    'arq-0': e.arquivos >= 1,
    'arq-1': e.arquivos >= 2,
    consulta: !!e.consulta,
  });
  carimbar(raiz, e.selo, animar);
}

function palcoIceberg(n: number, livre = ''): string {
  const metas = METADADOS.map((m, i) =>
    peca(
      META_X[i]!,
      118,
      240,
      `<p class="cena__ficha-titulo mao">metadados v${m.versao}</p><ul class="cena__meta-linhas" data-campo="meta-${i}"></ul>`,
      'cena__meta',
      ` data-peca="meta-${i}" hidden`,
    ),
  ).join('');
  const arquivos = [lote1!, lote2!]
    .map((l, i) =>
      peca(
        ARQ_X[i]!,
        292,
        260,
        `<p class="cena__ficha-titulo mao">lote-${l.numero}.parquet</p><p>${l.pedidos.length} pedidos · ${l.colunas.length} colunas</p>`,
        'cena__parquet-arquivo',
        ` data-peca="arq-${i}" hidden`,
      ),
    )
    .join('');
  const pecas = [
    peca(
      330,
      6,
      240,
      `<p class="cena__ficha-titulo mao">tabela pedidos</p><p data-campo="ponteiro"></p>`,
      'cena__tabela-iceberg',
    ),
    metas,
    arquivos,
    peca(
      20,
      400,
      860,
      `<p class="cena__ficha-titulo mao" data-campo="consulta-titulo"></p><table class="cena__consulta-tabela" data-campo="consulta"></table>`,
      'cena__consulta',
      ' data-peca="consulta" hidden',
    ),
    selo(660, 24),
  ].join('');
  const desenho = svg(
    `<g data-aponta="1">${seta('i-v1', 'M380 74 C 300 84, 190 92, 150 112')}</g>
     <g data-aponta="2">${seta('i-v2', 'M450 80 L450 112')}</g>
     <g data-aponta="3">${seta('i-v3', 'M520 74 C 600 84, 710 92, 750 112')}</g>
     <g data-desde="1">${seta('i-a1', 'M150 236 C 170 256, 220 270, 250 286', true)}</g>
     <g data-desde="2">${seta('i-a2', 'M430 236 C 400 256, 320 272, 290 286', true)}</g>
     <g data-desde="3">${seta('i-a3', 'M720 236 C 620 262, 360 272, 330 286', true)}${seta('i-a4', 'M760 236 C 740 256, 680 272, 650 286', true)}</g>
     ${seta('i-ler', 'M450 360 L450 394')}`,
    '',
  );
  return `${cenaAte(n, quadro(`${desenho}${pecas}`, ['metadado', 'confirma', 'leitura']))}${livre}`;
}

export function tabelaComHistoria(b: Exemplo): Montagem {
  const f = (id: string, i: number) => frase(b, id, i);
  const roteiros: Roteiros<EstadoIceberg> = {
    'snapshot-1': [
      { frase: 0, pausa: 300, depois: (e) => void (e.arquivos = 1) },
      {
        frase: f('snapshot-1', 1),
        pacote: { caminho: 'i-v1', rotulo: 'v1', tipo: 'metadado' },
        depois: (e) => {
          e.versoes = 1;
          e.atual = 1;
        },
      },
      explicacaoFinal(ultima(b, 'snapshot-1')),
    ],
    'coluna-nova': [
      {
        frase: f('coluna-nova', 1),
        pacote: { caminho: 'i-v2', rotulo: 'ALTER TABLE', tipo: 'metadado' },
        depois: (e) => {
          e.versoes = 2;
          e.atual = 2;
        },
      },
      {
        frase: ultima(b, 'coluna-nova'),
        pausa: 500,
        depois: (e) => void (e.selo = { texto: 'nenhum arquivo reescrito', tipo: 'ok' }),
      },
    ],
    commit: [
      {
        frase: f('commit', 1),
        pausa: 300,
        depois: (e) => {
          e.arquivos = 2;
          e.selo = null;
        },
      },
      {
        frase: ultima(b, 'commit'),
        pacote: { caminho: 'i-v3', rotulo: 'commit', tipo: 'confirma' },
        depois: (e) => {
          e.versoes = 3;
          e.atual = 3;
          e.selo = { texto: 'commit atômico', tipo: 'ok' };
        },
      },
    ],
    'consulta-atual': [
      {
        frase: f('consulta-atual', 1),
        pacote: { caminho: 'i-ler', rotulo: 'SELECT', tipo: 'leitura' },
        depois: (e) => {
          e.consulta = {};
          e.selo = null;
        },
      },
      explicacaoFinal(ultima(b, 'consulta-atual')),
    ],
    viagem: [
      {
        frase: f('viagem', 1),
        pacote: { caminho: 'i-ler', rotulo: 'VERSION AS OF 1', tipo: 'leitura' },
        depois: (e) => {
          e.consulta = { snapshot: 1 };
          e.selo = { texto: 'como era no snapshot 1', tipo: 'ok' };
        },
      },
      explicacaoFinal(ultima(b, 'viagem')),
    ],
  };
  const passos = passosDosCenarios(b, ICEBERG_VAZIO, roteiros);
  passos[1]!.nota = 'só os metadados mudam';
  passos[2]!.nota = 'tudo ou nada';
  return montar(b, passos, palcoIceberg, desenharIceberg, true);
}

/** Os exemplos narrados da segunda metade da sessão 2, por interação. */
export const NARRADOS_DO_ARMAZENAMENTO: Partial<
  Record<Exemplo['interacao'], (b: Exemplo) => Montagem>
> = {
  'hdfs-blocos': blocosECopias,
  'spark-tarefas': tarefasEmParalelo,
  'parquet-colunas': soAsColunas,
  'iceberg-snapshots': tabelaComHistoria,
};
