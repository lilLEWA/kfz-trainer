import type { TaskTypeDef } from '../types';
import {
  checkRichtigFalsch,
  validateRichtigFalsch,
  type RichtigFalschAnswer,
  type RichtigFalschTask,
} from './logic';
import { RichtigFalschView } from './View';

export const richtigFalsch: TaskTypeDef<RichtigFalschTask, RichtigFalschAnswer> = {
  typ: 'richtig_falsch',
  name: 'Richtig / Falsch',
  bewertet: true,
  validate: validateRichtigFalsch,
  isComplete: (_task, answer) => answer !== null,
  check: checkRichtigFalsch,
  feedback: (task, _answer, correct) => ({
    loesung: correct ? undefined : task.richtig ? 'Die Aussage ist richtig.' : 'Die Aussage ist falsch.',
  }),
  View: RichtigFalschView,
};
