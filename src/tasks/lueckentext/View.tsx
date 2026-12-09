// Darstellung: Satz mit Lücken, darunter eine Wortauswahl.
// Wort antippen = in die erste freie Lücke setzen. Gefüllte Lücke antippen = wieder leeren.
import { useMemo } from 'react';
import { shuffle } from '../../engine/shuffle';
import type { TaskViewProps } from '../types';
import { gapSolutions, parseCloze, type LueckentextAnswer, type LueckentextTask } from './logic';

export function LueckentextView({
  task,
  answer,
  setAnswer,
  locked,
}: TaskViewProps<LueckentextTask, LueckentextAnswer>) {
  const parts = useMemo(() => parseCloze(task.text), [task]);
  const loesungen = useMemo(() => gapSolutions(task.text), [task]);
  const woerter = useMemo(() => shuffle([...loesungen, ...task.ablenker]), [task, loesungen]);
  const filled: LueckentextAnswer = answer ?? loesungen.map(() => null);

  // Ein Wort kann mehrfach in der Auswahl stehen. Für jedes Kärtchen prüfen wir,
  // ob es "verbraucht" ist: das n-te Vorkommen eines Wortes ist verbraucht,
  // wenn das Wort mindestens n-mal in den Lücken steht.
  function isUsed(index: number) {
    const wort = woerter[index];
    const vorkommenBisHier = woerter.slice(0, index + 1).filter((w) => w === wort).length;
    const eingesetzt = filled.filter((f) => f === wort).length;
    return vorkommenBisHier <= eingesetzt;
  }

  function fill(wort: string) {
    const frei = filled.indexOf(null);
    if (frei === -1) return;
    const next = [...filled];
    next[frei] = wort;
    setAnswer(next);
  }
  function clear(nummer: number) {
    const next = [...filled];
    next[nummer] = null;
    setAnswer(next.every((f) => f === null) ? null : next);
  }

  return (
    <div className="task">
      <p className="task-label">Fülle die Lücken</p>
      <p className="cloze-text">
        {parts.map((part, i) => {
          if (part.art === 'text') return <span key={i}>{part.wert}</span>;
          const wert = filled[part.nummer];
          let state = wert ? 'is-filled' : '';
          if (locked) state = wert === part.loesung ? 'is-correct' : 'is-wrong';
          return (
            <button
              key={i}
              className={`gap ${state}`}
              disabled={locked || !wert}
              onClick={() => clear(part.nummer)}
              aria-label={wert ? `Lücke ${part.nummer + 1}: ${wert} – antippen zum Leeren` : `Lücke ${part.nummer + 1}: leer`}
            >
              {wert ?? ' '}
            </button>
          );
        })}
      </p>
      <div className="pool">
        {woerter.map((wort, i) => (
          <button
            key={`${wort}-${i}`}
            className={`choice choice-small ${isUsed(i) ? 'is-used' : ''}`}
            disabled={locked || isUsed(i)}
            onClick={() => fill(wort)}
          >
            {wort}
          </button>
        ))}
      </div>
    </div>
  );
}
