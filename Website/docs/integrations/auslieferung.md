# Auslieferung: `build-release.bat`

Ein Doppelklick auf `build-release.bat` (Ordner `Website/`) baut die ZIP-Datei zum Hochladen. Sie landet in
`release/` (von Git ignoriert), Name `nyron-website-<Datum>-<Zeit>-first-install.zip` oder `…-update.zip`.
Mit Argument ohne Menü: `build-release.bat 1` (Erstinstallation) oder `build-release.bat 2` (Update), optional
dahinter eine andere Adresse (`https://…`); Standard ist `app.url` aus `config/config.php`.

| Modus | Inhalt | Wann |
|---|---|---|
| 1 Erstinstallation | alle Laufzeitdateien + erzeugte `config/config.local.php` (`env` prod, richtige Adresse, Setup-Prüfung aus) + leere Ordner `storage/logs`, `sessions`, `cache`, `releases` | erste Lieferung auf einen leeren Webspace |
| 2 Update | dieselben Dateien **ohne** `config.local.php` und ohne `storage/`-Inhalte | jede weitere Lieferung, überschreibt nichts Eigenes |

## Was im Paket ist (Allowlist in `tools/package.ps1`)

`.htaccess`, `app/` (ohne `app/Views/pages/dev`), `config/config.php`, `content/`, `lang/`, `public/`,
`resources/media/`, `storage/.htaccess`.

Nie im Paket: `docs/`, `tests/`, `tools/`, `assets-src/`, `.tools/`, `.git`, README-, AGENTS- und CLAUDE-Dateien,
`*.example`, `config.local.php` aus dem Projektordner (die lokale Entwicklungsdatei), Logs, Sessions, Installer
(`.exe`), Archive, `releases.json`.

## Was das Skript prüft

- `config/config.php` hat `app.env` = `prod`, `content.show_drafts` = `false`, `app.maintenance` = `false`.
- Adresse beginnt mit `https://`.
- Pflichtdateien vorhanden (Front-Controller, beide `.htaccess`, Schriften, Icon-Sprite, Sprachdateien, Lizenztext).
- `php -l` für jede PHP-Datei des Pakets (`.tools\php85\php.exe`, sonst `php` aus dem Pfad; ohne PHP übersprungen).
- Kein Geheimnis-Muster (`client_secret`, `api_key`, `password`, `smtp_pass` mit Wert).
- Aufbau in einem frischen Ordner, ZIP mit Schrägstrichen, danach Rücklesen: jede Datei gleicht ihrer Quelle,
  nichts Unerwünschtes, Update ohne `config.local.php` und `storage/`.

## Hochladen

1. Per FTPS in den Ordner der Domain auf dem KeyHelp-Webspace (der Projektordner, nicht `public/`; die
   Root-`.htaccess` leitet nach `public/`). Dotfiles im FTP-Programm sichtbar machen.
2. Erstinstallation: Seite öffnen, sie läuft sofort. Die Setup-Prüfung ist aus; zur Diagnose in
   `config/config.local.php` `'setup' => ['enabled' => true]` setzen. `storage/releases/releases.json` und die Installer-Datei in
   `public/downloads/` lädt man getrennt hoch (siehe `releases.md`).
3. Sperrprüfung nach dem ersten Upload: `/.git/HEAD`, `/config/config.php`, `/app/bootstrap.php`,
   `/storage/.htaccess` müssen 403 oder 404 liefern, `/gibt-es-nicht` die Fehlerseite.
