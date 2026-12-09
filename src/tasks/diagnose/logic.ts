// Aufgabentyp "diagnose": Ein Mini-Szenario aus der Praxis. Ein Symptom wird beschrieben,
// eventuell mit bisherigen Befunden – gefragt ist die wahrscheinlichste Ursache oder
// der sinnvollste nächste Prüfschritt.
//
// Mehrstufige Fälle baut man als mehrere Diagnose-Aufgaben hintereinander mit demselben
// "szenario" und wachsenden "befunde". So bleibt jede Aufgabe für sich verständlich,
// auch wenn sie am Ende der Lektion wiederholt wird.
import type { Task } from '../../content/types';
import { rejectUnknownFields, requireText, requireTextList, validateOptionen } from '../validation';

export interface DiagnoseTask extends Task {
  typ: 'diagnose';
  /** Das Symptom aus Sicht des Fahrers, z. B. „Das Auto quietscht beim Bremsen.“ */
  szenario: string;
  /** Optional: Was schon geprüft/festgestellt wurde. */
  befunde?: string[];
  frage: string;
  optionen: string[];
  richtig: string;
  erklaerung: string;
  erklaerungen_falsch?: Record<string, string>;
}

export type DiagnoseAnswer = string;

export function validateDiagnose(raw: Record<string, unknown>): string[] {
  const errors: string[] = [];
  rejectUnknownFields(raw, ['szenario', 'befunde', 'frage', 'optionen', 'richtig', 'erklaerung', 'erklaerungen_falsch'], errors);
  requireText(raw, 'szenario', errors);
  requireText(raw, 'frage', errors);
  requireText(raw, 'erklaerung', errors);
  if (raw.befunde !== undefined) requireTextList(raw, 'befunde', errors, 1, 5);
  validateOptionen(raw, errors);
  return errors;
}

export function checkDiagnose(task: DiagnoseTask, answer: DiagnoseAnswer): boolean {
  return answer === task.richtig;
}
