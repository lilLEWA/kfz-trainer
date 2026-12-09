import type { TaskTypeDef } from '../types';
import {
  checkLueckentext,
  isLueckentextComplete,
  solvedText,
  validateLueckentext,
  type LueckentextAnswer,
  type LueckentextTask,
} from './logic';
import { LueckentextView } from './View';

export const lueckentext: TaskTypeDef<LueckentextTask, LueckentextAnswer> = {
  typ: 'lueckentext',
  name: 'Lückentext',
  bewertet: true,
  validate: validateLueckentext,
  isComplete: isLueckentextComplete,
  check: checkLueckentext,
  feedback: (task, _answer, correct) => ({
    loesung: correct ? undefined : solvedText(task.text),
  }),
  View: LueckentextView,
};
