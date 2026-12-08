import { describe, expect, it } from 'vitest';
import type { Bloco, Parte, Sessao } from '../../src/content/types';
import { umaFrase, validarSessao, type Regra } from '../../src/content/validar';

const definicao: Bloco = {
  tipo: 'definicao',
  id: 'def',
  termo: 'OLTP',
  frase: 'É o processamento das operações do dia a dia.',
  caracteristicas: [],
  exemplos: [],
  fontes: [{ id: 'oracle-dw-concepts' }],
};

const exemplo: Bloco = {
  tipo: 'exemplo',
  id: 'ex',
  titulo: 'Exemplo',
  enunciado: 'Um pedido.',
  interacao: 'oltp-transacao',
  ilustrativo: false,
  cenarios: [],
  refsCaso: ['PED-0001'],
  fontes: [{ id: 'oracle-transacoes' }],
};

const cuidado: Bloco = { tipo: 'cuidado', id: 'cui', itens: ['Uma ressalva.'], fontes: [] };

const quiz: Bloco = {
  tipo: 'quiz',
  id: 'quiz',
  titulo: 'Teste',
  instrucao: 'Escolha.',
  alternativas: ['OLTP', 'OLAP'],
  situacoes: [{ texto: 'Gravar um pedido', correta: 0, explicacao: 'É uma operação.' }],
  fontes: [],
};

function sessao(...partes: Bloco[][]): Sessao {
  return {
    id: 99,
    slug: 'teste',
    titulo: 'Teste',
    subtitulo: '',
    encontro: '2026-10-13',
    duracaoMin: 10,
    objetivos: [],
    partes: partes.map((blocos, i): Parte => ({
      id: `p${i}`,
      titulo: `Parte ${i}`,
      tipo: 'conceitos',
      blocos,
    })),
  };
}

const regras = (s: Sessao, ids?: Set<string>): Regra[] => validarSessao(s, ids).map((p) => p.regra);

describe('validarSessao', () => {
  it('não aponta nada numa sessão correta', () => {
    expect(validarSessao(sessao([definicao], [exemplo, quiz], [cuidado]))).toEqual([]);
  });

  it('aponta ids repetidos', () => {
    expect(regras(sessao([definicao, { ...definicao }]))).toContain('ids-unicos');
  });

  it('aponta exemplo antes de definição', () => {
    expect(regras(sessao([exemplo], [definicao]))).toContain('conceito-antes-do-exemplo');
    expect(regras(sessao([exemplo]))).toContain('conceito-antes-do-exemplo');
  });

  it('aceita analogia entre a definição e os exemplos e aponta fora desse lugar', () => {
    const analogia: Bloco = {
      tipo: 'analogia',
      id: 'ana',
      conceito: 'OLTP',
      titulo: 'O balcão',
      historia: ['Uma venda por vez.'],
      correspondencias: [{ naHistoria: 'Uma venda', noConceito: 'Uma transação' }],
      fontes: [],
    };
    expect(regras(sessao([definicao, analogia, exemplo], [cuidado]))).toEqual([]);
    expect(regras(sessao([analogia, definicao, exemplo]))).toContain('analogia-no-lugar');
    expect(regras(sessao([definicao, exemplo, analogia]))).toContain('analogia-no-lugar');
    expect(regras(sessao([definicao, { ...analogia, conceito: 'OLAP' }]))).toContain(
      'analogia-no-lugar',
    );
  });

  it('aponta "Cuidado com" fora da última parte', () => {
    expect(regras(sessao([definicao, cuidado], [exemplo]))).toContain('cuidado-no-fim');
  });

  it('aponta definição com mais de uma frase ou sem ponto final', () => {
    const duas = { ...definicao, frase: 'É isto. Mas também aquilo.' };
    const semPonto = { ...definicao, frase: 'É isto' };
    expect(regras(sessao([duas]))).toContain('definicao-uma-frase');
    expect(regras(sessao([semPonto]))).toContain('definicao-uma-frase');
  });

  it('aponta exemplo sem ilustrativo declarado', () => {
    const { ilustrativo: _omitido, ...semCampo } = exemplo as Extract<Bloco, { tipo: 'exemplo' }>;
    expect(regras(sessao([definicao, semCampo as Bloco]))).toContain('ilustrativo-declarado');
  });

  it('aponta bloco técnico sem fonte', () => {
    expect(regras(sessao([{ ...definicao, fontes: [] }]))).toContain('fonte-obrigatoria');
  });

  it('aponta fonte que não está no registro', () => {
    const fonteFalsa = { ...definicao, fontes: [{ id: 'nao-existe' }] } as unknown as Bloco;
    expect(regras(sessao([fonteFalsa]))).toContain('fonte-existe');
  });

  it('aponta quiz com resposta fora das alternativas ou sem explicação', () => {
    const foraDoIntervalo = {
      ...quiz,
      situacoes: [{ texto: 'x', correta: 5, explicacao: 'y' }],
    } as Bloco;
    const semExplicacao = {
      ...quiz,
      situacoes: [{ texto: 'x', correta: 0, explicacao: ' ' }],
    } as Bloco;
    expect(regras(sessao([foraDoIntervalo]))).toContain('quiz-valido');
    expect(regras(sessao([semExplicacao]))).toContain('quiz-valido');
  });

  it('aponta exemplo que cita id inexistente no caso', () => {
    expect(regras(sessao([definicao, exemplo]), new Set(['P01']))).toContain('refs-do-caso');
    expect(regras(sessao([definicao, exemplo]), new Set(['PED-0001']))).toEqual([]);
  });

  it('aponta fluxo com um motivo só ou etapa fora do mapa', () => {
    const fluxo: Bloco = {
      tipo: 'fluxo',
      id: 'flu',
      titulo: 'Fluxo',
      etapas: [{ id: 'a', rotulo: 'A', detalhe: 'Uma etapa.' }],
      transversais: [],
      motivos: [
        { titulo: 'Um', detalhe: 'Primeiro.' },
        { titulo: 'Dois', detalhe: 'Segundo.' },
      ],
      noMapa: ['origens', 'armazenamento'],
      fontes: [{ id: 'oracle-dw-concepts' }],
    };
    expect(validarSessao(sessao([fluxo]))).toEqual([]);
    expect(regras(sessao([{ ...fluxo, motivos: [{ titulo: 'Um', detalhe: 'Só.' }] }]))).toContain(
      'fluxo-valido',
    );
    const foraDoMapa = { ...fluxo, noMapa: ['cozinha'] } as unknown as Bloco;
    expect(regras(sessao([foraDoMapa]))).toContain('fluxo-valido');
  });
});

describe('umaFrase', () => {
  it('aceita uma frase e recusa duas', () => {
    expect(umaFrase('Uma frase, com vírgula e `código`.')).toBe(true);
    expect(umaFrase('Uma. Duas.')).toBe(false);
    expect(umaFrase('Pergunta? Resposta.')).toBe(false);
    expect(umaFrase('Sem ponto')).toBe(false);
  });
});
