# ADR 0006 – UI-Refresh Fundament: Akzent zur Laufzeit, Fenstergröße, Darstellung in den Einstellungen

**Status:** angenommen (15.12.2026, UI-Refresh Schritt 1)

## Kontext
Der UI-Refresh (`docs/design-kit/NYRON-DESIGN-PROMPT.md`) baut die Oberfläche nach dem Design-Kit
(`docs/design-kit/DESIGN-SPEC.md`) neu. Das Kit leitet alle Flächen, Rahmen und Leuchten aus einer
einzigen Akzentfarbe ab, die der Nutzer ändern kann, und hat einen Regler für den Eckenradius. Bisher
waren Nyrons Farben feste Hex-Werte in `tokens.css`. Außerdem widersprechen sich Spec (Mindestgröße
1080×690) und `PROJECT_BRIEF` (1100×700).

## Entscheidung
1. **Ein Akzent, alles abgeleitet.** `--nyr-primary` ist die einzige farbige Laufzeit-Variable.
   Hell/Dunkel-Varianten, Alpha-Stufen (`--nyr-primary-a05 … a90`), Hintergründe, Rahmen und
   Glas-Ersatz entstehen per `color-mix()` in `tokens.css`. Tailwind-Opazitäten (`bg-primary/30`)
   folgen automatisch. Die Textfarbe auf Akzentflächen (`--nyr-on-primary`) wird nach
   WCAG-Kontrast gewählt (dunkel oder weiß).
2. **16 Voreinstellungen + eigene Farbe**, Standard `#C45FF0`. **Keine Blau-Töne** unter den
   Voreinstellungen (Regel 3.3, „keine blaue Farbwelt“); über „Eigene Farbe“ bleibt jede Farbe
   wählbar – das ist eine bewusste Nutzerentscheidung, kein Standard.
3. **Eckenradius** 0–32 px, Standard 2 px. Alle `rounded-*` außer `rounded-full` folgen
   `--nyr-radius`.
4. **Persistenz in `settings.json`** (Rust, `Settings.appearance`), nicht in `localStorage`: eine
   Quelle der Wahrheit, validiert im Backend (`#RRGGBB`, Radius 0–32), Sync über
   `settings://changed`. Kein Schema-Sprung nötig, weil fehlende Felder ihren Standard bekommen.
5. **Glas abschaltbar** (`appearance.glass_blur`). Aus → Klasse `no-backdrop-blur` auf `<html>`,
   Blur entfällt, Glasflächen werden deckend (`--nyr-glass-solid`) – für schwache GPUs.
6. **Fenster:** rahmenlos, `transparent: true`, Start 1280×800, **Mindestgröße 1080×690** nach Spec
   (ersetzt 1100×700 aus `PROJECT_BRIEF` 8.1). Grund: Das Layout des Kits (Sidebar 96 + Rail 328 +
   Inhalt) ist darauf ausgelegt; die Abnahme prüft weiterhin bei 1100×700. Den Grundton malt
   der Fensterrahmen der Shell (`--nyr-surface`); `html` bleibt durchsichtig. Ein weißer Blitz
   beim Start entsteht nicht, weil das WebView selbst transparent ist (Nachtrag Schritt 2).

## Folgen
- Neue Farben entstehen nur noch als Ableitung von `--nyr-primary` oder als neutrale/Status-Tokens.
- Bis die Einstellungen geladen sind, gilt der Standard-Akzent aus `tokens.css`. Bei eigener Farbe
  kann für einen Bruchteil einer Sekunde Lila sichtbar sein; akzeptiert, weil das Fenster ohnehin
  mit der Eingangsanimation erscheint.
- Die Darstellungs-Einstellungen sind vorerst eine eigene Sektion der Einstellungsseite; in
  Schritt 10 wandern sie in den Einstellungs-Dialog (Effekt, Qualität, Animationen, Nav-Labels).
