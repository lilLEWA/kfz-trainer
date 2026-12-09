import type { TaskTypeDef } from '../types';
import { checkBildAntippen, validateBildAntippen, type BildAntippenAnswer, type BildAntippenTask } from './logic';
import { BildAntippenView } from './View';

export const bildAntippen: TaskTypeDef<BildAntippenTask, BildAntippenAnswer> = {
  typ: 'bild_antippen',
  name: 'Bild antippen',
  bewertet: true,
  validate: validateBildAntippen,
  isComplete: (_task, answer) => answer !== null,
  check: checkBildAntippen,
  feedback: (task, answer, correct) => {
    if (correct) return {};
    const name = (id: string) => task._teile?.[id] ?? id;
    return {
      loesung: name(task.richtig),
      zusatz: task.erklaerungen_falsch?.[answer] ?? `Du hast „${name(answer)}“ angetippt.`,
    };
  },
  View: BildAntippenView,
};
