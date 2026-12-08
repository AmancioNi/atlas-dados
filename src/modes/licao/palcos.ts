/**
 * A lição de cada bloco: o palco (o que aparece no papel quadriculado) e os
 * passos (o que a folha de caderno diz em cada um).
 */
import { marcasDaJornada } from '../../components/jornada';
import { mapaDaArquitetura } from '../../components/mapa';
import type { SessaoDaJornada } from '../../content/cadernos';
import { ehMapaDaArquitetura, rotulosDoMapa, type EtapaDoMapa } from '../../content/mapa';
import type {
  Analogia,
  Bloco,
  Comparacao,
  Contraste,
  Definicao,
  Exemplo,
  Fluxo,
  Jornada,
  Quiz,
  Sessao,
  Texto,
} from '../../content/types';
import { escapar, textoParaHtml, textoPuro } from '../../lib/texto';
import { EXEMPLOS_NARRADOS } from './exemplos';
import type { Licao, PassoLicao } from './modelo';
import { experimente, passoExperimente, type Montagem } from './montagem';
import { NARRADOS_DOS_SCHEMAS } from './schemas';
import { NARRADOS_DO_ARMAZENAMENTO } from './armazenamento';
import { NARRADOS_DAS_AREAS } from './areas';
import { NARRADOS_DO_CANONICO } from './canonico';
import { NARRADOS_DA_ESTRELA } from './estrela';

const t = textoParaHtml;
const NARRADOS = {
  ...EXEMPLOS_NARRADOS,
  ...NARRADOS_DOS_SCHEMAS,
  ...NARRADOS_DO_ARMAZENAMENTO,
  ...NARRADOS_DAS_AREAS,
  ...NARRADOS_DO_CANONICO,
  ...NARRADOS_DA_ESTRELA,
};

/** Nome acessível do mapa com um trecho aceso. */
export function rotuloDoTrecho(etapas: EtapaDoMapa[]): string {
  const rotulos = rotulosDoMapa();
  return `Mapa da arquitetura com ${etapas.map((e) => rotulos[e]).join(', ')} acesos.`;
}

export function etiquetaDoBloco(b: Bloco): string {
  switch (b.tipo) {
    case 'definicao':
      return 'Definição';
    case 'contraste':
      return 'Contraste';
    case 'comparacao':
      return 'Comparação';
    case 'fluxo':
      return 'Fluxo';
    case 'jornada':
      return 'Jornada';
    case 'analogia':
      return `Analogia · ${b.rotulo ?? b.conceito}`;
    case 'exemplo':
      return 'Exemplo';
    case 'quiz':
      return b.exercicio ? 'Exercício' : 'Teste';
    case 'cuidado':
    case 'paraLevar':
      return 'Encerramento';
  }
}

export function tituloDoBloco(b: Bloco): string {
  switch (b.tipo) {
    case 'definicao':
      return b.sigla && b.sigla !== b.termo ? `${b.termo} (${b.sigla})` : b.termo;
    case 'cuidado':
      return 'Cuidado com';
    case 'paraLevar':
      return 'Para levar';
    default:
      return b.titulo;
  }
}

