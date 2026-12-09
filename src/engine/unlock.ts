// Welche Lektionen sind freigeschaltet? Alles läuft streng nacheinander:
// Ein Knoten ist frei, wenn der vorherige abgeschlossen (Test: bestanden) ist.

export interface NodeInfo {
  key: string;
}

export type NodeStatus = 'gesperrt' | 'aktuell' | 'erledigt';

/**
 * @param nodes     alle Lektionen/Tests in Lernpfad-Reihenfolge
 * @param isDone    ist dieser Knoten abgeschlossen?
 * @param unlockAll Prüfmodus: alles frei
 */
export function nodeStatuses(nodes: NodeInfo[], isDone: (key: string) => boolean, unlockAll = false): Record<string, NodeStatus> {
  const result: Record<string, NodeStatus> = {};
  let previousDone = true; // der allererste Knoten ist immer frei
  for (const node of nodes) {
    const done = isDone(node.key);
    if (done) result[node.key] = 'erledigt';
    else if (previousDone || unlockAll) result[node.key] = 'aktuell';
    else result[node.key] = 'gesperrt';
    previousDone = done;
  }
  return result;
}
