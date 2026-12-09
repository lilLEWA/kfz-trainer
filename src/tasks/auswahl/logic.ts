// Aufgabentyp "auswahl" (Multiple Choice): eine Frage, mehrere Antworten, genau eine richtig.
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText, validateOptionen } from '../validation';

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
  validateOptionen(raw, errors);
  return errors;
}

export function checkAuswahl(task: AuswahlTask, answer: AuswahlAnswer): boolean {
  return answer === task.richtig;
}
