// Aufgabentyp "bild_antippen": Auf einer Schemazeichnung das gesuchte Bauteil antippen.
import type { Task } from '../../content/types';
import type { ValidationContext } from '../types';
import { rejectUnknownFields, requireText } from '../validation';

export interface BildAntippenTask extends Task {
  typ: 'bild_antippen';
  /** Name der Zeichnung in content/bilder/ (ohne .svg) */
  bild: string;
  frage: string;
  /** data-teil-ID des gesuchten Bauteils */
  richtig: string;
  erklaerung: string;
  /** Optional: Erklärung, falls ein bestimmtes falsches Bauteil angetippt wurde (Schlüssel = data-teil-ID) */
  erklaerungen_falsch?: Record<string, string>;
}

/** Die Antwort ist die ID des angetippten Bauteils. */
export type BildAntippenAnswer = string;

export function validateBildAntippen(raw: Record<string, unknown>, ctx: ValidationContext): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['bild', 'frage', 'richtig', 'erklaerung', 'erklaerungen_falsch'], errors);
  requireText(raw, 'bild', errors);
  requireText(raw, 'frage', errors);
  requireText(raw, 'erklaerung', errors);
  const richtig = requireText(raw, 'richtig', errors);
  if (ctx.teile) {
    const ids = Object.keys(ctx.teile);
    if (richtig && !ids.includes(richtig)) {
      errors.push(`"richtig" ("${richtig}") ist kein Bauteil der Zeichnung. Vorhanden: ${ids.join(', ')}.`);
    }
    const falsch = raw.erklaerungen_falsch;
    if (falsch !== undefined) {
      if (typeof falsch !== 'object' || falsch === null || Array.isArray(falsch)) {
        errors.push('"erklaerungen_falsch" muss die Form { "bauteil-id": "Erklärung" } haben.');
      } else {
        for (const id of Object.keys(falsch)) {
          if (!ids.includes(id)) errors.push(`"erklaerungen_falsch" nennt "${id}", das kein Bauteil der Zeichnung ist.`);
          if (id === richtig) errors.push(`"erklaerungen_falsch" enthält das richtige Bauteil "${id}".`);
        }
      }
    }
  }
  return errors;
}

export function checkBildAntippen(task: BildAntippenTask, answer: BildAntippenAnswer): boolean {
  return answer === task.richtig;
}
