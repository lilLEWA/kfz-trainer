// ---------------------------------------------------------------------------
// Lernpfad: Kapitel → Units → Lektionen als Kette von runden Knoten.
// Antippen eines Knotens öffnet ein Fenster mit "Starten".
// ---------------------------------------------------------------------------
import { useEffect, useMemo, useRef, useState, type Ref } from 'react';
import { BackupReminder } from '../components/BackupReminder';
import { BottomNav } from '../components/BottomNav';
import { BottomSheet } from '../components/BottomSheet';
import { ContentProblems } from '../components/ContentProblems';
import { StatsBar } from '../components/StatsBar';
import { StatusBadge } from '../components/StatusBadge';
import { allLessons, course } from '../content';
import type { Lesson, Unit } from '../content/types';
import { nodeStatuses, type NodeStatus } from '../engine/unlock';
import { navigate } from '../router';
import { useProgress } from '../storage/ProgressContext';
import { getTaskType } from '../tasks/registry';

/** Seitliche Verschiebung der Knoten in px – ergibt den typischen Schlangenlinien-Pfad. */
const ZICKZACK = [0, 44, 66, 44, 0, -44, -66, -44];

type Auswahl = { art: 'lektion'; lesson: Lesson; unit: Unit; nummer: number } | { art: 'unit'; unit: Unit };

export function PathScreen() {
  const { progress } = useProgress();
  const [auswahl, setAuswahl] = useState<Auswahl | null>(null);
  const currentRef = useRef<HTMLButtonElement>(null);

  const status = useMemo(
    () => nodeStatuses(allLessons, (key) => progress.lessons[key]?.passed ?? false, progress.settings.unlockAll),
    [progress],
  );
  // Der erste noch nicht erledigte Knoten wird hervorgehoben ("hier geht's weiter").
  const naechster = allLessons.find((l) => status[l.key] === 'aktuell')?.key;

  // Beim Öffnen zum aktuellen Knoten scrollen
  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  return (
    <div className="screen with-nav">
      <StatsBar />
      <main className="path">
        <ContentProblems />
        <BackupReminder />
        {course.kapitel.map((kapitel, kIndex) => (
          <section key={kapitel.key} className="chapter">
            <h2 className="chapter-title">
              <span className="chapter-number">Kapitel {kIndex + 1}</span>
              {kapitel.titel}
            </h2>

            {kapitel.units.map((unit, uIndex) => (
              <div key={unit.key} className="unit">
                <button className="unit-banner" onClick={() => setAuswahl({ art: 'unit', unit })}>
                  <span className="unit-number">Unit {uIndex + 1}</span>
                  <span className="unit-title">{unit.titel}</span>
                  <span className="unit-info" aria-label="Infos und Quellen zur Unit">
                    ⓘ
                  </span>
                </button>

                <div className="nodes">
                  {[...unit.lektionen, unit.test].map((lesson, i) => (
                    <PathNode
                      key={lesson.key}
                      lesson={lesson}
                      status={status[lesson.key]}
                      hervorheben={lesson.key === naechster}
                      offset={ZICKZACK[i % ZICKZACK.length]}
                      buttonRef={lesson.key === naechster ? currentRef : undefined}
                      onClick={() => setAuswahl({ art: 'lektion', lesson, unit, nummer: i + 1 })}
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
        <p className="path-end">Weitere Kapitel folgen.</p>
      </main>
      <BottomNav aktiv="pfad" />

      {auswahl?.art === 'lektion' && (
        <LessonSheet
          {...auswahl}
          status={status[auswahl.lesson.key]}
          onClose={() => setAuswahl(null)}
        />
      )}
      {auswahl?.art === 'unit' && <UnitSheet unit={auswahl.unit} onClose={() => setAuswahl(null)} />}
    </div>
  );
}

interface PathNodeProps {
  lesson: Lesson;
  status: NodeStatus;
  hervorheben: boolean;
  offset: number;
  buttonRef?: Ref<HTMLButtonElement>;
  onClick: () => void;
}

function PathNode({ lesson, status, hervorheben, offset, buttonRef, onClick }: PathNodeProps) {
  let icon = '★';
  if (lesson.kind === 'test') icon = '🏆';
  else if (status === 'erledigt') icon = '✓';
  else if (status === 'gesperrt') icon = '🔒';

  return (
    <div className="node-wrap" style={{ transform: `translateX(${offset}px)` }}>
      <button
        ref={buttonRef}
        className={`node node-${status} ${lesson.kind === 'test' ? 'node-test' : ''} ${hervorheben ? 'is-next' : ''}`}
        onClick={onClick}
        aria-label={`${lesson.titel} (${status})`}
      >
        <span aria-hidden="true">{icon}</span>
      </button>
      <span className="node-label">{lesson.titel}</span>
    </div>
  );
}

function LessonSheet({
  lesson,
  unit,
  nummer,
  status,
  onClose,
}: {
  lesson: Lesson;
  unit: Unit;
  nummer: number;
  status: NodeStatus;
  onClose: () => void;
}) {
  const { progress } = useProgress();
  const record = progress.lessons[lesson.key];
  const anzahl = lesson.aufgaben.filter((a) => getTaskType(a.typ)?.bewertet).length;
  const gesamt = unit.lektionen.length;

  return (
    <BottomSheet onClose={onClose}>
      <p className="sheet-kicker">
        {lesson.kind === 'test' ? `Abschlusstest · ${unit.titel}` : `Lektion ${nummer} von ${gesamt} · ${unit.titel}`}
      </p>
      <h2 className="sheet-title">{lesson.titel}</h2>
      <p className="sheet-meta">
        {anzahl} Aufgaben
        {lesson.kind === 'test' && ` · Bestanden ab ${Math.round(lesson.bestehensgrenze * 100)} %`}
        {record && ` · Bestes Ergebnis ${Math.round(record.bestScore * 100)} %`} <StatusBadge status={lesson.status} />
      </p>

      {status === 'gesperrt' ? (
        <p className="sheet-text">
          🔒 Schließe zuerst die vorherigen Schritte im Lernpfad ab.
        </p>
      ) : (
        <button className="button button-primary" onClick={() => navigate({ seite: 'lektion', key: lesson.key })}>
          {status === 'erledigt' ? 'Wiederholen' : lesson.kind === 'test' ? 'Test starten' : 'Starten'}
        </button>
      )}
    </BottomSheet>
  );
}

function UnitSheet({ unit, onClose }: { unit: Unit; onClose: () => void }) {
  return (
    <BottomSheet onClose={onClose}>
      <p className="sheet-kicker">Unit</p>
      <h2 className="sheet-title">{unit.titel}</h2>
      {unit.beschreibung && <p className="sheet-text">{unit.beschreibung}</p>}
      <h3 className="sheet-subtitle">Grundlage der Inhalte</h3>
      <p className="sheet-text small">{unit.quellen}</p>
      {unit.gegenpruefen.length > 0 && (
        <>
          <h3 className="sheet-subtitle">Gezielt gegenprüfen</h3>
          <ul className="sheet-list small">
            {unit.gegenpruefen.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </>
      )}
      <button className="button" onClick={onClose}>
        Schließen
      </button>
    </BottomSheet>
  );
}
