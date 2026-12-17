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
| Form | `--nyr-radius` / `--border-radius` (Laufzeit, 0–32, Standard 0 px, ADR 0009); alle `rounded-*` folgen, auch `rounded-full` (wie Referenz) |
| 3D | `shadow-3d` / `-hover` / `-press` / `-lg` / `-xl`, `shadow-tile*`, `inset-shadow-3d`, `text-shadow-hard(-sm/-lg)` |
| Glas | `glass`, `glass-sm`, `glass-panel`, `glass-scrim`; Fallback `html.no-backdrop-blur` |
| Bewegung | 120 Hover · 180 Fade · 200 Druck · 240 Panel · 300 Kachel · 400 Eingang · 500 Header · 550 Willkommen · 800 Fenster ms · Stagger 50 ms · Easings `nyr`, `nyr-out`, `nyr-out-strong`, `nyr-rise` |
| Ebenen | Sticky 10 · Rail 20 · Dropdown 50 · Modal 100 · Toast 200 · Tooltip 300 · Willkommen 900 |
| Layout | Sidebar 96 px · Header 80 px · Rail 328 px + 12 px Abstand · Seitenrand 32 px · Fenster min. 1080 × 690 |
| Shell | Rahmen `border-2 primary/20` + `shadow-frame` + 4 Leuchtkanten (`--nyr-edge-glow`) · Sidebar `primary/40` Glas, `border-x-2 primary/40` · Header `border-b-2 primary/25` · Rail `border-2 primary/25`, `bg-black/30` + `--nyr-rail-bg` |

## Schriften (lokal gebündelt, OFL-1.1, via `@fontsource`)
Seit ADR 0009 mit der Geometrie der Referenz (über `size-adjust` in `styles/fonts.css`):
- **„Nyron SmallCaps“ = Silkscreen** – Labels, Buttons, Titel (`font-smallcaps`, Standard im `body`);
  nur Großbuchstaben, Versalhöhe 0,5 em
- **„Nyron Minecraft“ = Monocraft** – Namen, Eingaben, Beschreibungen (`font-minecraft`)
- **JetBrains Mono Variable** – Logs
Keine Minecraft-Schrift (Regel 3.6).

## Icons
Solar (gefüllt, `solar:*-bold`), Pixel Icons (Fensterknöpfe) und SVG Spinners über
`components/ui/Icon` (`@iconify/react/offline`). Neue Icon-Namen → `pnpm icons` im Launcher.

## Typo-Utilities
`text-label` 11/14 · `text-button` 13/16 · `text-body` 14/20 · `text-small` 12/16 · `text-title` 20/26 ·
`text-app` 18/22 · `text-hero` 24/30.

## Komponenten (`components/ui/`)
Ein Mechanismus für alle Bedienelemente (`styles/components.css`, Layer `components`, Utilities gewinnen):
**Ton** (`accent` = Nutzerakzent, `neutral` grau, `success`, `warning`, `danger`) setzt `--t`, `--t-light`,
`--t-dark`, `--t-text`; **Variante** (`default` dünner Rahmen + 2-px-Unterkante, `flat`, `3d` 2-px-Rahmen +
4-px-Unterkante + harter Schatten, `ghost` rahmenlos); **Größe** `xs 36 · sm 42 · md 50 · lg 58 · xl 66` px.
Füllung 19 % (Hover 31 %), Rahmen 50 %, Unterkante dunkel (Hover hell), Inhalt Hover `scale(1.05)`,
Druck `translateY(1px)`, deaktiviert 50 % (beschäftigt/`aria-busy` bleibt 100 %). Galerie: Einstellungen →
Erweitert → „Komponenten-Galerie“ (Route `/dev/kit`, nur Dev-Build; im Release fehlt Route und Chunk).

