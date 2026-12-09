// Darstellung: Oben die eigene Reihenfolge (nummeriert), unten die noch offenen Schritte.
// Antippen unten = ans Ende der Liste anhängen. Antippen oben = wieder herausnehmen.
// (Antippen statt Ziehen, weil Drag & Drop auf dem iPhone fummelig ist.)
import { useMemo } from 'react';
import { shuffle } from '../../engine/shuffle';
import type { TaskViewProps } from '../types';
import type { ReihenfolgeAnswer, ReihenfolgeTask } from './logic';

export function ReihenfolgeView({
  task,
  answer,
  setAnswer,
  locked,
}: TaskViewProps<ReihenfolgeTask, ReihenfolgeAnswer>) {
  const gemischt = useMemo(() => shuffle(task.schritte), [task]);
  const gewaehlt = answer ?? [];
  const offen = gemischt.filter((s) => !gewaehlt.includes(s));

  function add(schritt: string) {
    setAnswer([...gewaehlt, schritt]);
  }
  function remove(schritt: string) {
    const rest = gewaehlt.filter((s) => s !== schritt);
    setAnswer(rest.length ? rest : null);
  }

  return (
    <div className="task">
      <p className="task-label">Bring in die richtige Reihenfolge</p>
      <h2 className="task-question">{task.frage}</h2>

      <ol className="order-list">
        {gewaehlt.map((schritt, i) => {
          // Nach dem Prüfen: jede Position einzeln grün/rot markieren
          const state = locked ? (task.schritte[i] === schritt ? 'is-correct' : 'is-wrong') : 'is-selected';
          return (
            <li key={schritt}>
              <button className={`choice choice-small ${state}`} disabled={locked} onClick={() => remove(schritt)}>
                <span className="order-number">{i + 1}.</span> {schritt}
              </button>
            </li>
          );
        })}
        {/* Leere Platzhalter zeigen, wie viele Schritte noch fehlen */}
        {offen.map((s) => (
          <li key={`leer-${s}`} className="order-placeholder" aria-hidden="true" />
        ))}
      </ol>

      {offen.length > 0 && (
        <div className="pool">
          {offen.map((schritt) => (
            <button key={schritt} className="choice choice-small" disabled={locked} onClick={() => add(schritt)}>
              {schritt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
