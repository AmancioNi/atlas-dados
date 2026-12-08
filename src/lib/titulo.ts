export const NOME_DO_PROJETO = 'Atlas de Dados';

/** Monta o título da aba: "Página · Atlas de Dados", ou só o nome do projeto. */
export function tituloDaPagina(pagina?: string): string {
  const nome = pagina?.trim();
  return nome ? `${nome} · ${NOME_DO_PROJETO}` : NOME_DO_PROJETO;
}
