// Liste großer Antwort-Buttons in zufälliger Reihenfolge – genutzt von
// Multiple Choice, Bild benennen und Diagnose.
import { useMemo } from 'react';
import { shuffle } from '../engine/shuffle';

interface ChoiceListProps {
  optionen: string[];
  richtig: string;
  answer: string | null;
  setAnswer: (a: string) => void;
  locked: boolean;
  result: boolean | null;
}

export function ChoiceList({ optionen, richtig, answer, setAnswer, locked, result }: ChoiceListProps) {
  // useMemo: nur einmal mischen, nicht bei jedem Neuzeichnen.
  const gemischt = useMemo(() => shuffle(optionen), [optionen]);
  return (
    <div className="choice-list">
      {gemischt.map((option) => {
        // Nach dem Prüfen: richtige Antwort grün, falsch gewählte rot markieren.
        let state = '';
        if (locked && option === richtig) state = 'is-correct';
        else if (locked && option === answer && result === false) state = 'is-wrong';
        else if (option === answer) state = 'is-selected';
        return (
          <button key={option} className={`choice ${state}`} disabled={locked} onClick={() => setAnswer(option)}>
            {option}
          </button>
        );
      })}
    </div>
  );
}
