# AGENTS.md – Website nyronclient.com

## Projekt in 4 Sätzen
Offizielle Website von Nyron Client in nativem PHP 8.5 ohne Framework, gehostet auf einem KeyHelp-Webspace
(Apache, PHP-FPM), ausgeliefert per FTP. Der verbindliche Auftrag steht in [`docs/PROMPT.md`](docs/PROMPT.md),
wie gebaut, gesichert und ausgeliefert wird, regelt der Skill `byte-php-website` (zuerst laden). Gebaut wird in
Phasen nach [`docs/ROADMAP.md`](docs/ROADMAP.md); jede Phase endet mit Davids Abnahme. Der Launcher liegt
nebenan in `../Client/` und wird von hier aus nur gelesen.

## Harte Regeln (Kurzfassung, Wortlaut in `docs/PROMPT.md` Abschnitt 4)
1. Keine erfundenen Inhalte: Aussagen über den Launcher nur aus `content/claims.php` mit Status `approved`.
2. Keine Fremdmarke (Begriffsliste nur in `../Client/docs/PROJECT_BRIEF.md`, Regel 3.3), keine blaue Farbwelt,
   kein „zu viel Minecraft-Optik“ (Davids Rückmeldung), keine gelben Markierungen.
3. Keine Geheimnisse im Repository: `config/config.local.php` und `storage/` sind ignoriert.
4. Keine Anfragen an fremde Server, keine Speicherung im Browser ohne Einwilligung.

## Ordner
| Pfad | Inhalt |
|---|---|
| `public/` | einzige Web-Wurzel: `index.php` (Front-Controller), `assets/` (CSS, JS, Schriften, Icon-Sprite), `downloads/` (Installer per FTP, nicht in Git) |
| `app/Core/` | Kernel, Router, Request/Response, Sessions, CSRF, CSP, Sicherheits-Header, Rate-Limit, Logger, Views, Setup-Prüfung, Medien |
| `app/Http/` | `routes.php`, `paths.php` (Adressen je Sprache), Controller je Seite |
| `app/Views/` | Layout, Teilstücke, Komponenten, Seiten |
| `app/Content/`, `app/Releases/` | Markdown, Hilfe, Freigaben (`Claims`); Versionsdaten (`ReleaseSource`, ADR 0001) |
| `content/` | Texte: Hilfe, FAQ, Anmeldefehler, Rechtstexte, `claims.php`, `license.txt` (Kopie von `../Client/LICENSE`) |
| `lang/` | Oberflächentexte `de.php`, `en.php` (gleiche Schlüssel) |
| `config/` | `config.php` (eingecheckt), `config.local.php` (nur lokal/Server, Vorlage `.example`) |
| `resources/media/` | Bilder und Animationen, ausgeliefert nur über `/m/…` (siehe `docs/integrations/medien.md`) |
| `storage/` | Logs, Sessions, Rate-Limit, `releases/releases.json` – nicht in Git |
| `build-release.bat`, `tools/package.ps1` | baut die Upload-ZIP (`release/`, Details `docs/integrations/auslieferung.md`) |
| `tools/` | Node-Skripte: `anim-assets.mjs` (Animationen aus `../Client/assets/animations`), `build-icons.mjs`, `colors.mjs`, `release-entry.mjs` |
| `tests/fixtures/` | Testdaten (z. B. `releases.json`) |
| `.tools/php85/` | portables PHP für den lokalen Server (nicht in Git) |
| `docs/` | PROMPT, ROADMAP, STATUS, USER_ACTIONS, TEXTE, ADRs, Integrationen, Rechtsquellen |

## Befehle
```powershell
# Lokaler Server (oder Claude-Code-Vorschau "nyron-website")
.\.tools\php85\php.exe -S 127.0.0.1:8080 -t public public/index.php
# Syntaxprüfung aller PHP-Dateien
Get-ChildItem -Recurse -Filter *.php | Where-Object FullName -notmatch "\\.tools\\" | ForEach-Object { .\.tools\php85\php.exe -l $_.FullName }
# Animationen aus dem Launcher übernehmen
node tools/anim-assets.mjs ../Client/assets/animations
# Upload-ZIP bauen (Menü: Erstinstallation oder Update), Ergebnis in release/
.\build-release.bat
```

## Session-Protokoll
Zu Beginn `docs/STATUS.md` und `docs/ROADMAP.md` lesen. Am Ende prüfen (Skill), `docs/STATUS.md` und
`docs/ROADMAP.md` fortschreiben, committen mit Bereich `website` (`feat(website): …`) und David berichten.
