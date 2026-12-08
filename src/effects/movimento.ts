/** true quando o sistema pede movimento reduzido. Nenhum efeito roda nesse caso. */
export function movimentoReduzido(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/** true quando o navegador consegue criar um contexto WebGL. */
export function temWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}
