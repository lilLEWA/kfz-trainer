import type { TaskTypeDef } from '../types';
import { checkDiagnose, validateDiagnose, type DiagnoseAnswer, type DiagnoseTask } from './logic';
import { DiagnoseView } from './View';

export const diagnose: TaskTypeDef<DiagnoseTask, DiagnoseAnswer> = {
  typ: 'diagnose',
  name: 'Diagnose',
  bewertet: true,
  validate: validateDiagnose,
  isComplete: (_task, answer) => answer !== null,
  check: checkDiagnose,
  feedback: (task, answer, correct) => ({
    loesung: correct ? undefined : task.richtig,
    zusatz: correct ? undefined : task.erklaerungen_falsch?.[answer],
  }),
  View: DiagnoseView,
};
