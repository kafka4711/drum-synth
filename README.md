# Drum Synth

Ein Drum-Synthesizer mit 16-Step-Sequencer, der im Browser läuft. Alle Sounds werden mit der Web Audio API synthetisch erzeugt, ohne Samples und ohne Abhängigkeiten.

## Funktionen

- Sechs Stimmen: Kick, Snare, Clap, Closed Hat, Open Hat und Tom
- Einstellbare Klangparameter pro Stimme (Tune, Decay, Snappy, Tone, Level …)
- 16-Step-Sequencer mit Tempo (40–240 BPM) und Swing
- Stummschalten einzelner Spuren
- Beispiel-Patterns: Rock, House, Boom Bap und Breakbeat
- Die Open Hat wird von jeder neuen Hi-Hat abgewürgt, wie bei klassischen Drum-Machines
- Pattern und Einstellungen werden im Browser gespeichert (localStorage)

## Starten

Einfach `index.html` im Browser öffnen, zum Beispiel per Doppelklick. Ein Server oder eine Installation ist nicht nötig.

## Bedienung

| Aktion | Eingabe |
| --- | --- |
| Play / Stop | Leertaste oder ▶-Button |
| Sound anspielen und auswählen | Tasten `A` `S` `D` `F` `G` `H` oder Klick auf den Namen |
| Steps setzen oder löschen | Klicken, auch Klicken und Ziehen über mehrere Steps |
| Spur stummschalten | `M`-Button |

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/voices.js` | Stimmen und ihre Parameter |
| `js/engine.js` | Klangerzeugung (Web Audio API) |
| `js/sequencer.js` | Sequencer mit präzisem Lookahead-Timing |
| `js/presets.js` | Beispiel-Patterns |
| `js/main.js` | Oberfläche, Zustand und Tastaturbedienung |

Die Skripte werden als normale `<script>`-Tags in fester Reihenfolge geladen, nicht als ES-Module. Browser blockieren Module, wenn eine Seite direkt als Datei geöffnet wird.
