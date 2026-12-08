/**
 * Converte o texto com marcação mínima do conteúdo em HTML seguro.
 *
 * - `**negrito**` → <strong>
 * - `` `código` `` → <code> (nada é convertido dentro do código)
 * - `[texto](url)` → <a>, só para `https://`, `/`, `./`, `../` e `#`
 *
 * Todo o resto é escapado. Marcação sem fechamento fica como texto.
 */
export function textoParaHtml(texto: string): string {
  return texto
    .split(/(`[^`]+`)/)
    .map((parte) =>
      parte.length > 2 && parte.startsWith('`') && parte.endsWith('`')
        ? `<code>${escapar(parte.slice(1, -1))}</code>`
        : converterTrecho(parte),
    )
    .join('');
}

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const NEGRITO = /\*\*(.+?)\*\*/g;
const URL_PERMITIDA = /^(https:\/\/|\/|\.\.?\/|#)/;

function converterTrecho(trecho: string): string {
  let html = '';
  let ultimo = 0;
  for (const m of trecho.matchAll(LINK)) {
    const [inteiro, rotulo, url] = m as unknown as [string, string, string];
    const inicio = m.index ?? 0;
    html += negrito(escapar(trecho.slice(ultimo, inicio)));
    html += URL_PERMITIDA.test(url)
      ? `<a href="${escapar(url)}">${negrito(escapar(rotulo))}</a>`
      : negrito(escapar(inteiro));
    ultimo = inicio + inteiro.length;
  }
  return html + negrito(escapar(trecho.slice(ultimo)));
}

function negrito(html: string): string {
  return html.replace(NEGRITO, '<strong>$1</strong>');
}

/** Escapa HTML em texto puro (sem marcação). */
export function escapar(texto: string): string {
  return texto
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** O texto sem a marcação mínima, para rótulos (`aria-label`, `<title>`). */
export function textoPuro(texto: string): string {
  return texto
    .replace(LINK, '$1')
    .replace(NEGRITO, '$1')
    .replace(/`([^`]+)`/g, '$1');
}
