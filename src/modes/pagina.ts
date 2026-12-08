/** Um passo da trilha "Capa › Caderno › Sessão". Sem `href`, é a página atual. */
export interface Migalha {
  rotulo: string;
  href?: string;
}

/** O que cada página entrega ao app. */
export interface Pagina {
  /** Nome da página no `<title>`. Sem nome, só "Atlas de Dados". */
  titulo?: string;
  trilha: Migalha[];
  /** HTML do `<main>`. Precisa ter um `<h1 tabindex="-1">`. */
  html: string;
  /** Classe extra do `<main>`, para o layout de cada tipo de página. */
  classe?: string;
  /**
   * Liga comportamentos depois que o HTML está na tela (efeitos, por exemplo).
   * Pode devolver uma função de limpeza, chamada antes da próxima página.
   */
  aoMontar?: (main: HTMLElement) => (() => void) | void;
}
