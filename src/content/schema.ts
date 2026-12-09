// ---------------------------------------------------------------------------
// Schemazeichnungen (SVG) auslesen und prüfen.
//
// Antippbare Bauteile sind in der SVG-Datei Elemente mit zwei Attributen:
//   <g data-teil="kolben" data-name="Kolben"> … </g>
// "data-teil" ist die ID (wird in Aufgaben verwendet), "data-name" der angezeigte Name.
// Beschriftungen stehen in <g class="beschriftung"> und werden nur bei Info-Karten
// und nach dem Prüfen eingeblendet. Details: CONTENT_GUIDE.md, Abschnitt Schemazeichnungen.
//
// Funktioniert ohne Browser (nur Textsuche), damit auch das Prüfskript es nutzen kann.
// ---------------------------------------------------------------------------

export interface SchemaInfo {
  /** Bauteil-ID → angezeigter Name */
  teile: Record<string, string>;
  /** Probleme in der Datei (leer = in Ordnung) */
  probleme: string[];
}

export function parseSchema(svg: string): SchemaInfo {
  const teile: Record<string, string> = {};
  const probleme: string[] = [];

  if (!/<svg[\s>]/.test(svg)) probleme.push('Die Datei enthält kein <svg>-Element.');
  if (!/viewBox=/.test(svg)) probleme.push('Das <svg>-Element braucht ein viewBox-Attribut (für die Größenanpassung).');

  // Sicherheit: Das SVG wird direkt in die Seite eingebettet – daher keine Skripte/Links.
  if (/<script/i.test(svg)) probleme.push('Skripte (<script>) sind in Zeichnungen nicht erlaubt.');
  if (/\son[a-z]+\s*=/i.test(svg)) probleme.push('Ereignis-Attribute wie onclick="…" sind nicht erlaubt.');
  if (/(xlink:)?href\s*=\s*["'](?!#)/i.test(svg)) probleme.push('Verweise auf externe Dateien (href) sind nicht erlaubt.');

  // Jedes Element mit data-teil suchen und den data-name aus demselben Tag lesen
  for (const match of svg.matchAll(/<[a-z]+\b[^>]*\bdata-teil="([^"]+)"[^>]*>/gi)) {
    const tag = match[0];
    const id = match[1];
    const name = /\bdata-name="([^"]+)"/.exec(tag)?.[1];
    if (!name) probleme.push(`Bauteil "${id}" hat kein data-name="…".`);
    if (id in teile) probleme.push(`Bauteil "${id}" kommt doppelt vor.`);
    teile[id] = name ?? id;
  }
  if (Object.keys(teile).length === 0) probleme.push('Keine antippbaren Bauteile (data-teil="…") gefunden.');

  return { teile, probleme };
}
