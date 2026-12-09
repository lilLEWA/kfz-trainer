// Darstellung: Frage + Zeichnung. Antippen wählt ein Bauteil aus (orange),
// nach dem Prüfen wird das richtige grün, ein falsches rot, und die Beschriftungen erscheinen.
// Namen werden vor dem Prüfen bewusst NICHT angezeigt – sonst könnte man durch Herumtippen raten.
import { Schema, type TeilZustand } from '../../components/Schema';
import type { TaskViewProps } from '../types';
import type { BildAntippenAnswer, BildAntippenTask } from './logic';

export function BildAntippenView({
  task,
  answer,
  setAnswer,
  locked,
}: TaskViewProps<BildAntippenTask, BildAntippenAnswer>) {
  const zustand: Record<string, TeilZustand> = {};
  if (locked) {
    zustand[task.richtig] = 'richtig';
    if (answer && answer !== task.richtig) zustand[answer] = 'falsch';
  } else if (answer) {
    zustand[answer] = 'gewaehlt';
  }

  return (
    <div className="task">
      <p className="task-label">Tippe auf das Bauteil</p>
      <h2 className="task-question">{task.frage}</h2>
      <Schema
        svg={task._svg ?? ''}
        beschriftet={locked}
        zustand={zustand}
        onTap={locked ? undefined : (teil) => setAnswer(teil)}
        label="Schemazeichnung – tippe auf das gesuchte Bauteil"
      />
      {!locked && <p className="task-hint">{answer ? 'Ausgewählt – jetzt prüfen.' : 'Noch nichts ausgewählt.'}</p>}
    </div>
  );
}
