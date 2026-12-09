# Content-Guide: Lerninhalte bearbeiten

Alle Lerninhalte liegen im Ordner [`content/`](content/) als **JSON-Dateien**. Du kannst sie
ohne Programmierkenntnisse ändern und ergänzen. Diese Anleitung erklärt das Format.

> **Kurzfassung:** Datei in VS Code öffnen → ändern → speichern → `npm run check-content`
> ausführen → Fehlermeldungen beheben. Läuft `npm run dev`, siehst du die Änderung sofort im Browser.

---

## 1. Ordnerstruktur

```
content/
├─ kurs.json                         ← Liste der Kapitel (Reihenfolge)
├─ bilder/                           ← Schemazeichnungen (SVG), siehe Abschnitt 5
│  └─ motor-schnitt.svg …
└─ k01-grundlagen/                   ← ein Ordner pro Kapitel
   ├─ kapitel.json                   ← Titel + Liste der Units
   ├─ u01-ueberblick/                ← ein Ordner pro Unit
   │  ├─ unit.json                   ← Titel, Quellen, Liste der Lektionen
   │  ├─ l01-baugruppen.json         ← eine Lektion
   │  ├─ l02-antriebsarten.json
   │  └─ test.json                   ← Abschlusstest der Unit (Pflicht, fester Name)
   └─ u02-sicherheit-werkzeug/ …
```

- Ordner- und Dateinamen: nur Kleinbuchstaben, Ziffern und Bindestriche, **keine Umlaute, keine Leerzeichen**.
  Das Präfix (`k01`, `u02`, `l03`) hilft nur der Übersicht. Die Reihenfolge in der App bestimmen die Listen in
  `kurs.json`, `kapitel.json` und `unit.json`.
- Eine Datei, die in keiner Liste steht, wird nicht angezeigt. Das Prüfskript weist dich darauf hin.

## 2. JSON in 60 Sekunden

```json
{
  "text": "Texte stehen in geraden Anführungszeichen",
  "zahl": 0.8,
  "jaNein": true,
  "liste": ["eins", "zwei", "drei"],
  "objekt": { "links": "A", "rechts": "B" }
}
```

Die häufigsten Fehler:

| Fehler | Richtig |
|---|---|
| Komma fehlt zwischen zwei Einträgen | `"a": 1, "b": 2` |
| Komma **nach** dem letzten Eintrag | `["a", "b"]`, nicht `["a", "b",]` |
| Typografische Anführungszeichen als Begrenzung | `"Text"`, nicht `„Text“`. **Im** Text sind „…“ erlaubt. |
| Gerades `"` **im** Text | `„so“` schreiben oder `\"` verwenden |
| `"true"` mit Anführungszeichen | `true` ohne Anführungszeichen |

**Tipp:** Öffne den Projektordner in **VS Code**. Dann markiert der Editor Fehler rot und schlägt beim Tippen
die erlaubten Felder vor (eingerichtet über `content-schema/` und `.vscode/settings.json`).

## 3. Die Dateien im Einzelnen

### kurs.json
```json
{ "titel": "KFZ Trainer", "kapitel": ["k01-grundlagen", "k02-motor"] }
```

### kapitel.json
```json
{
  "titel": "Grundlagen",
  "beschreibung": "Kurzer Satz, worum es geht.",
  "units": ["u01-ueberblick", "u02-sicherheit-werkzeug"]
}
```

### unit.json
```json
{
  "titel": "Das Auto im Überblick",
  "beschreibung": "Worum es in der Unit geht.",
  "quellen": "Auf welchem Wissensstand / welcher Art Quelle die Unit basiert.",
  "gegenpruefen": ["Konkreter Punkt, den man prüfen sollte", "Noch einer"],
  "lektionen": ["l01-baugruppen", "l02-antriebsarten"]
}
```
`quellen` und `gegenpruefen` siehst du in der App, wenn du auf das ⓘ im Unit-Banner tippst.

### Lektion (z. B. l01-baugruppen.json)
```json
{
  "titel": "Die Baugruppen eines Autos",
  "status": "ungeprüft",
  "aufgaben": [ … ]
}
```