/** A lição de abertura: a sessão, o lugar no mapa e um objetivo por passo. */
export function licaoDaAbertura(s: SessaoDaJornada, sessao: Sessao): Licao {
  const objetivos = sessao.objetivos
    .map((o, i) => `<li class="cena__escrito" data-de="${i + 2}">${t(o)}</li>`)
    .join('');
  return {
    id: 'abertura',
    tipo: 'abertura',
    parte: 'Abertura',
    etiqueta: `Sessão ${s.numero}`,
    titulo: sessao.titulo,
    enunciado: sessao.subtitulo,
    palco: `<div class="cena__abertura">
        <figure class="cena__aqui cena__aqui--grande">
          <span class="fita" aria-hidden="true"></span>
          <figcaption class="mao">você está aqui: ${escapar(s.noMapa)}</figcaption>
          ${mapaDaArquitetura({ destaque: 'armazenamento', aqui: s.lugar, rotulo: `Você está aqui: ${s.noMapa}.` })}
        </figure>
        <div class="cena__folhinha" data-de="2">
          <p class="mao cena__folhinha-titulo">ao fim desta sessão, você vai saber</p>
          <ol class="cena__objetivos">${objetivos}</ol>
        </div>
      </div>`,
    passos: [
      {
        titulo: `Sessão ${s.numero}`,
        frases: [sessao.subtitulo, `No mapa da arquitetura, esta sessão fica em: **${s.noMapa}**.`],
        pergunta: 'O que você já ouviu falar sobre isso?',
      },
      ...sessao.objetivos.map((o, i) => ({
        titulo: `Objetivo ${i + 1} de ${sessao.objetivos.length}`,
        frases: [o],
      })),
    ],
    fontes: [],
    // O caderno da sessão abre na mesa até a página do palco (Fase 9).
    cena3d: {
      passo: 1,
      montar: async (palco) => {
        const { montarAbertura } = await import('../../effects/cena-3d/abertura');
        return montarAbertura({
          alvo: palco,
          sessao: s.numero,
          titulo: textoPuro(sessao.titulo),
          cartao: palco.querySelector<HTMLElement>('.cena__aqui'),
        });
      },
    },
  };
}

const CORES_POSTIT = ['amarelo', 'rosa', 'verde', 'lilas'] as const;
const postit = (i: number, conteudo: string, de: number, extra = '') =>
  `<li class="postit postit--${CORES_POSTIT[i % 4]}" data-de="${de}"${extra}>${conteudo}</li>`;

/** Um passo final só com a conclusão (o palco mostra o elemento `data-de` desse passo). */
const passoConclusao = (conclusao: Texto): PassoLicao => ({
  titulo: 'Conclusão',
  frases: [conclusao],
});
const conclusaoNoPalco = (conclusao: Texto | undefined, passo: number) =>
  conclusao ? `<p class="cena__conclusao mao" data-de="${passo}">${t(conclusao)}</p>` : '';

function definicao(b: Definicao): Montagem {
  const n = b.caracteristicas.length;
  const fimExemplos = n + 2;
  const expansao = b.expansao
    ? `<p class="cena__expansao"><span lang="en">${escapar(b.expansao)}</span>${b.traducao ? ` · ${escapar(b.traducao)}` : ''}</p>`
    : '';
  return {
    palco: `<div class="cena__definicao">
        <p class="cena__termo mao">${escapar(b.sigla ?? b.termo)}</p>
        ${expansao}
        <p class="cena__ficha cena__frase">${t(b.frase)}</p>
        <ul class="cena__postits">${b.caracteristicas
          .map((c, i) => postit(i, `<strong>${t(c.titulo)}</strong>`, i + 2))
          .join('')}</ul>
        ${
          b.exemplos.length
            ? `<div class="cena__exemplos mao" data-de="${fimExemplos}">ex.: ${b.exemplos.map(t).join(' · ')}</div>`
            : ''
        }
      </div>`,
    passos: [
      {
        titulo: tituloDoBloco(b),
        frases: [
          b.frase,
          ...(b.expansao
            ? [`${b.sigla ?? b.termo} vem de ${b.expansao}${b.traducao ? `: ${b.traducao}` : ''}.`]
            : []),
        ],
      },
      ...b.caracteristicas.map((c) => ({ titulo: c.titulo, frases: [c.detalhe] })),
      ...(b.exemplos.length
        ? [{ titulo: 'Exemplos', frases: b.exemplos.map((e) => `${e}.`) }]
        : []),
    ],
  };
}

