// Aufgabentyp "lueckentext": Ein Satz mit Lücken, die man aus einer Wortauswahl füllt.
// Lücken werden im Text mit doppelten geschweiften Klammern markiert:
//   "Der Ottomotor hat eine {{Zündkerze}}, der Diesel nicht."
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText, requireTextList } from '../validation';

export interface LueckentextTask extends Task {
  typ: 'lueckentext';
  text: string;
  /** Falsche Wörter, die zusätzlich zur Auswahl stehen. */
  ablenker: string[];
  erklaerung: string;
}

/** Pro Lücke das eingesetzte Wort (oder null, wenn noch leer). */
export type LueckentextAnswer = (string | null)[];

export type ClozePart = { art: 'text'; wert: string } | { art: 'luecke'; nummer: number; loesung: string };

/** Zerlegt den Text in normale Textstücke und Lücken. */
export function parseCloze(text: string): ClozePart[] {
  const parts: ClozePart[] = [];
  const regex = /\{\{(.+?)\}\}/g;
  let last = 0;
  let nummer = 0;
  for (const match of text.matchAll(regex)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ art: 'text', wert: text.slice(last, start) });
    parts.push({ art: 'luecke', nummer: nummer++, loesung: match[1].trim() });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ art: 'text', wert: text.slice(last) });
  return parts;
}

/** Nur die Lösungswörter, in Reihenfolge der Lücken. */
export function gapSolutions(text: string): string[] {
  return parseCloze(text).flatMap((p) => (p.art === 'luecke' ? [p.loesung] : []));
}

export function validateLueckentext(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['text', 'ablenker', 'erklaerung'], errors);
  const text = requireText(raw, 'text', errors);
  requireText(raw, 'erklaerung', errors);
  const ablenker = requireTextList(raw, 'ablenker', errors, 1, 5);
  if (text) {
    const loesungen = gapSolutions(text);
    if (loesungen.length === 0) errors.push('Der Text enthält keine Lücke. Lücken so markieren: {{Wort}}');
    if (loesungen.length > 4) errors.push(`Höchstens 4 Lücken pro Aufgabe (hat ${loesungen.length}).`);
    // Nach dem Entfernen aller korrekten Lücken dürfen keine Klammern übrig bleiben.
    const rest = text.replace(/\{\{(.+?)\}\}/g, '');
    if (rest.includes('{{') || rest.includes('}}')) {
      errors.push('Eine Lücke ist nicht richtig geschlossen. Form: {{Wort}}');
    }
    for (const a of ablenker ?? []) {
      if (loesungen.includes(a)) errors.push(`Ablenker "${a}" ist zugleich eine Lösung.`);
    }
  }
  return errors;
}

export function isLueckentextComplete(task: LueckentextTask, answer: LueckentextAnswer | null): boolean {
  return answer !== null && answer.length === gapSolutions(task.text).length && answer.every((a) => a !== null);
}

export function checkLueckentext(task: LueckentextTask, answer: LueckentextAnswer): boolean {
  const loesungen = gapSolutions(task.text);
  return answer.length === loesungen.length && loesungen.every((l, i) => answer[i] === l);
}

/** Der Satz mit eingesetzten Lösungen, fürs Feedback. */
export function solvedText(text: string): string {
  return parseCloze(text)
    .map((p) => (p.art === 'text' ? p.wert : p.loesung))
    .join('');
}
