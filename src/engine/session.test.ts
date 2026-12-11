import { describe, expect, it } from 'vitest';
import type { Task } from '../content/types';
import { advance, createSession, currentTask, progress, submitAnswer, summarize, type Session } from './session';

const t = (id: string, typ = 'auswahl'): Task => ({ typ, id, key: `l#${id}` });
const tasks = [t('info', 'info'), t('a1'), t('a2'), t('a3')];

/** Beantwortet die aktuelle Aufgabe und geht weiter. */
function answer(s: Session, correct: boolean) {
  return advance(submitAnswer(s, correct));
}

describe('Lektionsablauf', () => {
  it('läuft alle Bildschirme durch und endet', () => {
    let s = createSession(tasks, { kind: 'lektion', heartsEnabled: false });
    s = advance(s); // Info-Karte: nur weiter
    s = answer(s, true);
    s = answer(s, true);
    s = answer(s, true);
    expect(s.state).toBe('finished');
    expect(summarize(s)).toEqual({ graded: 3, correctFirstTry: 3, score: 1, perfect: true });
  });

  it('stellt falsch beantwortete Aufgaben am Ende erneut', () => {
    let s = createSession(tasks, { kind: 'lektion', heartsEnabled: false });
    s = advance(s);
    s = answer(s, false); // a1 falsch
    s = answer(s, true);
    s = answer(s, true);
    expect(s.state).toBe('answering');
    expect(currentTask(s)?.id).toBe('a1');
    s = answer(s, true); // jetzt richtig
    expect(s.state).toBe('finished');
  });

  it('wiederholt so lange, bis die Aufgabe richtig ist', () => {
    let s = createSession([t('a1')], { kind: 'lektion', heartsEnabled: false });
    s = answer(s, false);
    s = answer(s, false);
    expect(currentTask(s)?.id).toBe('a1');
    s = answer(s, true);
    expect(s.state).toBe('finished');
    expect(s.mistakes).toBe(2);
  });

  it('bewertet nur den ersten Versuch', () => {
    let s = createSession([t('a1'), t('a2')], { kind: 'lektion', heartsEnabled: false });
    s = answer(s, false);
    s = answer(s, true);
    s = answer(s, true); // Wiederholung von a1 richtig
    const sum = summarize(s);
    expect(sum.correctFirstTry).toBe(1);
    expect(sum.score).toBe(0.5);
    expect(sum.perfect).toBe(false);
  });

  it('wiederholt im Abschlusstest nichts', () => {
    let s = createSession([t('a1'), t('a2')], { kind: 'test', heartsEnabled: true });
    expect(s.hearts).toBeNull(); // keine Herzen im Test
    s = answer(s, false);
    s = answer(s, true);
    expect(s.state).toBe('finished');
    expect(summarize(s).score).toBe(0.5);
  });

  it('wiederholt in einer Wiederholungsrunde falsche Aufgaben, ohne Herzen', () => {
    let s = createSession([t('a1'), t('a2')], { kind: 'wiederholung', heartsEnabled: true });
    expect(s.hearts).toBeNull();
    s = answer(s, false);
    s = answer(s, true);
    expect(currentTask(s)?.id).toBe('a1');
    s = answer(s, true);
    expect(s.state).toBe('finished');
  });

  it('beendet die Lektion, wenn die Herzen aufgebraucht sind', () => {
    let s = createSession([t('a1')], { kind: 'lektion', heartsEnabled: true });
    for (let i = 0; i < 4; i++) s = answer(s, false);
    expect(s.hearts).toBe(1);
    s = submitAnswer(s, false);
    expect(s.state).toBe('feedback'); // Erklärung wird noch gezeigt
    s = advance(s);
    expect(s.state).toBe('failed');
  });

  it('ignoriert doppeltes Prüfen', () => {
    let s = createSession([t('a1')], { kind: 'lektion', heartsEnabled: false });
    s = submitAnswer(s, false);
    s = submitAnswer(s, false);
    expect(s.mistakes).toBe(1);
  });

  it('berechnet den Fortschrittsbalken', () => {
    let s = createSession([t('a1'), t('a2')], { kind: 'lektion', heartsEnabled: false });
    expect(progress(s)).toBe(0);
    s = submitAnswer(s, true);
    expect(progress(s)).toBe(0.5);
  });
});
