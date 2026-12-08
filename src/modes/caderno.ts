import './caderno.css';
import { dataCurta, emBreve, sessoesDoCaderno, type Caderno } from '../content/cadernos';
import { caminhoDe } from '../lib/rotas';
import { escapar, textoParaHtml } from '../lib/texto';
import { contarLicoes } from './licao/modelo';
import type { Pagina } from './pagina';

/** O caderno aberto no sumário: uma folha pautada, uma linha e uma aba por sessão. */
export function paginaCaderno(c: Caderno): Pagina {
  const sessoes = sessoesDoCaderno(c);

  const linhas = sessoes
    .map((s) => {
      const conteudo = s.conteudo;
      const detalhes = [
        `Encontro de ${dataCurta(s.encontro)}`,
        conteudo ? `cerca de ${conteudo.duracaoMin} min` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      return `
        <li class="sumario__item sumario__item--${s.numero}${conteudo ? '' : ' sumario__item--breve'}" id="sessao-${s.numero}">
          <div class="sumario__linha">
            <span class="sumario__numero" aria-hidden="true">${s.numero}</span>
            <h2 class="sumario__titulo-sessao"><span class="sr-only">Sessão ${s.numero}: </span>${escapar(s.titulo)}</h2>
            <span class="sumario__pontos" aria-hidden="true"></span>
            <span class="sumario__licoes">${conteudo ? `${contarLicoes(conteudo)} lições` : 'Em breve'}</span>
          </div>
          <p class="sumario__detalhe">${detalhes}</p>
          ${conteudo ? `<p class="sumario__cobre">${textoParaHtml(conteudo.subtitulo)}</p>` : ''}
          ${conteudo?.continua ? `<p class="sumario__continua">${textoParaHtml(conteudo.continua)}</p>` : ''}
          ${
            conteudo
              ? `<p class="sumario__abrir"><a href="${caminhoDe({ pagina: 'sessao', sessao: s.numero, modo: 'licao' })}">Abrir a lição<span class="sr-only"> da sessão ${s.numero}</span></a></p>`
              : ''
          }
        </li>`;
    })
    .join('');

  const abas = sessoes
    .map(
      (s) =>
        `<li><a class="sumario__aba sumario__aba--${s.numero}${s.conteudo ? '' : ' sumario__aba--breve'}" href="#sessao-${s.numero}">Sessão ${s.numero}</a></li>`,
    )
    .join('');

  const temLicao = sessoes.some((s) => s.conteudo);

  return {
    titulo: `Caderno ${c.numero} · ${c.titulo}`,
    trilha: [
      { rotulo: 'Capa', href: caminhoDe({ pagina: 'capa' }) },
      { rotulo: `Caderno ${c.numero}` },
    ],
    classe: 'pagina caderno',
    html: `
      <article class="sumario">
        <span class="sumario__furos" aria-hidden="true"></span>
        <nav class="sumario__abas" aria-label="Abas das sessões"><ol>${abas}</ol></nav>
        <p class="etiqueta">Caderno ${c.numero}</p>
        <h1 tabindex="-1">${escapar(c.titulo)}</h1>
        ${emBreve(c) ? '<p><span class="selo">Em breve</span></p>' : ''}
        <p class="sumario__descricao">${escapar(c.descricao)}</p>
        ${temLicao ? '<p class="sumario__nota">Em sala: abra a lição e use "projetar".</p>' : ''}
        <p class="sumario__titulo" aria-hidden="true">Sumário</p>
        <ol class="sumario__lista" aria-label="Sessões do caderno ${c.numero}">${linhas}</ol>
        <p class="sumario__voltar"><a href="${caminhoDe({ pagina: 'capa' })}">Voltar para a capa</a></p>
      </article>`,
  };
}
