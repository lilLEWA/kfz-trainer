import type { TaskTypeDef } from '../types';
import { checkBildBenennen, validateBildBenennen, type BildBenennenAnswer, type BildBenennenTask } from './logic';
import { BildBenennenView } from './View';

export const bildBenennen: TaskTypeDef<BildBenennenTask, BildBenennenAnswer> = {
  typ: 'bild_benennen',
  name: 'Bild benennen',
  bewertet: true,
  validate: validateBildBenennen,
  isComplete: (_task, answer) => answer !== null,
  check: checkBildBenennen,
  feedback: (task, answer, correct) => ({
    loesung: correct ? undefined : task.richtig,
    zusatz: correct ? undefined : task.erklaerungen_falsch?.[answer],
  }),
  View: BildBenennenView,
};
