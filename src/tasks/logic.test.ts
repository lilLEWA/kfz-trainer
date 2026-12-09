// Tests für die Antwortprüfung und Content-Prüfung aller Aufgabentypen.
import { describe, expect, it } from 'vitest';
import { checkAuswahl, validateAuswahl, type AuswahlTask } from './auswahl/logic';
import { validateInfo } from './info/logic';
import {
  checkLueckentext,
  gapSolutions,
  isLueckentextComplete,
  parseCloze,
  solvedText,
  validateLueckentext,
  type LueckentextTask,
} from './lueckentext/logic';
import { checkReihenfolge, validateReihenfolge, type ReihenfolgeTask } from './reihenfolge/logic';
import { checkRichtigFalsch, validateRichtigFalsch, type RichtigFalschTask } from './richtig-falsch/logic';
import { checkZuordnen, isPair, isZuordnenComplete, validateZuordnen, type ZuordnenTask } from './zuordnen/logic';

const base = { id: 'a1', key: 'l#a1' };

describe('Multiple Choice', () => {
  const task: AuswahlTask = {
    ...base,
    typ: 'auswahl',
    frage: 'Was zündet beim Ottomotor das Gemisch?',
    optionen: ['Zündkerze', 'Glühkerze', 'Einspritzdüse'],
    richtig: 'Zündkerze',
    erklaerung: '…',
  };
  it('erkennt richtig und falsch', () => {
    expect(checkAuswahl(task, 'Zündkerze')).toBe(true);
    expect(checkAuswahl(task, 'Glühkerze')).toBe(false);
  });
  it('akzeptiert gültigen Content', () => {
    // "key" erzeugt die App selbst, in der JSON-Datei steht es nicht.
    const { key: _key, ...raw } = task;
    expect(validateAuswahl(raw)).toEqual([]);
  });
  it('meldet eine richtige Antwort, die nicht in den Optionen steht', () => {
    expect(validateAuswahl({ ...task, richtig: 'Zündkerzen' }).join()).toMatch(/nicht wortgleich/);
  });
  it('meldet Tippfehler in Feldnamen', () => {
    expect(validateAuswahl({ ...task, erklärung: 'x' }).join()).toMatch(/Unbekanntes Feld "erklärung"/);
  });
  it('meldet falsche Einträge in erklaerungen_falsch', () => {
    expect(validateAuswahl({ ...task, erklaerungen_falsch: { Zündkerze: 'x' } }).join()).toMatch(/richtige Antwort/);
    expect(validateAuswahl({ ...task, erklaerungen_falsch: { Kolben: 'x' } }).join()).toMatch(/nicht in "optionen"/);
  });
});

describe('Richtig / Falsch', () => {
  const task: RichtigFalschTask = { ...base, typ: 'richtig_falsch', aussage: '…', richtig: false, erklaerung: '…' };
  it('erkennt richtig und falsch', () => {
    expect(checkRichtigFalsch(task, false)).toBe(true);
    expect(checkRichtigFalsch(task, true)).toBe(false);
  });
  it('meldet "true" in Anführungszeichen', () => {
    expect(validateRichtigFalsch({ ...task, richtig: 'true' }).join()).toMatch(/true oder false/);
  });
});

describe('Zuordnen', () => {
  const task: ZuordnenTask = {
    ...base,
    typ: 'zuordnen',
    frage: '…',
    erklaerung: '…',
    paare: [
      { links: 'Motor', rechts: 'erzeugt Kraft' },
      { links: 'Getriebe', rechts: 'übersetzt Drehzahl' },
      { links: 'Bremse', rechts: 'verzögert' },
    ],
  };
  it('erkennt zusammengehörende Paare', () => {
    expect(isPair(task, 'Motor', 'erzeugt Kraft')).toBe(true);
    expect(isPair(task, 'Motor', 'verzögert')).toBe(false);
  });
  it('ist nur ohne Fehlversuche richtig', () => {
    const alle = ['Motor', 'Getriebe', 'Bremse'];
    expect(isZuordnenComplete(task, { matched: alle.slice(0, 2), fehlversuche: 0 })).toBe(false);
    expect(checkZuordnen(task, { matched: alle, fehlversuche: 0 })).toBe(true);
    expect(checkZuordnen(task, { matched: alle, fehlversuche: 1 })).toBe(false);
  });
  it('meldet doppelte Begriffe und zu wenige Paare', () => {
    expect(validateZuordnen({ ...task, paare: [...task.paare, { links: 'Motor', rechts: 'x' }] }).join()).toMatch(
      /doppelt/,
    );
    expect(validateZuordnen({ ...task, paare: task.paare.slice(0, 2) }).join()).toMatch(/3 bis 5/);
  });
});

describe('Reihenfolge', () => {
  const task: ReihenfolgeTask = { ...base, typ: 'reihenfolge', frage: '…', erklaerung: '…', schritte: ['A', 'B', 'C'] };
  it('ist nur in exakt richtiger Reihenfolge richtig', () => {
    expect(checkReihenfolge(task, ['A', 'B', 'C'])).toBe(true);
    expect(checkReihenfolge(task, ['A', 'C', 'B'])).toBe(false);
    expect(checkReihenfolge(task, ['A', 'B'])).toBe(false);
  });
  it('meldet doppelte Schritte', () => {
    expect(validateReihenfolge({ ...task, schritte: ['A', 'A', 'B'] }).join()).toMatch(/doppelt/);
  });
});

describe('Lückentext', () => {
  const task: LueckentextTask = {
    ...base,
    typ: 'lueckentext',
    text: 'Der {{Kolben}} ist über das {{Pleuel}} mit der Kurbelwelle verbunden.',
    ablenker: ['Ventil'],
    erklaerung: '…',
  };
  it('zerlegt den Text in Stücke und Lücken', () => {
    expect(gapSolutions(task.text)).toEqual(['Kolben', 'Pleuel']);
    expect(parseCloze('{{A}} b')).toEqual([
      { art: 'luecke', nummer: 0, loesung: 'A' },
      { art: 'text', wert: ' b' },
    ]);
  });
  it('prüft jede Lücke', () => {
    expect(checkLueckentext(task, ['Kolben', 'Pleuel'])).toBe(true);
    expect(checkLueckentext(task, ['Pleuel', 'Kolben'])).toBe(false);
    expect(isLueckentextComplete(task, ['Kolben', null])).toBe(false);
  });
  it('zeigt den Lösungssatz', () => {
    expect(solvedText(task.text)).toBe('Der Kolben ist über das Pleuel mit der Kurbelwelle verbunden.');
  });
  it('meldet fehlende Lücken, offene Klammern und Ablenker, die Lösungen sind', () => {
    expect(validateLueckentext({ ...task, text: 'Keine Lücke' }).join()).toMatch(/keine Lücke/);
    expect(validateLueckentext({ ...task, text: 'Der {{Kolben} läuft' }).join()).toMatch(/nicht richtig geschlossen/);
    expect(validateLueckentext({ ...task, ablenker: ['Kolben'] }).join()).toMatch(/zugleich eine Lösung/);
  });
});

describe('Info-Karte', () => {
  it('braucht einen Text und warnt bei zu langen Texten', () => {
    expect(validateInfo({ typ: 'info', text: 'Kurz.' })).toEqual([]);
    expect(validateInfo({ typ: 'info' }).join()).toMatch(/"text"/);
    expect(validateInfo({ typ: 'info', text: 'x'.repeat(700) }).join()).toMatch(/unter 600/);
  });
});
