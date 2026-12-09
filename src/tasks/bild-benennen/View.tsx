// Darstellung: Zeichnung mit einem orange markierten Bauteil, darunter Antwortmöglichkeiten.
import { ChoiceList } from '../../components/ChoiceList';
import { Schema, type TeilZustand } from '../../components/Schema';
import type { TaskViewProps } from '../types';
import { STANDARD_FRAGE, type BildBenennenAnswer, type BildBenennenTask } from './logic';

export function BildBenennenView({
  task,
  answer,
  setAnswer,
  locked,
  result,
}: TaskViewProps<BildBenennenTask, BildBenennenAnswer>) {
  let z: TeilZustand = 'markiert';
  if (locked) z = result ? 'richtig' : 'falsch';

  return (
    <div className="task">
      <p className="task-label">Benenne das Bauteil</p>
      <h2 className="task-question">{task.frage ?? STANDARD_FRAGE}</h2>
      <Schema
        svg={task._svg ?? ''}
        beschriftet={locked}
        zustand={{ [task.markiert]: z }}
        label="Schemazeichnung mit einem markierten Bauteil"
      />
      <ChoiceList
        optionen={task.optionen}
        richtig={task.richtig}
        answer={answer}
        setAnswer={setAnswer}
        locked={locked}
        result={result}
      />
    </div>
  );
}
