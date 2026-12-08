import { describe, expect, it } from 'vitest';
import {
  casoVendas,
  dataValida,
  defeitos,
  linhaDoArquivo,
  normalizarDocumento,
} from '../../src/content/caso-vendas';

const { erp, crm } = casoVendas;
const declarados = new Set(defeitos.map((d) => d.id));

/** Procura, nos dados, cada tipo de defeito conhecido. */
function encontrados() {
  const pedidosSemId = erp.pedidos.filter((p) => p.id === '');
  const datasInvalidas = erp.pedidos.filter((p) => !dataValida(p.data));
  const ultimoItem = erp.produtos.filter((p) => p.estoque === 1);
  const documentoDivergente = erp.clientes.filter((c) => {
    const noCrm = crm.clientes.find(
      (k) => normalizarDocumento(k.documento) === normalizarDocumento(c.documento),
    );
    return noCrm !== undefined && noCrm.documento !== c.documento;
  });
  return { pedidosSemId, datasInvalidas, ultimoItem, documentoDivergente };
}

describe('caso de vendas', () => {
  it('tem os tamanhos combinados', () => {
    expect(erp.produtos).toHaveLength(6);
    expect(erp.clientes).toHaveLength(5);
    expect(crm.clientes).toHaveLength(5);
    expect(erp.pedidos).toHaveLength(12);
  });

  it('não repete ids', () => {
    for (const lista of [erp.produtos, erp.clientes, crm.clientes, erp.pedidos]) {
      const ids = lista.map((x) => x.id).filter((id) => id !== '');
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('todo pedido aponta para produto e cliente que existem', () => {
    const produtos = new Set(erp.produtos.map((p) => p.id));
    const clientes = new Set(erp.clientes.map((c) => c.id));
    for (const p of erp.pedidos) {
      expect(produtos.has(p.produtoId), p.id).toBe(true);
      expect(clientes.has(p.clienteId), p.id).toBe(true);
    }
  });

  it('todo cliente do ERP tem par no CRM pelo documento normalizado', () => {
    for (const c of erp.clientes) {
      const par = crm.clientes.find(
        (k) => normalizarDocumento(k.documento) === normalizarDocumento(c.documento),
      );
      expect(par, c.id).toBeDefined();
    }
  });

  it('usa só documentos no formato fictício', () => {
    for (const c of [...erp.clientes, ...crm.clientes]) {
      expect(normalizarDocumento(c.documento)).toMatch(/^DOC\d{4}$/);
    }
  });
});

describe('defeitos de propósito', () => {
  const achados = encontrados();

  it('o pedido sem ID existe e é o único', () => {
    expect(declarados.has('pedido-sem-id')).toBe(true);
    expect(achados.pedidosSemId).toHaveLength(1);
  });

  it('a data inválida existe e é a única', () => {
    expect(declarados.has('pedido-data-invalida')).toBe(true);
    expect(achados.datasInvalidas.map((p) => p.id)).toEqual(['PED-0006']);
  });

  it('o documento divergente entre ERP e CRM existe e é o único', () => {
    expect(declarados.has('cliente-documento-divergente')).toBe(true);
    expect(achados.documentoDivergente.map((c) => c.id)).toEqual(['E-104']);
  });

  it('o último item em estoque existe e é o único', () => {
    expect(declarados.has('ultimo-item')).toBe(true);
    expect(achados.ultimoItem.map((p) => p.id)).toEqual(['P06']);
  });

  it('não há defeitos declarados além dos quatro conhecidos', () => {
    expect(defeitos).toHaveLength(4);
  });
});

describe('lotes do arquivo de pedidos (sessão 2)', () => {
  const [lote1, lote2] = erp.lotes;

  it('são dois, e juntos têm todos os pedidos, na ordem, sem repetir', () => {
    expect(erp.lotes).toHaveLength(2);
    expect([...lote1!.pedidos, ...lote2!.pedidos]).toEqual(erp.pedidos);
  });

  it('o lote 1 guarda os dois defeitos de pedido, como chegaram', () => {
    expect(lote1!.pedidos.some((p) => p.id === 'PED-0006')).toBe(true);
    expect(lote1!.pedidos.some((p) => p.id === '')).toBe(true);
  });

  it('só o lote 2 tem canal_venda, e todo pedido dele tem o canal', () => {
    expect(lote1!.colunas).not.toContain('canal_venda');
    expect(lote2!.colunas.at(-1)).toBe('canal_venda');
    expect(lote1!.pedidos.every((p) => p.canalVenda === undefined)).toBe(true);
    expect(lote2!.pedidos.every((p) => p.canalVenda !== undefined)).toBe(true);
  });

  it('cada lote é ingerido depois do último pedido que traz', () => {
    for (const l of erp.lotes) {
      const ultimo = l.pedidos
        .map((p) => p.data)
        .sort()
        .at(-1)!;
      expect(l.ingeridoEm.slice(0, 10) > ultimo, l.arquivo).toBe(true);
      expect(l.origem).toBe('erp');
    }
  });

  it('a linha do arquivo segue as colunas do lote', () => {
    const p = lote2!.pedidos[0]!;
    expect(linhaDoArquivo(p, lote2!.colunas)).toBe('PED-0010,2026-04-02,E-105,P05,2,enviado,site');
    expect(linhaDoArquivo(p, lote1!.colunas)).toBe('PED-0010,2026-04-02,E-105,P05,2,enviado');
  });
});

describe('lote de correção (sessão 3)', () => {
  const c = erp.loteDeCorrecao;

  it('é o lote 3, do ERP, com as colunas do lote 1, ingerido depois dele', () => {
    expect(c.numero).toBe(3);
    expect(c.origem).toBe('erp');
    expect(c.arquivo).toBe('pedidos_2026-03-31_correcao.csv');
    expect(c.colunas).toEqual(erp.lotes[0]!.colunas);
    expect(c.ingeridoEm > erp.lotes[0]!.ingeridoEm).toBe(true);
  });

  it('corrige os dois pedidos separados, e só eles', () => {
    expect(c.pedidos.map((p) => p.id)).toEqual(['PED-0006', 'PED-0008']);
    expect(c.pedidos.every((p) => p.id !== '' && dataValida(p.data))).toBe(true);
    const [p6, p8] = c.pedidos;
    const original6 = erp.pedidos.find((p) => p.id === 'PED-0006')!;
    const semId = erp.pedidos.find((p) => p.id === '')!;
    expect({ ...p6, data: original6.data }).toEqual(original6);
    expect({ ...p8, id: '' }).toEqual(semId);
  });

  it('não entra nos lotes do arquivo da sessão 2', () => {
    expect(erp.lotes.flatMap((l) => l.pedidos)).not.toContain(c.pedidos[0]);
  });
});

describe('arquivo de um ano (sessão 2, segunda metade)', () => {
  const a = erp.arquivoDoAno;

  it('usa os padrões do HDFS: blocos de 128 MB e 3 cópias', () => {
    expect(a.tamanhoDoBlocoMb).toBe(128);
    expect(a.copias).toBe(3);
  });

  it('o número de blocos bate com o tamanho do arquivo', () => {
    expect(a.blocos).toHaveLength(Math.ceil(a.tamanhoMb / a.tamanhoDoBlocoMb));
  });

  it('há mais máquinas que cópias, para uma máquina parada não levar um bloco inteiro', () => {
    expect(a.maquinas.length).toBeGreaterThan(a.copias);
  });

  it('as amostras dos blocos são os pedidos do caso, na ordem, sem repetir', () => {
    expect(a.blocos.flat()).toEqual(erp.pedidos);
    expect(a.blocos.every((b) => b.length > 0)).toBe(true);
  });

  it('o número de linhas é coerente com o tamanho e com o tamanho das linhas do caso', () => {
    const colunas = erp.lotes[1]!.colunas;
    const media =
      erp.pedidos.reduce((s, p) => s + linhaDoArquivo(p, colunas).length + 1, 0) /
      erp.pedidos.length;
    const porLinha = (a.tamanhoMb * 1024 * 1024) / a.linhas;
    expect(porLinha / media).toBeGreaterThan(0.75);
    expect(porLinha / media).toBeLessThan(1.25);
  });
});

describe('dataValida', () => {
  it('aceita datas reais e recusa as que não existem', () => {
    expect(dataValida('2026-02-28')).toBe(true);
    expect(dataValida('2028-02-29')).toBe(true);
    expect(dataValida('2026-02-30')).toBe(false);
    expect(dataValida('2026-13-01')).toBe(false);
    expect(dataValida('30/02/2026')).toBe(false);
  });
});
