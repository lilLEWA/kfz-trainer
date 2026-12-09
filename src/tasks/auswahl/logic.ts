// Aufgabentyp "auswahl" (Multiple Choice): eine Frage, mehrere Antworten, genau eine richtig.
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText, requireTextList, requireUnique } from '../validation';

export interface AuswahlTask extends Task {
  typ: 'auswahl';
  frage: string;
  optionen: string[];
  /** Muss wortgleich einer der Optionen entsprechen. */
  richtig: string;
  erklaerung: string;
  /** Optional: Erklärung pro falscher Option, warum sie falsch ist. */
  erklaerungen_falsch?: Record<string, string>;
}

/** Die Antwort ist der Text der gewählten Option. */
export type AuswahlAnswer = string;

export function validateAuswahl(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['frage', 'optionen', 'richtig', 'erklaerung', 'erklaerungen_falsch'], errors);
  requireText(raw, 'frage', errors);
  requireText(raw, 'erklaerung', errors);
  const optionen = requireTextList(raw, 'optionen', errors, 2, 6);
  const richtig = requireText(raw, 'richtig', errors);
  if (optionen) requireUnique(optionen, 'optionen', errors);
  if (optionen && richtig && !optionen.includes(richtig)) {
    errors.push(`"richtig" ("${richtig}") steht nicht wortgleich in "optionen".`);
  }
  const falsch = raw.erklaerungen_falsch;
  if (falsch !== undefined) {
    if (typeof falsch !== 'object' || falsch === null || Array.isArray(falsch)) {
      errors.push('"erklaerungen_falsch" muss die Form { "Option": "Erklärung" } haben.');
    } else {
      for (const [option, text] of Object.entries(falsch)) {
        if (typeof text !== 'string') errors.push(`"erklaerungen_falsch" → "${option}" muss ein Text sein.`);
        if (optionen && !optionen.includes(option)) {
          errors.push(`"erklaerungen_falsch" nennt "${option}", das aber nicht in "optionen" steht.`);
        }
        if (option === richtig) errors.push(`"erklaerungen_falsch" enthält die richtige Antwort "${option}".`);
      }
    }
  }
  return errors;
}

export function checkAuswahl(task: AuswahlTask, answer: AuswahlAnswer): boolean {
  return answer === task.richtig;
}
