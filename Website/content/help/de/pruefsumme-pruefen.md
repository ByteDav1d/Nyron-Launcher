---
title: Prüfsumme prüfen
topic: installation
order: 1
alt: check-the-checksum
updated: 2026-12-18
status: draft
---
Mit der Prüfsumme stellst du sicher, dass deine Datei genau die ist, die wir veröffentlicht haben. Ist beim Herunterladen etwas schiefgegangen oder wurde die Datei verändert, stimmt die Prüfsumme nicht mehr.

## So prüfst du die Datei

1. Lade den Installer von der [Download-Seite](/download).
2. Öffne den Ordner, in dem die Datei liegt, zum Beispiel „Downloads“.
3. Klicke mit gedrückter Umschalttaste mit der rechten Maustaste in den Ordner und wähle „PowerShell-Fenster hier öffnen“ oder „Im Terminal öffnen“.
4. Führe den Befehl aus, der auf der Download-Seite unter „Prüfsumme“ steht. Er sieht so aus:

```powershell
Get-FileHash .\nyron-client-VERSION-setup.exe -Algorithm SHA256
```

5. Vergleiche den Wert in der Spalte „Hash“ mit dem Wert auf der Download-Seite. Groß- und Kleinschreibung spielt dabei keine Rolle.

## Wenn die Werte nicht übereinstimmen

Starte die Datei nicht. Lösche sie, lade sie erneut von der [Download-Seite](/download) und prüfe noch einmal. Stimmen die Werte dann immer noch nicht, schreib uns über das [Kontaktformular](/kontakt).
