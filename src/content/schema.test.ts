import { describe, expect, it } from 'vitest';
import { buildCourse } from './build';
import { parseSchema } from './schema';

const svg = `<svg viewBox="0 0 10 10">
  <g data-teil="kolben" data-name="Kolben"><rect /></g>
  <g data-name="Pleuel" data-teil="pleuel"><rect /></g>
  <g class="beschriftung"><text>Kolben</text></g>
</svg>`;

describe('Schemazeichnungen auslesen', () => {
  it('findet Bauteile und Namen (Reihenfolge der Attribute egal)', () => {
    expect(parseSchema(svg)).toEqual({ teile: { kolben: 'Kolben', pleuel: 'Pleuel' }, probleme: [] });
  });
  it('meldet fehlende Namen, doppelte IDs und fehlende viewBox', () => {
    const p = parseSchema('<svg><g data-teil="a"></g><g data-teil="a" data-name="A"></g></svg>').probleme.join();
    expect(p).toMatch(/kein data-name/);
    expect(p).toMatch(/doppelt/);
    expect(p).toMatch(/viewBox/);
  });
  it('lehnt Skripte, Ereignis-Attribute und externe Verweise ab', () => {
    const p = parseSchema(
      '<svg viewBox="0 0 1 1"><script>alert(1)</script><g data-teil="a" data-name="A" onclick="x()"></g><image href="http://x/y.png"/></svg>',
    ).probleme.join();
    expect(p).toMatch(/Skripte/);
    expect(p).toMatch(/Ereignis/);
    expect(p).toMatch(/externe/);
  });
});

describe('Content mit Bildern zusammenbauen', () => {
  const tap = (id: string, extra = {}) => ({
    typ: 'bild_antippen',
    id,
    bild: 'motor',
    frage: 'Tippe auf den Kolben.',
    richtig: 'kolben',
    erklaerung: '…',
    ...extra,
  });
  const files = (test: unknown[]) => ({
    '/content/kurs.json': { kapitel: ['k1'] },
    '/content/k1/kapitel.json': { titel: 'K', units: ['u1'] },
    '/content/k1/u1/unit.json': { titel: 'U', quellen: 'Q', lektionen: [] },
    '/content/k1/u1/test.json': { status: 'ungeprüft', aufgaben: test },
  });

  it('hängt SVG und Bauteilnamen an die Aufgabe', () => {
    const { course, probleme } = buildCourse(files([tap('t1')]), { motor: svg });
    expect(probleme).toEqual([]);
    const task = course.kapitel[0].units[0].test.aufgaben[0];
    expect(task._svg).toBe(svg);
    expect(task._teile).toEqual({ kolben: 'Kolben', pleuel: 'Pleuel' });
  });

  it('meldet ein unbekanntes Bild und lässt die Aufgabe weg', () => {
    const { course, probleme } = buildCourse(files([tap('t1', { bild: 'gibtsnicht' }), tap('t2')]), { motor: svg });
    expect(course.kapitel[0].units[0].test.aufgaben.map((a) => a.id)).toEqual(['t2']);
    expect(probleme.some((p) => p.meldung.includes('gibtsnicht'))).toBe(true);
  });

  it('weist auf unbenutzte Zeichnungen hin', () => {
    const { probleme } = buildCourse(files([tap('t1')]), { motor: svg, extra: svg });
    expect(probleme.some((p) => p.stufe === 'hinweis' && p.datei.includes('extra.svg'))).toBe(true);
  });
});
