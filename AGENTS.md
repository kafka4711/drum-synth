# AGENTS.md

Hinweise für KI-Agenten und Entwickler, die an diesem Projekt arbeiten.

## Projekt

Drum Synth ist ein Drum-Synthesizer mit Step-Sequencer, der im Browser läuft. Alle Klänge werden mit der Web Audio API synthetisch erzeugt, ohne Samples. Was als Nächstes geplant ist, steht in [ROADMAP.md](ROADMAP.md).

## Harte Regeln

1. **`index.html` muss per Doppelklick laufen (`file://`).** Es gibt keinen Server und keinen Build-Schritt. Daraus folgt:
   - **Keine ES-Module:** kein `import`/`export`, kein `<script type="module">` und keine Import-Maps. Browser blockieren Module unter `file://`.
   - **Kein `fetch()` und kein XHR auf lokale Dateien:** keine JSON-, glTF-, Bild- oder Audiodateien per Code nachladen. Daten gehören als JS-Konstanten in eine Skriptdatei.
   - **Keine Abhängigkeiten aus dem Netz:** kein npm, kein CDN. Wird eine Bibliothek unbedingt gebraucht, liegt sie als klassisches Skript (UMD/IIFE) in `vendor/` und wird in [ROADMAP.md](ROADMAP.md) begründet.
2. **Ladereihenfolge beachten.** Die Skripte werden in [index.html](index.html) mit `defer` in fester Reihenfolge geladen und teilen sich den globalen Gültigkeitsbereich. Eine Datei darf nur Namen verwenden, die eine früher geladene Datei definiert. Jede neue Datei muss in `index.html` an der richtigen Stelle eingetragen werden.
3. **Globale Namen eindeutig halten.** Top-Level-`const`, `class` und `function` aller Dateien landen im selben globalen Bereich. Doppelte Namen führen zu einem `SyntaxError`, der die ganze Seite lahmlegt. Hilfsfunktionen deshalb eindeutig benennen oder innerhalb einer Klasse kapseln.
4. **Sprache:** Oberflächentexte, Code-Kommentare und Dokumentation auf Deutsch. Bezeichner im Code auf Englisch.

## Aufbau

| Datei | Inhalt | Definiert global |
| --- | --- | --- |
| `js/voices.js` | Stimmen und ihre Parameter | `VOICES`, `defaultParams` |
| `js/engine.js` | Klangerzeugung | `DrumEngine` |
| `js/sequencer.js` | Sequencer mit Lookahead-Scheduling | `Sequencer`, `STEPS` |
| `js/presets.js` | Beispiel-Patterns | `PRESETS`, `parsePattern` |
| `js/main.js` | Oberfläche, Zustand, Tastatur, Speichern | – (Einstiegspunkt) |
| `style.css` | Gestaltung (dunkles Theme, CSS-Variablen in `:root`) | |

### Wichtige Konzepte

- **Timing:** Der Sequencer plant Schläge etwa 100 ms im Voraus auf der Uhr des `AudioContext` ein (`engine.trigger(id, params, time)`). Sounds nie mit `setTimeout` zum Abspielzeitpunkt auslösen, sonst wird das Timing ungenau.
- **AudioContext:** Er wird erst durch eine Nutzeraktion gestartet (`engine.start()`), wegen der Autoplay-Regeln der Browser.
- **Zustand:** Der Zustand liegt in einem einzigen `state`-Objekt in `main.js` und wird unter dem Schlüssel `drum-synth-state-v1` im `localStorage` gespeichert. Ändert sich seine Struktur, muss `loadState()` alte Speicherstände robust zusammenführen oder der Schlüssel wird hochgezählt.
- **Hüllkurven:** `exponentialRampToValueAtTime` darf nie auf 0 zielen, deshalb `SILENT` (0.001) verwenden. Pegel von 0 werden in `trigger()` vorher abgefangen.

### Neue Stimme hinzufügen

1. Definition in `VOICES` ergänzen: `id`, `name`, `key` und `params`.
2. In `DrumEngine.trigger()` einen `case` sowie eine private Methode `#<id>(t, p)` anlegen.
3. Optional die Stimme in die Patterns in `presets.js` aufnehmen.

## Testen

Es gibt keine automatisierten Tests und keine Node-Umgebung. Nach jeder Änderung `index.html` direkt im Browser öffnen, möglichst in Firefox und Chrome:

- [ ] Die Seite lädt ohne Fehler in der Browser-Konsole.
- [ ] Alle Sounds lassen sich per Klick und per Tastatur anspielen.
- [ ] Play/Stop funktioniert, das Timing bleibt bei 60, 120 und 200 BPM stabil, und Swing ist hörbar.
- [ ] Die Presets laden und „Leeren“ funktioniert.
- [ ] Nach einem Neuladen sind Pattern und Parameter noch da.

## Git

- Der Standard-Branch ist `main`. Das Repository ist öffentlich: https://github.com/kafka4711/drum-synth
- Commit-Nachrichten kurz und auf Deutsch, im Imperativ, z. B. „Füge Jazz-Kit hinzu“.
- Committen und pushen nur nach Rücksprache mit dem Projektinhaber.
