import { caminhoDe } from '../lib/rotas';
import { NOME_DO_PROJETO } from '../lib/titulo';
import { escapar } from '../lib/texto';
import type { Migalha } from '../modes/pagina';

/** Cabeçalho comum: o nome do Atlas (link para a capa) e a trilha da página. */
export function cabecalho(trilha: Migalha[]): string {
  const itens = trilha
    .map((m) =>
      m.href
        ? `<li><a href="${escapar(m.href)}">${escapar(m.rotulo)}</a></li>`
        : `<li aria-current="page">${escapar(m.rotulo)}</li>`,
    )
    .join('');

  return `
    <header class="topo">
      <a class="topo__marca" href="${caminhoDe({ pagina: 'capa' })}">${NOME_DO_PROJETO}</a>
      ${trilha.length ? `<nav class="trilha" aria-label="Você está em"><ol>${itens}</ol></nav>` : ''}
    </header>`;
}
