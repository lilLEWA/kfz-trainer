# Veröffentlichen und aufs iPhone bringen

Die App wird kostenlos über **GitHub Pages** veröffentlicht. Danach kannst du sie auf dem iPhone wie eine
normale App installieren, und sie funktioniert auch offline. Es ist **kein Apple-Developer-Account** nötig
und kein App Store.

> **Gut zu wissen:** Bei einem kostenlosen GitHub-Konto muss das Repository öffentlich sein. Code und
> Lerninhalte kann dann jeder sehen, der die Adresse kennt. **Dein Lernfortschritt ist nicht dabei**, der
> liegt nur auf deinem Gerät.

## Einmalig einrichten (ca. 10 Minuten)

### 1. GitHub-Konto anlegen
Auf [github.com](https://github.com) kostenlos registrieren. Dein Benutzername steckt später in der
Adresse der App: `https://BENUTZERNAME.github.io/kfz-trainer/`.

### 2. Repository anlegen
1. Oben rechts auf **+** → **New repository**.
2. Name: `kfz-trainer`
3. Sichtbarkeit: **Public**
4. **Nichts** ankreuzen (kein README, keine .gitignore, keine Lizenz), dann **Create repository**.

### 3. GitHub Pages einschalten
Im neuen Repository: **Settings** → links **Pages** → bei *Source* **GitHub Actions** auswählen.

### 4. Projekt hochladen
Im Projektordner im Terminal (BENUTZERNAME ersetzen):

```powershell
git remote add origin https://github.com/BENUTZERNAME/kfz-trainer.git
```

```powershell
git push -u origin main
```

Beim ersten Mal öffnet sich ein Anmeldefenster für GitHub. Melde dich dort an.

### 5. Warten, bis die Veröffentlichung fertig ist
Im Repository auf den Reiter **Actions** gehen. Dort läuft „Veröffentlichen (GitHub Pages)“, das dauert
etwa 1–2 Minuten. Ein grüner Haken heißt: fertig. Die App ist jetzt erreichbar unter

`https://BENUTZERNAME.github.io/kfz-trainer/`

Ein rotes ✗ heißt: Ein Test oder die Inhaltsprüfung ist fehlgeschlagen. Dann wurde nichts veröffentlicht,
die alte Version bleibt online. Ein Klick auf den Lauf zeigt, woran es lag.

## Auf dem iPhone installieren

1. Die Adresse in **Safari** öffnen (nicht in Chrome oder einer anderen App).
2. Unten auf **Teilen** tippen (Quadrat mit Pfeil nach oben).
3. **„Zum Home-Bildschirm“** wählen → **Hinzufügen**.
4. Ab jetzt die App über das orange Auto-Symbol starten. Sie öffnet sich ohne Browser-Leisten und
   funktioniert auch ohne Internet.

## Änderungen veröffentlichen

Nach jeder Änderung (z. B. an den Inhalten):

```powershell
git add -A
```

```powershell
git commit -m "Beschreibung der Änderung"
```

```powershell
git push
```

GitHub baut und veröffentlicht die App automatisch neu. Auf dem iPhone erscheint beim nächsten Öffnen
(mit Internet) der Hinweis **„Neue Version installiert – Neu laden“**.

## Wichtig zum Fortschritt

- Der Fortschritt wird **pro Adresse** gespeichert. Die Test-Adresse im WLAN (`http://192.168…`) und die
  GitHub-Adresse haben deshalb getrennte Fortschritte. Die installierte App vom Home-Bildschirm kann
  ebenfalls einen eigenen Speicher haben.
- Übertragen kannst du den Fortschritt mit **Einstellungen → Sicherung → Sichern** und auf dem anderen
  Gerät bzw. in der anderen Variante mit **Laden**.
- Erstelle ab und zu eine Sicherung. Safari kann die Daten von Web-Apps löschen, wenn sie länger nicht
  genutzt werden. Installierte Apps sind davon deutlich seltener betroffen.
