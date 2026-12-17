# Prompt für Codex: Emote „Anime-Sprung“ in Blockbench

Alles unterhalb der Linie in Codex einfügen. Als Anhänge mitgeben (liegen im selben Ordner):
`emote-anime-jump.html` (Vorschau, im Browser öffnen) und `emote-anime-jump.tracks.json` (Rohdaten der
Vorschau). Dazu den Skin `tools/pixel-art/skins/bytedav1d.png` aus dem Repository.

---

## Aufgabe

Erstelle in **Blockbench** (bevorzugt; Blender nur, falls Blockbench etwas nicht kann) eine hochwertige,
originale Animation für ein Minecraft-Java-Spielermodell: das Emote **„Anime-Sprung“** für den
Minecraft-Launcher „Nyron Client“. Die Figur steht im Launcher auf der Startseite, steht normalerweise
ruhig herum (Idle) und spielt ab und zu zufällig dieses Emote ab. Später soll dieselbe Animation auch
im eigenen Client laufen.

Als Vorlage dient eine grobe, aus Code gerechnete Vorschau (`emote-anime-jump.html`, mit Zeitleiste und
0,25×-Tempo). Sie zeigt **Ablauf und Timing**, ist aber steif. Deine Aufgabe ist eine deutlich bessere,
flüssige und ausdrucksstarke Version mit sauberem Animations-Handwerk – kein 1:1-Nachbau der Kurven.

## Ablauf (Gesamtlänge ca. 3,5 s, nicht loopend)

| Zeit | Phase | Was passiert |
|---|---|---|
| 0,00–0,20 s | Ausholen | Schnell und tief in die Knie, Oberkörper nach vorn, Arme schwingen nach hinten, Kopf leicht gesenkt. |
| 0,20–0,70 s | Absprung | Explosiver Sprung mit viel Energie (Anime-Stil): Körper streckt sich, Rücken leicht durchgestreckt, beide Arme schießen nach oben, Beine im Spagat-Kick. Höhe ca. 18–20 Modellpixel. |
| 0,70–2,40 s | Schweben + Winken | Anime-typisch **lange in der Luft** mit leichtem Schweben (kleines Auf und Ab). Beide Arme hoch im V und **winken die ganze Zeit schnell hin und her** (ca. 10 Halbschwünge). Fast synchron, aber nicht roboterhaft: ein Arm läuft minimal versetzt (ca. 1–2 Frames) und schwingt etwas weniger weit. Kopf schaut zum Betrachter. |
| 2,40–2,90 s | Fallen | Das Winken hört auf, die Arme sinken zur Seite (Balance), schneller Fall (ease-in, wirkt schwer). |
| 2,90–3,12 s | Landung | Weiches Abfedern beim Aufkommen (Körper tiefer, Oberkörper nach vorn), kleiner Nachschwung der Arme. |
| 3,12–3,50 s | Zurück | Fließend zurück in die Ruhepose; Endpose = Startpose = Idle-Ruhepose. |

## Was ausdrücklich besser werden muss

1. **Hände/Arme richtig ausrichten:** In der Vorschau zeigen die Hände beim Winken etwas nach hinten –
   von vorn sieht das falsch aus. Beim Winken müssen die Arme so gedreht sein (auch um ihre eigene
   Längsachse), dass von vorn die **Innenseite/Handfläche zum Betrachter** zeigt und die Arme klar als
   „winkende, ausgestreckte Arme zu dir“ lesbar sind. Kein Arm darf hinter oder in den Kopf geraten.
2. **Animations-Prinzipien:** Antizipation, Überschwinger und Nachschwingen (Follow-through) an Armen
   und Kopf, Timing-Kontrast (schnelles Ausholen/Absprung, langes Schweben, schweres Fallen),
   saubere Bézier-/Catmull-Rom-Kurven, keine linearen Knicke, kein Ruckeln, keine Sprünge in den Werten.
3. **Lesbarkeit von vorn:** Die Kamera im Launcher schaut von vorn auf Augenhöhe, höchstens ca. 20°
   gedreht. Jede Pose muss aus dieser Sicht klar sein (Silhouette prüfen).
4. **Kein Clipping:** Arme nicht durch Kopf oder Körper, Beine nicht ineinander – sowohl mit breiten
   (4 px) als auch mit schmalen Armen (3 px, „slim“).

