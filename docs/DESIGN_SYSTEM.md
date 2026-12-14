# Design-System

Quelle der Wahrheit für Werte: `apps/launcher/src/styles/tokens.css` (CSS-Variablen `--nyr-*`),
in Tailwind gespiegelt über `@theme inline` in `globals.css`. Spezifikation: `PROJECT_BRIEF.md` 8.

## Grundsätze
- Dunkel, kantig, pixeliger Gaming-Look, Lila-Akzent **`#C45FF0`**; keine blaue Farbwelt.
- Neue Farben nur als Token mit Begründung in diesem Dokument.
- Großbuchstaben kommen aus CSS (`text-label`, `text-button`, `text-app`), Texte in i18n stehen normal.

## Tokens (Auszug)
| Gruppe | Tokens |
|---|---|
| Flächen | `bg-0` #0B0812 · `bg-1` #100B1A · `bg-2` #171023 · `bg-3` #20162F · `sidebar` #1C1030 · `overlay` |
| Rahmen | `border` #2E2045 · `border-strong` #463068 |
| Marke | `primary` #C45FF0 · `primary-hover` · `primary-active` · `primary-soft` (14 %) · `primary-glow` (45 %) · `on-primary` |
| Text | `text-1` #F4EEFB · `text-2` #BBADCF · `text-3` #8E7FA6 |
| Status | `success` · `warning` · `danger` (`info` = primary) |
| Form | `radius-sm` 2 px (Standard) · `radius-md` 4 px |
| Bewegung | 120 ms Hover · 180 ms Fade · 240 ms Panel · Easing `cubic-bezier(.2,.8,.2,1)` |
| Ebenen | Sticky 10 · Dropdown 50 · Modal 100 · Toast 200 · Tooltip 300 |
| Layout | Sidebar 96 px · Titelleiste 56 px · rechte Leiste 320 px (280 px unter 1200 px Breite) |

## Schriften (lokal gebündelt, OFL-1.1, via `@fontsource`)
- **Pixelify Sans** – Display (Labels, Buttons, Titel, Namensschild)
- **Inter Variable** – Fließtext
- **JetBrains Mono Variable** – Versionen, Pfade, Zahlen
Keine Minecraft-Schrift (Regel 3.6).

## Typo-Utilities
`text-label` 11/14 · `text-button` 13/16 · `text-body` 14/20 · `text-small` 12/16 · `text-title` 20/26 ·
`text-app` 18/22 · `text-hero` 24/30.

## Komponenten (`components/ui/`)
| Komponente | Hinweise |
|---|---|
| `Button` | `primary`/`secondary`/`ghost`/`danger`, `sm`/`md`/`lg`, Icon, `loading` |
| `SplitButton` | Hauptaktion + Pfeil-Menü (Pfeil nur mit Menüeinträgen), `hero` = 380 × 64 |
| `IconButton` | 36 px, Pflicht-`label`, Badge nur bei echten Zahlen |
| `SearchInput` | Lupe, Leeren, 300 ms Entprellung, `Strg+F` (optional), `Esc` leert |
| `Tabs`, `SegmentedControl` | Radix; Segment-Optionen mit Tooltip für Gating |
| `Panel`, `Collapsible`, `Badge`, `ProgressBar`, `Skeleton`, `EmptyState` | |
| `Modal` | Radix Dialog, 560 px / 800 px, Esc, Fokusfalle |
| `Toast` / `Toaster` | unten rechts, max. 3, Erfolg/Info/Fehler (`toast.*`) |
| `Tooltip` | 400 ms Verzögerung |
| `DropdownMenu`, `Popover` | Radix |
| `Gated` | Feature-Flag-Hülle (Dev deaktiviert + Tooltip, Release ausgeblendet) |
| `FeatureUnavailable`, `QueryErrorState` | ehrliche Seiten- bzw. Fehlerzustände |

## Screens (Phase 0)
- **Rahmen:** Sidebar (Logo → Spielen, 5 Hauptpunkte, Zahnrad unten), Titelleiste, rechte Leiste
  (kontextueller Teil oben, Schnellbeitritt unten; in den Einstellungen ausgeblendet).
- **Spielen:** perspektivisches Gitter (Horizont 45 %, 48-px-Zellen, 20-s-Schleife, Vignette),
  Namensschild, neutrale Silhouette (zur Laufzeit generierte 64×64-Textur, keine Mojang-Grafik),
  Hero-Button.
- **Profile / Inhalte / Skins / Capes / Screenshots / Einstellungen:** ehrliche Leer- bzw. Gating-Zustände.

## Referenzbilder
`docs/reference/screenshots/` – nur Layout und Stil, keine Inhalte. Abweichungen bewusst:
Lila statt Blau, keine Shop-/Event-Banner, keine Partner-Server, keine Spielerzahlen ohne Daten.
