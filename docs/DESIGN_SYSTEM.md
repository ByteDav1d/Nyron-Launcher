# Design-System

Quelle der Wahrheit für Werte: `apps/launcher/src/styles/tokens.css` (CSS-Variablen `--nyr-*`),
in Tailwind gespiegelt über `@theme inline` in `globals.css`. Spezifikation: `PROJECT_BRIEF.md` 8.

## Grundsätze
- Dunkel, kantig, pixeliger Gaming-Look, Lila-Akzent **`#C45FF0`**; keine blaue Farbwelt.
- Neue Farben nur als Token mit Begründung in diesem Dokument.
- **Ein Akzent, alles abgeleitet** (ADR 0006): `--nyr-primary` wird zur Laufzeit gesetzt
  (Einstellungen → Darstellung); Flächen, Rahmen, Alpha-Stufen und Glas entstehen per `color-mix()`.
  Nie feste Lila-Werte in Komponenten – immer Tokens oder `primary/NN`.
- Großbuchstaben kommen aus CSS (`text-label`, `text-button`, `text-app`), Texte in i18n stehen normal.

## Tokens (Auszug)
| Gruppe | Tokens |
|---|---|
| Akzent | `primary` (Laufzeit, Standard #C45FF0) · `primary-light`/`-dark` (±20 %) · `--nyr-primary-a05 … a90` · `primary-soft` (15 %) · `primary-glow` (45 %) · `on-primary` (nach Kontrast) |
| Flächen | `base` (Akzent × 0,1) · `bg-0 … bg-3`, `sidebar`, `chrome` = Akzent 3–17 % in Fast-Schwarz · `glass-solid` (Ersatz ohne Blur) · `overlay` |
| Rahmen | `border` (22 %) · `border-strong` (34 %) · `hairline` weiß 10 % · `hairline-strong` 20 % |
| Text | `text-1` #F4EEFB · `text-2` #BBADCF · `text-3` #8E7FA6 |
| Status | `success` · `warning` · `danger` (`info` = primary) |
| Form | `--nyr-radius` (Laufzeit, 0–32, Standard 2 px); alle `rounded-*` außer `rounded-full` folgen |
| 3D | `shadow-3d` / `-hover` / `-press` / `-lg` / `-xl`, `shadow-tile*`, `inset-shadow-3d`, `text-shadow-hard(-sm/-lg)` |
| Glas | `glass`, `glass-sm`, `glass-panel`, `glass-scrim`; Fallback `html.no-backdrop-blur` |
| Bewegung | 120 Hover · 180 Fade · 200 Druck · 240 Panel · 300 Kachel · 400 Eingang · 500 Header · 550 Willkommen · 800 Fenster ms · Stagger 50 ms · Easings `nyr`, `nyr-out`, `nyr-out-strong`, `nyr-rise` |
| Ebenen | Sticky 10 · Rail 20 · Dropdown 50 · Modal 100 · Toast 200 · Tooltip 300 · Willkommen 900 |
| Layout | Sidebar 96 px · Header 80 px · Rail 328 px + 12 px Abstand · Seitenrand 32 px · Fenster min. 1080 × 690 |
| Shell | Rahmen `border-2 primary/20` + `shadow-frame` + 4 Leuchtkanten (`--nyr-edge-glow`) · Sidebar `primary/40` Glas, `border-x-2 primary/40` · Header `border-b-2 primary/25` · Rail `border-2 primary/25`, `bg-black/30` + `--nyr-rail-bg` |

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
