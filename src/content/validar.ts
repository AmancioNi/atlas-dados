import { FONTES, type Fonte } from './fontes';
import { ETAPAS_DO_MAPA } from './mapa';
import type { Bloco, Sessao, TipoBloco } from './types';

export type Regra =
  | 'ids-unicos'
  | 'conceito-antes-do-exemplo'
  | 'analogia-no-lugar'
  | 'cuidado-no-fim'
  | 'definicao-uma-frase'
  | 'ilustrativo-declarado'
  | 'fonte-obrigatoria'
  | 'fonte-existe'
  | 'fonte-web-com-link'
  | 'quiz-valido'
  | 'fluxo-valido'
  | 'refs-do-caso';

export interface Problema {
  regra: Regra;
  bloco?: string;
  mensagem: string;
}

/** Blocos que fazem afirmações técnicas e por isso precisam citar fonte. */
const PRECISAM_DE_FONTE: TipoBloco[] = ['definicao', 'comparacao', 'fluxo', 'jornada', 'exemplo'];

/**
 * Confere uma sessão contra os princípios de specs/mission.md que dá para
 * verificar no código. Devolve a lista de problemas; vazia quando está tudo certo.
 *
 * @param idsDoCaso ids do caso de vendas, para conferir `refsCaso` dos exemplos.
 */
export function validarSessao(sessao: Sessao, idsDoCaso?: Set<string>): Problema[] {
  const problemas: Problema[] = [];
  const blocos = sessao.partes.flatMap((p) => p.blocos);
  const registro = FONTES as Record<string, Fonte>;

  // Ids únicos
  const vistos = new Set<string>();
  for (const b of blocos) {
    if (vistos.has(b.id))
      problemas.push({ regra: 'ids-unicos', bloco: b.id, mensagem: `Id repetido: ${b.id}` });
    vistos.add(b.id);
  }

  // 1. Conceito antes do exemplo
  const primeiraDefinicao = blocos.findIndex((b) => b.tipo === 'definicao');
  const primeiroExemplo = blocos.findIndex((b) => b.tipo === 'exemplo');
  if (primeiroExemplo >= 0 && (primeiraDefinicao < 0 || primeiraDefinicao > primeiroExemplo)) {
    problemas.push({
      regra: 'conceito-antes-do-exemplo',
      bloco: blocos[primeiroExemplo]?.id,
      mensagem: 'O primeiro exemplo aparece antes de qualquer definição.',
    });
  }

  // 1. Analogia depois da definição do conceito e antes dos exemplos
  blocos.forEach((b, i) => {
    if (b.tipo !== 'analogia') return;
    const definicao = blocos.findIndex((d) => d.tipo === 'definicao' && d.termo === b.conceito);
    if (definicao < 0 || definicao > i) {
      problemas.push({
        regra: 'analogia-no-lugar',
        bloco: b.id,
        mensagem: `A analogia precisa vir depois da definição de "${b.conceito}".`,
      });
    }
    if (primeiroExemplo >= 0 && primeiroExemplo < i) {
      problemas.push({
        regra: 'analogia-no-lugar',
        bloco: b.id,
        mensagem: 'A analogia precisa vir antes dos exemplos.',
      });
    }
  });

  // 2. Ressalvas só no fim
  sessao.partes.slice(0, -1).forEach((parte) => {
    for (const b of parte.blocos.filter((x) => x.tipo === 'cuidado')) {
      problemas.push({
        regra: 'cuidado-no-fim',
        bloco: b.id,
        mensagem: `Bloco "Cuidado com" fora da última parte (em "${parte.titulo}").`,
      });
    }
  });

  for (const b of blocos) {
    verificarBloco(b, problemas, registro, idsDoCaso);
  }

  return problemas;
}

function verificarBloco(
  b: Bloco,
  problemas: Problema[],
  registro: Record<string, Fonte>,
  idsDoCaso?: Set<string>,
): void {
  // 2. Definição em uma frase
  if (b.tipo === 'definicao' && !umaFrase(b.frase)) {
    problemas.push({
      regra: 'definicao-uma-frase',
      bloco: b.id,
      mensagem: `A definição de "${b.termo}" precisa ser uma frase só, terminada em ponto.`,
    });
  }

  // 7. Números ilustrativos declarados
  if (b.tipo === 'exemplo') {
    if (typeof b.ilustrativo !== 'boolean') {
      problemas.push({
        regra: 'ilustrativo-declarado',
        bloco: b.id,
        mensagem: 'O exemplo não declara se os números são ilustrativos.',
      });
    }
    if (idsDoCaso) {
      for (const ref of b.refsCaso.filter((r) => !idsDoCaso.has(r))) {
        problemas.push({
          regra: 'refs-do-caso',
          bloco: b.id,
          mensagem: `O exemplo cita "${ref}", que não existe no caso de vendas.`,
        });
      }
    }
  }

  // 8. Fonte rastreável
  if (PRECISAM_DE_FONTE.includes(b.tipo) && b.fontes.length === 0) {
    problemas.push({
      regra: 'fonte-obrigatoria',
      bloco: b.id,
      mensagem: `Bloco do tipo "${b.tipo}" sem fonte.`,
    });
  }
  for (const ref of b.fontes) {
    const f = registro[ref.id];
    if (!f) {
      problemas.push({
        regra: 'fonte-existe',
        bloco: b.id,
        mensagem: `Fonte "${ref.id}" não está no registro.`,
      });
    } else if (f.tipo === 'web' && !f.url?.startsWith('https://')) {
      problemas.push({
        regra: 'fonte-web-com-link',
        bloco: b.id,
        mensagem: `Fonte da web "${ref.id}" sem link https://.`,
      });
    }
  }

  // Fluxo: motivos suficientes e etapas que existem no mapa
  if (b.tipo === 'fluxo') {
    if (b.motivos && b.motivos.length < 2) {
      problemas.push({
        regra: 'fluxo-valido',
        bloco: b.id,
        mensagem: 'Um fluxo com motivos precisa de ao menos 2.',
      });
    }
    for (const etapa of b.noMapa ?? []) {
      if (!ETAPAS_DO_MAPA.includes(etapa)) {
        problemas.push({
          regra: 'fluxo-valido',
          bloco: b.id,
          mensagem: `Etapa fora do mapa: ${etapa}`,
        });
      }
    }
  }

  // Quiz utilizável
  if (b.tipo === 'quiz') {
    if (b.alternativas.length < 2) {
      problemas.push({
        regra: 'quiz-valido',
        bloco: b.id,
        mensagem: 'O quiz precisa de ao menos 2 alternativas.',
      });
    }
    b.situacoes.forEach((s, i) => {
      if (!Number.isInteger(s.correta) || s.correta < 0 || s.correta >= b.alternativas.length) {
        problemas.push({
          regra: 'quiz-valido',
          bloco: b.id,
          mensagem: `Situação ${i + 1}: resposta certa fora das alternativas.`,
        });
      }
      if (s.explicacao.trim() === '') {
        problemas.push({
          regra: 'quiz-valido',
          bloco: b.id,
          mensagem: `Situação ${i + 1}: falta a explicação.`,
        });
      }
    });
  }
}

/** Uma frase: termina em ponto e não tem fim de frase no meio. */
export function umaFrase(texto: string): boolean {
  const t = texto.trim();
  if (!t.endsWith('.')) return false;
  return !/[.!?]\s+\S/.test(t.slice(0, -1));
}
