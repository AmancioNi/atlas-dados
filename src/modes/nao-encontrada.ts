import { caminhoDe } from '../lib/rotas';
import type { Pagina } from './pagina';

/** Para endereços que não existem e para sessões que ainda estão em preparação. */
export function paginaNaoEncontrada(sessaoEmBreve?: number): Pagina {
  const motivo =
    sessaoEmBreve === undefined
      ? 'Este endereço não existe no Atlas.'
      : `A sessão ${sessaoEmBreve} ainda está em preparação.`;

  return {
    titulo: 'Página não encontrada',
    trilha: [
      { rotulo: 'Capa', href: caminhoDe({ pagina: 'capa' }) },
      { rotulo: 'Página não encontrada' },
    ],
    classe: 'pagina leitura',
    html: `
      <h1 tabindex="-1">Página não encontrada</h1>
      <p>${motivo}</p>
      <p><a href="${caminhoDe({ pagina: 'capa' })}">Voltar para a capa</a></p>`,
  };
}
