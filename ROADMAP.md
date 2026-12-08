# Roadmap

Stand: 8. Dezember 2026

## Ziele

1. **Alternative Kits:** Neben dem elektronischen Standard-Kit sollen Instrumente für Jazz, Metal, Percussion und weitere Stile wählbar sein.
2. **Live-Modus:** Ein zweiter Modus, in dem man über die Tastatur live spielt und die Instrumente als 3D-Modell angezeigt werden.

Für alles gilt die Grundregel aus [AGENTS.md](AGENTS.md): Die Seite muss weiterhin per Doppelklick laufen, ohne Server, Build-Schritt oder Download.

## Status

| Phase | Inhalt | Status |
| --- | --- | --- |
| 0 | Grundversion: 6 Stimmen, 16-Step-Sequencer, Presets | ✅ erledigt |
| 1 | Umbau auf austauschbare Kits | ⬜ offen |
| 2 | Kits für Jazz, Metal und Percussion | ⬜ offen |
| 3 | Live-Modus mit Tastatursteuerung | ⬜ offen |
| 4 | 3D-Ansicht der Instrumente | ⬜ offen |
| 5 | Weitere Ideen | 💡 Sammlung |

Die Reihenfolge ist bewusst gewählt: Phase 1 schafft die Grundlage für alles Weitere. Die 3D-Ansicht kommt nach dem Live-Modus, weil sie auf dessen Ereignissen aufsetzt.

---

## Phase 1: Umbau auf austauschbare Kits

Derzeit sind die sechs Stimmen fest im Code verdrahtet: Jede Stimme hat eine eigene Methode in `DrumEngine`. Bevor neue Kits kommen, wird die Klangerzeugung in wiederverwendbare Bausteine zerlegt.

- [ ] **Klangmodelle statt fester Stimmen.** Etwa fünf allgemeine Synthese-Bausteine, aus denen sich alle Instrumente zusammensetzen lassen:
  - `membrane`: Oszillator mit Tonhöhenabfall (Kick, Toms, Congas, Bongos)
  - `noise`: gefiltertes Rauschen mit Hüllkurve (Snare-Teppich, Shaker, Besen)
  - `metal`: mehrere Rechteck-Oszillatoren mit Bandpass (Hi-Hats, Becken, Cowbell)
  - `clap`: mehrfach angeschlagenes Rauschen (Clap, Snaps)
  - `pluck`/`click`: kurze, perkussive Impulse (Claves, Woodblock, Rimshot)
- [ ] **Kit-Format.** Ein Kit ist eine Datenstruktur aus einer Liste von Instrumenten, jeweils mit Name, Taste, Klangmodell und Parametern, dazu passende Presets.
- [ ] **Kit-Auswahl** in der Kopfzeile. Beim Wechsel bleibt das Pattern erhalten, soweit die Spuren zusammenpassen.
- [ ] **Variable Spurenanzahl** im Raster, denn ein Percussion-Kit braucht mehr als sechs Spuren.
- [ ] **Akzente:** zweite Anschlagstärke pro Step, z. B. per Shift-Klick. Das ist für Jazz und Metal wichtig.
- [ ] **Speicherformat** pro Kit, mit Migration alter Speicherstände. Der Schlüssel `drum-synth-state-v1` wird dann zu `v2`.

**Fertig, wenn:** Das bestehende Standard-Kit klingt nach dem Umbau gleich, ist aber als Kit-Datei definiert.

## Phase 2: Kits für Jazz, Metal und Percussion

Jedes Kit bringt eigene Instrumente, Standardklänge und zwei bis drei passende Presets mit.

### Jazz
- Kick (tief gestimmt, weich, wenig Punch)
- Snare mit Besen: Wischgeräusch als langes, gefiltertes Rauschen
- Ride-Becken mit Glockenanteil, dazu Hi-Hat mit Fußpedal
- Hängendes Tom und Stand-Tom
- Presets: Swing-Ride-Pattern, Bossa Nova, Brush-Ballade
- Swing-Regler bis zu triolischem Feeling erweitern (aktuell maximal 50 %)

### Metal
- Kick mit deutlichem Klick-Anteil für Doublebass
- Trockene, harte Snare
- Crash- und China-Becken
- Mehrere Toms
- Presets: Doublebass-Groove, Blastbeat, Breakdown
- **Abhängigkeit:** Blastbeats und schnelle Doublebass-Passagen brauchen 32tel-Auflösung oder ein Tempo über 240 BPM. Deshalb wird die Step-Auflösung (16tel/32tel) bzw. die Patternlänge einstellbar.

### Percussion
- Congas (hoch/tief), Bongos, Cowbell, Claves, Shaker, Tamburin, Woodblock
- Presets: Salsa/Clave (3-2), Samba, Afro-Groove
- **Abhängigkeit:** Clave-Patterns laufen häufig über 2 Takte. Deshalb werden Patternlängen von 32 Steps eingeführt.

