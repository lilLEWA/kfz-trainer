// ---------------------------------------------------------------------------
// Zeigt eine SVG-Schemazeichnung an und macht ihre Bauteile antippbar.
// Bauteile sind Elemente mit data-teil="…" (siehe src/content/schema.ts).
// ---------------------------------------------------------------------------
import { useEffect, useRef } from 'react';

/** Darstellungs-Zustand eines Bauteils (bestimmt die Farbe). */
export type TeilZustand = 'markiert' | 'gewaehlt' | 'richtig' | 'falsch';

interface SchemaProps {
  svg: string;
  /** Beschriftungen (Bauteilnamen) einblenden? */
  beschriftet?: boolean;
  /** Farbe pro Bauteil-ID */
  zustand?: Record<string, TeilZustand>;
  /** Wird aufgerufen, wenn ein Bauteil angetippt wird. Ohne = nur Anzeige. */
  onTap?: (teil: string) => void;
  /** Beschreibung für Screenreader */
  label: string;
}

const ZUSTAENDE: TeilZustand[] = ['markiert', 'gewaehlt', 'richtig', 'falsch'];

export function Schema({ svg, beschriftet = false, zustand = {}, onTap, label }: SchemaProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Nach jedem Zeichnen: CSS-Klassen der Bauteile an den Zustand anpassen.
  // (Das SVG selbst wird nur einmal eingefügt; wir ändern nur Klassen.)
  useEffect(() => {
    const teile = ref.current?.querySelectorAll<SVGElement>('[data-teil]') ?? [];
    teile.forEach((el) => {
      const id = el.dataset.teil!;
      for (const z of ZUSTAENDE) el.classList.toggle(`is-${z}`, zustand[id] === z);
      if (onTap) {
        // Per Tastatur erreichbar machen
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
      } else {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
      }
    });
  });

  /** Findet das angetippte Bauteil (auch wenn ein inneres Element getroffen wurde). */
  function teilVon(target: EventTarget | null): string | undefined {
    const el = (target as Element | null)?.closest?.('[data-teil]') as SVGElement | null;
    return el?.dataset.teil;
  }

  return (
    <div
      ref={ref}
      className={`schema ${beschriftet ? 'mit-beschriftung' : ''} ${onTap ? 'is-interaktiv' : ''}`}
      role="img"
      aria-label={label}
      onClick={(e) => {
        const teil = teilVon(e.target);
        if (teil && onTap) onTap(teil);
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const teil = teilVon(e.target);
        if (teil && onTap) {
          e.preventDefault();
          onTap(teil);
        }
      }}
      // Das SVG stammt aus unserem eigenen Content-Ordner und wird vom Prüfskript
      // auf Skripte und externe Verweise kontrolliert.
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
