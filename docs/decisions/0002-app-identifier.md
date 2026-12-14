# ADR 0002 – App-Identifier `app.nyronclient.launcher`

**Status:** angenommen als Standardwert (Phase 0, 14.12.2026) – **Bestätigung durch den Nutzer offen**

## Kontext
Tauri braucht einen eindeutigen Identifier in umgekehrter Domain-Schreibweise. Er bestimmt u. a. den
Ordner des WebView2-Profils (`%LOCALAPPDATA%\<identifier>`), Registry-Einträge des Installers und
später Updater/Deep-Links. Nach der ersten Veröffentlichung lässt er sich praktisch nicht mehr ändern,
ohne dass Nutzer Daten oder Update-Pfad verlieren.

Zum Zeitpunkt der Entscheidung ist keine eigene Domain bekannt.

## Entscheidung
`app.nyronclient.launcher` (Standardwert aus `PROJECT_BRIEF.md` 15.1), gesetzt in
`apps/launcher/src-tauri/tauri.conf.json`.

Der Datenordner des Launchers (`%APPDATA%\NyronClient`) ist davon **unabhängig** und wird über
`nyron_core::paths::APP_DIR_NAME` festgelegt.

## Alternativen
- Identifier aus einer echten Domain (z. B. `net.<domain>.launcher`) – sobald eine Domain feststeht.
- `com.nyron.client` – könnte mit fremden Domains kollidieren.

## Folgen
- Ändern ist bis zum ersten öffentlichen Release folgenlos; danach nicht mehr.
- Offener Punkt in `docs/USER_ACTIONS.md` (Punkt 1).
