# Paket 5 neu erstellen

Die Python-Umgebung aus [Anleitung.md](Anleitung.md) mit NumPy, Pillow und imageio-ffmpeg verwenden. Für die Funktionssymbole ist FFmpeg mit libx264 erforderlich. Im Projektstamm ausführen.

```powershell
python -B "assets/animations/we-animations/Website/werkzeuge/package5.py"
```

Die ZIP von Paket 4 sollte neben dem entpackten Website-Ordner liegen. Fehlt sie, baut das Skript sie nach [Insel.md](Insel.md) neu. Dabei werden generierte Ausgaben im Zielordner überschrieben.

- `symbols.py` beschreibt Geometrie, Texturen und Bewegung der sechs Symbole.
- `symbol_export.py` schreibt Blockbench und GLB. Ein Modellpixel entspricht 1/16 glTF-Einheit.
- `symbol_preview.py` rendert Einzelvideos, Standbilder und Kontaktbögen per Tiefenpuffer auf der CPU.
- `symbol_checks.py` liest beide Formate zurück und prüft die Übergänge und den Zahneingriff.
- `package5.py` erzeugt die Übersicht, ergänzt Katalog und Bericht und prüft das Archiv.

## Abspielen

Beim Eintritt `hover_in` einmal abspielen und die letzte Pose halten. Dann `hover_loop` wiederholen. Beim Verlassen an der nächsten Schleifengrenze `hover_out` einmal abspielen. Für eine direkte Reaktion mitten in einer Bewegung zur Rückkehr überblenden. Die Standbilder sind für reduzierte Bewegung vorgesehen.