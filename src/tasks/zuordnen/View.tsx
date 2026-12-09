// Darstellung: zwei Spalten. Erst links (oder rechts) antippen, dann das Gegenstück.
// Richtige Paare werden grün und ausgegraut, falsche blinken kurz rot.
import { useMemo, useState } from 'react';
import { shuffle } from '../../engine/shuffle';
import type { TaskViewProps } from '../types';
import { isPair, type ZuordnenAnswer, type ZuordnenTask } from './logic';

type Side = 'links' | 'rechts';
interface Selection {
  side: Side;
  text: string;
}

export function ZuordnenView({ task, answer, setAnswer, locked }: TaskViewProps<ZuordnenTask, ZuordnenAnswer>) {
  const current: ZuordnenAnswer = answer ?? { matched: [], fehlversuche: 0 };
  const linksListe = useMemo(() => shuffle(task.paare.map((p) => p.links)), [task]);
  const rechtsListe = useMemo(() => shuffle(task.paare.map((p) => p.rechts)), [task]);

  const [selected, setSelected] = useState<Selection | null>(null);
  // Kurz rot markierte Begriffe nach einem Fehlversuch
  const [wrong, setWrong] = useState<Selection[]>([]);

  // Die rechten Begriffe, die schon einem linken richtig zugeordnet sind
  const matchedRechts = task.paare.filter((p) => current.matched.includes(p.links)).map((p) => p.rechts);

  function isMatched(side: Side, text: string) {
    return side === 'links' ? current.matched.includes(text) : matchedRechts.includes(text);
  }

  function tap(side: Side, text: string) {
    if (locked || isMatched(side, text)) return;
    // Nichts gewählt oder gleiche Spalte: (neu) auswählen
    if (!selected || selected.side === side) {
      setSelected(selected?.text === text ? null : { side, text });
      return;
    }
    // Zweiter Tipp in der anderen Spalte: Paar prüfen
    const links = side === 'links' ? text : selected.text;
    const rechts = side === 'rechts' ? text : selected.text;
    if (isPair(task, links, rechts)) {
      setAnswer({ ...current, matched: [...current.matched, links] });
    } else {
      setAnswer({ ...current, fehlversuche: current.fehlversuche + 1 });
      const pair = [selected, { side, text }];
      setWrong(pair);
      window.setTimeout(() => setWrong([]), 600);
    }
    setSelected(null);
  }

  function renderColumn(side: Side, list: string[]) {
    return (
      <div className="match-column">
        {list.map((text) => {
          let state = '';
          if (isMatched(side, text)) state = 'is-matched';
          else if (wrong.some((w) => w.side === side && w.text === text)) state = 'is-wrong';
          else if (selected?.side === side && selected.text === text) state = 'is-selected';
          return (
            <button
              key={text}
              className={`choice choice-small ${state}`}
              disabled={locked || isMatched(side, text)}
              onClick={() => tap(side, text)}
            >
              {text}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="task">
      <p className="task-label">Ordne zu</p>
      <h2 className="task-question">{task.frage}</h2>
      <div className="match-grid">
        {renderColumn('links', linksListe)}
        {renderColumn('rechts', rechtsListe)}
      </div>
      {current.fehlversuche > 0 && !locked && (
        <p className="task-hint">Fehlversuche: {current.fehlversuche}</p>
      )}
    </div>
  );
}