### test.json (Abschlusstest)
```json
{
  "titel": "Abschlusstest: Das Auto im Überblick",
  "status": "ungeprüft",
  "bestehensgrenze": 0.8,
  "aufgaben": [ … ]
}
```
- Im Test werden falsche Antworten **nicht** wiederholt, und es gibt keine Herzen.
- Bestanden, wenn der Anteil beim ersten Versuch richtiger Antworten ≥ `bestehensgrenze` ist (0.8 = 80 %).
- Info-Karten gehören nicht in Tests.

## 4. Aufgabentypen

Felder, die **jeder** Typ haben kann:

| Feld | Pflicht? | Bedeutung |
|---|---|---|
| `typ` | ja | Art der Aufgabe (siehe unten) |
| `id` | ja (außer Info) | Kurz und in der Datei eindeutig, z. B. `"a1"`. **Später nicht mehr ändern** – daran hängt dein Lernfortschritt für diese Aufgabe. |
| `sicherheitshinweis` | nein | Erscheint als auffälliger gelber Warnkasten |
| `hinweis_autor` | nein | Notiz für die Prüfung (z. B. Unsicherheit). Nur im **Prüfmodus** sichtbar. |

Texte (`text`, `erklaerung`) dürfen `**fett**` enthalten.

### info – Info-Karte (Wissen vor den Aufgaben)
```json
{
  "typ": "info",
  "titel": "Ottomotor und Dieselmotor",
  "text": "Erster Absatz.\n\nZweiter Absatz mit **fettem** Wort.\nZeile direkt darunter.",
  "sicherheitshinweis": "optional"
}
```
`\n\n` = neuer Absatz, `\n` = neue Zeile. Höchstens 600 Zeichen. Wenn es mehr ist, lieber zwei Karten.

### auswahl – Multiple Choice
```json
{
  "typ": "auswahl",
  "id": "a1",
  "frage": "Wie wird beim Dieselmotor der Kraftstoff entzündet?",
  "optionen": ["Durch die Hitze der verdichteten Luft", "Durch die Zündkerze", "Durch die Glühkerze"],
  "richtig": "Durch die Hitze der verdichteten Luft",
  "erklaerung": "Warum das richtig ist …",
  "erklaerungen_falsch": {
    "Durch die Zündkerze": "Warum genau diese Antwort falsch ist (optional, aber sehr lehrreich)."
  }
}
```
- 2–6 Optionen. `richtig` muss **zeichengenau** einer Option entsprechen.
- Die App mischt die Optionen selbst.

### richtig_falsch
```json
{
  "typ": "richtig_falsch",
  "id": "a2",
  "aussage": "Ein Dieselmotor braucht Zündkerzen.",
  "richtig": false,
  "erklaerung": "…"
}
```

### zuordnen – Begriffe paarweise zuordnen
```json
{
  "typ": "zuordnen",
  "id": "a3",
  "frage": "Welche Aufgabe hat welche Baugruppe?",
  "paare": [
    { "links": "Motor", "rechts": "erzeugt die Antriebskraft" },
    { "links": "Fahrwerk", "rechts": "führt, federt und bremst die Räder" },
    { "links": "Karosserie", "rechts": "trägt alles und schützt die Insassen" }
  ],
  "erklaerung": "…"
}
```
- 3–5 Paare, alle Begriffe je Seite verschieden. Kurz halten (zwei Spalten auf dem Handy!).
- Richtig ist die Aufgabe nur, wenn alle Paare ohne Fehlversuch gefunden wurden.

### reihenfolge – Schritte sortieren
```json
{
  "typ": "reihenfolge",
  "id": "a4",
  "frage": "Bring die Schritte in die richtige Reihenfolge.",
  "schritte": ["Erster Schritt", "Zweiter Schritt", "Dritter Schritt"],
  "erklaerung": "…"
}
```
- 3–7 Schritte, **in der richtigen Reihenfolge eintragen** – die App mischt sie.
- Achte darauf, dass es wirklich nur **eine** richtige Reihenfolge gibt. Notfalls zwei Schritte zusammenfassen.

