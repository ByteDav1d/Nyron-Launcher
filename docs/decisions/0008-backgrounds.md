# ADR 0008 – Hintergrund: Effekte, Qualität und eigenes Bild

**Status:** angenommen (15.12.2026, UI-Refresh Schritt 4)

## Kontext
Das Design-Kit (Abschnitt 6) beschreibt das Retro-Gitter der Spielen-Seite genau:
- zwei gekippte Ebenen in `perspective: 150px`;
- 1-px-Linien in Akzent 50 %, Zellen 40 × 20 px;
- Maske 10 % → 60 %, Schleife 200 px in 10 s.

Die Referenz bietet außerdem mehrere Effekte mit drei Qualitätsstufen sowie ein eigenes Hintergrundbild
(Deckkraft, Unschärfe, „nur auf Spielen“, „Effekte ausblenden“). Einige ihrer Effekte sind
Fremdgestaltung, und eine blaue Farbwelt ist verboten (Regel 3.3). Ein Bild vom Nutzer darf die WebView
nur über das Asset-Protokoll erreichen. Dessen Freigabe soll so eng wie möglich sein.

## Entscheidung
- **Effekte:**
  - `grid`: Retro-Gitter auf „Spielen“; die anderen Seiten bekommen eine Akzent-Tönung von 5 %.
  - `particles`: eigene aufsteigende Pixel-Quadrate in der Akzentfarbe, als Canvas im ganzen Fenster.
  - `plain`: flache Fläche.
  - `off`: gar nichts.
  - Die Effekte der Referenz werden nicht nachgebaut, weil es fremde Gestaltung ist.
- **Qualität** (`low` / `medium` / `high`) wie im Kit:
  - 30 / 50 / 80 Partikel;
  - Deckkraft 0,2 / 0,3 / 0,4;
  - Tempo 0,5 / 1 / 1,5;
  - höchstens 20 / 24 / 30 Bilder pro Sekunde.
- **Bewegung pausiert**, wenn das Fenster den Fokus verliert, wenn es versteckt ist oder wenn
  „Animationen“ nicht auf „An“ steht. Das Bild bleibt dabei stehen; nur die Bewegung hält an.
- **Perspektive des Gitters:** `20cqh` (20 % der Höhe) statt fester 150 px. Bei 750 px Höhe ist das genau
  das Kit. Bei 700 px Fensterhöhe klappten die festen 150 px die Ebenen zu einem dünnen Band zusammen;
  so bleibt das Bild bei jeder Fenstergröße gleich.
- **Eigenes Bild:**
  - Rust prüft das Bild: höchstens 16 MB und PNG, JPEG oder WebP, am Dateiinhalt erkannt, nicht an
    der Endung.
  - Danach kopiert Rust das Bild als `custom-<zeit>.<ext>` atomar in `<Datenordner>/backgrounds/`
    und löscht ältere Bilder.
  - In den Einstellungen steht nur der Dateiname. `validate()` lässt nur genau dieses Muster zu, also
    keine Pfade.
  - Das Asset-Protokoll gibt nur diesen Ordner frei, nicht rekursiv. Der Originalpfad des Nutzers
    wird nie freigegeben.

## Folgen
- Kein Effekt lädt fremde Grafik; alles folgt dem Akzent.
- `pause_animations_while_playing` greift erst, wenn die Oberfläche den Spielzustand kennt
  (Schritt 5).
- Container-Query-Einheiten setzen WebView2 ab Chromium 105 voraus. Das ist mit Windows 10/11 und dem
  Evergreen-Runtime gegeben.