| Komponente | Hinweise |
|---|---|
| `Button` | `variant` × `tone` × `size` (Standard `default`/`accent`/`sm`), Icon links/rechts, `loading` |
| `IconButton` | quadratisch, Standard `ghost`/`xs`, Pflicht-`label`, `active`, Badge nur bei echten Zahlen |
| `SplitButton` | zwei 3D-Teile, innen eckig + Haarlinie; `md` 42 · `lg` 50 · `hero` 80 px; Fortschritt als Füllung |
| `Card` | `default`/`flat`/`3d` (+ 2-px-Lichtkante oben), `interactive` = Hover hell, Druck 1 px |
| `Modal` | Glas-Panel, Kopfband (Icon, Pixeltitel, Untertitel, Aktionen, Schließen), `sm`…`xl`/`full`, `raised` |
| `Toast` / `Toaster` | oben rechts unter dem Header, Glas mit Tonrahmen, Einflug von rechts (0,4 s), max. 3 |
| `Tooltip` | Akzentglas, 400 ms Verzögerung; Nav-Tooltips siehe Shell |
| `SearchInput`, `TextField`, `Select` | Feldskin `nyr-field` (Akzentglas, Unterkante, Fehler rot), `xs`/`sm`/`md` |
| `Switch` | Akzentspur 30 %/50 % + 3-px-Unterkante, weißer Knopf mit Akzentring, `sm`/`md`/`lg` |
| `Tabs`, `SegmentedControl` | Tabs = Ghost-Buttons, aktiv gerahmt; Segment = dunkle Schiene, Auswahl Akzent + Unterkante |
| `Badge`, `TagBadge` | Pixel-Versalien, `soft`/`outline`, `sm`/`md`/`lg`; Tag mit ×-Knopf und `active` |
| `EmptyState`, `Skeleton` | großes weißes Icon + Pixeltitel; Skeleton = Akzentblock mit langsamem Puls |
| `Panel`, `Collapsible`, `Checkbox`, `DropdownMenu`, `Popover` | auf Karten-/Glasskin umgestellt |
| `Gated` | Feature-Flag-Hülle (Dev deaktiviert + Tooltip, Release ausgeblendet) |
| `FeatureUnavailable`, `QueryErrorState` | ehrliche Seiten- bzw. Fehlerzustände |

## Hintergrund (`components/background/`, ADR 0008)
- **Gitter** (`RetroGrid`, nur Spielen): Boden `rotateX(140deg)` + Decke `rotateX(-140deg)`, je 150 % × 60 %,
  Perspektive `20cqh`, 1-px-Linien Akzent 50 % in 40 × 20 px, Maske `#000 10 % → transparent 60 %`,
  `nyr-grid-move` 200 px in `--nyr-dur-grid` (10 s), Decke rückwärts. Andere Seiten: Akzent-Tönung 5 %.
- **Partikel** (`PixelParticles`): Canvas über das ganze Fenster, Akzent-Quadrate steigen auf;
  Stufen `low/medium/high` = 30/50/80 Stück, Deckkraft .2/.3/.4, Tempo .5/1/1.5, 20/24/30 fps.
- **Schlicht** = Grundfläche, **Aus** = nichts.
- **Eigenes Bild**: unter dem Effekt, Deckkraft 10–100 %, Unschärfe 0–24 px (mit `scale(1.06)` gegen helle
  Ränder), optional nur auf Spielen und/oder statt des Effekts.
- Bewegung läuft nur bei Fokus, sichtbarem Fenster und Animationen „An“ (`useAmbientMotion`).

## Pixel-Art (`features/art/`, ADR 0011)
- Eigene Motive, gerendert mit `tools/pixel-art` (`pnpm art`, Anleitung im Skill `byte-nyron-pixel-art`);
  alle Figuren tragen den Skin des Gründers ByteDav1d.
- Zwei Raster: Hintergrund 2 CSS-px pro Kunstpixel mit geordnetem Dithering, Figur 1 CSS-px mit
  dunkler Kontur, Lichtsaum und Akzent-Randlicht. Farben aus `tools/pixel-art/lib/palette.ts`.
- Ausgabe 2 × CSS-Größe, Anzeige exakt in CSS-Größe (300 px breit) mit `image-rendering: pixelated`,
  1 px Rahmen `--nyr-primary-a40`. Kein Text im Bild: Titel in Silkscreen fett (15 px, Großbuchstaben,
  Glow `--nyr-primary-glow`), Untertitel in Monocraft 10 px, darunter `--nyr-art-scrim` als Verlauf.
  Bild und Beschriftung nennen niemanden (keine Credits, Signaturen oder Namensschilder).
- Schneefall: 12 CSS-Flocken (2/4 px) über Saison-Motiven, `.motion-ambient` (steht bei „reduziert“,
  bei „aus“ an fester Stelle).

## Screens (Phase 0)
- **Rahmen:** Sidebar (Logo → Spielen, 5 Hauptpunkte, Zahnrad unten), Titelleiste, rechte Leiste
  (kontextueller Teil oben, Schnellbeitritt unten; in den Einstellungen ausgeblendet).
- **Spielen:** Retro-Gitter (siehe „Hintergrund“), Namensschild, neutrale Silhouette (zur Laufzeit generierte 64×64-Textur, keine Mojang-Grafik),
  Hero-Button.
- **Profile / Inhalte / Skins / Capes / Screenshots / Einstellungen:** ehrliche Leer- bzw. Gating-Zustände.

## Referenzbilder
`docs/reference/screenshots/` – nur Layout und Stil, keine Inhalte. Abweichungen bewusst:
Lila statt Blau, keine Shop-/Event-Banner, keine Partner-Server, keine Spielerzahlen ohne Daten.
