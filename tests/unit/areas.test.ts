import { describe, expect, it } from 'vitest';
import {
  clienteCanonico,
  clienteDoCrm,
  clienteNaBronze,
  naGold,
  naSilver,
  pedidoNaBronze,
  reais,
  reconciliar,
  TRADUCAO_DO_CLIENTE,
  vendasPorRegiao,
} from '../../src/lib/simulacao/areas';

describe('o PED-0004 nas áreas', () => {
  it('na Bronze, a linha fica como veio, com origem, lote e ingestão', () => {
    const r = pedidoNaBronze('PED-0004');
    expect(r).toMatchObject({ origem: 'erp', lote: 1, arquivo: 'pedidos_2026-03-31.csv' });
    expect(r.linha).toBe('PED-0004,2026-02-03,E-104,P05,4,entregue');
    const c = clienteNaBronze('C-04');
    expect(c.origem).toBe('crm');
    expect(c.linha).toContain('doc 0004');
    expect(c.linha).toContain('Studio Lumen');
  });

  it('o E-104 do ERP é o C-04 do CRM, pelo documento normalizado', () => {
    expect(clienteDoCrm('E-104')?.id).toBe('C-04');
    for (const n of [1, 2, 3, 5]) expect(clienteDoCrm(`E-10${n}`)?.id).toBe(`C-0${n}`);
  });

  it('na Silver, o pedido ganha tipos e a região do CRM', () => {
    const p = naSilver().validos.find((x) => x.id === 'PED-0004')!;
    expect(p).toMatchObject({
      mes: '2026-02',
      clienteCrm: 'C-04',
      documento: 'DOC0004',
      regiao: 'Centro-Oeste',
      produto: 'Headset',
      quantidade: 4,
      valor: 1280,
    });
  });

  it('o PED-0006 e o pedido sem ID ficam separados para análise', () => {
    const { validos, separados } = naSilver();
    expect(separados).toEqual([
      { posicao: 6, id: 'PED-0006', motivo: 'data inválida' },
      { posicao: 8, id: '', motivo: 'sem ID' },
    ]);
    expect(validos).toHaveLength(10);
  });

  it('na Gold, fevereiro no Centro-Oeste soma R$ 1.280', () => {
    const fev = vendasPorRegiao('2026-02');
    expect(fev.find((r) => r.regiao === 'Centro-Oeste')!.valor).toBe(1280);
    expect(fev.find((r) => r.regiao === 'Sudeste')!.valor).toBe(1080);
    expect(naGold().find((g) => g.mes === '2026-02' && g.regiao === 'Centro-Oeste')).toEqual({
      mes: '2026-02',
      produto: 'Headset',
      regiao: 'Centro-Oeste',
      pedidos: 1,
      quantidade: 4,
      valor: 1280,
    });
  });

  it('o total da Gold bate com o da Silver em todo mês', () => {
    for (const mes of ['2026-01', '2026-02', '2026-03', '2026-04']) {
      const r = reconciliar(mes);
      expect(r.bate, mes).toBe(true);
      expect(r.gold).toBeGreaterThan(0);
    }
    expect(reconciliar('2026-02').gold).toBe(2360);
  });

  it('escreve valores em reais', () => {
    expect(reais(1280)).toBe('R$ 1.280');
  });
});

describe('o Cliente canônico', () => {
  it('traduz o Studio Lúmen: chave pelo documento, nome do ERP, região do CRM', () => {
    expect(clienteCanonico('E-104')).toEqual({
      chave: 'DOC0004',
      nome: 'Studio Lúmen',
      cidade: 'Goiânia',
      regiao: 'Centro-Oeste',
      origens: { erp: 'E-104', crm: 'C-04' },
    });
  });

  it('todo cliente do ERP tem par no CRM', () => {
    for (const n of [1, 2, 3, 4, 5]) {
      expect(clienteCanonico(`E-10${n}`).origens.crm).toBe(`C-0${n}`);
    }
  });

  it('cada campo diz de onde vem; o nome é uma proposta do exemplo', () => {
    expect(TRADUCAO_DO_CLIENTE.nome.vemDe).toBe('ERP');
    expect(TRADUCAO_DO_CLIENTE.regiao.vemDe).toBe('CRM');
    expect(TRADUCAO_DO_CLIENTE.nome.regra).toMatch(/proposta do exemplo/);
  });

  it('o pedido integrado leva o nome do canônico e o lote de onde veio', () => {
    const p = naSilver().validos.find((x) => x.id === 'PED-0004')!;
    expect(p.cliente).toBe('Studio Lúmen');
    expect(p.lote).toBe(1);
  });
});

describe('separar, corrigir, reprocessar', () => {
  it('com a correção, nada fica separado, e os dois pedidos vêm do lote 3', () => {
    const { validos, separados, avisos } = naSilver({ correcao: true });
    expect(separados).toEqual([]);
    expect(avisos).toEqual([]);
    expect(validos).toHaveLength(12);
    const corrigidos = validos.filter((p) => p.lote === 3);
    expect(corrigidos.map((p) => [p.id, p.data])).toEqual([
      ['PED-0006', '2026-02-28'],
      ['PED-0008', '2026-03-12'],
    ]);
  });

  it('fevereiro passa de R$ 2.360 para R$ 2.645, e a Gold continua batendo', () => {
    expect(reconciliar('2026-02')).toEqual({ silver: 2360, gold: 2360, bate: true });
    expect(reconciliar('2026-02', { correcao: true })).toEqual({
      silver: 2645,
      gold: 2645,
      bate: true,
    });
    const fev = vendasPorRegiao('2026-02', { correcao: true });
    expect(fev.find((r) => r.regiao === 'Sudeste')!.valor).toBe(1080 + 285);
  });

  it('março ganha o PED-0008: R$ 950 no Nordeste', () => {
    const antes = vendasPorRegiao('2026-03').find((r) => r.regiao === 'Nordeste')!.valor;
    const depois = vendasPorRegiao('2026-03', { correcao: true }).find(
      (r) => r.regiao === 'Nordeste',
    )!.valor;
    expect(depois - antes).toBe(950);
  });

  it('sem a regra do ID, o pedido sem ID entra com o ID vazio', () => {
    const { validos, separados } = naSilver({ idObrigatorio: false });
    expect(separados.map((s) => s.motivo)).toEqual(['data inválida']);
    expect(validos.some((p) => p.id === '')).toBe(true);
  });

  it('sem a regra da data e sem a correção, o 30/02 entra em fevereiro com um aviso', () => {
    const { separados, avisos } = naSilver({ dataValida: false });
    expect(separados.map((s) => s.motivo)).toEqual(['sem ID']);
    expect(avisos).toEqual([{ posicao: 6, id: 'PED-0006', motivo: 'data inexistente' }]);
    expect(reconciliar('2026-02', { dataValida: false }).gold).toBe(2645);
  });

  it('sem a regra da data e com a correção, não há aviso', () => {
    expect(naSilver({ dataValida: false, correcao: true }).avisos).toEqual([]);
  });

  it('a Bronze não muda: o lote 1 ainda tem o 30/02', () => {
    naSilver({ correcao: true });
    expect(pedidoNaBronze('PED-0006').linha).toContain('2026-02-30');
  });
});
