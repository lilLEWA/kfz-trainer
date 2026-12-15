# KFZ Trainer

Eine Lern-App für Kfz-Technik nach dem Duolingo-Prinzip: kurze Lektionen, ein Lernpfad, XP, Streak und
sofortiges Feedback mit Erklärung. Für technisch Interessierte ohne Ausbildung, die verstehen wollen,
wie ein Auto funktioniert, und einfache Wartung selbst machen möchten.

Kein Login, keine Werbung, kein Server – der Fortschritt bleibt auf deinem Gerät.

> ⚠️ Alle Inhalte sind als **„ungeprüft“** markiert, bis sie fachlich gegengeprüft wurden. Für dein Auto gelten
> immer die Angaben des Herstellers (Betriebsanleitung).

## Stand

**Phase 4 von 5 fertig.** Die App ist als Offline-App aufs iPhone installierbar
(Anleitung: **[VEROEFFENTLICHEN.md](VEROEFFENTLICHEN.md)**), hat abschaltbare Töne und Animationen. Lern-Loop mit Lernpfad, XP, Streak, Tagesziel und optionalen Herzen.
8 Aufgabentypen plus Info-Karten: Multiple Choice, Richtig/Falsch, Zuordnen, Reihenfolge, Lückentext,
Bauteil antippen, Bauteil benennen (beide auf SVG-Schemazeichnungen) und Diagnose-Szenarien.
Dazu: Wiederholungsmodus nach dem Leitner-System, Statistikseite und Sicherung des Fortschritts als Datei.

Inhalt: Kapitel 1 „Grundlagen“, 2 „Motor“, 3 „Schmierung & Kühlung“, 4 „Kraftstoff, Einspritzung &
Zündung“ und 5 „Abgasanlage“ (je 3 Units): 43 Lektionen und 15 Abschlusstests mit insgesamt
648 Aufgaben bzw. Karten, alle noch „ungeprüft“.

| Phase | Inhalt | Status |
|---|---|---|
| 1 | Grundgerüst, Lektions-Engine, Lernpfad, XP/Streak, Kapitel 1 | ✅ |
| 2 | Bild-Aufgaben (SVG), Diagnose-Szenarien, Elektrik-Grundlagen, Kapitel 2 Motor | ✅ |
| 3 | Wiederholungsmodus (Leitner), Statistik, Export/Import | ✅ |
| 4 | PWA/Offline, iPhone-Installation, Feinschliff, Töne | ✅ |
| 5 | Weitere Kapitel, einzeln zur Prüfung | 🔄 Kapitel 3 bis 5 fertig |

## Starten

