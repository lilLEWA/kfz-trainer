import type { TaskTypeDef } from '../types';
import {
  checkZuordnen,
  isZuordnenComplete,
  validateZuordnen,
  type ZuordnenAnswer,
  type ZuordnenTask,
} from './logic';
import { ZuordnenView } from './View';

export const zuordnen: TaskTypeDef<ZuordnenTask, ZuordnenAnswer> = {
  typ: 'zuordnen',
  name: 'Zuordnen',
  bewertet: true,
  validate: validateZuordnen,
  isComplete: isZuordnenComplete,
  check: checkZuordnen,
  feedback: (task, answer, correct) => ({
    loesung: correct ? undefined : task.paare.map((p) => `${p.links} → ${p.rechts}`),
    zusatz: correct
      ? undefined
      : `Alle Paare gefunden, aber mit ${answer.fehlversuche} Fehlversuch${answer.fehlversuche === 1 ? '' : 'en'}.`,
  }),
  // Sobald alle Paare gefunden sind, wird automatisch geprüft.
  autoCheck: true,
  View: ZuordnenView,
};
