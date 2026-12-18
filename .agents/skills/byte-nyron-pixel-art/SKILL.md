---
name: byte-nyron-pixel-art
description: Erstellt neue Pixel-Art-Motive für den Nyron-Launcher (Banner, Karten, Saison- und Willkommensbilder) mit dem eigenen Generator in tools/pixel-art – die Figuren tragen immer den Skin des Gründers ByteDav1d. Verwenden, wenn der Nutzer neue Bilder, Banner, Grafiken, Saison-/Feiertagsmotive oder „gepixelte Sachen“ für Nyron möchte oder ein bestehendes Motiv ändern will.
---

# Nyron-Pixel-Art

> Alle Pfade und Befehle in diesem Skill gelten im Launcher-Ordner `Client/` (dort `pnpm …` ausführen);
> der Repository-Wurzelordner enthält daneben nur noch die Website (`Website/`).

Nyrons Bilder werden **nicht gemalt und nicht von einer KI generiert**, sondern per Code gerendert:
`tools/pixel-art` (Node 24+, TypeScript ohne Build, keine Fremd-Abhängigkeiten). Eine Szene ist eine
TypeScript-Datei; das Ergebnis ist ein PNG in `apps/launcher/src/assets/art/`. Dieselbe Szene ergibt
immer dasselbe Bild (feste Seeds) – Änderungen sind dadurch im Diff nachvollziehbar.

## Harte Regeln (vor jedem Motiv prüfen)

1. **Nur der Gründer-Skin.** Jede Figur trägt den Skin von **ByteDav1d** (Konto des Gründers,
   ADR 0011), geladen mit `loadFounderSkin()`. Nie fremde Skins, nie Steve/Alex, nie
   ausgedachte Figuren. Skin aktualisieren: `pnpm art:skin` (Mojang-Profil-API).
2. **Keine Fake-Inhalte** (PROJECT_BRIEF 3.1, 9.4). Bild und Beschriftung zeigen nur Grüße,
   Willkommen oder etwas, das Nyron **wirklich** kann. Keine erfundenen Events, Kollektionen, Emotes,
   Shop-Angebote, Gewinnspiele, Zahlen oder Server. Saison-Motive werden über das Datum gesteuert.
   **Keine Credits:** Weder Bild noch Bildunterschrift nennen jemanden – keine Signatur, kein
   Namensschild, kein „gebaut von …“; der Gründername steht nie in Texten der Oberfläche.
3. **Keine Fremdmarke** (Regel 3.3): keine Namen, Logos oder Motiv-Titel aus den
   Referenz-Screenshots, keine Nachbauten fremder Banner. Vor dem Commit die Begriffssuche aus
   `AGENTS.md` laufen lassen (Treffer „ByteDav1d“ in der Pixel-Art sind laut ADR 0011 erlaubt).
4. **Keine Mojang-Assets** (3.6): kein Minecraft-Logo, keine Minecraft-Schrift, keine
   Block-Texturen. Das Nyron-Logo nie mit Minecraft-Figuren kombinieren (`assets/brand/README.md`).
5. **Lila statt Blau** (3.4): Farben nur aus `PALETTE` (`lib/palette.ts`); neue Farben dort mit
   Begründung ergänzen. Nachthimmel sind violett, nie blau.
6. **Kein Text im Bild.** Titel und Untertitel setzt der Launcher in der Pixelschrift darüber
   (DE/EN über i18n). Das Motiv lässt dafür eine ruhige Fläche frei.

## Ablauf

1. **Anlass und Platz klären:** Wofür (Saison, Willkommen, echte neue Funktion)? Wo (rechte Leiste
   der Spielen-Seite: genau **300 px breit**, Höhe frei, üblich 60/150/170)? Welche Beschriftung?
2. **Szene anlegen:** eine bestehende Szene in `tools/pixel-art/scenes/` kopieren
   (`winter-forest.ts` = Landschaft mit Figur, `founder-poses.ts` = Gruppe auf Bühne,
   `holiday-strip.ts` = schmaler Streifen) und in `scenes/index.ts` eintragen.
3. **Rendern und anschauen** – zuerst in einen temporären Ordner, nicht ins Projekt:
   `node tools/pixel-art/render.ts <name> --out <temp>/art`, dann das PNG mit dem Bild-Werkzeug
   ansehen. Nach der Checkliste unten nachbessern, bis es stimmt (meist 3–5 Runden).
4. **Final rendern:** `pnpm art <name>` schreibt nach `apps/launcher/src/assets/art/`.
5. **Einbinden:** in `apps/launcher/src/features/art/showcase.ts` Bild, Größe, Schnee und das
   Datumsfenster bzw. die Bedingung eintragen (mit Test in `showcase.test.ts`); in
   `ArtShowcase.tsx` Lage der Beschriftung (`CAPTION_LAYOUT`) und Abdunklung (`CAPTION_SCRIM`);
   Texte unter `art.<id>.{title,subtitle,alt}` in `i18n/de/play.json` und `i18n/en/play.json`.
