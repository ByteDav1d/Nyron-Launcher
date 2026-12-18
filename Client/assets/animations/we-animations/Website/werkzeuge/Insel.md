# Paket 4 neu erstellen

Die Python-Umgebung aus [Anleitung.md](Anleitung.md) mit NumPy, Pillow und imageio-ffmpeg verwenden. Für die Inseln ist FFmpeg mit libx264 erforderlich. Aus dem Projektstamm starten.

```powershell
python -B "assets/animations/we-animations/Website/werkzeuge/package4.py"
```

Das Skript verwendet die benachbarte ZIP von Paket 3 und deren entpackte Dateien. Fehlt die ZIP, baut es zuerst Paket 3 mit den in der früheren Anleitung genannten Eingaben neu. Die erzeugten Dateien und die ZIP von Paket 4 werden dabei überschrieben.

- `island.py` beschreibt Quader, Atlas und Bewegungen beider Jahreszeiten.
- `objects.py` schreibt Blockbench-Projekte und GLB-Container.
- `island_preview.py` rendert orthografische Ansichten mit Tiefenpuffer auf der CPU.
- `read_object.py` prüft die gespeicherten Modelle. Installierte Zusatzleser trimesh und pygltflib werden automatisch verwendet.
- `package4.py` prüft die Videos und ergänzt Katalog, Bericht und Archiv.

Die separate Spielerfigur am Ursprung der Gruppe `island` verankern. In glTF entspricht eine Einheit 16 Modellpixeln. Die Wintervariante ersetzt die Standardinsel vom 1. Dezember bis einschließlich 6. Januar.