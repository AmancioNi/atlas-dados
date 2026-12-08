import './licao.css';
import type { SessaoDaJornada } from '../../content/cadernos';
import type { Sessao } from '../../content/types';
import { caminhoDe } from '../../lib/rotas';
import { escapar, textoParaHtml, textoPuro } from '../../lib/texto';
import type { Pagina } from '../pagina';
import { abrirCanal, type MensagemDaLicao } from './canal';
import { posicaoAnterior, proximaPosicao, type Licao, type Posicao } from './modelo';
import { licoesDe } from './pagina';

const t = textoParaHtml;

/**
 * A janela do apresentador da lição: o passo atual, as notas do bloco e o
 * próximo passo, sincronizada com a lição (projetada em outra janela).
 */
export function paginaApresentadorDaLicao(s: SessaoDaJornada, sessao: Sessao): Pagina {
  const licoes = licoesDe(s, sessao);
  return {
    titulo: `Sessão ${s.numero} · ${sessao.titulo} · Apresentador`,
    trilha: [
      { rotulo: 'Capa', href: caminhoDe({ pagina: 'capa' }) },
      {
        rotulo: `Sessão ${s.numero} · Lição`,
        href: caminhoDe({ pagina: 'sessao', sessao: s.numero, modo: 'licao' }),
      },
      { rotulo: 'Apresentador' },
    ],
    classe: 'pagina-licao',
    html: `
      <h1 tabindex="-1" class="sr-only">${escapar(`${sessao.titulo}: janela do apresentador`)}</h1>
      <div class="licao-apresentador">
        <div class="licao-apresentador__barra">
          <p data-contador></p>
          <div>
            <button type="button" class="licao__botao" data-acao="anterior" aria-keyshortcuts="ArrowLeft">← voltar</button>
            <button type="button" class="licao__botao licao__botao--prim" data-acao="proximo" aria-keyshortcuts="ArrowRight">próximo →</button>
          </div>
        </div>
        <section class="licao-apresentador__agora" aria-label="Agora">
          <p class="etiqueta">Agora</p>
          <div data-agora></div>
        </section>
        <section class="licao-apresentador__notas" aria-label="Notas">
          <p class="etiqueta">Notas</p>
          <div data-notas aria-live="polite"></div>
        </section>
        <section class="licao-apresentador__proximo" aria-label="Próximo">
          <p class="etiqueta">Depois</p>
          <div data-proximo></div>
        </section>
      </div>`,
    aoMontar: (main) => montar(main, s.numero, licoes),
  };
}

const resumoDoPasso = (l: Licao, p: Posicao) => {
  const passo = l.passos[p.passo - 1]!;
  return `<h2 class="mao">${t(l.titulo)}</h2>
    <p><strong>Passo ${p.passo} de ${l.passos.length}: ${t(passo.titulo)}</strong></p>
    ${passo.frases.map((f) => `<p>${t(f)}</p>`).join('')}`;
};

function montar(main: HTMLElement, sessao: number, licoes: Licao[]): () => void {
  const $ = (sel: string) => main.querySelector<HTMLElement>(sel)!;
  let pos: Posicao = { licao: 0, passo: 1 };
  const canal = abrirCanal(sessao);

  const mostrar = (nova: Posicao) => {
    pos = nova;
    const l = licoes[pos.licao]!;
    $('[data-contador]').textContent =
      `Lição ${pos.licao + 1} de ${licoes.length} · passo ${pos.passo} de ${l.passos.length} · ${textoPuro(l.parte)}`;
    $('[data-agora]').innerHTML = resumoDoPasso(l, pos);
    $('[data-notas]').innerHTML = l.notas
      ? `<p>${t(l.notas)}</p>`
      : '<p class="suave">Sem notas para esta lição.</p>';
    const seguinte = proximaPosicao(licoes, pos);
    $('[data-proximo]').innerHTML =
      seguinte.licao === pos.licao && seguinte.passo === pos.passo
        ? '<p class="suave">Fim da sessão.</p>'
        : resumoDoPasso(licoes[seguinte.licao]!, seguinte);
  };

  const enviar = (nova: Posicao) => {
    mostrar(nova);
    canal?.postMessage({ tipo: 'ir', posicao: nova } satisfies MensagemDaLicao);
  };

  if (canal) {
    canal.onmessage = (e: MessageEvent<MensagemDaLicao>) => {
      if (e.data?.tipo === 'ir') mostrar(e.data.posicao);
    };
    canal.postMessage({ tipo: 'onde' } satisfies MensagemDaLicao);
  }
  mostrar(pos);

  const aoClicar = (e: MouseEvent) => {
    const acao = (e.target as HTMLElement).closest<HTMLElement>('[data-acao]')?.dataset['acao'];
    if (acao === 'proximo') enviar(proximaPosicao(licoes, pos));
    if (acao === 'anterior') enviar(posicaoAnterior(licoes, pos));
  };
  const aoTeclar = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'ArrowRight') enviar(proximaPosicao(licoes, pos));
    else if (e.key === 'ArrowLeft') enviar(posicaoAnterior(licoes, pos));
    else return;
    e.preventDefault();
  };
  main.addEventListener('click', aoClicar);
  document.addEventListener('keydown', aoTeclar);
  return () => {
    canal?.close();
    main.removeEventListener('click', aoClicar);
    document.removeEventListener('keydown', aoTeclar);
  };
}
