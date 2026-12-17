# Pixel-Art-Generator

Rendert Nyrons eigene Pixel-Art (Karten und Banner im Launcher) aus Code. Alle Figuren tragen den
Skin des Gründers **ByteDav1d** (ADR 0011). Keine Fremd-Abhängigkeiten: Node 24+ führt das
TypeScript direkt aus, PNG lesen/schreiben läuft über `node:zlib`.

```powershell
pnpm art                                   # alle Szenen nach apps/launcher/src/assets/art/
pnpm art winter-forest                     # nur eine Szene
pnpm art winter-forest --out C:\temp\art   # woanders hin (zum Ausprobieren)
pnpm art:skin                              # Skin des Gründers neu von Mojang holen
pnpm art:blocks                            # Block-Texturen für Profilbilder
```

Die Typprüfung läuft mit `pnpm typecheck` mit. Formatieren mit der Prettier-Konfiguration des
Launchers: `pnpm --filter @nyron/launcher exec prettier --config .prettierrc.json --write "../../tools/pixel-art/**/*.ts"`.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `render.ts` | Kommandozeile: rendert Szenen, prüft die Ausgabegröße |
| `fetch-skin.ts` | holt den aktuellen Skin über Mojangs öffentliche Profil-API |
| `skins/` | Skin des Gründers (`bytedav1d.png`) + Metadaten (Modell, Abrufdatum) |
| `scenes/` | eine Datei pro Motiv, Liste in `scenes/index.ts` |
| `lib/player.ts` | Software-Renderer für das Spielermodell (Posen, Licht, Z-Puffer, Innenkontur) |
| `lib/scenery.ts` | Hintergrund-Bausteine (Dithering, Sterne, Mond, Polarlicht, Berge, Tannen, Schnee …) |
| `lib/compose.ts` | Ebenen mit unterschiedlichem Pixelraster zusammensetzen |
| `lib/palette.ts` | Farbpalette (Nyron-Lila, keine blaue Farbwelt) |
| `lib/png.ts`, `lib/raster.ts` | PNG-Codec und RGBA-Puffer |
| `blocks/blocks.ts`, `render-blocks.ts` | eigene 16 × 16-Block-Texturen für Profilbilder |

## Motive

| Datei | Größe (CSS-px) | Zeigt | Im Launcher |
|---|---|---|---|
| `welcome-wave.png` | 300 × 150 | Gründer winkt vom Hügel unter violettem Abendhimmel, links Platz für „Willkommen“ | ganzjährig |
| `holiday-strip.png` | 300 × 60 | Lichterkette, Schneewehe, der Gründer winkt vom linken Rand | 1.12.–6.1., über der Willkommenskarte |
| `winter-forest.png` | 300 × 170 | Gründer im verschneiten Nachtwald mit Polarlicht, geschmückte Tanne | zurzeit nicht eingebunden |
| `founder-poses.png` | 300 × 150 | Gründer viermal (winken, springen, zeigen, jubeln) auf Neon-Bühne | zurzeit nicht eingebunden |

Bilder werden in doppelter CSS-Größe ausgegeben und im Launcher exakt in CSS-Größe mit
`image-rendering: pixelated` gezeigt – so bleiben die Pixel scharf. Beschriftungen stehen nicht im
Bild, sondern kommen aus der Übersetzung (`play.art.*`).

## Block-Texturen (Profilbilder)

`pnpm art:blocks` schreibt 15 Blöcke als 16 × 16-PNG nach `apps/launcher/src/assets/blocks/`
(Stein, Bruchstein, Holzbretter, Baumstamm, Erde, Gras, Sand, Schnee, Ziegel, Eisenblock,
Obsidian, Amethyst, Diamant-, Gold- und Smaragderz). Jede Textur entsteht hier aus Rauschen,
Zellen und Streifen mit festem Seed – **keine Spieltextur wird kopiert oder abgepaust** (Regel
3.6). Nur ganze Blöcke, keine Türen, Knöpfe oder Gegenstände. Ein neuer Block bekommt einen
Eintrag in `BLOCKS` (Name `[a-z_]`), einen Platz in `ORDER` von
`apps/launcher/src/features/profiles/blocks.ts` und Namen unter `profiles.blocks.*` (DE/EN).
Vorschaubogen zum Ansehen: `node tools/pixel-art/render-blocks.ts --out <ordner>` (schreibt
zusätzlich `sheet.png` in 8-facher Größe).

## Neues Motiv

Am einfachsten über den Skill `byte-nyron-pixel-art` (`.claude/skills/byte-nyron-pixel-art/SKILL.md`), z. B.
mit diesem Prompt:

> Mach mit dem Pixel-Art-Skill ein neues Motiv für die Spielen-Seite: **Anlass** (z. B. Frühling),
> **Szene** (was passiert, welche Pose), **Größe** (300 × 150), **Text** (Titel/Untertitel DE+EN),
> **Zeitraum** (z. B. 20.3.–31.5.).

Von Hand: eine Szene aus `scenes/` kopieren, in `scenes/index.ts` eintragen, mit `--out` in einen
Testordner rendern und anschauen, zum Schluss `pnpm art <name>` und in
`apps/launcher/src/features/art/showcase.ts` einbinden.
