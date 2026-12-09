import type { TaskTypeDef } from '../types';
import { validateInfo, type InfoTask } from './logic';
import { InfoView } from './View';

export const info: TaskTypeDef<InfoTask, null> = {
  typ: 'info',
  name: 'Info-Karte',
  bewertet: false,
  validate: validateInfo,
  isComplete: () => true,
  check: () => true,
  feedback: () => ({}),
  View: InfoView,
};