6. **Prüfen:** `pnpm typecheck`, `pnpm lint`, `pnpm test`; Browser-Vorschau (`launcher-web`) bei
   1280 × 800 und 1100 × 700, Bild pixelgenau (keine Unschärfe, Breite exakt 300 px), Konsole leer.
   Ein anderes Datum testet man in der Vorschau, indem man `Date` per Konsole überschreibt und die
   Seite wechselt.
7. **Doku:** `docs/STATUS.md` (Session-Log), bei neuen Bausteinen `tools/pixel-art/README.md`.

## Stil-Checkliste

- **Zwei Raster:** Hintergrund auf 2 CSS-px pro Kunstpixel (`BG = 2`), Figur auf 1 CSS-px
  (`renderPlayers` in CSS-Größe, `factor: DENSITY`). Figur `scale: 3` für eine Hauptfigur,
  `scale: 2` für Gruppen. Ausgabe immer 2 × CSS-Größe (`DENSITY`).
- **Ebenen-Reihenfolge:** Hintergrund → `halo` (Lichtsaum) → `outline` (dunkle Kontur) → Figur →
  Schnee/Partikel → `vignette`.
- **Lesbarkeit:** Der Gründer-Skin hat ein schwarzes Oberteil – ohne `FOUNDER_NIGHT_LIGHT`
  (Randlicht + `shadowLift`) und `innerLine` verschwinden Arme im Körper.
- **Pixel-Art statt Weichzeichner:** Verläufe mit `verticalGradient` (geordnetes Dithering),
  Licht mit `glow` (gestuft), keine Unschärfe, keine Kantenglättung.
- **Tiefe:** 2–3 Silhouetten-Ebenen (`mountains`, `peakLine` + `fillBelow`), vorne dunkler.
- **Ruhige Fläche** für die Beschriftung; die Figur schaut oder winkt zum Text.
- **Nicht überladen:** ein Lichtakzent (Tanne, Laterne, Bühne), Rest zurückhaltend.

## Baukasten (Kurzreferenz)

| Datei | Inhalt |
|---|---|
| `lib/player.ts` | `renderPlayers(skin, { width, height, camera, lighting, figures, innerLine })` – Spielermodell mit Posen. Winkel in Grad: `pitch > 0` schwingt Arm/Bein nach vorn (Kopf: schaut hoch), `roll > 0` bewegt das Ende zur linken Körperseite (+x), `yaw > 0` dreht die Front nach +x. `turn` dreht die ganze Figur, `pose.lift` hebt sie (Sprung). |
| `lib/scenery.ts` | `createRng`, `verticalGradient`, `glow`, `vignette`, `stars`, `sparkle`, `moon`, `aurora`, `ridgeLine`, `peakLine`, `mountains`, `fillBelow`, `pine`, `gift`, `snowflakes`/`drawFlakes`, `line`, `outline`, `halo`, `groundShadow`, `bayer` |
| `lib/compose.ts` | `compose(w, h, layers)` – Ebenen mit eigenem Pixelraster übereinanderlegen |
| `lib/palette.ts` | `PALETTE` (Akzent, Nacht-, Schnee-, Tannen-, Lichtfarben) |
| `lib/raster.ts` | `Raster` (set/blend/add/fillRect/draw/upscale), `hex`, `mix`, `withAlpha` |

Erprobte Posen (Figur schaut zur Kamera):

```ts
const wave = { parts: { leftArm: { roll: 150, pitch: 15 }, rightArm: { roll: -8 } } };
const cheerJump = { lift: [0, 7, 0], parts: { rightArm: { roll: -148 }, leftArm: { roll: 148 },
  rightLeg: { pitch: 28 }, leftLeg: { pitch: -18 } } };
const point = { parts: { rightArm: { pitch: 95, yaw: -10 }, leftArm: { roll: 25 } } };
const armsOut = { parts: { rightArm: { roll: -110 }, leftArm: { roll: 110 } } };
// walk reads only from the side: give the figure turn: 45–70
const walk = { parts: { rightArm: { pitch: -25 }, leftArm: { pitch: 25 },
  rightLeg: { pitch: 25 }, leftLeg: { pitch: -25 } } };
```

## Ideen für weitere Motive

Frühling (Kirschblüten, Sonnenaufgang), Sommer (Lagerfeuer am See), Herbst/Halloween (Kürbisse,
Nebel), Silvester (Feuerwerk), Abschluss einer Roadmap-Phase (z. B. „Mods von Modrinth“ erst, wenn
Phase 4 freigegeben ist), Über-Seite (Gründer am Schreibtisch). Immer Regel 2 beachten.
