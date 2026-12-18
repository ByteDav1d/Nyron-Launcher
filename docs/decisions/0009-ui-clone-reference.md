# ADR 0009 – Oberfläche 1:1 nach der Referenz

**Status:** angenommen (15.12.2026, Branch `phase/ui-clone`); Übernahme von Code abgelöst durch ADR 0012
(18.12.2026): alle portierten Dateien sind neu geschrieben, das Aussehen ist geblieben.

## Kontext
Der Nutzer lehnt den bisherigen Look ab („wirkt KI-gemacht“) und wünscht ausdrücklich eine 1:1-Kopie
der Referenz-Oberfläche (Schrift, Animationen, Texte, Struktur). Name „Nyron Client“ und Akzent
`#C45FF0` bleiben. Die Referenz ist GPL-3.0; Nyron ist GPL-3.0-only (ADR 0005), Übernahme ist also
erlaubt – mit Herkunftshinweis und `NOTICE.md`, ohne fremde Marke, Logos, Dienste oder Client-IDs.

Ursachen des „KI-Looks“ laut Vergleich: falsche Schrift, dünne Linien-Icons statt gefüllter Icons,
14-px-Wurzelschrift (alles zu klein), 2-px-Rundungen und nachempfundene statt übernommene Werte.

## Entscheidung
- **Komponenten werden portiert**, nicht nachempfunden: Shell (Rahmen, Sidebar, Header, Rail,
  Widgets), UI-Kit (Button, IconButton, ActionButton, Card, Modal, Tooltip, Dropdown, Tabs,
  Accordion, EmptyState, Toaster, Suchleiste) und die Seiten Spielen, Profile, Mods, Skins, Capes.
  Jede übernommene Datei trägt einen Herkunftshinweis im Kopf.
- **Nyrons Datenschicht bleibt** (IPC-Commands, Queries, Stores, Feature-Flags). Was die Referenz
  mit fremden Diensten füllt (News, Freunde, Server-Schnellbeitritt, Werbung, Kosmetik), entfällt
  oder bleibt ein ehrlicher Leerzustand.
- **Schriften:** Die Referenz-Schriften sind nicht lizenziert bzw. Minecraft-abgeleitet und tragen
  eine Fremdmarke im Namen. Ersatz mit gleicher Geometrie über `size-adjust` (`styles/fonts.css`):
  - „Nyron SmallCaps“ = **Silkscreen** (OFL-1.1): gleiche 5 × 5-Pixel-Großbuchstaben, Versalhöhe
    0,5 em, Vorschub 0,6 em – gemessen identisch zur Referenz.
  - „Nyron Minecraft“ = **Monocraft** (OFL-1.1): Versalhöhe 0,875 em, Vorschub 0,75 em wie die
    Referenz-Fließschrift.
- **Icons:** Solar (CC BY 4.0), Pixel Icons (CC BY 4.0) und SVG Spinners (MIT) über
  `@iconify/react/offline`. `pnpm icons` erzeugt `src/lib/icon-bundle.ts` nur mit den benutzten
  Icons; zur Laufzeit wird nichts nachgeladen. Lucide entfällt.
- **Animationen:** GSAP ist nicht permissiv lizenziert und wird nicht übernommen. Gleiche Dauer,
  Verzögerung und Kurven mit der Web Animations API (`lib/motion.ts`: `power2.out`, `power3.out`).
- **Farben:** Die Referenz rechnet Alpha-Stufen inline aus dem Akzent (`${accent}30`). Das wird
  übernommen; der Akzent selbst kommt weiter nur aus den Einstellungen (`features/theme`), feste
  Lila-Werte gibt es in Komponenten nicht.
- **Maße:** Wurzelschrift 16 px, Standard-Rundung **0 px** (Referenz); wie in der Referenz folgt auch
  `rounded-full` der Rundung (Schalter, Punkte sind bei 0 px eckig). Das weicht von
  `PROJECT_BRIEF` 8.4 (2 px) ab – auf ausdrücklichen Wunsch des Nutzers. Bestehende
  `settings.json` behalten ihren gespeicherten Wert.

## Folgen
- Neue Abhängigkeiten: `@iconify/react`, `@fontsource/monocraft`, `@fontsource/silkscreen`
  (+ Icon-Sammlungen als Dev-Abhängigkeiten). Entfernt: `lucide-react`, Pixelify Sans, Inter.
- Neue Icons im Code brauchen `pnpm icons` (fehlende Namen lassen das Skript scheitern).
- Einstellungen sind ein Dialog über der Seite (Store `useSettingsModal`, Strg+, und Zahnrad öffnen
  ihn), keine Route mehr. Änderungen speichern sofort wie bisher (kein Entwurfspuffer der Referenz).
- Willkommens-Bildschirm: statt des Referenz-Artworks läuft Nyrons Retro-Gitter; die Highlights
  nennen nur, was Nyron wirklich bietet. Sichtbar nur, solange Konten nicht ausgeblendet sind
  (Release vor Phase 1: nie); „Ohne Account fortfahren“ wird lokal gespeichert.
- Lader-Kacheln im Profil-Assistenten zeigen Nyrons eigene Pixel-Motive statt der Referenz-Bilder.
