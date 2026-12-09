import type { TaskTypeDef } from '../types';
import {
  checkReihenfolge,
  isReihenfolgeComplete,
  validateReihenfolge,
  type ReihenfolgeAnswer,
  type ReihenfolgeTask,
} from './logic';
import { ReihenfolgeView } from './View';

export const reihenfolge: TaskTypeDef<ReihenfolgeTask, ReihenfolgeAnswer> = {
  typ: 'reihenfolge',
  name: 'Reihenfolge',
  bewertet: true,
  validate: validateReihenfolge,
  isComplete: isReihenfolgeComplete,
  check: checkReihenfolge,
  feedback: (task, _answer, correct) => ({
    loesung: correct ? undefined : task.schritte.map((s, i) => `${i + 1}. ${s}`),
  }),
  View: ReihenfolgeView,
};