Voraussetzung: [Node.js](https://nodejs.org) (Version 20 oder neuer).

```powershell
npm install        # einmalig: Abhängigkeiten installieren
npm run dev        # App starten → Adresse im Terminal öffnen (meist http://localhost:5173)
```

### Auf dem iPhone testen (im selben WLAN)

```powershell
npm run handy
```

Im Terminal erscheint eine Zeile `Network: http://192.168.x.x:5173/`. Diese Adresse in Safari auf dem iPhone
öffnen. Fragt Windows nach der Firewall, für **private Netzwerke** erlauben.

Im Entwicklungsmodus ist die Offline-Funktion absichtlich aus, damit du Änderungen sofort siehst.
Die echte App mit Offline-Funktion testest du mit `npm run app` (baut die App und startet sie auf Port 4173).
Fürs dauerhafte Installieren auf dem iPhone braucht es eine HTTPS-Adresse, siehe
**[VEROEFFENTLICHEN.md](VEROEFFENTLICHEN.md)**.

## Alle Befehle

| Befehl | Was er tut |
|---|---|
| `npm run dev` | Entwicklungsserver mit automatischem Neuladen |
| `npm run handy` | wie `dev`, aber auch im WLAN erreichbar (fürs Handy) |
| `npm test` | Unit-Tests (Vitest) einmal ausführen |
| `npm run test:watch` | Tests bei jeder Änderung neu ausführen |
| `npm run check-content` | Lerninhalte auf Fehler prüfen |
| `npm run typecheck` | TypeScript-Prüfung |
| `npm run build` | Content prüfen + fertige App nach `dist/` bauen |
| `npm run preview` | gebaute App lokal ansehen |
| `npm run app` | bauen + gebaute App starten, auch im WLAN (mit Offline-Funktion) |
| `npm run icons` | App-Icons aus `public/icon.svg` neu erzeugen (nur nach Änderung am Icon) |

## Inhalte bearbeiten

Alle Lerninhalte liegen als JSON im Ordner [`content/`](content/). Das Format mit Beispielen steht in der
**[CONTENT_GUIDE.md](CONTENT_GUIDE.md)**.

## Projektaufbau

```
content/            Lerninhalte (JSON) – ohne Programmieren bearbeitbar
content/bilder/     Schemazeichnungen (SVG) mit antippbaren Bauteilen
content-schema/     Format-Beschreibung für VS Code (Vorschläge + Fehlermarkierung)
public/             Icons und Manifest der installierbaren App
scripts/            Prüfskript, Icon-Erzeugung, Vorlage für den Service Worker (Offline)
.github/workflows/  automatische Veröffentlichung auf GitHub Pages
src/
  content/          lädt und prüft den Content (build.ts wird auch vom Prüfskript genutzt)
  engine/           reine Logik mit Tests: Lektionsablauf, XP, Streak, Freischalten, Leitner
  tasks/            ein Ordner pro Aufgabentyp (logic.ts + View.tsx) und registry.ts
  storage/          Fortschritt in localStorage (mit Umwandlung alter Stände), Sicherung als Datei
  screens/          Lernpfad, Lektion, Wiederholen, Statistik, Einstellungen
  components/       wiederverwendbare Bausteine (u. a. Schema.tsx für die Zeichnungen)
  styles/           Gestaltung (eine CSS-Datei, hell/dunkel automatisch)
```

**Neuen Aufgabentyp hinzufügen:** einen Ordner in `src/tasks/` kopieren (z. B. `richtig-falsch`),
anpassen und in `src/tasks/registry.ts` eintragen. Prüfung des Contents, Antwortprüfung und Anzeige
stecken dann alle im neuen Ordner.

## Technik

React 19 + TypeScript + Vite, Tests mit Vitest. Keine weiteren Laufzeit-Bibliotheken.
Navigation über `#`-Adressen, damit die App ohne Server-Konfiguration auf GitHub Pages läuft.

**Offline:** Beim Bauen erzeugt ein kleines Vite-Plugin (`vite.config.ts`) aus `scripts/sw-template.js` den
Service Worker `dist/sw.js` mit der Liste aller Dateien. Er speichert die App beim ersten Öffnen komplett.
Bei einer neuen Version zeigt die App „Neue Version installiert – Neu laden“.

**Töne** werden live mit der Web-Audio-Schnittstelle erzeugt (`src/sound.ts`), es gibt keine Audiodateien.

## Spielregeln

- **XP:** 10 pro neuer Lektion (+5 wenn fehlerfrei), 20 für einen bestandenen Abschlusstest,
  5 für eine wiederholte Lektion, 10 pro Wiederholungsrunde (+5 wenn fehlerfrei).
- **Tagesziel:** 10 / 20 / 30 / 50 XP, einstellbar.
- **Streak:** Tage in Folge mit mindestens einer abgeschlossenen Lektion oder Wiederholungsrunde.
  Einmal pro 7 Tage wird ein verpasster Tag verziehen.
- **Herzen:** standardmäßig aus. Eingeschaltet: 5 pro Lektion, bei 0 startet die Lektion neu.
- **Falsche Antworten** kommen am Ende der Lektion erneut, bis sie sitzen. Bewertet wird der erste Versuch.
- **Abschlusstest:** bestanden ab 80 %, beliebig oft wiederholbar, schaltet die nächste Unit frei.
- **Wiederholen (Leitner-System):** Jede beantwortete Aufgabe liegt in einem von 5 Fächern. Richtig → ein Fach
  weiter, falsch → zurück in Fach 1. Wieder fällig nach 1, 2, 4, 8 bzw. 16 Tagen. Eine Runde hat bis zu
  10 Aufgaben, die schwierigsten zuerst. Zusätzlich kann man jederzeit die Schwachstellen üben.
- **Sicherung:** Einstellungen → Sicherung → „Sichern“ erzeugt eine Datei (iPhone: über das Teilen-Menü
  „In Dateien sichern“). „Laden“ stellt sie wieder her. Nach 14 Tagen ohne Sicherung erinnert die App daran.
