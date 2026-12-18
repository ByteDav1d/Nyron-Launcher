# Paket 3 neu erstellen

Die Skripte benötigen Python 3.11 oder neuer, NumPy und Pillow. Für MP4 wird FFmpeg mit libx264 benötigt. Das Paket `imageio-ffmpeg` liefert dafür eine ausführbare Datei mit. Ohne FFmpeg schreibt das Skript GIFs.

## Eingaben

- Die unveränderte Datei `assets/animations/we-animations/Nyron-Animationsvorlagen.zip`.
- Der Ordner `assets/animations` mit dem Bestand in `Alle Animationen` und der Referenz `afk/glance.animation.json`. **Diese Referenz fehlt seit dem Aufräumen am 18.12.2026** (der Ordner `afk/` war eine Vorfassung und wurde gelöscht): vor einem Neubau in Blockbench aus `Alle Animationen/Umschauen - Breite Arme.bbmodel` den Bedrock-Export nach `assets/animations/afk/glance.animation.json` schreiben. Alle übrigen Referenzen liegen in der Vorlagen-ZIP.

Die ZIP von Paket 3 in `assets/animations/we-animations/` entpacken. Im Ordner `Client` in einer Python-Umgebung ausführen.

```powershell
python -m pip install numpy Pillow imageio-ffmpeg
python -B "assets/animations/we-animations/Website/werkzeuge/build.py"
```

Alternativ lassen sich die Eingaben über `--templates PFAD_ZUR_ZIP` und `--assets PFAD_ZU_ANIMATIONS` angeben. Unter Windows müssen der Bestand und das Ausgabeziel für relative Pfade auf demselben Laufwerk liegen. Prüfungen sind Teil des Builds. Deshalb Python ohne die Option `-O` starten.

## Ablauf

1. `formats.py` liest die ZIP und vergleicht alle Schlüssel der drei Referenzclips mit Blockbench und Bedrock.
2. `motion.py` erzeugt Körperbewegungen, Schwung, Blickwechsel, Schulterpositionen und Fußkontakt.
3. `art.py` zeichnet die beiden Atlanten und baut die Quader für Karte und Lupe. `scenes.py` animiert die Hände und ihre Requisiten. `workshop.py` baut die Pixeltexturen und Modelle der Werkbank, des Pakets und des Papierfliegers. `actions.py` erzeugt die Bewegungen dieser drei Szenen. `geometry.py` prüft die Griffabstände, die Kartenfalz, die Schlagpunkte, die Paketlandung, die Flugbahn und die räumlichen Grenzen.
4. `checks.py` prüft die gespeicherten Dateien und die gedrehten Quader bei 240 Hz.
5. `render.py` rastert die Figuren mit einem Tiefenpuffer auf der CPU. Licht, Kantenschattierung und Bodenschatten gehören zur Vorschau.
6. `build.py` erstellt den Katalog und verpackt den von `report.py` geschriebenen Bericht samt Dateien in `we-animations - Paket 3.zip`. Die ZIP wird zur Kontrolle wieder geöffnet und byteweise mit den Ausgabedateien verglichen.

Bei einem erneuten Lauf werden die Ausgaben von Paket 3 und dessen ZIP im Zielordner neu geschrieben. Die Vorlagen liest das Skript ausschließlich. Der Website-Katalog referenziert die sieben bestehenden Clips an ihrem vorhandenen Speicherort. Für die spätere Veröffentlichung die Pfade zum Bestand gemeinsam mit den übrigen Website-Assets auflösen.
