import { cabecalho } from './components/cabecalho';
import { resolverRota } from './lib/rotas';
import { tituloDaPagina } from './lib/titulo';
import { paginaDe } from './modes/roteador';

/**
 * Monta a página da rota atual e cuida da navegação sem recarregar:
 * links internos usam a History API, e o voltar do navegador funciona.
 */
export function iniciarApp(raiz: HTMLElement): void {
  let caminhoAtual = '';
  let limpar: (() => void) | void;

  function desenhar(focar: boolean): void {
    const pagina = paginaDe(resolverRota(location.pathname));
    // Depois de montar: a página pode ter trocado o endereço (estudo antigo → lição).
    caminhoAtual = location.pathname;

    limpar?.();
    limpar = undefined;

    document.title = tituloDaPagina(pagina.titulo);
    raiz.innerHTML = `
      ${cabecalho(pagina.trilha)}
      <main id="conteudo" class="${pagina.classe ?? 'pagina'}" tabindex="-1">${pagina.html}</main>`;

    if (focar) {
      window.scrollTo(0, 0);
      raiz.querySelector<HTMLElement>('h1')?.focus();
    }

    const main = raiz.querySelector<HTMLElement>('main');
    if (main && pagina.aoMontar) limpar = pagina.aoMontar(main);
  }

  document.addEventListener('click', (evento) => {
    if (evento.defaultPrevented || evento.button !== 0) return;
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;

    const link = (evento.target as Element | null)?.closest?.('a');
    if (!link || link.target || link.hasAttribute('download')) return;

    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    // Âncora na mesma página (por exemplo, "Pular para o conteúdo"): o navegador resolve.
    if (url.pathname === location.pathname && url.hash) return;

    evento.preventDefault();
    if (url.pathname + url.search !== location.pathname + location.search) {
      history.pushState(null, '', url.pathname + url.search);
    }
    desenhar(true);
  });

  window.addEventListener('popstate', () => {
    // Mudança só de âncora não troca de página.
    if (location.pathname !== caminhoAtual) desenhar(true);
  });

  desenhar(false);
}
