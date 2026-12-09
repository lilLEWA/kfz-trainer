// ---------------------------------------------------------------------------
// Verzeichnis aller Aufgabentypen.
// Neuen Typ hinzufügen: Ordner unter src/tasks/ anlegen (logic.ts, View.tsx,
// index.ts – am besten einen bestehenden kopieren) und hier eine Zeile ergänzen.
// ---------------------------------------------------------------------------
import { auswahl } from './auswahl';
import { bildAntippen } from './bild-antippen';
import { bildBenennen } from './bild-benennen';
import { diagnose } from './diagnose';
import { info } from './info';
import { lueckentext } from './lueckentext';
import { reihenfolge } from './reihenfolge';
import { richtigFalsch } from './richtig-falsch';
import type { TaskTypeDef } from './types';
import { zuordnen } from './zuordnen';

// "any" ist hier nötig, weil jeder Typ andere Aufgaben- und Antwortformen hat.
const alle: TaskTypeDef<any, any>[] = [
  info,
  auswahl,
  richtigFalsch,
  zuordnen,
  reihenfolge,
  lueckentext,
  bildAntippen,
  bildBenennen,
  diagnose,
];

export const taskTypes: Record<string, TaskTypeDef<any, any>> = Object.fromEntries(alle.map((t) => [t.typ, t]));

export function getTaskType(typ: string) {
  return taskTypes[typ];
}