## Technische Vorgaben

- **Rig = Standard-Spielermodell (64×64-Skin)**, Bones exakt: `root` (nur für Hoch/Runter-Bewegung)
  → `body`, `head`, `rightArm`, `leftArm`, `rightLeg`, `leftLeg`; Overlay-Ebenen (Hut, Jacke, Ärmel,
  Hose) als Teil der jeweiligen Bones mit den üblichen Inflate-Werten. Pivots wie beim Vanilla-Modell
  (Bedrock-Koordinaten): `head`/`body` (0, 24, 0), `rightArm` (−5, 22, 0), `leftArm` (5, 22, 0),
  `rightLeg` (−1.9, 12, 0), `leftLeg` (1.9, 12, 0). Zusätzlich eine Variante mit Slim-Armen testen.
- **Nur Rotation und Position** animieren, **keine Skalierung** und keine zusätzlichen Bones – sonst kann
  der Launcher (three.js/skinview3d) die Animation nicht 1:1 abspielen. Squash/Stretch nur über
  Position und Rotation andeuten.
- Rotationen stetig halten (kein Umspringen von +180° auf −180°), Euler-Reihenfolge dokumentieren.
- Keyframes sparsam, aber genug für weiche Kurven (Richtwert ≤ 40 pro Kanal). Länge 3,5 s, 24 fps.
- **Idle-Animation zusätzlich:** eine ruhige, loopende Steh-Animation (ca. 4 s: Atmen, minimale
  Arm-Bewegung, Kopf schaut leicht umher). Das Emote muss aus dieser Idle-Ruhepose starten und
  wieder genau dort enden, damit der Übergang nahtlos ist.
- **Skin:** nur `bytedav1d.png` (eigener Skin des Gründers) oder ein neutraler grauer Test-Skin.
  **Keine** Mojang-Assets (kein Steve/Alex-Skin, keine Minecraft-Texturen oder -Logos). Die Animation
  muss eine **eigene, originale Arbeit** sein – keine Animationen aus fremden Emote-Mods,
  Ressourcenpaketen oder anderen Launchern übernehmen oder nachbauen.

## Lieferumfang (Ordner `assets/animations/` im Repository)

1. `player-emotes.bbmodel` – Blockbench-Projekt mit Rig, Skin und beiden Animationen
   (`nyron.idle`, `nyron.emote.anime_jump`).
2. `player-emotes.animation.json` – Export im Bedrock-Animationsformat.
3. `anime_jump.nyron.json` und `idle.nyron.json` – zusätzlich ein einfaches, neutrales Format für den
   Launcher: `{ "name", "duration", "loop", "fps", "euler": "XYZ", "units": { "rotation": "deg",
   "position": "px" }, "bones": { "<bone>": { "rotation": [[t, x, y, z], …], "position": [[t, x, y, z], …] } } }`
   mit Werten pro Keyframe und Angabe der Interpolation. Beschreibe in der README die Achsen
   (welche Richtung ist bei Armen „nach vorn“, „nach außen“, beim Kopf „nach unten“).
4. Vorschau-Renders: je ein GIF oder MP4 **von vorn** und **schräg (ca. 20°)**, einmal mit breiten,
   einmal mit schmalen Armen.
5. `README.md` – kurz: was gegenüber der Vorschau verbessert wurde, Timing-Tabelle, Achsen-Konventionen,
   bekannte Grenzen.

## Grenzen

- Keinen Launcher-Code unter `apps/` oder `crates/` ändern – die Einbindung in den Launcher passiert
  separat.
- Keine Dateien außerhalb von `assets/animations/` anlegen oder ändern, nichts committen.
- Kommentare, Dateinamen und Bezeichner auf Englisch, die README auf Deutsch.

## Prüfen, bevor du fertig meldest

- Animation in Blockbench von vorn bei 1× und 0,25× ansehen: Hände zeigen beim Winken zum
  Betrachter, kein Clipping, kein Ruckeln, nahtloser Übergang Idle → Emote → Idle.
- JSON-Dateien sind gültig, Start- und Endpose des Emotes stimmen mit der Idle-Ruhepose überein.
- Slim-Arme getestet.
