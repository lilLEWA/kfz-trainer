import { describe, expect, it } from 'vitest';
import { nodeStatuses } from './unlock';

const nodes = [{ key: 'l1' }, { key: 'l2' }, { key: 'test' }, { key: 'u2-l1' }];

describe('Freischalten', () => {
  it('schaltet am Anfang nur den ersten Knoten frei', () => {
    expect(nodeStatuses(nodes, () => false)).toEqual({
      l1: 'aktuell',
      l2: 'gesperrt',
      test: 'gesperrt',
      'u2-l1': 'gesperrt',
    });
  });

  it('schaltet den nächsten Knoten nach Abschluss frei', () => {
    const done = new Set(['l1', 'l2']);
    expect(nodeStatuses(nodes, (k) => done.has(k))).toEqual({
      l1: 'erledigt',
      l2: 'erledigt',
      test: 'aktuell',
      'u2-l1': 'gesperrt',
    });
  });

  it('schaltet im Prüfmodus alles frei', () => {
    const s = nodeStatuses(nodes, () => false, true);
    expect(Object.values(s).every((v) => v === 'aktuell')).toBe(true);
  });
});
