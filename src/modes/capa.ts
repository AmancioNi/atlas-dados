import './capa.css';
import { capaFichario, estampa } from '../components/capa-fichario';
import { marcasDaJornada } from '../components/jornada';
import { mapaDaArquitetura } from '../components/mapa';
import { CADERNOS, JORNADA, caderno, emBreve } from '../content/cadernos';
import { glitch } from '../effects/glitch';
import { podeRodar3d } from '../effects/cena-3d/laco';
import { movimentoReduzido } from '../effects/movimento';
import { caminhoDe } from '../lib/rotas';
import { escapar } from '../lib/texto';
import { NOME_DO_PROJETO } from '../lib/titulo';
import { contarLicoes } from './licao/modelo';
import type { Pagina } from './pagina';

/** A capa do caderno: a etiqueta com o nome, a estante de fichários e a jornada na folha quadriculada. */
export function paginaCapa(): Pagina {
  // A legenda do mapa é o índice: uma aba por sessão, com o lugar no mapa e o link, se já existe.
  const abas = JORNADA.map((s) => {
    const titulo = escapar(s.titulo);
    const onde = `Caderno ${s.caderno} · ${escapar(s.noMapa)}`;
    return `
      <li class="aba-sessao aba-sessao--${s.numero}${s.conteudo ? '' : ' aba-sessao--breve'}">
        <span class="aba-sessao__numero" aria-hidden="true">${s.numero}</span>
        <span class="aba-sessao__texto">
          ${
            s.conteudo
              ? `<a href="${caminhoDe({ pagina: 'sessao', sessao: s.numero, modo: 'licao' })}"><span class="sr-only">Sessão ${s.numero} · </span>${titulo}</a>`
              : `<span class="aba-sessao__titulo"><span class="sr-only">Sessão ${s.numero} · </span>${titulo}</span>`
          }
          <small>${onde} · ${s.conteudo ? `${contarLicoes(s.conteudo)} lições` : '<span class="selo">Em breve</span>'}</small>
        </span>
      </li>`;
  }).join('');

  const estante = CADERNOS.map((c) => {
    const breve = emBreve(c);
    return `
      <li>
        <a class="fichario fichario--${c.numero}" data-caderno="${c.numero}" href="${caminhoDe({ pagina: 'caderno', caderno: c.numero })}">
          ${capaFichario(c.numero)}
          <span class="fichario__etiqueta">
            <span class="fichario__numero">Caderno ${c.numero}</span>
            <span class="fichario__titulo glitchavel">${escapar(c.titulo)}</span>
            ${breve ? '<span class="selo">Em breve</span>' : ''}
          </span>
        </a>
      </li>`;
  }).join('');

  return {
    trilha: [],
    classe: 'pagina capa',
    html: `
      <div class="mesa">
        <div class="capa-atlas">
          <svg class="capa-atlas__estampa" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${estampa()}</svg>
          <span class="capa-atlas__espiral" aria-hidden="true"></span>
          <span class="capa-atlas__elastico" aria-hidden="true"></span>
          <div class="capa-atlas__etiqueta">
            <span class="capa-fita capa-fita--etiqueta" aria-hidden="true"></span>
            <p class="etiqueta">A camada de armazenamento</p>
            <h1 tabindex="-1" class="glitchavel">${NOME_DO_PROJETO}</h1>
            <p class="capa-atlas__lema"><span>Armazenar para transformar.</span> <span>Transformar para decidir.</span></p>
          </div>
          <p class="capa-atlas__postit">Escolha um caderno, <span>ou uma sessão no mapa.</span></p>
        </div>
        <ul class="estante" aria-label="Cadernos">${estante}</ul>
      </div>
      <nav class="jornada-folha" aria-labelledby="jornada-titulo">
        <span class="capa-fita capa-fita--canto-e" aria-hidden="true"></span>
        <span class="capa-fita capa-fita--canto-d" aria-hidden="true"></span>
        <h2 id="jornada-titulo">A jornada</h2>
        <p class="jornada-folha__sub">Cada sessão no lugar do mapa onde ela acontece. Da sessão 2 em diante, tudo é dentro do armazenamento.</p>
        <div class="jornada-folha__corpo">
          <figure class="jornada-folha__mapa">${mapaDaArquitetura({
            destaque: 'armazenamento',
            jornada: marcasDaJornada(true),
            rotulo: 'Mapa da jornada: as sessões marcadas na arquitetura de dados',
          })}</figure>
          <ol class="jornada-folha__abas" aria-label="Sessões da jornada">${abas}</ol>
        </div>
      </nav>`,
    aoMontar: montarEfeitos,
  };
}

/** Glitch nos títulos e fichários 3D. Nada disso roda com movimento reduzido. */
function montarEfeitos(main: HTMLElement): () => void {
  if (movimentoReduzido()) return () => {};

  let ativo = true;
  const limpezas: (() => void)[] = [];

  const titulo = main.querySelector<HTMLElement>('h1');
  const espera = window.setTimeout(() => titulo && glitch(titulo), 250);
  limpezas.push(() => window.clearTimeout(espera));

  const links = [...main.querySelectorAll<HTMLAnchorElement>('a.fichario')];

  // Sem 3D, o glitch fica na etiqueta HTML. Com 3D, o próprio fichário faz o glitch na textura.
  const aoEntrar = (e: Event) => {
    const link = e.currentTarget as HTMLAnchorElement;
    if (link.classList.contains('fichario--3d')) return;
    const etiqueta = link.querySelector<HTMLElement>('.fichario__titulo');
    if (etiqueta) glitch(etiqueta);
  };
  for (const link of links) {
    link.addEventListener('pointerenter', aoEntrar);
    link.addEventListener('focus', aoEntrar);
    limpezas.push(() => {
      link.removeEventListener('pointerenter', aoEntrar);
      link.removeEventListener('focus', aoEntrar);
    });
  }

  if (podeRodar3d()) {
    import('../effects/fichario-3d')
      .then(({ montarFichario3d }) =>
        Promise.all(
          links.map((link) => {
            const c = caderno(Number(link.dataset['caderno']));
            if (!c) return undefined;
            return montarFichario3d({
              link,
              numero: c.numero,
              titulo: c.titulo,
              emBreve: emBreve(c),
            })
              .then((limpar) => (ativo ? limpezas.push(limpar) : limpar()))
              .catch(() => undefined); // o desenho plano continua
          }),
        ),
      )
      .catch(() => undefined);
  }

  return () => {
    ativo = false;
    limpezas.forEach((limpar) => limpar());
  };
}
