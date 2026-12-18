# Animationen (Spielfigur, Insel, Funktions-Icons)

Stand 2026-12-18. Quelle sind die Animationen im Launcher-Repository unter `assets/animations/`
(`Alle Animationen/` und `we-animations/Website/`, Paket 6). Die Website nimmt daraus nur, was sie braucht, in
einem kleinen Format, und spielt es mit eigenem Code ab (kein three.js, keine fremde Bibliothek).

## Was wo läuft

| Seite | Animation | Auslöser |
|---|---|---|
| Startseite, Hero | Figur auf der schwebenden Insel (`island.glb`, vom 1.12. bis 6.1. `island-winter.glb`), Clips `idle`, `welcome`, `glance`, `point` | `welcome` (Freudensprung) einmal, sobald die Bühne sichtbar ist; `glance` alle 14 bis 26 s; `point` zeigt auf den Download-Knopf, wenn die Maus 1,5 s darauf ruht (nur mit Version, danach 12 s Pause); der Kopf folgt der Maus |
| Startseite, Hero | Schnee (Winter) oder Glühwürmchen (sonst), Werte aus `Partikel.json` | immer, auf dem Handy weniger |
| Startseite, Funktionen | Schlüssel (Konten), Buch (Profile), Truhe (Inhalte), Zahnräder (Java), Figur auf Sockel (Spielermodell), Palette (Darstellung) | Maus über der Funktion: `hover_in`, `hover_loop`, beim Verlassen `hover_out`; Touch: einmal beim Hineinscrollen |
| 404 | `lost` (Figur mit Karte) | nach 1,5 s, dann alle 6 s erneut |
| 503 (Wartung) | `repair` (Werkbank, Hammer, Zahnrad) | Dauerschleife |
| Hilfe | `search` (Lupe) | wenn das Suchfeld den Fokus bekommt, höchstens alle 15 s |
| Download | `cheer` (Jubel) | Klick auf den Download-Knopf; nur wenn es eine Version gibt |
| Changelog | `unbox` (Paket mit Stern) | einmal, nur auf Seite 1 und nur, solange die neueste stabile Version höchstens 14 Tage alt ist (`ChangelogController::FRESH_DAYS`) |

Die Figuren auf Hilfe, Download und Changelog stehen rechts im Seitenkopf und erscheinen erst ab 1100 px
Breite. Auf 404 und 503 ist die Figur immer da (auf dem Handy unter dem Text).

## Bewusst nicht verwendet

| Datei | Grund |
|---|---|
| `paperplane` (Papierflieger) | Das Kontaktformular verschickt in W1 nichts. Ein davonfliegender Flieger würde „gesendet“ behaupten. Einbauen, sobald W3 echt verschickt. |
| Insel-Animation `turn` | Bei der Drehung schiebt sich der Baum vor die Figur. |
| Lade-Würfel (`.glb` und Sprite) | Der Lade-Zustand im Kontaktknopf dauert nur Sekundenbruchteile. |
| Partikel Funken und Blätter | Die Werkbank-Szene bringt eigene Funken mit; Blätter passen zu keiner Seite. |
| Launcher-AFK-Szenen (Lesen, Sonnenpause, Handy, Liegestütze) | Lange Ruheszenen mit großen Requisiten, passen nicht auf die Insel und nicht zu kurzen Besuchen. |
| `cheer` auf der Startseite | Der Startseiten-Knopf führt auf die Download-Seite; dort jubelt die Figur. |
| `.bbmodel`, `.animation.json`, Vorschauen, Kontaktbögen, Standbilder | Quellen und Prüfbilder, bleiben im Launcher-Repository. Die Standbilder zeigen die lila Silhouette, nicht den Skin. |

## Dateien

Alle Dateien liegen geschützt unter `resources/media/anim/<name>.bin` (gzip-komprimiert und verwürfelt, siehe
`medien.md`; 355 KB statt 1,2 MB). Darin stecken:

- `<clip>.json`: Figur-Clips im verkleinerten Nyron-Format `{duration, loop, bones, props?, rig?}`
  (Zeiten 5, Werte 4 Nachkommastellen). Clips mit Requisiten haben `rig.groups` und ein Atlas-Bild `<clip>.png`.
- `<objekt>.glb`: Objekte (glTF 2.0, eingebettetes PNG, Animationen pro Knoten, linear).
- `snow.png`, `firefly.png`: Sprite-Streifen 32 × 8 (vier Bilder je 8 × 8).
- `figure-skin.png` und `figure-skin.json` (`{"slim": false}`): der Skin der Figur, neutral benannt. Kein Name
  in Dateien, Texten oder Alt-Texten (Launcher-ADR 0011).

## Aktualisieren

Wenn im Launcher neue oder geänderte Animationen liegen:

```powershell
node tools/anim-assets.mjs ../Client/assets/animations
```

Das Skript liest nur, prüft das Format (jede Requisite hat eine Spur, Atlas ist ein PNG, Objekte sind GLB) und
schreibt alles neu nach `resources/media/anim/`. Neue Clips oder Objekte trägt man oben im Skript in die Listen
ein. Die Medien-Version (`app/Core/Media.php`) ändert sich dabei von selbst, Browser laden also neu.

## Technik

- Module in `public/assets/js/anim/`: `index.js` (Einstieg, von `boot.js` nur auf Seiten mit Bühne geladen),
  `hero.js`, `scenes.js`, `icons.js`, `particles.js`, darunter `vault.js` (lädt und entpackt die geschützten
  Dateien), `stage.js` (Bildschleife, Kamera, Blick),
  `figure.js` (Spielermodell und Clips), `glb.js` (glTF-Leser), `gl.js` (WebGL 1), `boxes.js`, `math.js`.
- Mathematik wie im Launcher: Catmull-Rom-Keys, Euler-Reihenfolge Z·Y·X, Pivots und Skin-UVs wie dort; Clips
  sehen also gleich aus.
- Bilder werden mit `createImageBitmap` dekodiert, damit die CSP (`img-src 'self' data:`) unverändert bleibt.
- Es läuft nur, was zu sehen ist: Die Bildschleife hält an, sobald die Bühne aus dem Bild scrollt oder der Tab im
  Hintergrund ist. Alle Icons teilen sich einen WebGL-Kontext.
- **Bewegung reduzieren** (Systemeinstellung): Startseite zeigt das bisherige Pixel-Art-Bild, die anderen Bühnen
  ein Standbild ihrer Szene, Icons bleiben still.
- Ohne JavaScript oder ohne WebGL: Startseite zeigt das Bild, andere Bühnen verschwinden ohne Lücke.
- Datenschutz: keine Speicherung im Browser, keine Anfragen an andere Server.
- Ausgeliefert über `/m/…` nur an Seiten dieser Website (`medien.md`). Ohne `DecompressionStream` (sehr alte
  Browser) bleibt es beim Bild.
