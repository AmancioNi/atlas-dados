import { describe, expect, it } from 'vitest';
import { sessaoDaJornada } from '../../src/content/cadernos';
import { casoVendas, idsDoCaso, normalizarDocumento } from '../../src/content/caso-vendas';
import { sessao3 } from '../../src/content/sessao-3';
import type { Bloco } from '../../src/content/types';
import { validarSessao } from '../../src/content/validar';

const blocos = sessao3.partes.flatMap((p) => p.blocos);
const doTipo = <T extends Bloco['tipo']>(tipo: T) =>
  blocos.filter((b): b is Extract<Bloco, { tipo: T }> => b.tipo === tipo);

describe('sessão 3', () => {
  it('segue os princípios da missão', () => {
    expect(validarSessao(sessao3, idsDoCaso())).toEqual([]);
  });

  it('está na jornada, completa e sem a nota "continua"', () => {
    expect(sessaoDaJornada(3)?.conteudo).toBe(sessao3);
    expect(sessao3.continua).toBeUndefined();
    expect(sessao3.duracaoMin).toBe(110);
    expect(sessao3.objetivos).toHaveLength(5);
    expect(sessao3.partes.map((p) => p.tipo)).toEqual([
      'conceitos',
      'conceitos',
      'comparacao',
      'analogias',
      'exemplos',
      'teste',
      'encerramento',
    ]);
  });

  it('cita o encontro de 27/10 em todo bloco com fonte', () => {
    for (const b of blocos.filter((x) => x.fontes.length > 0)) {
      expect(
        b.fontes.map((f) => f.id),
        b.id,
      ).toContain('encontro-2026-10-27');
    }
  });

  it('define as áreas, a Staging, o contexto delimitado e o modelo canônico, nessa ordem', () => {
    expect(doTipo('definicao').map((d) => d.termo)).toEqual([
      'Bronze',
      'Silver',
      'Gold',
      'Staging',
      'Contexto delimitado',
      'Modelo canônico',
    ]);
    expect(doTipo('analogia').map((a) => a.conceito)).toEqual(['Staging', 'Modelo canônico']);
  });

  it('cada área tem os quatro itens do cartão do desenho do time', () => {
    for (const d of doTipo('definicao').slice(0, 3)) {
      expect(d.caracteristicas.map((c) => c.titulo)).toEqual([
        'Fica armazenado',
        'Regra de qualidade',
        'Quem consome',
        'Aplicação',
      ]);
    }
  });

  it('o painel traz os termos complementares, sem virar fluxo', () => {
    const painel = doTipo('comparacao').find((c) => c.id === 'outros-termos')!;
    expect(painel.linhas.map((l) => l.aspecto)).toEqual(['Staging', 'ODS', 'EDW', 'Data mart']);
    expect(painel.conclusao).toMatch(/não quatro etapas obrigatórias/);
  });

  it('o exercício usa as quatro áreas, duas situações para cada', () => {
    const quiz = doTipo('quiz').find((q) => q.exercicio)!;
    expect(quiz.alternativas).toEqual(['Staging', 'Bronze', 'Silver', 'Gold']);
    for (let i = 0; i < 4; i++) {
      expect(quiz.situacoes.filter((s) => s.correta === i)).toHaveLength(2);
    }
  });

  it('o exemplo acompanha o PED-0004 com os dados do caso', () => {
    const b = doTipo('exemplo')[0]!;
    const pedido = casoVendas.erp.pedidos.find((p) => p.id === 'PED-0004')!;
    const produto = casoVendas.erp.produtos.find((p) => p.id === pedido.produtoId)!;
    const crm = casoVendas.crm.clientes.find((c) => c.id === 'C-04')!;
    expect(pedido.clienteId).toBe('E-104');
    expect(b.enunciado).toContain(`${pedido.quantidade} headsets`);
    expect(b.enunciado).toContain(
      `R$ ${(pedido.quantidade * produto.precoUnitario).toLocaleString('pt-BR')}`,
    );
    expect(b.enunciado).toContain(crm.documento);
    expect(b.cenarios.map((c) => c.id)).toEqual(['origem', 'bronze', 'silver', 'gold', 'consumo']);
    expect(b.cenarios.find((c) => c.id === 'gold')!.explicacao).toContain(crm.regiao);
  });
});