### lueckentext – Lücken aus einer Wortauswahl füllen
```json
{
  "typ": "lueckentext",
  "id": "a5",
  "text": "Der Ottomotor arbeitet mit {{Fremdzündung}}, der Diesel mit {{Selbstzündung}}.",
  "ablenker": ["Glühkerze", "Einspritzdüse"],
  "erklaerung": "…"
}
```
- Lücken mit `{{Wort}}` markieren, höchstens 4 pro Aufgabe.
- `ablenker` sind 1–5 falsche Wörter, die zusätzlich zur Auswahl stehen. Sie sollten grammatisch passen,
  damit man nicht nur über die Grammatik raten kann.

### bild_antippen – Bauteil auf einer Zeichnung antippen
```json
{
  "typ": "bild_antippen",
  "id": "a6",
  "bild": "motor-schnitt",
  "frage": "Tippe auf die Kurbelwelle.",
  "richtig": "kurbelwelle",
  "erklaerung": "…",
  "erklaerungen_falsch": {
    "pleuel": "Das ist das Pleuel – die Kurbelwelle sitzt darunter."
  }
}
```
- `bild` = Dateiname in `content/bilder/` ohne `.svg`.
- `richtig` und die Schlüssel in `erklaerungen_falsch` sind **Bauteil-IDs** aus der Zeichnung (`data-teil`, siehe Abschnitt 5).
- Vor dem Prüfen zeigt die App keine Namen an (sonst könnte man durch Herumtippen raten). Nach dem Prüfen
  erscheinen alle Beschriftungen.

### bild_benennen – markiertes Bauteil benennen
```json
{
  "typ": "bild_benennen",
  "id": "a7",
  "bild": "motor-schnitt",
  "markiert": "pleuel",
  "frage": "Wie heißt das markierte Bauteil?",
  "optionen": ["Pleuel (Pleuelstange)", "Nockenwelle", "Kurbelwelle"],
  "richtig": "Pleuel (Pleuelstange)",
  "erklaerung": "…"
}
```
- `markiert` ist eine Bauteil-ID, `frage` ist optional (Standard: „Wie heißt das markierte Bauteil?“).
- Sonst wie Multiple Choice, auch `erklaerungen_falsch` geht.

### diagnose – Mini-Szenario aus der Praxis
```json
{
  "typ": "diagnose",
  "id": "a8",
  "szenario": "Beim Startversuch dreht der Anlasser normal, aber der Motor springt nicht an.",
  "befunde": ["Die Tankanzeige steht auf halb voll."],
  "frage": "Was prüfst du als Nächstes?",
  "optionen": ["…", "…", "…"],
  "richtig": "…",
  "erklaerung": "…",
  "erklaerungen_falsch": { "…": "…" }
}
```
- `szenario` = das Symptom aus Fahrersicht. `befunde` (optional, 1–5) = was schon festgestellt wurde.
- Frag nach der **wahrscheinlichsten Ursache** oder dem **sinnvollsten nächsten Prüfschritt** – und erkläre in
  `erklaerung` auch, welche anderen Ursachen möglich sind. Diagnose ist fast nie eindeutig.
- **Mehrstufige Fälle:** mehrere Diagnose-Aufgaben hintereinander mit demselben `szenario` und jeweils mehr `befunde`.
  So bleibt jede Aufgabe für sich verständlich, auch wenn sie am Ende der Lektion wiederholt wird.

### Bild auf einer Info-Karte
Info-Karten können ebenfalls `"bild": "name"` haben. Die Zeichnung wird dann **mit Beschriftung** gezeigt.

## 5. Schemazeichnungen (SVG)

