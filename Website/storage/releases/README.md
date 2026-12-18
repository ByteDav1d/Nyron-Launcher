# Versionsdaten (Weg B)

Hier liegt auf dem Server die Datei `releases.json`. Sie wird nie mit hochgeladen, wenn sie lokal fehlt, und
nie überschrieben: Sie ist die einzige Quelle für Download-Seite, Changelog, Feed und Sitemap.

- Schema: Version 1, beschrieben in `docs/integrations/releases.md`.
- Neuer Eintrag: `node tools/release-entry.mjs <Pfad zur Installer-Datei> <Version> [stable|prerelease]` gibt
  einen fertigen Eintrag mit Größe und SHA-256 aus. Release-Notes in beiden Sprachen ergänzen, `signed` und
  `min_windows` prüfen, Eintrag oben in `releases` einfügen.
- Ist die Datei ungültig, zeigt die Website „Noch keine öffentliche Version“ und schreibt den Grund ins
  Protokoll (`storage/logs/app-*.log`). Nichts wird halb angezeigt.
- Testdaten gehören nie hierher, nur nach `tests/fixtures/`.
