// ---------------------------------------------------------------------------
// Kurze Töne für richtig / falsch / Lektion geschafft.
// Die Töne werden live mit der Web-Audio-Schnittstelle erzeugt (keine Audiodateien):
// Ein Oszillator erzeugt eine Schwingung, eine Hüllkurve blendet sie weich ein und aus.
// ---------------------------------------------------------------------------

export type Klang = 'richtig' | 'falsch' | 'fertig';

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    // Browser (v. a. iPhone) erlauben Ton erst nach einer Berührung – dann "aufwecken"
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/**
 * Beim ersten Antippen der Seite aufrufen: schaltet den Ton frei, damit auch
 * später automatisch ausgelöste Töne (z. B. beim Zuordnen) funktionieren.
 */
export function unlockAudio() {
  audio();
}

/** Ein einzelner Ton: Frequenz in Hz, Start und Dauer in Sekunden ab jetzt. */
function ton(c: AudioContext, frequenz: number, start: number, dauer: number, form: OscillatorType, lautstaerke: number) {
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = form;
  osc.frequency.setValueAtTime(frequenz, t0);
  // Hüllkurve: schnell rein, weich raus – verhindert Knacken
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(lautstaerke, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dauer);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dauer + 0.02);
}

export function playSound(klang: Klang, aktiviert: boolean) {
  if (!aktiviert) return;
  const c = audio();
  if (!c) return;
  switch (klang) {
    case 'richtig': // zwei aufsteigende, helle Töne
      ton(c, 660, 0, 0.12, 'sine', 0.18);
      ton(c, 990, 0.09, 0.18, 'sine', 0.16);
      break;
    case 'falsch': // tiefer, gedämpfter Doppelton – bewusst nicht schrill
      ton(c, 220, 0, 0.16, 'triangle', 0.2);
      ton(c, 185, 0.12, 0.22, 'triangle', 0.18);
      break;
    case 'fertig': // kleiner Dur-Akkord nacheinander (C – E – G – C)
      [523, 659, 784, 1047].forEach((f, i) => ton(c, f, i * 0.1, 0.3, 'sine', 0.14));
      break;
  }
}
