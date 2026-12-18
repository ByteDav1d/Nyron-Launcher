# ADR 0004 – Lokale Schriften über Fontsource, Infobereich nur bei verstecktem Fenster

**Status:** angenommen (Phase 0, 14.12.2026)

## Schriften
**Entscheidung:** Pixelify Sans, Inter (variabel) und JetBrains Mono (variabel) werden über die
npm-Pakete `@fontsource/*` bzw. `@fontsource-variable/*` gebündelt. Kein Laden aus dem Netz
(CSP: `font-src 'self' data:`), alle unter OFL-1.1.

**Alternativen:** Google Fonts (Netzwerkzugriff, Datenschutz) · eigene Kopien der Fontdateien
(mehr Pflegeaufwand).

## Infobereich (Tray)
**Entscheidung:** Das Symbol im Infobereich existiert nur, solange das Fenster durch „Beim Schließen
→ In den Infobereich“ versteckt ist. Menü: Öffnen / Beenden (DE/EN). Ein zweiter Start des Launchers
holt das vorhandene Fenster nach vorn (Plugin `single-instance`).

**Begründung:** Kein dauerhaftes Symbol ohne Nutzen; klares Verhalten beim Schließen.

**Folgen:** Feature-Flag `tray` ist ab Phase 0 aktiv. Ein laufendes Spiel (ab Phase 2) beendet den
Launcher-Prozess nicht, wenn er in den Infobereich verschoben wird.