function contraste(b: Contraste): Montagem {
  const [a, z] = b.lados;
  const pares = Math.max(a.itens.length, z.itens.length);
  const coluna = (l: Contraste['lados'][number]) => `<div class="cena__coluna">
      <h3 class="mao">${escapar(l.rotulo)}</h3>
      <p class="cena__pergunta">${t(l.pergunta)}</p>
      <ul>${l.itens.map((item, i) => `<li data-de="${i + 2}" data-guarda-lugar>${t(item)}</li>`).join('')}</ul>
    </div>`;
  const fim = pares + 2;
  return {
    palco: `<div class="cena__contraste">
        <div class="cena__colunas">${coluna(a)}<span class="cena__versus mao" aria-hidden="true">×</span>${coluna(z)}</div>
        ${conclusaoNoPalco(b.conclusao, fim)}
      </div>`,
    passos: [
      {
        titulo: b.titulo,
        frases: [`**${a.rotulo}:** ${a.pergunta}`, `**${z.rotulo}:** ${z.pergunta}`],
      },
      ...Array.from({ length: pares }, (_, i) => ({
        titulo: `${a.rotulo} × ${z.rotulo}`,
        frases: [
          ...(a.itens[i] ? [`**${a.rotulo}:** ${a.itens[i]}`] : []),
          ...(z.itens[i] ? [`**${z.rotulo}:** ${z.itens[i]}`] : []),
        ],
      })),
      ...(b.conclusao ? [passoConclusao(b.conclusao)] : []),
    ],
  };
}

function comparacao(b: Comparacao): Montagem {
  const fim = b.linhas.length + 1;
  return {
    palco: `<div class="cena__comparacao">
        <table class="cena__tabela">
          <thead><tr><th scope="col">Aspecto</th>${b.colunas.map((c) => `<th scope="col">${escapar(c)}</th>`).join('')}</tr></thead>
          <tbody>${b.linhas
            .map(
              (l, i) =>
                `<tr data-de="${i + 1}" data-guarda-lugar><th scope="row">${escapar(l.aspecto)}</th>${l.valores
                  .map((v) => `<td>${t(v)}</td>`)
                  .join('')}</tr>`,
            )
            .join('')}</tbody>
        </table>
        ${conclusaoNoPalco(b.conclusao, fim)}
      </div>`,
    passos: [
      ...b.linhas.map((l) => ({
        titulo: l.aspecto,
        frases: l.valores.map((v, j) => `**${b.colunas[j]}:** ${v}`),
      })),
      ...(b.conclusao ? [passoConclusao(b.conclusao)] : []),
    ],
  };
}

