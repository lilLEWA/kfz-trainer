import type { TaskTypeDef } from '../types';
import { checkAuswahl, validateAuswahl, type AuswahlAnswer, type AuswahlTask } from './logic';
import { AuswahlView } from './View';

export const auswahl: TaskTypeDef<AuswahlTask, AuswahlAnswer> = {
  typ: 'auswahl',
  name: 'Multiple Choice',
  bewertet: true,
  validate: validateAuswahl,
  isComplete: (_task, answer) => answer !== null,
  check: checkAuswahl,
  feedback: (task, answer, correct) => ({
    loesung: correct ? undefined : task.richtig,
    zusatz: correct ? undefined : task.erklaerungen_falsch?.[answer],
  }),
  View: AuswahlView,
};
