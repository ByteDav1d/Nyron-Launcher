---
title: Wo Nyron Daten ablegt
topic: privacy
order: 2
alt: data-folder
updated: 2026-12-18
status: draft
---
Nyron Client legt alles, was er braucht, in einem Ordner in deinem Windows-Benutzerprofil ab:

```text
%APPDATA%\NyronClient
```

So öffnest du ihn: Drücke Windows-Taste und R, gib den folgenden Befehl ein und bestätige mit Enter.

```text
explorer %APPDATA%\NyronClient
```

## Was dort liegt

- `profiles`: deine Profile, jedes mit eigenem Ordner für Mods, Einstellungen und Welten
- `settings.json`: die Einstellungen des Launchers
- `accounts.json`: die Liste deiner Konten (Name und Profil, keine Anmeldedaten)
- `secrets`: deine Anmeldedaten, verschlüsselt mit Windows, nur für deinen Windows-Benutzer lesbar
- `skins`, `cache`, `meta`: zwischengespeicherte Daten wie Skins und Versionslisten
- `logs`: Protokolle, die bei der Fehlersuche helfen

## Anmeldedaten

Anmeldedaten liegen nur verschlüsselt im Ordner `secrets`. Sie verlassen deinen PC nicht in Richtung Nyron: Der Launcher spricht für die Anmeldung nur mit Microsoft, Xbox und Mojang.