/** O banco da operação, plano: três discos empilhados. */
function bancoPlano(): string {
  const discos = [0, 1, 2]
    .map((d) => {
      const y = 112 - d * 34;
      return `<path d="M15 ${y - 24} v24 a45 12 0 0 0 90 0 v-24" style="fill:var(--lilas)"/><ellipse cx="60" cy="${y - 24}" rx="45" ry="12" style="fill:var(--lilas-claro)"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 120 140" aria-hidden="true" style="stroke:var(--roxo);stroke-width:2;stroke-linejoin:round">${discos}</svg>`;
}

/** O armazenamento analítico, plano: um cubo 3 × 3 × 3 em perspectiva isométrica. */
function cuboPlano(): string {
  type P = [number, number];
  const face = (o: P, u: P, v: P, cor: string) => {
    const pt = (a: number, b: number): string =>
      `${o[0] + u[0] * a + v[0] * b} ${o[1] + u[1] * a + v[1] * b}`;
    const grade = [1 / 3, 2 / 3]
      .map((k) => `M${pt(k, 0)} L${pt(k, 1)} M${pt(0, k)} L${pt(1, k)}`)
      .join(' ');
    return `<path d="M${pt(0, 0)} L${pt(1, 0)} L${pt(1, 1)} L${pt(0, 1)} Z" style="fill:var(--${cor})"/><path d="${grade}" style="fill:none"/>`;
  };
  return `<svg viewBox="0 0 140 140" aria-hidden="true" style="stroke:var(--roxo);stroke-width:2;stroke-linejoin:round">${face([70, 10], [55, 30], [-55, 30], 'lilas-claro')}${face([15, 40], [55, 30], [0, 60], 'lilas')}${face([70, 70], [55, -30], [0, 60], 'mostarda')}</svg>`;
}

/**
 * O passo da transformação: os dois desenhos planos lado a lado. Com 3D,
 * a cena do wireframe cobre a caixa dos desenhos e eles somem.
 */
function palcoDaCarga(tr: NonNullable<Fluxo['transformacao']>): string {
  return `<figure class="cena__carga" data-de="2" data-ate="2" role="img" aria-label="${escapar(`A carga transforma o ${textoPuro(tr.de)} no ${textoPuro(tr.para)}.`)}">
      <div class="cena__carga-palco" data-cena3d-alvo>
        <div class="cena__carga-desenhos">${bancoPlano()}<span class="cena__carga-seta mao" aria-hidden="true">→</span>${cuboPlano()}</div>
      </div>
      <figcaption class="cena__carga-legenda mao" aria-hidden="true"><span>${escapar(tr.de)}</span><span class="cena__carga-meio">carga →</span><span>${escapar(tr.para)}</span></figcaption>
    </figure>`;
}

/** A cena 3D do passo da transformação: o banco vira wireframe e se remonta no cubo. */
const cenaDaCarga = {
  passo: 2,
  montar: async (palco: HTMLElement) => {
    const alvo = palco.querySelector<HTMLElement>('[data-cena3d-alvo]')!;
    const { montarWireframe } = await import('../../effects/cena-3d/wireframe');
    const cena = await montarWireframe({ alvo, passo: 2 });
    alvo.classList.add('cena__carga-palco--3d');
    return {
      ...cena,
      descartar() {
        alvo.classList.remove('cena__carga-palco--3d');
        cena.descartar();
      },
    };
  },
};

function fluxo(b: Fluxo): Montagem {
  if (ehMapaDaArquitetura(b)) return mapaPorEtapas(b);
  const motivos = b.motivos ?? [];
  const noMapa = b.noMapa ?? [];
  const tr = b.transformacao;
  // A transformação, quando há, é o passo 2; os motivos vêm depois dela.
  const desloca = tr ? 1 : 0;
  const mapa = noMapa.length ? motivos.length + 2 + desloca : 0;
  const fim = Math.max(mapa, motivos.length + 1 + desloca);
  // Quando o mapa entra, o fluxo e os motivos saem: o palco mostra o trecho aceso.
  const ateOMapa = mapa ? ` data-de="1" data-ate="${mapa - 1}"` : '';
  return {
    palco: `<div class="cena__fluxo-motivos">
        <ol class="cena__fluxo"${ateOMapa}>${b.etapas
          .map(
            (e) => `<li${e.id === b.destaque ? ' class="destaque"' : ''}>${escapar(e.rotulo)}</li>`,
          )
          .join('')}</ol>
        ${
          motivos.length
            ? `<ol class="cena__postits cena__postits--motivos"${ateOMapa}>${motivos
                .map((m, i) => postit(i, `<strong>${t(m.titulo)}</strong>`, i + 2 + desloca))
                .join('')}</ol>`
            : ''
        }
        ${tr ? palcoDaCarga(tr) : ''}
        ${
          noMapa.length
            ? `<figure class="cena__mapa cena__mapa--trecho" data-de="${mapa}">${mapaDaArquitetura({ acesas: noMapa, rotulo: rotuloDoTrecho(noMapa) })}</figure>`
            : ''
        }
        ${conclusaoNoPalco(b.conclusao, fim)}
      </div>`,
    ...(tr ? { cena3d: cenaDaCarga } : {}),
    passos: [
      {
        titulo: b.titulo,
        frases: b.etapas.map((e) => `**${e.rotulo}:** ${e.detalhe}`),
        ...(b.transversais.length
          ? { nota: `valem para todos: ${b.transversais.map((e) => e.rotulo).join(', ')}` }
          : {}),
      },
      ...(tr ? [{ titulo: tr.titulo, frases: tr.frases }] : []),
      ...motivos.map((m) => ({ titulo: m.titulo, frases: [m.detalhe] })),
      ...(noMapa.length
        ? [
            {
              titulo: 'No mapa',
              frases: [
                `No mapa da arquitetura, acendem: ${noMapa.map((e) => `**${rotulosDoMapa()[e]}**`).join(', ')}.`,
                ...(b.conclusao ? [b.conclusao] : []),
              ],
            },
          ]
        : b.conclusao
          ? [passoConclusao(b.conclusao)]
          : []),
    ],
  };
}

/**
 * O mapa da arquitetura, uma etapa por passo: a etapa acende no desenho e a
 * folha diz o que ela faz e para onde vai a seta. As transversais vêm juntas
 * num passo, e a conclusão fecha.
 */
function mapaPorEtapas(b: Fluxo): Montagem {
  const n = b.etapas.length;
  const transversais = b.transversais.length ? n + 1 : 0;
  const fim = Math.max(n, transversais) + 1;
  const passos: Partial<Record<EtapaDoMapa, number>> = {};
  b.etapas.forEach((e, i) => (passos[e.id as EtapaDoMapa] = i + 1));
  b.transversais.forEach((e) => (passos[e.id as EtapaDoMapa] = transversais));
  const rotulos = rotulosDoMapa();
  const setas = (id: string) =>
    (b.ligacoes ?? [])
      .filter((l) => l.de === id)
      .map(
        (l) =>
          `Seta para **${rotulos[l.para as EtapaDoMapa]}**${l.doisSentidos ? ' (nos dois sentidos)' : ''}: ${l.rotulo}.`,
      );
  return {
    palco: `<figure class="cena__mapa cena__mapa--etapas">${mapaDaArquitetura({
      ...(b.destaque ? { destaque: b.destaque as EtapaDoMapa } : {}),
      passos,
    })}</figure>${conclusaoNoPalco(b.conclusao, fim)}`,
    passos: [
      ...b.etapas.map((e) => ({
        titulo: e.rotulo,
        frases: [e.detalhe, ...setas(e.id)],
      })),
      ...(b.transversais.length
        ? [
            {
              titulo: 'Em volta de tudo',
              frases: b.transversais.map((e) => `**${e.rotulo}:** ${e.detalhe}`),
              nota: 'não são etapas: envolvem todas',
            },
          ]
        : []),
      ...(b.conclusao ? [passoConclusao(b.conclusao)] : []),
    ],
  };
}

function jornada(b: Jornada): Montagem {
  return {
    palco: `<figure class="cena__mapa">${mapaDaArquitetura({
      destaque: 'armazenamento',
      jornada: marcasDaJornada(
        false,
        b.itens.map((i) => i.sessao),
      ),
      rotulo: 'Mapa da arquitetura com as próximas sessões marcadas no armazenamento.',
    })}</figure>${conclusaoNoPalco(b.conclusao, b.itens.length + 1)}`,
    passos: [
      ...b.itens.map((i) => ({ titulo: `Sessão ${i.sessao}`, frases: [i.texto] })),
      ...(b.conclusao ? [passoConclusao(b.conclusao)] : []),
    ],
  };
}

function analogia(b: Analogia): Montagem {
  const h = b.historia.length;
  const fim = h + b.correspondencias.length + 1;
  return {
    palco: `<div class="cena__analogia">
        <div class="cena__historia" data-de="1" data-ate="${h}">
          <p class="cena__termo cena__termo--menor mao">${t(b.titulo)}</p>
          <ol class="cena__cenas">${b.historia
            .map((p, i) => `<li class="cena__quadrinho" data-de="${i + 1}">${t(p)}</li>`)
            .join('')}</ol>
        </div>
        <div class="cena__pares" data-de="${h + 1}">
          <p class="cena__pares-cabeca mao"><span>na história</span><span>no conceito: ${escapar(b.rotulo ?? b.conceito)}</span></p>
          <ul>${b.correspondencias
            .map(
              (c, i) =>
                `<li data-de="${h + 1 + i}" data-guarda-lugar><span class="cena__par cena__par--historia">${t(c.naHistoria)}</span><span class="cena__ligacao" aria-hidden="true">⟷</span><span class="cena__par cena__par--conceito">${t(c.noConceito)}</span></li>`,
            )
            .join('')}</ul>
        </div>
        ${conclusaoNoPalco(b.conclusao, fim)}
      </div>`,
    passos: [
      ...b.historia.map((p, i) => ({
        titulo: i === 0 ? 'A história' : 'A história, continuação',
        frases: [p],
      })),
      ...b.correspondencias.map((c) => ({
        titulo: 'Na história, no conceito',
        frases: [`**Na história:** ${c.naHistoria}`, `**No conceito:** ${c.noConceito}`],
      })),
      ...(b.conclusao ? [passoConclusao(b.conclusao)] : []),
    ],
  };
}

function quiz(b: Quiz): Montagem {
  const n = b.situacoes.length;
  const placar = n + 2;
  const alternativas = (
    i: number,
  ) => `<div class="licao__alternativas" role="group" aria-label="Alternativas da situação ${i + 1}">
      ${b.alternativas
        .map(
          (a, j) =>
            `<button type="button" class="licao__alternativa" data-alternativa="${j}" data-situacao="${i}">${escapar(a)}</button>`,
        )
        .join('')}
    </div>
    <div class="licao__resposta" data-resposta="${i}" hidden aria-live="polite">
      <p class="licao__veredito mao" data-veredito></p>
      <p>${t(b.situacoes[i]!.explicacao)}</p>
    </div>`;
  return {
    palco: `<div class="cena__quiz" data-corretas="${b.situacoes.map((s) => s.correta).join(',')}" data-nomes="${escapar(b.alternativas.join('|'))}">
        <ul class="cena__alternativas-quiz" data-de="1" data-ate="1">${b.alternativas
          .map((a, j) => `<li class="postit postit--${CORES_POSTIT[j % 4]}">${escapar(a)}</li>`)
          .join('')}</ul>
        ${b.situacoes
          .map(
            (s, i) => `<div class="cena__cartao" data-de="${i + 2}" data-ate="${i + 2}">
              <p class="cena__cartao-numero mao">situação ${i + 1} de ${n}</p>
              <p>${t(s.texto)}</p>
              <p class="cena__carimbo mao" data-carimbo="${i}" hidden></p>
            </div>`,
          )
          .join('')}
        <div class="cena__cartao cena__cartao--placar" data-de="${placar}">
          <p class="cena__termo cena__termo--menor mao" data-placar-palco></p>
        </div>
      </div>`,
    passos: [
      {
        titulo: 'Como funciona',
        frases: [
          b.instrucao,
          `As respostas possíveis: ${listaComOu(b.alternativas.map((a) => `**${a}**`))}.`,
        ],
      },
      ...b.situacoes.map((s, i) => ({
        titulo: `Situação ${i + 1} de ${n}`,
        frases: [s.texto],
        extra: alternativas(i),
      })),
      {
        titulo: 'Placar',
        frases: [],
        extra: `<p class="licao__placar mao" data-placar></p><button type="button" class="licao__botao" data-acao="refazer">refazer</button>`,
      },
    ],
  };
}

function lista(itens: Texto[], titulo: string, proxima?: Texto): Montagem {
  const fim = itens.length + 1;
  return {
    palco: `<div class="cena__lista-folha">
        <p class="cena__termo cena__termo--menor mao">${escapar(titulo)}</p>
        <ol class="cena__lista-mao">${itens.map((i, k) => `<li data-de="${k + 1}" data-acende>${t(i)}</li>`).join('')}</ol>
        ${proxima ? `<p class="cena__conclusao mao" data-de="${fim}">${t(proxima)}</p>` : ''}
      </div>`,
    passos: [
      ...itens.map((i, k) => ({ titulo: `${titulo} · ${k + 1} de ${itens.length}`, frases: [i] })),
      ...(proxima ? [{ titulo: 'A próxima sessão', frases: [proxima] }] : []),
    ],
  };
}

/** Exemplo sem cena narrada: um cenário por passo e, no fim, a simulação para experimentar. */
function exemploEmCenarios(b: Exemplo): Montagem {
  const n = b.cenarios.length;
  return {
    enunciado: b.enunciado,
    ...(b.ilustrativo ? { selo: 'Números ilustrativos' } : {}),
    palco: `<div class="cena__exemplo-cenarios">
        ${b.cenarios
          .map(
            (
              c,
              i,
            ) => `<div class="cena__cartao cena__cartao--${c.resultado}" data-de="${i + 1}" data-ate="${i + 1}">
              <p class="cena__cartao-numero mao">${escapar(c.rotulo)}</p>
              <p class="cena__termo cena__termo--menor mao">${t(c.titulo)}</p>
              ${c.passos?.length ? `<ol>${c.passos.map((p) => `<li>${t(p)}</li>`).join('')}</ol>` : ''}
              ${c.codigo ? `<pre class="cena__codigo"><code>${escapar(c.codigo)}</code></pre>` : ''}
            </div>`,
          )
          .join('')}
        ${experimente(b, n + 1)}
      </div>`,
    passos: [
      ...b.cenarios.map((c) => ({ titulo: c.rotulo, frases: [c.titulo, c.explicacao] })),
      passoExperimente(b),
    ],
  };
}

function montar(b: Bloco): Montagem {
  switch (b.tipo) {
    case 'definicao':
      return definicao(b);
    case 'contraste':
      return contraste(b);
    case 'comparacao':
      return comparacao(b);
    case 'fluxo':
      return fluxo(b);
    case 'jornada':
      return jornada(b);
    case 'analogia':
      return analogia(b);
    case 'quiz':
      return quiz(b);
    case 'cuidado':
      return lista(b.itens, 'Cuidado com');
    case 'paraLevar':
      return lista(b.itens, 'Para levar', b.proxima);
    case 'exemplo':
      return (NARRADOS[b.interacao] ?? exemploEmCenarios)(b);
  }
}

/** A lição de um bloco. O aprofundamento do conteúdo vira o último passo. */
export function licaoDoBloco(b: Bloco, parte: string): Licao {
  const m = montar(b);
  const passos = b.aprofundamento?.length
    ? [...m.passos, { titulo: 'Para aprofundar', frases: b.aprofundamento }]
    : m.passos;
  return {
    id: b.id,
    tipo: b.tipo,
    parte,
    etiqueta: etiquetaDoBloco(b),
    titulo: tituloDoBloco(b),
    palco: m.palco,
    passos,
    fontes: b.fontes,
    ...(m.enunciado ? { enunciado: m.enunciado } : {}),
    ...(m.selo ? { selo: m.selo } : {}),
    ...(m.cena ? { cena: m.cena } : {}),
    ...(m.cena3d ? { cena3d: m.cena3d } : {}),
    ...(b.notas ? { notas: b.notas } : {}),
  };
}

/** "a ou b" com duas; "a, b ou c" com mais. */
function listaComOu(itens: string[]): string {
  return itens.length <= 2
    ? itens.join(' ou ')
    : `${itens.slice(0, -1).join(', ')} ou ${itens.at(-1)}`;
}
