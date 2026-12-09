// Tests für die Aufgabentypen aus Phase 2: Bild antippen, Bild benennen, Diagnose.
import { describe, expect, it } from 'vitest';
import { checkBildAntippen, validateBildAntippen, type BildAntippenTask } from './bild-antippen/logic';
import { checkBildBenennen, validateBildBenennen } from './bild-benennen/logic';
import { checkDiagnose, validateDiagnose } from './diagnose/logic';

const teile = { kolben: 'Kolben', pleuel: 'Pleuel', kurbelwelle: 'Kurbelwelle' };

describe('Bild antippen', () => {
  const raw = { typ: 'bild_antippen', id: 'a1', bild: 'motor', frage: 'Tippe auf den Kolben.', richtig: 'kolben', erklaerung: '…' };

  it('erkennt das richtige Bauteil', () => {
    const task = { ...raw, key: 'l#a1' } as BildAntippenTask;
    expect(checkBildAntippen(task, 'kolben')).toBe(true);
    expect(checkBildAntippen(task, 'pleuel')).toBe(false);
  });
  it('akzeptiert gültigen Content', () => {
    expect(validateBildAntippen(raw, { teile })).toEqual([]);
  });
  it('meldet ein Bauteil, das es in der Zeichnung nicht gibt', () => {
    expect(validateBildAntippen({ ...raw, richtig: 'zylinder' }, { teile }).join()).toMatch(/kein Bauteil der Zeichnung/);
  });
  it('prüft die Schlüssel von erklaerungen_falsch', () => {
    expect(validateBildAntippen({ ...raw, erklaerungen_falsch: { ventil: 'x' } }, { teile }).join()).toMatch(/ventil/);
    expect(validateBildAntippen({ ...raw, erklaerungen_falsch: { kolben: 'x' } }, { teile }).join()).toMatch(/richtige Bauteil/);
  });
  it('braucht ein Bild', () => {
    const { bild: _bild, ...ohneBild } = raw;
    expect(validateBildAntippen(ohneBild, {}).join()).toMatch(/"bild"/);
  });
});

describe('Bild benennen', () => {
  const raw = {
    typ: 'bild_benennen',
    id: 'a2',
    bild: 'motor',
    markiert: 'pleuel',
    optionen: ['Pleuel', 'Kolben'],
    richtig: 'Pleuel',
    erklaerung: '…',
  };
  it('akzeptiert gültigen Content und prüft die Antwort', () => {
    expect(validateBildBenennen(raw, { teile })).toEqual([]);
    expect(checkBildBenennen({ ...raw, key: 'k' } as never, 'Pleuel')).toBe(true);
  });
  it('meldet eine unbekannte Markierung', () => {
    expect(validateBildBenennen({ ...raw, markiert: 'ventil' }, { teile }).join()).toMatch(/"markiert"/);
  });
  it('meldet eine richtige Antwort, die nicht in den Optionen steht', () => {
    expect(validateBildBenennen({ ...raw, richtig: 'Pleuelstange' }, { teile }).join()).toMatch(/nicht wortgleich/);
  });
});

describe('Diagnose', () => {
  const raw = {
    typ: 'diagnose',
    id: 'a3',
    szenario: 'Das Auto springt nicht an.',
    befunde: ['Der Anlasser dreht normal.'],
    frage: 'Was prüfst du zuerst?',
    optionen: ['Tankanzeige', 'Batterie'],
    richtig: 'Tankanzeige',
    erklaerung: '…',
  };
  it('akzeptiert gültigen Content und prüft die Antwort', () => {
    expect(validateDiagnose(raw)).toEqual([]);
    expect(checkDiagnose({ ...raw, key: 'k' } as never, 'Tankanzeige')).toBe(true);
    expect(checkDiagnose({ ...raw, key: 'k' } as never, 'Batterie')).toBe(false);
  });
  it('braucht ein Szenario und gültige Befunde', () => {
    expect(validateDiagnose({ ...raw, szenario: '' }).join()).toMatch(/"szenario"/);
    expect(validateDiagnose({ ...raw, befunde: 'kein Array' }).join()).toMatch(/"befunde"/);
  });
});
