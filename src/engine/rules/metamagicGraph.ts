/**
 * Grafo completo e íntegro del Árbol de Metamagia (Arcana Shephirah) — 68 nodos.
 * Fuente exacta: hoja `Metamagia!T37` de Ficha Anima v8.7.0.xlsm y Arcana Exxet pág. 20–23.
 *
 * Reglas oficiales (Arcana Exxet pág. 22):
 * 1. El punto de inicio debe ser una esfera SIN requerimiento de nivel (`nivelArquetipo === null`).
 * 2. Toda nueva esfera debe estar conectada directamente por una línea a una esfera ya adquirida.
 * 3. Debe cumplirse el nivel del personaje (`nivelTotal >= nivelArquetipo`).
 * 4. Debe quedar Nivel de Magia suficiente (`nivelMagiaUsado + costeNivel <= nivelMagiaMax`).
 */
import { METAMAGIC_NODES, type MetamagicNode } from '@/data';
import { normText } from '../helpers';

export interface MetamagicNodeEntry extends MetamagicNode {
  nodeId: string;
  neighbors: string[];
  isEntry: boolean;
}

export function getMetamagicNodeId(node: Pick<MetamagicNode, 'fila' | 'col'>): string {
  return `${node.fila}_${node.col}`;
}

// Aristas no dirigidas verificadas sobre Arcana Exxet pág. 21 (PDF p. 23) y geometría de Metamagia!C10:AG60.
const RAW_UNDIRECTED_EDGES: Array<[string, string]> = [
  // Rama Superior (Bellum Domini Archanum)
  ['10_9', '11_6'],
  ['10_9', '11_12'],
  ['10_9', '15_9'],
  ['11_6', '15_9'],
  ['11_12', '15_9'],
  ['11_6', '20_6'],
  ['11_12', '20_12'],
  ['15_9', '20_6'],
  ['15_9', '20_12'],
  ['20_3', '28_3'],
  ['20_3', '20_6'],
  ['20_3', '42_3'],
  ['28_3', '35_3'],
  ['28_3', '50_3'],
  ['35_3', '42_3'],
  ['50_3', '42_3'],
  ['50_3', '59_6'],
  ['42_3', '50_6'],
  ['20_6', '20_9'],
  ['20_6', '26_6'],
  ['20_12', '20_9'],
  ['20_12', '20_15'],
  ['20_12', '26_12'],
  ['20_9', '25_9'],
  ['25_9', '26_6'],
  ['25_9', '26_12'],
  ['25_9', '30_9'],
  ['26_6', '30_9'],
  ['26_12', '30_9'],
  ['30_9', '33_6'],
  ['30_9', '33_24'],

  // Anillo Central de los 4 Metamagister
  ['33_6', '33_24'],
  ['33_6', '37_12'],
  ['33_24', '37_30'],
  ['37_12', '37_30'],

  // Rama Derecha (Cognos Archanum)
  ['20_15', '15_18'],
  ['20_15', '20_18'],
  ['20_15', '25_18'],
  ['15_18', '20_18'],
  ['15_18', '20_21'],
  ['15_18', '25_18'],
  ['20_18', '25_18'],
  ['20_21', '25_18'],
  ['20_21', '20_24'],
  ['25_18', '26_24'],
  ['26_24', '33_24'],
  ['26_24', '30_27'],
  ['26_24', '20_24'],
  ['26_24', '25_27'],
  ['20_24', '11_24'],
  ['20_24', '20_27'],
  ['11_24', '10_27'],
  ['11_24', '15_27'],
  ['10_27', '15_27'],
  ['10_27', '11_30'],
  ['15_27', '11_30'],
  ['15_27', '20_27'],
  ['20_27', '25_27'],
  ['20_27', '20_30'],
  ['25_27', '30_27'],
  ['25_27', '26_30'],
  ['30_27', '33_24'],
  ['30_27', '37_30'],
  ['26_30', '37_30'],
  ['26_30', '20_30'],
  ['26_30', '28_33'],
  ['11_30', '20_30'],
  ['11_30', '20_33'],
  ['20_30', '20_33'],
  ['20_33', '28_33'],
  ['20_33', '35_33'],
  ['20_33', '42_33'],
  ['28_33', '35_33'],
  ['28_33', '44_30'],
  ['35_33', '42_33'],

  // Rama Izquierda (Esoteros Archanum)
  ['59_6', '50_6'],
  ['59_6', '55_9'],
  ['59_6', '60_9'],
  ['60_9', '55_9'],
  ['60_9', '59_12'],
  ['55_9', '50_6'],
  ['55_9', '50_9'],
  ['55_9', '50_12'],
  ['55_9', '59_12'],
  ['50_6', '44_6'],
  ['44_6', '40_9'],
  ['44_6', '45_9'],
  ['50_9', '45_9'],
  ['45_9', '40_9'],
  ['45_9', '44_12'],
  ['40_9', '33_6'],
  ['40_9', '37_12'],
  ['44_12', '37_12'],
  ['44_12', '50_12'],
  ['44_12', '45_18'],
  ['59_12', '50_12'],
  ['59_12', '50_15'],
  ['50_12', '50_15'],
  ['50_15', '45_18'],
  ['50_15', '50_18'],
  ['45_18', '50_18'],
  ['45_18', '44_24'],

  // Rama Inferior (Potestas Archanum)
  ['44_24', '37_12'],
  ['44_24', '40_27'],
  ['44_24', '45_27'],
  ['40_27', '37_12'],
  ['40_27', '37_30'],
  ['40_27', '45_27'],
  ['44_30', '37_30'],
  ['44_30', '45_27'],
  ['45_27', '50_27'],
  ['50_27', '50_24'],
  ['50_27', '50_30'],
  ['50_18', '55_18'],
  ['50_18', '50_21'],
  ['55_18', '50_21'],
  ['55_18', '50_24'],
  ['55_18', '59_24'],
  ['50_21', '50_24'],
  ['50_24', '55_27'],
  ['50_24', '59_24'],
  ['50_30', '55_27'],
  ['50_30', '59_30'],
  ['50_30', '50_33'],
  ['50_33', '42_33'],
  ['50_33', '59_30'],
  ['55_27', '59_24'],
  ['55_27', '59_30'],
  ['55_27', '60_27'],
  ['59_24', '60_27'],
  ['59_30', '60_27'],
];

