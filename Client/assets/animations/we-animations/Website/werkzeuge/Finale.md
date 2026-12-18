# Paket 6 verwenden

Die ZIP vollständig entpacken und [Vorschau.html](../Vorschau.html) im Browser öffnen. Die HTML-Datei enthält Bewegung, Geometrie, Texturen und einen eigenen Software-Renderer. Sie funktioniert auch einzeln ohne Server, Internetzugriff oder zusätzliche JavaScript-Bibliothek. Die Ansicht zeigt die neutrale Silhouette. Sie liest keine Kontodaten und keinen Skin.

## Bedienung

Über Figur, Objekte oder Partikel eine Szene auswählen. Bei den Objekten lassen sich die einzelnen Phasen oben rechts auswählen. Ziehen dreht die Ansicht. Das Mausrad zoomt. Die Zeitleiste hält das Bild beim Verschieben an. Über die Schaltfläche ↻ kann die Wiederholung ausgeschaltet werden. Bei aktivierter Bewegungsreduktion startet die Vorschau pausiert. Für die Blickverfolgung unter Figur „Ruhig stehen und atmen“ auswählen und die Maus bewegen.

## Integration

Alle Katalogpfade sind relativ zu `Website-Animationen.json`. Die sieben Einträge mit `existing: true` verweisen wie bisher auf `../../Alle Animationen/`. Bei einer Veröffentlichung diese Pfade zum eigenen Bestand auflösen. Das Archiv enthält die neuen Modelle und Clips. Für die eigenständige Vorschau sind die benötigten Daten aller Szenen eingebettet. Nach Änderungen an den Originalen die Vorschau neu erstellen.

Für den Lade-Würfel die GLB-Animation `roll` in 0,8 Sekunden wiederholen. Alternativ die zwölf 64 × 64-Bilder des PNG-Streifens von links nach rechts mit 15 Bildern/s zeigen. Die Einstellung `smoothing` der Partikel bleibt deaktiviert. Die vier Sprite-Pfade sind relativ zur Partikel-JSON. Die saisonalen Grenzen der Schneeflocke gelten einschließlich des 1. Dezembers und des 6. Januars. Partikel außerhalb des Zeitraums auslassen. Negative Y-Geschwindigkeit bedeutet Aufstieg.

Pro Figur mit `createGaze()` aus dem ES-Modul eine Instanz anlegen. Die JSON-Werte sind als Standardwerte im Modul enthalten. Die Position auf die sichtbare Fläche normieren. Links und oben entsprechen −1, die Mitte 0, rechts und unten +1. Auch ohne Mausbewegung jedes Bild mit der aktuellen monotonen Zeit in Sekunden auswerten. Während anderer Aktionen `idle=false` übergeben. Die XYZ-Ausgabe in Grad auf die aktuelle Grundpose addieren, ohne sie über mehrere Bilder aufzusummieren.

```js
import { createGaze } from "./Referenz/Blickverfolgung.js";
const gaze = createGaze();
function offsets(x, y, nowMs, clipId) {
  return gaze(x, y, nowMs / 1000, clipId === "idle");
}
```

## Neu erstellen

In der Python-Umgebung aus [Anleitung.md](Anleitung.md) mit NumPy, Pillow und imageio-ffmpeg im Projektstamm ausführen.

```powershell
python -B "assets/animations/we-animations/Website/werkzeuge/package6.py"
```

Der Build benötigt den vorhandenen Launcher-Bestand und die entpackten Dateien von Paket 5. Die ZIP von Paket 5 liegt daneben. Fehlt sie, wird sie mit den früheren Skripten aus den ursprünglichen Eingaben neu erstellt. Der Build überschreibt die generierten Ausgaben und die zugehörige ZIP. Die Quelldateien des Launchers bleiben unverändert.

`loader.py` erstellt den Würfel, `effects.py` erzeugt die Sprites und die Blicksteuerung. `gallery.py` verarbeitet den Katalog und die GLB-Puffer mit `viewer.template` zu einer HTML-Datei. `package6.py` prüft die Daten und verpackt alle sechs Lieferungen.