/**
 * Registro das fontes citadas pelo conteúdo. Espelha `specs/fontes.md`:
 * toda fonte aqui precisa estar lá, e `emFontesMd` é o texto que os testes
 * procuram naquele arquivo para confirmar isso.
 */
export interface Fonte {
  titulo: string;
  /** `interna`: material do time (encontros, desenhos). `web`: página pública. */
  tipo: 'interna' | 'web';
  /** Obrigatório para fontes da web. */
  url?: string;
  /** Caminho do arquivo no repositório, para desenhos. */
  arquivo?: string;
  /** Trecho que aparece em specs/fontes.md. */
  emFontesMd: string;
}

export const FONTES = {
  'encontro-2026-10-06': {
    titulo: 'Encontro de 06/10 — Arquitetura de dados',
    tipo: 'interna',
    emFontesMd:
      'Arquitetura: origens, aquisição, transformação, armazenamento, acesso, segurança e governança',
  },
  'encontro-2026-10-13': {
    titulo: 'Encontro de 13/10 — OLTP, OLAP e contexto de armazenamento',
    tipo: 'interna',
    emFontesMd: 'OLTP, OLAP e contexto de armazenamento',
  },
  'encontro-2026-10-20': {
    titulo: 'Encontro de 20/10 — RAW, schemas e formatos',
    tipo: 'interna',
    emFontesMd: 'RAW, schema-on-read/write, Spark, HDFS, Parquet e Iceberg',
  },
  'encontro-2026-10-27': {
    titulo: 'Encontro de 27/10 — Bronze, staging, Silver, modelo canônico e Gold',
    tipo: 'interna',
    emFontesMd: 'Bronze, staging, Silver, modelo canônico e Gold',
  },
  'encontro-2026-11-03': {
    titulo: 'Encontro de 03/11 — Modelagem dimensional',
    tipo: 'interna',
    emFontesMd: 'Modelagem dimensional: fatos, dimensões, hierarquias e grão',
  },
  'oracle-dw-logico': {
    titulo: 'Data Warehousing Logical Design — Oracle Database 19c',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/dwhsg/data-warehouse-logical-design.html',
    emFontesMd: 'Data Warehousing Logical Design — Oracle Database 19c',
  },
  'kimball-grao': {
    titulo: 'Grain — Kimball Dimensional Modeling Techniques',
    tipo: 'web',
    url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/grain/',
    emFontesMd: 'Grain — Kimball Dimensional Modeling Techniques',
  },
  'kimball-quatro-passos': {
    titulo: 'Four-Step Dimensional Design Process — Kimball Group',
    tipo: 'web',
    url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/four-4-step-design-process/',
    emFontesMd: 'Four-Step Dimensional Design Process — Kimball Group',
  },
  'kimball-aditivas': {
    titulo: 'Additive, Semi-Additive, and Non-Additive Facts — Kimball Group',
    tipo: 'web',
    url: 'https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/additive-semi-additive-non-additive-fact/',
    emFontesMd: 'Additive, Semi-Additive, and Non-Additive Facts — Kimball Group',
  },
  'ddd-contextos': {
    titulo: 'Part 1: Domain Driven Design like a pro — Anders Gill (Raa Labs, 2019)',
    tipo: 'web',
    url: 'https://medium.com/raa-labs/part-1-domain-driven-design-like-a-pro-f9e78d081f10',
    emFontesMd: 'Domain-Driven Design Like a Pro — Parte 1',
  },
  'eip-canonico': {
    titulo: 'Canonical Data Model — Enterprise Integration Patterns (Hohpe e Woolf)',
    tipo: 'web',
    url: 'https://www.enterpriseintegrationpatterns.com/patterns/messaging/CanonicalDataModel.html',
    emFontesMd: 'Canonical Data Model — Enterprise Integration Patterns',
  },
  'oracle-medalhao': {
    titulo: 'About Medallion Architecture — Oracle AI Data Platform',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/cloud/paas/ai-data-platform/aidug/medallion-architecture.html',
    emFontesMd: 'About Medallion Architecture — Oracle AI Data Platform',
  },
  'databricks-medalhao': {
    titulo: 'What is the medallion lakehouse architecture? — Databricks',
    tipo: 'web',
    url: 'https://docs.databricks.com/aws/en/lakehouse/medallion',
    emFontesMd: 'What is the medallion lakehouse architecture? — Databricks',
  },
  'spark-csv': {
    titulo: 'CSV Files — Spark SQL',
    tipo: 'web',
    url: 'https://spark.apache.org/docs/latest/sql-data-sources-csv.html',
    emFontesMd: 'CSV Files — Spark SQL',
  },
  'oracle-integridade': {
    titulo: 'Data Integrity — Oracle Database 19c Concepts',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-integrity.html',
    emFontesMd: 'Data Integrity — Oracle Database 19c Concepts',
  },
  'oracle-tabelas': {
    titulo: 'Tables and Table Clusters — Oracle Database 19c Concepts',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/tables-and-table-clusters.html',
    emFontesMd: 'Tables and Table Clusters — Oracle Database 19c Concepts',
  },
  'hdfs-arquitetura': {
    titulo: 'HDFS Architecture — Apache Hadoop',
    tipo: 'web',
    url: 'https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/HdfsDesign.html',
    emFontesMd: 'HDFS Architecture — Apache Hadoop',
  },
  'hdfs-padroes': {
    titulo: 'hdfs-default.xml — Apache Hadoop',
    tipo: 'web',
    url: 'https://hadoop.apache.org/docs/stable/hadoop-project-dist/hadoop-hdfs/hdfs-default.xml',
    emFontesMd: 'hdfs-default.xml — Apache Hadoop',
  },
  'spark-cluster': {
    titulo: 'Cluster Mode Overview — Spark',
    tipo: 'web',
    url: 'https://spark.apache.org/docs/latest/cluster-overview.html',
    emFontesMd: 'Cluster Mode Overview — Spark',
  },
  'spark-rdd': {
    titulo: 'RDD Programming Guide — Spark',
    tipo: 'web',
    url: 'https://spark.apache.org/docs/latest/rdd-programming-guide.html',
    emFontesMd: 'RDD Programming Guide — Spark',
  },
  'spark-ajuste': {
    titulo: 'Tuning Spark — Spark',
    tipo: 'web',
    url: 'https://spark.apache.org/docs/latest/tuning.html',
    emFontesMd: 'Tuning Spark — Spark',
  },
  'spark-parquet': {
    titulo: 'Parquet Files — Spark SQL',
    tipo: 'web',
    url: 'https://spark.apache.org/docs/latest/sql-data-sources-parquet.html',
    emFontesMd: 'Parquet Files — Spark SQL',
  },
  'parquet-visao': {
    titulo: 'Overview — Apache Parquet',
    tipo: 'web',
    url: 'https://parquet.apache.org/docs/overview/',
    emFontesMd: 'Overview — Apache Parquet',
  },
  'parquet-conceitos': {
    titulo: 'Concepts — Apache Parquet',
    tipo: 'web',
    url: 'https://parquet.apache.org/docs/concepts/',
    emFontesMd: 'Concepts — Apache Parquet',
  },
  'parquet-formato': {
    titulo: 'File Format — Apache Parquet',
    tipo: 'web',
    url: 'https://parquet.apache.org/docs/file-format/',
    emFontesMd: 'File Format — Apache Parquet',
  },
  'parquet-indice': {
    titulo: 'Page Index — Apache Parquet',
    tipo: 'web',
    url: 'https://parquet.apache.org/docs/file-format/pageindex/',
    emFontesMd: 'Page Index — Apache Parquet',
  },
  'iceberg-intro': {
    titulo: 'Introduction — Apache Iceberg',
    tipo: 'web',
    url: 'https://iceberg.apache.org/docs/latest/',
    emFontesMd: 'Introduction — Apache Iceberg',
  },
  'iceberg-confiabilidade': {
    titulo: 'Reliability — Apache Iceberg',
    tipo: 'web',
    url: 'https://iceberg.apache.org/docs/latest/reliability/',
    emFontesMd: 'Reliability — Apache Iceberg',
  },
  'iceberg-evolucao': {
    titulo: 'Evolution — Apache Iceberg',
    tipo: 'web',
    url: 'https://iceberg.apache.org/docs/latest/evolution/',
    emFontesMd: 'Evolution — Apache Iceberg',
  },
  'iceberg-consultas': {
    titulo: 'Queries (Spark) — Apache Iceberg',
    tipo: 'web',
    url: 'https://iceberg.apache.org/docs/latest/spark-queries/',
    emFontesMd: 'Queries (Spark) — Apache Iceberg',
  },
  'iceberg-spec': {
    titulo: 'Iceberg Table Spec — Apache Iceberg',
    tipo: 'web',
    url: 'https://iceberg.apache.org/spec/',
    emFontesMd: 'Iceberg Table Spec — Apache Iceberg',
  },
  'desenho-arquitetura': {
    titulo: 'Desenho de arquitetura do time',
    tipo: 'interna',
    arquivo: 'specs/assets/arquitetura.png',
    emFontesMd: 'specs/assets/arquitetura.png',
  },
  'desenho-armazenamento': {
    titulo: 'Desenho "Armazenar para transformar. Transformar para decidir."',
    tipo: 'interna',
    arquivo: 'specs/assets/armazenamento-visual-v3.png',
    emFontesMd: 'specs/assets/armazenamento-visual-v3.png',
  },
  'oracle-dw-concepts': {
    titulo: 'Data Warehousing Concepts — Oracle Database 19c',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/dwhsg/introduction-data-warehouse-concepts.html',
    emFontesMd: 'Data Warehousing Concepts — Oracle Database 19c',
  },
  'oracle-transacoes': {
    titulo: 'Transactions — Oracle Database 19c Concepts',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/transactions.html',
    emFontesMd: 'Transactions — Oracle Database 19c Concepts',
  },
  'oracle-concorrencia': {
    titulo: 'Data Concurrency and Consistency — Oracle Database 19c Concepts',
    tipo: 'web',
    url: 'https://docs.oracle.com/en/database/oracle/oracle-database/19/cncpt/data-concurrency-and-consistency.html',
    emFontesMd: 'Data Concurrency and Consistency — Oracle Database 19c Concepts',
  },
} as const satisfies Record<string, Fonte>;

export type FonteId = keyof typeof FONTES;

export function fonte(id: FonteId): Fonte {
  return FONTES[id];
}