describe('sessão 3, segunda metade', () => {
  const porId = (id: string) => blocos.find((b) => b.id === id)!;

  it('o contraste mostra o mesmo cliente nos dois contextos, com os dados do caso', () => {
    const c = porId('um-cliente-dois-sentidos') as Extract<Bloco, { tipo: 'contraste' }>;
    const erp = casoVendas.erp.clientes.find((x) => x.id === 'E-104')!;
    const crm = casoVendas.crm.clientes.find((x) => x.id === 'C-04')!;
    const [fat, rel] = c.lados.map((l) => l.itens.join(' '));
    expect(fat).toContain(erp.documento);
    expect(fat).toContain(erp.nome);
    expect(rel).toContain(crm.documento);
    expect(rel).toContain(crm.nome);
  });

  it('a comparação segue a conta do padrão: n(n-1) direto, 2n pelo canônico', () => {
    const c = porId('ponto-a-ponto-ou-canonico') as Extract<Bloco, { tipo: 'comparacao' }>;
    for (const n of [2, 3, 6]) {
      const linha = c.linhas.find((l) => l.aspecto === `${n} sistemas`)!;
      expect(linha.valores).toEqual([`${n * (n - 1)} traduções`, `${2 * n} traduções`]);
    }
    expect(c.fontes.map((f) => f.id)).toContain('eip-canonico');
  });

  it('os contextos citam o artigo de DDD, e o modelo canônico, o padrão', () => {
    expect(porId('contexto-delimitado').fontes.map((f) => f.id)).toContain('ddd-contextos');
    expect(porId('modelo-canonico').fontes.map((f) => f.id)).toContain('eip-canonico');
  });

  it('a tradução usa a chave normalizada e avisa o que é proposta ou ilustração', () => {
    const e = porId('traducao-canonica') as Extract<Bloco, { tipo: 'exemplo' }>;
    const texto = e.cenarios.map((c) => c.explicacao).join(' ');
    expect(texto).toContain(normalizarDocumento('doc 0004'));
    expect(texto).toMatch(/proposta do exemplo/);
    expect(texto).toMatch(/ilustração/);
    expect(e.cenarios.map((c) => c.id)).toEqual(['contextos', 'chave', 'campos', 'fonte-nova']);
  });

  it('o reprocessamento usa os números do caso: R$ 2.360 vira R$ 2.645', () => {
    const e = porId('separar-corrigir-reprocessar') as Extract<Bloco, { tipo: 'exemplo' }>;
    const precos = new Map(casoVendas.erp.produtos.map((p) => [p.id, p.precoUnitario]));
    const [p6, p8] = casoVendas.erp.loteDeCorrecao.pedidos;
    const valor = (p: typeof p6) => p!.quantidade * precos.get(p!.produtoId)!;
    expect(valor(p6)).toBe(285);
    expect(valor(p8)).toBe(950);
    expect(e.enunciado).toContain('R$ 2.360');
    const gold = e.cenarios.find((c) => c.id === 'gold')!;
    expect(gold.titulo).toContain('R$ 2.645');
    expect(gold.explicacao).toContain('R$ 285');
    expect(gold.explicacao).toContain('R$ 950');
    expect(e.cenarios.find((c) => c.id === 'correcao')!.explicacao).toContain(
      casoVendas.erp.loteDeCorrecao.arquivo,
    );
  });

  it('o teste tem 10 situações, duas por alternativa, e duas pegadinhas', () => {
    const q = porId('o-que-resolve') as Extract<Bloco, { tipo: 'quiz' }>;
    expect(q.exercicio).toBeFalsy();
    expect(q.alternativas).toEqual(['Staging', 'Bronze', 'Silver', 'Gold', 'Modelo canônico']);
    expect(q.situacoes).toHaveLength(10);
    for (let i = 0; i < 5; i++) {
      expect(q.situacoes.filter((x) => x.correta === i)).toHaveLength(2);
    }
    expect(q.situacoes.filter((x) => x.explicacao.startsWith('Pegadinha'))).toHaveLength(2);
  });

  it('o encerramento leva à sessão 4', () => {
    const p = porId('para-levar') as Extract<Bloco, { tipo: 'paraLevar' }>;
    expect(p.proxima).toBe(
      'Na sessão 4: a modelagem dimensional (fatos, dimensões, hierarquias e grão).',
    );
    expect((porId('cuidado') as Extract<Bloco, { tipo: 'cuidado' }>).itens.join(' ')).toMatch(
      /Separar não é apagar/,
    );
  });
});
