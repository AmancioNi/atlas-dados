/**
 * Mostra o passo `passo` de um palco da lição.
 *
 * - Elementos com `data-de` (e `data-ate`, opcional) ficam visíveis só entre esses passos.
 * - Com `data-acende`, o elemento fica sempre visível: recebe a classe `acesa`
 *   a partir do passo `data-de` e `atual` exatamente nele.
 */
export function aplicarPasso(raiz: ParentNode, passo: number): void {
  raiz.querySelectorAll<HTMLElement | SVGElement>('[data-de]').forEach((el) => {
    const de = Number(el.dataset['de']);
    const ate = el.dataset['ate'] !== undefined ? Number(el.dataset['ate']) : Infinity;
    if (el.hasAttribute('data-acende')) {
      el.classList.toggle('acesa', passo >= de);
      el.classList.toggle('atual', passo === de);
    } else {
      el.toggleAttribute('hidden', !(passo >= de && passo <= ate));
    }
  });
}
