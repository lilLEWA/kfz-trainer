import { describe, expect, it } from 'vitest';
import { buildCourse } from './build';

const mc = (id: string) => ({
  typ: 'auswahl',
  id,
  frage: 'F?',
  optionen: ['A', 'B'],
  richtig: 'A',
  erklaerung: 'Weil.',
});

/** Ein minimaler, gültiger Kurs mit einer Unit. */
function files(overrides: Record<string, unknown> = {}) {
  return {
    '/content/kurs.json': { titel: 'Kurs', kapitel: ['k1'] },
    '/content/k1/kapitel.json': { titel: 'Kapitel 1', units: ['u1'] },
    '/content/k1/u1/unit.json': { titel: 'Unit 1', quellen: 'Lehrbuchwissen', lektionen: ['l1'] },
    '/content/k1/u1/l1.json': {
      titel: 'Lektion 1',
      status: 'ungeprüft',
      aufgaben: [{ typ: 'info', text: 'Wissen' }, ...Array.from({ length: 8 }, (_, i) => mc(`a${i}`))],
    },
    '/content/k1/u1/test.json': { status: 'ungeprüft', aufgaben: [mc('t1')] },
    ...overrides,
  };
}

describe('Content zusammenbauen', () => {
  it('baut einen gültigen Kurs ohne Probleme', () => {
    const { course, probleme } = buildCourse(files());
    expect(probleme).toEqual([]);
    const unit = course.kapitel[0].units[0];
    expect(unit.lektionen[0].aufgaben).toHaveLength(9);
    expect(unit.lektionen[0].aufgaben[1].key).toBe('k1/u1/l1#a0');
    expect(unit.test.titel).toBe('Abschlusstest');
  });

  it('meldet fehlende Dateien', () => {
    const f = files();
    delete (f as Record<string, unknown>)['/content/k1/u1/l1.json'];
    expect(buildCourse(f).probleme.some((p) => p.meldung.includes('Datei fehlt'))).toBe(true);
  });

  it('lässt fehlerhafte Aufgaben weg und meldet sie', () => {
    const { course, probleme } = buildCourse(
      files({ '/content/k1/u1/test.json': { status: 'ungeprüft', aufgaben: [mc('t1'), { typ: 'gibtsnicht' }] } }),
    );
    expect(course.kapitel[0].units[0].test.aufgaben).toHaveLength(1);
    expect(probleme.some((p) => p.meldung.includes('unbekannter "typ"'))).toBe(true);
  });

  it('meldet doppelte IDs und fehlende IDs', () => {
    const { probleme } = buildCourse(
      files({ '/content/k1/u1/test.json': { status: 'ungeprüft', aufgaben: [mc('t1'), mc('t1'), { ...mc(''), id: undefined }] } }),
    );
    expect(probleme.some((p) => p.meldung.includes('doppelt'))).toBe(true);
    expect(probleme.some((p) => p.meldung.includes('"id" fehlt'))).toBe(true);
  });

  it('gibt einen Hinweis bei ungewöhnlicher Lektionslänge und bei verwaisten Dateien', () => {
    const { probleme } = buildCourse(
      files({
        '/content/k1/u1/l1.json': { titel: 'L', status: 'ungeprüft', aufgaben: [mc('a1')] },
        '/content/k1/u1/l9.json': { titel: 'vergessen' },
      }),
    );
    expect(probleme.filter((p) => p.stufe === 'hinweis').map((p) => p.meldung).join()).toMatch(/empfohlen.*nirgends/s);
  });

  it('warnt, wenn die richtige Antwort deutlich die längste ist', () => {
    const verraeterisch = { ...mc('t1'), optionen: ['Kurz', 'Eine sehr viel längere und ausführliche Antwort'], richtig: 'Eine sehr viel längere und ausführliche Antwort' };
    const { probleme } = buildCourse(files({ '/content/k1/u1/test.json': { status: 'ungeprüft', aufgaben: [verraeterisch] } }));
    expect(probleme.some((p) => p.stufe === 'hinweis' && p.meldung.includes('verrät'))).toBe(true);
  });

  it('nimmt bei ungültigem Status "ungeprüft" an', () => {
    const { course, probleme } = buildCourse(
      files({ '/content/k1/u1/test.json': { status: 'fertig', aufgaben: [mc('t1')] } }),
    );
    expect(course.kapitel[0].units[0].test.status).toBe('ungeprüft');
    expect(probleme[0].meldung).toMatch(/status/);
  });
});