const adjMap = new Map<string, Set<string>>();
for (const n of METAMAGIC_NODES) {
  adjMap.set(getMetamagicNodeId(n), new Set<string>());
}
for (const [a, b] of RAW_UNDIRECTED_EDGES) {
  adjMap.get(a)?.add(b);
  adjMap.get(b)?.add(a);
}

export const METAMAGIC_GRAPH: MetamagicNodeEntry[] = METAMAGIC_NODES.map((n) => {
  const nodeId = getMetamagicNodeId(n);
  return {
    ...n,
    nodeId,
    neighbors: Array.from(adjMap.get(nodeId) ?? []),
    isEntry: n.nivelArquetipo === null,
  };
});

export const METAMAGIC_BY_ID = new Map<string, MetamagicNodeEntry>(
  METAMAGIC_GRAPH.map((n) => [n.nodeId, n]),
);

/**
 * Resuelve un identificador almacenado en `misticos.metamagiaActiva` (puede ser
 * un `nodeId` exacto `"fila_col"` o, por compatibilidad con fichas antiguas, un nombre).
 */
export function resolveMetamagicNode(token: string): MetamagicNodeEntry | undefined {
  const exact = METAMAGIC_BY_ID.get(token);
  if (exact) return exact;
  return METAMAGIC_GRAPH.find((n) => normText(n.nombre) === normText(token));
}

export function getActiveMetamagicNodeIds(tokens: string[]): Set<string> {
  const used = new Set<string>();
  for (const tok of tokens) {
    const exact = METAMAGIC_BY_ID.get(tok);
    if (exact) {
      used.add(exact.nodeId);
      continue;
    }
    const candidate = METAMAGIC_GRAPH.find(
      (n) => normText(n.nombre) === normText(tok) && !used.has(n.nodeId),
    );
    if (candidate) used.add(candidate.nodeId);
  }
  return used;
}

/**
 * Agrupa los nodos activos en componentes conexas dentro del grafo Arcana Shephirah.
 */
export function getConnectedMetamagicComponents(activeIds: Set<string>): string[][] {
  const visited = new Set<string>();
  const components: string[][] = [];
  for (const id of activeIds) {
    if (visited.has(id)) continue;
    const comp: string[] = [];
    const queue: string[] = [id];
    visited.add(id);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(cur);
      const node = METAMAGIC_BY_ID.get(cur);
      if (!node) continue;
      for (const nb of node.neighbors) {
        if (activeIds.has(nb) && !visited.has(nb)) {
          visited.add(nb);
          queue.push(nb);
        }
      }
    }
    components.push(comp);
  }
  return components;
}

/**
 * Comprueba si los nodos activos forman como máximo `maxEntryRoots` componentes
 * conexas, cada una iniciada en una esfera sin requerimiento de nivel.
 * (`maxEntryRoots = 1` estándar; `+1` por cada «Versatilidad metamágica», Arcana Exxet pág. 11).
 */
export function isMetamagicSubgraphConnected(
  activeIds: Set<string>,
  maxEntryRoots = 1,
): boolean {
  return getDisconnectedMetamagicNodes(activeIds, maxEntryRoots).length === 0;
}

export function getDisconnectedMetamagicNodes(
  activeIds: Set<string>,
  maxEntryRoots = 1,
): MetamagicNodeEntry[] {
  if (activeIds.size === 0) return [];
  const components = getConnectedMetamagicComponents(activeIds);
  const rooted = components
    .filter((comp) => comp.some((id) => METAMAGIC_BY_ID.get(id)?.isEntry))
    .sort((a, b) => b.length - a.length);
  const unrooted = components.filter(
    (comp) => !comp.some((id) => METAMAGIC_BY_ID.get(id)?.isEntry),
  );
  const allowedCount = Math.max(1, maxEntryRoots);
  const extraRooted = rooted.slice(allowedCount);
  const badIds = new Set<string>();
  for (const comp of [...unrooted, ...extraRooted]) {
    for (const id of comp) badIds.add(id);
  }
  return Array.from(activeIds)
    .filter((id) => badIds.has(id))
    .map((id) => METAMAGIC_BY_ID.get(id))
    .filter((x): x is MetamagicNodeEntry => Boolean(x));
}
