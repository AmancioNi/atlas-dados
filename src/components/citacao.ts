import { FONTES, type Fonte } from '../content/fontes';
import type { FonteRef } from '../content/types';
import { escapar, textoParaHtml } from '../lib/texto';

/** "Fonte: …" com o trecho, e link quando a fonte é da web. */
export function fontesCitadas(refs: FonteRef[], classe = 'bloco__fonte'): string {
  if (!refs.length) return '';
  const registro = FONTES as Record<string, Fonte>;
  const itens = refs.map((r) => {
    const f = registro[r.id];
    if (!f) return escapar(r.id);
    const nome = f.url
      ? `<a href="${escapar(f.url)}" rel="noopener">${escapar(f.titulo)}</a>`
      : escapar(f.titulo);
    return r.trecho ? `${nome} (${textoParaHtml(r.trecho)})` : nome;
  });
  return `<p class="${classe}">${refs.length === 1 ? 'Fonte' : 'Fontes'}: ${itens.join('; ')}</p>`;
}
