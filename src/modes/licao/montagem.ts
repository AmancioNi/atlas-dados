/** O que cada tipo de bloco entrega à lição, e o passo "Experimente" dos exemplos. */
import type { Exemplo, Texto } from '../../content/types';
import { simulacaoInterativa } from './simulacoes';
import type { Cena, Licao, PassoLicao } from './modelo';

export interface Montagem {
  palco: string;
  passos: PassoLicao[];
  enunciado?: Texto;
  selo?: string;
  cena?: Cena;
  cena3d?: Licao['cena3d'];
}

/** O palco do "Experimente": a simulação livre da Fase 6. */
export function experimente(b: Exemplo, passo: number): string {
  return `<div class="cena__experimente" data-de="${passo}">${simulacaoInterativa(b)}</div>`;
}

export function passoExperimente(b: Exemplo): PassoLicao {
  return {
    titulo: 'Experimente',
    frases: [
      'Agora é com você: mexa na simulação ao lado e veja o resultado mudar.',
      ...(b.conclusao ? [b.conclusao] : []),
    ],
    experimente: true,
  };
}
