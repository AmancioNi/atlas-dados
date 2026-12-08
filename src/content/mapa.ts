import { sessao0 } from './sessao-0';
import type { Fluxo } from './types';

/** Os blocos do mapa da arquitetura, como no desenho do time. */
export type EtapaDoMapa =
  | 'origens'
  | 'aquisicao-transformacao'
  | 'armazenamento'
  | 'ai-gen-ai-ml'
  | 'acesso-disponibilizacao'
  | 'governanca'
  | 'seguranca';

export const ETAPAS_DO_MAPA: EtapaDoMapa[] = [
  'origens',
  'aquisicao-transformacao',
  'armazenamento',
  'ai-gen-ai-ml',
  'acesso-disponibilizacao',
  'governanca',
  'seguranca',
];

/** Onde uma sessão acontece no mapa (specs/2026-11-23-sessao-0/requirements.md). */
export type LugarNoMapa =
  | 'mapa'
  | 'origens-armazenamento'
  | 'armazenamento-entrada'
  | 'armazenamento-meio'
  | 'armazenamento-saida';

export const ID_DO_MAPA = 'mapa-da-arquitetura';

/** O fluxo é o mapa da arquitetura quando todas as suas etapas têm lugar no desenho. */
export function ehMapaDaArquitetura(f: Fluxo): boolean {
  return [...f.etapas, ...f.transversais].every((e) => (ETAPAS_DO_MAPA as string[]).includes(e.id));
}

/** Os rótulos dos blocos do mapa, lidos do fluxo da sessão 0 (o conteúdo é a fonte). */
export function rotulosDoMapa(): Record<EtapaDoMapa, string> {
  const fluxo = sessao0.partes
    .flatMap((p) => p.blocos)
    .find((b): b is Fluxo => b.tipo === 'fluxo' && b.id === ID_DO_MAPA);
  if (!fluxo) throw new Error(`A sessão 0 precisa do fluxo "${ID_DO_MAPA}".`);
  const rotulos = Object.fromEntries(
    [...fluxo.etapas, ...fluxo.transversais].map((e) => [e.id, e.rotulo]),
  );
  for (const id of ETAPAS_DO_MAPA) {
    if (!rotulos[id]) throw new Error(`O mapa não tem rótulo para "${id}".`);
  }
  return rotulos as Record<EtapaDoMapa, string>;
}