### Weitere Kandidaten
- 808/909-Klassiker, Lo-Fi/Hip-Hop, Elektronik/Glitch, Orchester (Pauke, große Trommel, Becken)

**Fertig, wenn:** Mindestens drei neue Kits sind auswählbar, und jedes hat Presets, die nach dem jeweiligen Stil klingen.

## Phase 3: Live-Modus mit Tastatursteuerung

Ein Umschalter zwischen **Sequencer** und **Live**. Im Live-Modus spielt man die Instrumente wie ein Schlagzeug über die Tastatur.

- [ ] **Tastenbelegung** pro Kit, sinnvoll auf die Tastatur verteilt: Becken in der oberen Reihe, Trommeln in der Mitte, Kick und Hi-Hat-Pedal unten oder auf der Leertaste.
- [ ] **Anschlagstärke:** Eine normale Taste ist ein normaler Schlag, mit Shift wird es ein Akzent. Echte Anschlagstärke gibt es nur mit MIDI, siehe Phase 5.
- [ ] **Geringe Latenz:** Sounds direkt bei `keydown` auslösen. `AudioContext` dafür mit `latencyHint: 'interactive'` anlegen.
- [ ] **Tastenwiederholung ignorieren** (`e.repeat`). Mehrere Tasten gleichzeitig müssen funktionieren.
- [ ] **Metronom** (optional zuschaltbar).
- [ ] **Aufnahme:** Live Gespieltes wird quantisiert ins aktuelle Pattern geschrieben (Overdub).
- [ ] **Tastatur-Hilfe:** Overlay, das die Belegung zeigt.

**Fertig, wenn:** Man kann alle Instrumente eines Kits über die Tastatur spielen, ohne spürbare Verzögerung, und das Gespielte aufnehmen.

## Phase 4: 3D-Ansicht der Instrumente

Im Live-Modus wird das Kit als 3D-Modell angezeigt. Jeder Schlag lässt das passende Instrument sichtbar reagieren.

### Technische Entscheidung (vor dem Start klären)

Unter `file://` dürfen keine Modelldateien (glTF/OBJ) nachgeladen werden, und ES-Module funktionieren nicht. Es gibt zwei Wege:

| Option | Vorteile | Nachteile |
| --- | --- | --- |
| **A: three.js** als klassisches Skript in `vendor/` | Bewährt, Licht und Schatten einfach | Neuere Versionen gibt es nur als ES-Modul. Wir müssten eine ältere UMD-Version (bis r159) verwenden oder selbst bündeln, rund 600 KB. |
| **B: eigener kleiner WebGL-Renderer** | Keine Abhängigkeit, volle Kontrolle | Mehr Aufwand, vor allem bei Licht und Materialien |

**Empfehlung:** Option A mit einer festen, eingecheckten three.js-Version. Die Modelle werden **im Code aus Grundformen erzeugt**, nicht aus Dateien geladen: Trommeln als Zylinder mit Fell, Becken als flache Kegel, Ständer als Stäbe. Das umgeht das `file://`-Problem und passt zum synthetischen Ansatz des Projekts.

### Aufgaben
- [ ] Szene mit Kamera, Licht und Boden
- [ ] Generator für Trommeln, Becken und Percussion-Instrumente aus Parametern wie Durchmesser, Tiefe und Farbe
- [ ] Anordnung pro Kit: Das Jazz-Kit sieht anders aus als das Metal-Kit, Percussion steht als eigener Aufbau
- [ ] **Animation bei Schlag:** Fell schwingt, Becken wackelt und Instrument leuchtet kurz auf. Die Stärke hängt vom Akzent ab.
- [ ] Ereignis-Schnittstelle: Engine bzw. Sequencer melden jeden Schlag, die 3D-Ansicht hört nur zu. So funktioniert sie auch im Sequencer-Modus.
- [ ] Kamera mit der Maus drehbar, dazu ein paar feste Perspektiven
- [ ] Optional: Instrumente per Klick im 3D-Modell anspielen
- [ ] Performance: flüssig auf Laptops und schaltet sich ab, wenn die Ansicht verborgen ist

**Fertig, wenn:** Im Live-Modus ist das Kit in 3D sichtbar, und jeder Schlag ist sofort am richtigen Instrument zu sehen.

## Phase 5: Weitere Ideen

- Export als WAV über `OfflineAudioContext`
- Mehrere Patterns pro Kit, verkettbar zu einem Song
- MIDI-Eingang über die Web MIDI API für echte Anschlagstärke und E-Drums
- Pattern als Link teilen, mit dem Zustand im URL-Hash, weiterhin ohne Server
- Zufallsgenerator bzw. „Humanize“ für Timing und Lautstärke
- Bedienung auf Touch-Geräten verbessern

## Offene Fragen

- Soll ein Kit-Wechsel das aktuelle Pattern behalten oder das Kit-Preset laden?
- Wie realistisch sollen die 3D-Modelle aussehen: stilisiert (Low-Poly) oder möglichst echt?
- Sollen Nutzer eigene Kits zusammenstellen und speichern können?
