/**
 * Schema-on-write × schema-on-read com os lotes do arquivo de pedidos (sessão 2).
 * Só o que o exemplo ensina:
 *
 * - **Na tabela do banco**, cada linha é conferida antes de gravar. A chave não
 *   aceita vazio e a data precisa existir; a linha que falha é recusada. Uma
 *   coluna que a tabela não tem para a carga inteira.
 * - **Na RAW**, o arquivo entra inteiro. Quem lê aplica um schema, como o modo
 *   `PERMISSIVE` do Spark: o campo que não se encaixa vira vazio (nulo), a coluna
 *   a mais é descartada e a que falta vem vazia.
 */
import {
  COLUNAS_DO_PEDIDO,
  dataValida,
  type LoteDePedidos,
  type Pedido,
} from '../../content/caso-vendas';

/** As colunas da tabela `pedido` no banco: as do arquivo antes de `canal_venda`. */
export const COLUNAS_DA_TABELA: readonly string[] = COLUNAS_DO_PEDIDO;

export interface Recusa {
  pedido: Pedido;
  motivo: 'chave vazia' | 'data inválida';
}

export interface Carga {
  gravados: Pedido[];
  recusados: Recusa[];
  /** A carga inteira parou: as colunas do arquivo que a tabela não tem. */
  parada: string[];
}

/** Schema-on-write: confere cada linha do lote contra a tabela antes de gravar. */
export function carregarNaTabela(lote: LoteDePedidos, colunas = COLUNAS_DA_TABELA): Carga {
  const parada = lote.colunas.filter((c) => !colunas.includes(c));
  if (parada.length) return { gravados: [], recusados: [], parada };
  const recusados: Recusa[] = [];
  const gravados: Pedido[] = [];
  for (const p of lote.pedidos) {
    if (p.id === '') recusados.push({ pedido: p, motivo: 'chave vazia' });
    else if (!dataValida(p.data)) recusados.push({ pedido: p, motivo: 'data inválida' });
    else gravados.push(p);
  }
  return { gravados, recusados, parada: [] };
}

/** Uma linha lida da RAW: `null` é o campo vazio. Só as colunas que o exemplo mostra. */
export interface LinhaLida {
  id: string | null;
  data: string | null;
  /** `undefined` quando o schema da leitura não tem a coluna. */
  canal?: string | null;
}

/** Schema-on-read: lê o lote guardado com um schema, como o modo permissivo do Spark. */
export function lerDaRaw(lote: LoteDePedidos, schema: readonly string[]): LinhaLida[] {
  const comCanal = schema.includes('canal_venda');
  return lote.pedidos.map((p) => {
    const linha: LinhaLida = {
      id: p.id === '' ? null : p.id,
      data: dataValida(p.data) ? p.data : null,
    };
    if (comCanal)
      linha.canal = lote.colunas.includes('canal_venda') ? (p.canalVenda ?? null) : null;
    return linha;
  });
}

/** O schema de leitura de antes (6 colunas) e o novo (7, com `canal_venda`). */
export const SCHEMA_ANTIGO: readonly string[] = COLUNAS_DO_PEDIDO;
export const SCHEMA_NOVO: readonly string[] = [...COLUNAS_DO_PEDIDO, 'canal_venda'];