Zeichnungen liegen als `.svg` in `content/bilder/`. Man kann sie mit einem Texteditor bearbeiten oder mit einem
Vektorprogramm wie [Inkscape](https://inkscape.org) (kostenlos) erstellen und danach von Hand nachbearbeiten.

**Regeln:**
1. Das `<svg>`-Element braucht ein `viewBox`-Attribut, z. B. `viewBox="0 0 400 300"`.
2. **Antippbare Bauteile** sind Gruppen (`<g>`) mit zwei Attributen:
   ```xml
   <g data-teil="kolben" data-name="Kolben">
     <rect class="hit" x="40" y="170" width="180" height="70" />  <!-- optional: größere Tippfläche -->
     <rect x="50" y="175" width="160" height="65" />
   </g>
   ```
   `data-teil` = ID (nur Kleinbuchstaben, ohne Umlaute), `data-name` = Name, wie er in der App erscheint.
3. **Beschriftungen** kommen in `<g class="beschriftung"> … </g>`. Sie sind nur auf Info-Karten und nach dem
   Prüfen sichtbar.
4. **Farben** nicht fest eintragen, sondern über Klassen, damit Hell- und Dunkelmodus funktionieren:

   | Klasse | Wirkung |
   |---|---|
   | (keine) | Bauteil-Fläche in Grau, Linien in Textfarbe |
   | `s-dunkel` | dunklere Fläche (z. B. Metallteile) |
   | `s-oel` | Ölfarbe |
   | `s-luft` | hellblau (Luft, Brennraum) |
   | `s-kanal` | Hintergrundfarbe (Aussparungen, Kanäle) |
   | `s-linie` | nur Linie, keine Füllung (z. B. Riemen) |
   | `s-pfeil` | gefüllte Pfeilspitze in Textfarbe |
   | `hit` | unsichtbare, größere Tippfläche für kleine Teile |

5. Verboten (das Prüfskript meldet es): `<script>`, `onclick="…"` und ähnliche Attribute, Verweise auf externe Dateien.
6. **Lieber schematisch und korrekt als detailliert und falsch.** Proportionen dürfen vereinfacht sein, die
   Funktion (z. B. welches Ventil offen ist) muss stimmen.

## 6. Inhaltliche Regeln

1. **Korrektheit vor Menge.** Lieber eine Aufgabe weniger als eine falsche.
2. **Erst erklären, dann fragen.** Jede Aufgabe sollte sich auf eine vorherige Info-Karte (oder frühere Lektion) stützen.
3. **Die Erklärung ist der wichtigste Teil.** Sie sagt, *warum* etwas richtig ist – nicht nur *dass*.
4. **Unsicher? Kein Fakt.** Unsichere Aussagen mit `hinweis_autor` markieren oder weglassen.
5. **Keine fahrzeugspezifischen Werte** (Drehmomente, Füllmengen, Drücke) als allgemeingültig angeben –
   immer auf Betriebsanleitung / Herstellerangaben verweisen.
6. **Sicherheit sichtbar machen:** Bremsen, Airbag, Hochvolt, Arbeiten unter dem Fahrzeug und Kraftstoff bekommen
   einen `sicherheitshinweis`. Hochvolt nur als Theorie, mit dem Hinweis, dass Arbeiten daran nur
   entsprechend qualifizierten Fachkräften erlaubt sind.
7. **Umfang:** 8–12 bewertete Aufgaben pro Lektion (3–5 Minuten). Das Prüfskript gibt sonst einen Hinweis.
8. **Antworten ähnlich lang formulieren.** Ist die richtige Antwort deutlich die längste, errät man sie ohne
   Wissen. Details gehören in die `erklaerung`. Das Prüfskript warnt bei auffälligen Fällen.
9. **Status:** Erst auf `"geprüft"` setzen, wenn **alle** Aussagen der Datei gegengeprüft sind.

## 7. Prüfen

```
npm run check-content
```

Beispielausgabe bei einem Fehler:

```
/content/k01-grundlagen/u01-ueberblick/l01-baugruppen.json
   ✖ Fehler   Aufgabe 2 (id a1, Multiple Choice): "richtig" ("Antriebstrang") steht nicht wortgleich in "optionen".
```

- **Fehler** müssen behoben werden. Die fehlerhafte Aufgabe wird in der App weggelassen, und oben im Lernpfad
  erscheint ein roter Hinweis.
- **Hinweise** sind Empfehlungen (z. B. Lektion zu kurz). Die App funktioniert trotzdem.
- `npm run build` bricht bei Content-Fehlern ab, damit nichts Fehlerhaftes veröffentlicht wird.

## 8. Prüfmodus in der App

Einstellungen → **Prüfmodus**: schaltet alle Lektionen frei und zeigt `hinweis_autor`-Notizen im Feedback.
So kannst du Inhalte gezielt durchgehen, ohne erst alles freispielen zu müssen.
