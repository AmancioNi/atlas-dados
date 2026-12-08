import './simulacoes.css';
import './licao.css';
import { fontesCitadas } from '../../components/citacao';
import { JORNADA, type SessaoDaJornada } from '../../content/cadernos';
import type { Sessao } from '../../content/types';
import { aplicarPasso } from '../../lib/passos';
import { caminhoDe } from '../../lib/rotas';
import { escapar, textoParaHtml, textoPuro } from '../../lib/texto';
import { montarSimulacoes } from './simulacoes';
import type { Pagina } from '../pagina';
import {
  hashDaPosicao,
  licoesDaSessao,
  licoesPorParte,
  posicaoAnterior,
  posicaoDoHash,
  proximaPosicao,
  type Licao,
  type PassoLicao,
  type Posicao,
} from './modelo';
import { abrirCanal, type MensagemDaLicao } from './canal';
import { Narrador, ambienteDoNavegador } from './motor';
import { licaoDaAbertura, licaoDoBloco } from './palcos';
import { podeRodar3d, type Cena3d } from '../../effects/cena-3d/laco';
import { criarLaser } from '../../effects/laser';

const t = textoParaHtml;

/** As lições de uma sessão (memorizadas: o conteúdo não muda). */
const cache = new Map<number, Licao[]>();
export function licoesDe(s: SessaoDaJornada, sessao: Sessao): Licao[] {
  let licoes = cache.get(s.numero);
  if (!licoes) {
    licoes = licoesDaSessao(s, sessao, licaoDaAbertura, licaoDoBloco);
    cache.set(s.numero, licoes);
  }
  return licoes;
}

/** O modo lição: palco, folha de caderno e abas, uma lição por bloco. */
export function paginaLicao(s: SessaoDaJornada, sessao: Sessao): Pagina {
  const licoes = licoesDe(s, sessao);
  const indice = licoesPorParte(licoes)
    .map(
      (g) =>
        `<li><p class="indice__parte">${escapar(g.parte)}</p><ol>${g.licoes
          .map(
            ([l, i]) =>
              `<li><a href="#${escapar(l.id)}.1" data-indice-licao="${i}">${t(l.titulo)}</a></li>`,
          )
          .join('')}</ol></li>`,
    )
    .join('');

  return {
    titulo: `Sessão ${s.numero} · ${sessao.titulo} · Lição`,
    trilha: [
      { rotulo: 'Capa', href: caminhoDe({ pagina: 'capa' }) },
      {
        rotulo: `Caderno ${s.caderno}`,
        href: caminhoDe({ pagina: 'caderno', caderno: s.caderno }),
      },
      { rotulo: `Sessão ${s.numero} · Lição` },
    ],
    classe: 'pagina-licao',
    html: `
      <div class="licao">
        <header class="licao__topo">
          <div class="licao__cabeca">
            <p class="etiqueta" data-onde></p>
            <h1 tabindex="-1" class="licao__titulo" data-titulo></h1>
            <p class="licao__enunciado" data-enunciado></p>
          </div>
          <div class="licao__acoes">
            <button type="button" class="licao__acao mao" data-acao="indice" aria-haspopup="dialog">☰ índice</button>
            <button type="button" class="licao__acao mao" data-acao="projetar" aria-keyshortcuts="F" aria-pressed="false">▣ projetar</button>
            <button type="button" class="licao__acao mao" data-acao="apresentador" aria-keyshortcuts="P">✎ apresentador</button>
          </div>
        </header>
        <div class="licao__corpo">
          <section class="licao__palco" aria-label="Palco" data-palco></section>
          <article class="licao__folha" aria-label="Folha do passo">
            <span class="furo" aria-hidden="true"></span><span class="furo" aria-hidden="true"></span><span class="furo" aria-hidden="true"></span>
            <div class="licao__conteudo" data-conteudo></div>
            <div class="licao__nav">
              <button type="button" class="licao__botao" data-acao="anterior" aria-keyshortcuts="ArrowLeft">← voltar</button>
              <button type="button" class="licao__botao licao__botao--prim" data-acao="proximo" aria-keyshortcuts="ArrowRight">próximo passo →</button>
            </div>
            <p class="licao__atalhos"><kbd>←</kbd><kbd>→</kbd> passos · <kbd>PgUp</kbd><kbd>PgDn</kbd> lições · <kbd>R</kbd> de novo</p>
            <div class="licao__rodape">
              <div data-fontes></div>
              <p class="licao__depois mao" data-depois></p>
            </div>
          </article>
          <nav class="licao__abas" aria-label="Passos desta lição" data-abas></nav>
        </div>
        <p class="sr-only" aria-live="polite" data-aviso></p>
        <dialog class="indice" aria-labelledby="indice-titulo">
          <h2 id="indice-titulo" class="mao">Nesta sessão</h2>
          <ol class="indice__lista">${indice}</ol>
          <form method="dialog"><button class="licao__botao">fechar</button></form>
        </dialog>
      </div>`,
    aoMontar: (main) => montarLicao(main, s, licoes),
  };
}

const menosMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function montarLicao(main: HTMLElement, s: SessaoDaJornada, licoes: Licao[]): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => main.querySelector<T>(sel)!;
  const palco = $('[data-palco]');
  const conteudo = $('[data-conteudo]');
  const abas = $('[data-abas]');
  const aviso = $('[data-aviso]');
  const dialogo = $<HTMLDialogElement>('dialog.indice');

  let pos: Posicao = posicaoDoHash(location.hash, licoes) ?? { licao: 0, passo: 1 };
  let licaoDesenhada = -1;
  let pausado = false;
  let limparSimulacoes: () => void = () => {};

  const licao = () => licoes[pos.licao]!;
  const passo = () => licao().passos[pos.passo - 1]!;

  // Só as frases do passo atual: as dos passos anteriores já foram lidas.
  const marcarFrase = (i: number) =>
    conteudo.querySelectorAll('.licao__trecho--atual .frase').forEach((p, j) => {
      p.classList.toggle('frase--lida', j < i);
      p.classList.toggle('frase--agora', j === i);
      p.classList.toggle('frase--futura', j > i);
    });

  /** Respostas do quiz de cada lição: situação → alternativa escolhida. */
  const respostas = new Map<string, Map<number, number>>();

  function aplicarQuiz(): void {
    const raiz = palco.querySelector<HTMLElement>('[data-corretas]');
    if (!raiz) return;
    const corretas = raiz.dataset['corretas']!.split(',').map(Number);
    const nomes = raiz.dataset['nomes']!.split('|');
    const minhas = respostas.get(licao().id) ?? new Map<number, number>();
    corretas.forEach((certa, i) => {
      const escolha = minhas.get(i);
      const carimbo = palco.querySelector<HTMLElement>(`[data-carimbo="${i}"]`)!;
      carimbo.hidden = escolha === undefined;
      carimbo.textContent = escolha === certa ? 'certo ✓' : 'não é esse ✗';
      carimbo.classList.toggle('cena__carimbo--errado', escolha !== certa);
      const grupo = conteudo.querySelectorAll<HTMLButtonElement>(`[data-situacao="${i}"]`);
      if (!grupo.length) return;
      grupo.forEach((b) => {
        const j = Number(b.dataset['alternativa']);
        b.disabled = escolha !== undefined;
        b.classList.toggle('licao__alternativa--certa', escolha !== undefined && j === certa);
        b.classList.toggle(
          'licao__alternativa--errada',
          escolha !== undefined && j === escolha && j !== certa,
        );
        b.setAttribute('aria-pressed', String(j === escolha));
      });
      const resposta = conteudo.querySelector<HTMLElement>(`[data-resposta="${i}"]`)!;
      resposta.hidden = escolha === undefined;
      resposta.querySelector('[data-veredito]')!.textContent =
        escolha === certa ? 'Certo!' : `Não é esse. A resposta é ${nomes[certa]}.`;
    });
    const acertos = corretas.filter((c, i) => minhas.get(i) === c).length;
    const texto =
      minhas.size === corretas.length
        ? `Você acertou ${acertos} de ${corretas.length}.`
        : `Você respondeu ${minhas.size} de ${corretas.length}. Volte às situações que faltam pelas abas.`;
    const placar = conteudo.querySelector('[data-placar]');
    if (placar) placar.textContent = texto;
    palco.querySelector('[data-placar-palco]')!.textContent =
      minhas.size === corretas.length ? `${acertos} de ${corretas.length}!` : '…';
  }

  function responder(botao: HTMLButtonElement): void {
    const i = Number(botao.dataset['situacao']);
    const minhas = respostas.get(licao().id) ?? new Map<number, number>();
    if (minhas.has(i)) return;
    minhas.set(i, Number(botao.dataset['alternativa']));
    respostas.set(licao().id, minhas);
    aplicarQuiz();
    // Só a alternativa que acabou de ser escolhida carimba (microinteração).
    conteudo
      .querySelector(`[data-situacao="${i}"][data-alternativa="${botao.dataset['alternativa']}"]`)
      ?.classList.add('licao__alternativa--carimbo');
    const proximo = main.querySelector<HTMLButtonElement>('[data-acao="proximo"]');
    proximo?.focus();
  }

  const narrador = new Narrador<unknown>(
    ambienteDoNavegador({
      svg: () => palco.querySelector<SVGSVGElement>('svg[data-cena]'),
      pausado: () => pausado,
      desenhar: (e, animar) => licao().cena?.desenhar(palco, e, animar),
      marcarFrase,
    }),
  );

  /*
   * A cena 3D da lição, quando ela tem uma (Fase 9). Carrega em segundo plano;
   * `geracao` descarta uma cena que termina de carregar depois que a lição mudou.
   * Enquanto carrega no passo que anima, o palco plano espera escondido, para
   * não aparecer antes do 3D.
   */
  let cena3d: Cena3d | null = null;
  let geracao = 0;
  let animar3d = true;

  function descartarCena3d(): void {
    geracao++;
    cena3d?.descartar();
    cena3d = null;
    larguraDaCena = 0;
    delete palco.dataset['cena3d'];
  }

  function montarCena3d(animar: boolean): void {
    descartarCena3d();
    const montar = licao().cena3d;
    if (!montar || !podeRodar3d()) return;
    const minha = geracao;
    larguraDaCena = palco.clientWidth;
    animar3d = animar;
    if (animar && pos.passo === montar.passo) {
      palco.dataset['cena3d'] = 'carregando';
      // Se demorar demais, mostra o palco plano e a cena entra já terminada.
      window.setTimeout(() => {
        if (minha !== geracao || cena3d) return;
        delete palco.dataset['cena3d'];
        animar3d = false;
      }, 2500);
    }
    montar
      .montar(palco)
      .then((c) => {
        if (minha !== geracao) return c.descartar();
        cena3d = c;
        delete palco.dataset['cena3d'];
        c.irPara(pos.passo, animar3d);
      })
      .catch(() => {
        if (minha === geracao) delete palco.dataset['cena3d'];
      });
  }

  // Se o palco muda de largura (projetar, girar o celular), a página copiada não serve mais.
  // Só a largura: a altura muda com o que cada passo mostra.
  let larguraDaCena = 0;
  let esperaMedida = 0;
  const observarPalco = new ResizeObserver(() => {
    if (!larguraDaCena || Math.abs(palco.clientWidth - larguraDaCena) < 2) return;
    window.clearTimeout(esperaMedida);
    esperaMedida = window.setTimeout(() => {
      if (Math.abs(palco.clientWidth - larguraDaCena) >= 2) montarCena3d(!cena3d && animar3d);
    }, 250);
  });
  observarPalco.observe(palco);

  function desenharLicao(): void {
    const l = licao();
    descartarCena3d();
    limparSimulacoes();
    const numero = `lição ${pos.licao + 1} de ${licoes.length}`;
    $('[data-onde]').textContent = `Sessão ${s.numero} · ${l.parte} · ${numero}`;
    $('[data-titulo]').innerHTML =
      `${t(l.titulo)}${l.selo ? ` <span class="selo selo--ilustrativo">${escapar(l.selo)}</span>` : ''}`;
    const enunciado = $('[data-enunciado]');
    enunciado.innerHTML = l.enunciado ? t(l.enunciado) : '';
    enunciado.hidden = !l.enunciado;
    const narrado = l.passos.some((p) => p.roteiro?.length);
    palco.innerHTML = `${l.palco}${
      narrado
        ? `<div class="cena__controles"><button type="button" class="mao" data-acao="de-novo" aria-keyshortcuts="R">↻ de novo</button><button type="button" class="mao" data-acao="pausar" aria-keyshortcuts="Space">❚❚ pausar</button></div>`
        : ''
    }`;
    palco.dataset['tipo'] = l.tipo;
    limparSimulacoes = montarSimulacoes(palco);
    abas.innerHTML = l.passos
      .map(
        (p, i) =>
          `<button type="button" class="aba" data-aba="${i + 1}" aria-label="Passo ${i + 1}: ${escapar(textoPuro(p.titulo))}" style="--cor-aba: var(--aba-${i % 4})"><i aria-hidden="true">${i + 1}</i><span aria-hidden="true">${escapar(textoPuro(p.titulo))}</span></button>`,
      )
      .join('');
    $('[data-fontes]').innerHTML = fontesCitadas(l.fontes, 'licao__fonte');
    const seguinte = licoes[pos.licao + 1];
    const proximaSessao = JORNADA.find((j) => j.numero === s.numero + 1);
    $('[data-depois]').innerHTML = seguinte
      ? `depois desta: <a href="${hashDaPosicao(licoes, { licao: pos.licao + 1, passo: 1 })}">${t(seguinte.titulo)}</a> →`
      : s.conteudo?.continua
        ? `fim desta parte da sessão ${s.numero}. ${t(s.conteudo.continua)}`
        : `fim da sessão ${s.numero}.${proximaSessao ? ` Próxima: sessão ${proximaSessao.numero} · ${escapar(proximaSessao.titulo)}.` : ''}`;
    licaoDesenhada = pos.licao;
  }

  /** Um passo na folha. O atual tem o título grande; os anteriores ficam como texto lido. */
  function htmlDoPasso(p: PassoLicao, n: number, total: number, atual: boolean): string {
    const titulo = atual
      ? `<p class="etiqueta">Passo ${n} de ${total}</p><h2 class="licao__passo-titulo">${t(p.titulo)}</h2>`
      : `<h3 class="licao__trecho-titulo"><span aria-hidden="true">${n} ·</span> ${t(p.titulo)}</h3>`;
    return `<section class="licao__trecho licao__trecho--${atual ? 'atual' : 'anterior'}" data-trecho="${n}">
      ${titulo}
      ${p.frases.map((f) => `<p class="frase">${t(f)}</p>`).join('')}
      ${p.nota ? `<p class="licao__nota mao">↳ ${t(p.nota)}</p>` : ''}
      ${atual && p.pergunta ? `<p class="licao__pergunta mao">${t(p.pergunta)}</p>` : ''}
      ${p.extra ?? ''}
    </section>`;
  }

  /**
   * A folha que se escreve: os passos até o atual, em ordem. No último passo,
   * a folha tem a explicação inteira do bloco.
   */
  function htmlDaFolha(l: Licao, n: number): string {
    return l.passos
      .slice(0, n)
      .map((p, i) => htmlDoPasso(p, i + 1, l.passos.length, i + 1 === n))
      .join('');
  }

  /** Rola a folha até o passo atual (só quando ela rola por dentro). */
  function mostrarPassoAtual(): void {
    const atual = conteudo.querySelector<HTMLElement>('.licao__trecho--atual');
    if (!atual || conteudo.scrollHeight <= conteudo.clientHeight) return;
    conteudo.scrollTo({
      top: atual.offsetTop - conteudo.offsetTop - 8,
      behavior: menosMovimento() ? 'auto' : 'smooth',
    });
  }

  function ir(nova: Posicao, origem: 'inicio' | 'local' | 'hash' | 'canal' = 'local'): void {
    pos = nova;
    const trocouDeLicao = licaoDesenhada !== pos.licao;
    if (trocouDeLicao) desenharLicao();
    const l = licao();
    const p = passo();
    conteudo.innerHTML = htmlDaFolha(l, pos.passo);
    mostrarPassoAtual();
    aplicarPasso(palco, pos.passo);
    palco.classList.toggle('licao__palco--experimente', !!p.experimente);
    aplicarQuiz();
    abas.querySelectorAll<HTMLElement>('[data-aba]').forEach((a) => {
      const n = Number(a.dataset['aba']);
      if (n === pos.passo) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
      a.querySelector('i')!.textContent = n < pos.passo ? '✓' : String(n);
    });
    main.querySelector<HTMLButtonElement>('[data-acao="anterior"]')!.disabled =
      pos.licao === 0 && pos.passo === 1;
    const fim = pos.licao === licoes.length - 1 && pos.passo === l.passos.length;
    const botao = main.querySelector<HTMLButtonElement>('[data-acao="proximo"]')!;
    botao.disabled = fim;
    botao.textContent = pos.passo === l.passos.length ? 'próxima lição →' : 'próximo passo →';
    history.replaceState(history.state, '', location.pathname + hashDaPosicao(licoes, pos));
    pausado = false;
    const pausar = palco.querySelector('[data-acao="pausar"]');
    if (pausar) pausar.textContent = '❚❚ pausar';
    aviso.textContent = `${textoPuro(l.titulo)}, passo ${pos.passo} de ${l.passos.length}: ${textoPuro(p.titulo)}. ${p.frases.map(textoPuro).join(' ')}`;
    if (trocouDeLicao && origem === 'local') $('[data-titulo]').focus({ preventScroll: true });
    if (origem !== 'canal') avisarApresentador();
    void narrador.tocar(p, menosMovimento());
    if (trocouDeLicao) montarCena3d(true);
    else if (cena3d) cena3d.irPara(pos.passo, true);
    else animar3d = true; // ainda carregando: anima quando chegar
  }

  // Janela do apresentador: as duas janelas andam juntas.
  const canal = abrirCanal(s.numero);
  const avisarApresentador = () =>
    canal?.postMessage({ tipo: 'ir', posicao: pos } satisfies MensagemDaLicao);
  if (canal) {
    canal.onmessage = (e: MessageEvent<MensagemDaLicao>) => {
      if (e.data?.tipo === 'ir') ir(e.data.posicao, 'canal');
      else if (e.data?.tipo === 'onde') avisarApresentador();
    };
  }
  const abrirApresentador = () =>
    window.open(
      caminhoDe({ pagina: 'sessao', sessao: s.numero, modo: 'apresentador' }),
      `atlas-apresentador-${s.numero}`,
      'popup,width=1100,height=760',
    );

  // Projetar: tela cheia, letra grande, sem o cabeçalho do site.
  const raiz = document.documentElement;
  const laser = criarLaser();
  const marcarProjecao = (ligado: boolean) => {
    raiz.classList.toggle('licao--projetando', ligado);
    if (ligado) laser.ligar();
    else laser.desligar();
    main.querySelector('[data-acao="projetar"]')?.setAttribute('aria-pressed', String(ligado));
  };
  const alternarProjecao = () => {
    const ligar = !raiz.classList.contains('licao--projetando');
    marcarProjecao(ligar);
    if (ligar) void raiz.requestFullscreen?.().catch(() => {});
    else if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  };
  const aoMudarTelaCheia = () => {
    if (!document.fullscreenElement) marcarProjecao(false);
  };
  document.addEventListener('fullscreenchange', aoMudarTelaCheia);

  const deNovo = () => ir(pos);
  const alternarPausa = () => {
    pausado = !pausado;
    const b = palco.querySelector('[data-acao="pausar"]');
    if (b) b.textContent = pausado ? '▶ continuar' : '❚❚ pausar';
  };
  const proximaLicao = () =>
    pos.licao < licoes.length - 1 && ir({ licao: pos.licao + 1, passo: 1 });
  const licaoAnterior = () => pos.licao > 0 && ir({ licao: pos.licao - 1, passo: 1 });

  const aoClicar = (e: MouseEvent) => {
    const alvo = e.target as HTMLElement;
    const aba = alvo.closest<HTMLElement>('[data-aba]');
    if (aba) return ir({ licao: pos.licao, passo: Number(aba.dataset['aba']) });
    if (alvo.closest('[data-indice-licao]')) return dialogo.close();
    const alternativa = alvo.closest<HTMLButtonElement>('[data-alternativa]');
    if (alternativa && conteudo.contains(alternativa)) return responder(alternativa);
    if (alvo.closest('[data-acao="refazer"]')) {
      respostas.delete(licao().id);
      return ir({ licao: pos.licao, passo: 2 });
    }
    const acao = alvo.closest<HTMLElement>('[data-acao]')?.dataset['acao'];
    if (acao === 'proximo') ir(proximaPosicao(licoes, pos));
    else if (acao === 'anterior') ir(posicaoAnterior(licoes, pos));
    else if (acao === 'de-novo') deNovo();
    else if (acao === 'pausar') alternarPausa();
    else if (acao === 'indice') dialogo.showModal();
    else if (acao === 'projetar') alternarProjecao();
    else if (acao === 'apresentador') abrirApresentador();
  };

  const aoTeclar = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || dialogo.open) return;
    const alvo = e.target as HTMLElement | null;
    if (alvo?.closest('input, textarea, select, [contenteditable]')) return;
    if ((e.key === ' ' || e.key === 'Enter') && alvo?.closest('button, a, summary')) return;
    const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    let tratou = true;
    if (tecla === 'ArrowRight') ir(proximaPosicao(licoes, pos));
    else if (tecla === 'ArrowLeft') ir(posicaoAnterior(licoes, pos));
    else if (tecla === 'PageDown') proximaLicao();
    else if (tecla === 'PageUp') licaoAnterior();
    else if (tecla === 'r') deNovo();
    else if (tecla === ' ') alternarPausa();
    else if (tecla === 'f') alternarProjecao();
    else if (tecla === 'p') abrirApresentador();
    else tratou = false;
    if (tratou) e.preventDefault();
  };

  const aoMudarHash = () => {
    const nova = posicaoDoHash(location.hash, licoes);
    if (nova) ir(nova, 'hash');
    else history.replaceState(history.state, '', location.pathname + hashDaPosicao(licoes, pos));
  };

  main.addEventListener('click', aoClicar);
  document.addEventListener('keydown', aoTeclar);
  window.addEventListener('hashchange', aoMudarHash);
  ir(pos, 'inicio');

  return () => {
    observarPalco.disconnect();
    window.clearTimeout(esperaMedida);
    descartarCena3d();
    narrador.parar();
    limparSimulacoes();
    canal?.close();
    marcarProjecao(false);
    document.removeEventListener('fullscreenchange', aoMudarTelaCheia);
    main.removeEventListener('click', aoClicar);
    document.removeEventListener('keydown', aoTeclar);
    window.removeEventListener('hashchange', aoMudarHash);
  };
}
