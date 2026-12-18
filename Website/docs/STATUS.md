# Status

## Stand 2026-12-18: Phase W1 gebaut, Abnahme durch David offen

Seit 18.12.2026 Teil des gemeinsamen Repositorys `NyronClient` (Ordner `Website/`, Launcher in `../Client/`).

### Fertig in W1

- **Startseite**: Hero (Vorschlag A), Download-Knopf mit Menü oder ehrlichem „Noch keine öffentliche Version“,
  Eckdaten, Pixel-Art nach Saison (1.12. bis 6.1. Winterwald, sonst Willkommensbild), Funktionen (als Tabs, sobald
  Bildschirmfotos unter `resources/media/img/screens/` liegen), Sicherheit, aktuelle Version, FAQ-Auswahl, Hilfe,
  Schluss-Download, strukturierte Daten.
- **Download**: Version, Datum, Größe, System, Signatur, Datei; Prüfsumme mit PowerShell-Befehl; Installation;
  Systemanforderungen; Datenordner; Vorabversionen; leerer Zustand.
- **Changelog**: Liste mit Seiten (20 je Seite), Einzelseiten mit Nachbarn und Download, Atom-Feed.
- **Hilfe**: Suche (Taste „/“), Themen, 13 FAQ, 2 Artikel, 13 Seiten zu Anmeldefehlern (Codes aus dem Launcher).
- **Kontakt**: Formular mit Prüfung, Themenfeldern, Honeypot, Mindestzeit, Rate-Limit (5 in 15 Minuten),
  Ergebnis „Noch nicht verschickt“ mit Kopier- und Mail-Knopf. Nichts wird gespeichert oder verschickt.
- **Rechtliches** (Entwürfe): Impressum, Datenschutz, Nutzungsbedingungen mit Archiv, Lizenzen mit Tabelle der
  Schriften/Icons und Lizenztext des Launchers unter `/lizenzen/lizenz.txt`; Inhaltsverzeichnis, Ankerlinks, Druckansicht.
- **Animationen** (`docs/integrations/animationen.md`): Spielfigur auf schwebender Insel im Hero (Winterinsel
  1.12. bis 6.1., Schnee bzw. Glühwürmchen, Blick folgt der Maus, Zeigen auf den Download-Knopf), bewegte
  Funktions-Icons, Figuren auf 404, 503, Hilfe, Download und Changelog. Eigener WebGL-Abspieler ohne fremde
  Bibliothek, `tools/anim-assets.mjs` holt die Dateien aus dem Launcher-Repository.
- **Technik**: Versionsdaten über `ReleaseSource` (ADR 0001), Markdown-Renderer mit Allowlist, Freigabe-System
  für Texte (`content/claims.php`, Front-Matter `status`), Fehlerseiten mit Vorschlag bei Tippfehlern,
  Sitemap mit hreflang, Robots, `security.txt` (nur wenn `security.contact` gesetzt), Open-Graph-Angaben,
  Log-Aufbewahrung 14 Tage, `public/downloads/.htaccess`, `tools/release-entry.mjs`.

### Geprüft (lokal, PHP 8.5 eingebauter Server, nicht Apache)

- `php -l` für alle PHP-Dateien, `node --check` für alle Skripte: ohne Fehler. Sprachdateien: gleiche Schlüssel.
- Alle Seiten in beiden Sprachen 200; unbekannte Version, unbekannter Fehlercode, Archivdatum 404; Tippfehler-
  Vorschlag (`/downlod` → `/download`).
- Mit Testdatei `tests/fixtures/releases.json`: Download, Changelog, Einzelseiten, Feed, Sitemap; HTML in
  Release-Notes wird escaped, `javascript:`-Links fallen weg.
- Kontakt: ohne Herkunft 403, Fehler 422 mit Fehlerliste, zu schnell und Honeypot still gefiltert (Protokoll),
  6. Absendung 429 mit `Retry-After`; Themenfelder blenden sich ein und aus.
- Entwürfe sind lokal nicht mehr markiert (kein gelber Rahmen); erkennbar nur am Tooltip „Entwurf, nicht
  freigegeben“ und an `status` in den Inhaltsdateien.
- Browser bei 1440, 900 und 375 px: kein waagerechter Überlauf (zwei Fehler auf dem Handy gefunden und behoben:
  Hero-Überschrift und lange deutsche Wörter in Überschriften, Download-Knopf zu breit).
- Ohne Entwürfe (`show_drafts` aus): Entwurfstexte unsichtbar, Hilfe-Artikel 404, Rechtstexte erreichbar.
- Suche nach verbotenen Begriffen und Gedankenstrichen außerhalb `docs/`: keine Treffer.
- Animationen im Browser (1024, 1280 und 375 px): alle Bühnen laufen ohne Konsolenfehler, Requisiten (Karte,
  Hammer, Lupe, Paket) sitzen in der Hand, Hover der Icons, Zeigen, Jubel per Klick, Paket nur bei frischer
  Version (Testdatei mit Datum angepasst, danach entfernt), Wartungsseite, Standbild bei „Bewegung reduzieren“
  (simuliert), kein waagerechter Überlauf.

### Nicht geprüft

- Animationen auf echten Handys, in Safari/Firefox, mit echter Systemeinstellung „Bewegung reduzieren“, Lighthouse-
  Werte mit Animationen; Blockbench-Ansicht der gelieferten Dateien.
- Apache/`.htaccess` (erst auf dem Webspace), echter Download einer Installer-Datei, Druckansicht im Druckdialog,
  Screenreader, Safari/Firefox.

### Offen (siehe `USER_ACTIONS.md`)

- Design-Richtung (Rückmeldung „zu viel Minecraft-Optik“), Freigaben D1, D2, D11, D12, Vorschaubilder,
  Bildschirmfotos, Deinstallations-Abschnitt, Keyweb-Logdauer und AV-Vertrag, CurseForge-Freigabe.

### Wieder aufnehmen

Portables PHP 8.5 liegt in `Website\.tools\php85` (von Git ignoriert). Lokalen Server starten (oder in Claude Code die Vorschau `nyron-website`):

```powershell
Set-Location 'C:\Users\david\Desktop\Projects\NyronClient\Website'; & '.\.tools\php85\php.exe' -S 127.0.0.1:8080 -t public public/index.php
```

Mit Testversionen ansehen: in `config/config.local.php` unter `releases` den Eintrag
`'file' => 'tests/fixtures/releases.json'` setzen, danach wieder entfernen.

## Verlauf

- 2026-12-18: `build-release.bat` und `tools/package.ps1` bauen die Upload-ZIP nach `release/` (Menü: 1
  Erstinstallation mit erzeugter `config.local.php`, 2 Update ohne Konfiguration und `storage/`); Allowlist,
  Prüfungen und Ablauf in `docs/integrations/auslieferung.md`. Getestet: beide Pakete gebaut, Inhalt gelesen
  (keine README-, AGENTS-, Beispiel-, Test-, Doku- oder Dev-Dateien), Erstinstallation entpackt und mit dem
  PHP-Server gestartet: Setup-Prüfung 503 wie vorgesehen, mit `enabled=false` alle öffentlichen Seiten 200,
  unbekannte Adresse, `/dev/komponenten`, `/config/config.php`, `/app/bootstrap.php`, `/storage/.htaccess` 404.
  Nicht geprüft: Upload auf den echten Webspace (Apache/`.htaccess`).

- 2026-12-18: Projekt umgezogen nach `C:\Users\david\Desktop\Projects\NyronClient\Website\` und Teil des
  gemeinsamen Repositorys mit dem Launcher (`../Client/`); das leere eigene Git-Repo ist entfernt. Portables PHP
  in `.tools/php85` (ignoriert), Vorschau `nyron-website` in `../.claude/launch.json`, neue `AGENTS.md`,
  `tools/build-icons.mjs` liest die Icons aus `../Client`. Lokale Sessions und Logs gelöscht. Geprüft: alle
  Seiten 200, unbekannte Adresse 404, `php -l` und `node --check` ohne Fehler, `icons.svg` neu erzeugt und
  byte-gleich, `content/license.txt` gleich `../Client/LICENSE`.

- 2026-12-18: Lizenz des Launchers umgestellt (Launcher-ADR 0012, Weg B): Lizenzseite erklärt die eigene
  Freeware-Lizenz, `/lizenzen/lizenz.txt` liefert `LICENSE` des Launchers wörtlich (Kopie in
  `content/license.txt`, bei jeder Änderung neu kopieren), GPL-Text und Abschnitte „Quellcode“ und „Übernommener
  Code“ entfernt, Nutzungsbedingungen verweisen auf die Lizenzseite.
- 2026-12-18: Bilder, Logo und Animationen nach `resources/media/` verlegt, Auslieferung nur an eigene Seiten über
  `/m/…`, Animationen komprimiert und verwürfelt (`integrations/medien.md`). Systemanforderungen auf Betriebssystem,
  Konto und Internet gekürzt, WebView2-Schritt aus der Installation entfernt. Lizenzwunsch geprüft: mit dem
  übernommenen GPL-Code nicht umsetzbar, Entscheidung offen (USER_ACTIONS W1-9).
- 2026-12-18: Animationen eingebaut (Auswahl aus Paket 6 und den Launcher-Clips, Begründung in
  `integrations/animationen.md`).
- 2026-12-18: Davids Rückmeldung umgesetzt: keine gelben Linien mehr (Entwurfs-Rahmen entfernt, Entwurfs-Hinweis
  grau, Vorabversion-Badge neutral, Hinweisboxen lila), Kontaktseite neu geordnet (Anschrift und Impressum unten,
  Felder gleich hoch, Hinweis „Nur für die Antwort“ entfernt, unter 1100 px einspaltig), Systemanforderungen als
  einzelne Kästen, mehr Abstand auf allen Seiten.
- 2026-12-18: W1 gebaut (alle öffentlichen Seiten), Doku ROADMAP, USER_ACTIONS, TEXTE, ADR 0001,
  `integrations/releases.md`, `legal/QUELLEN.md`.
- 2026-12-18: W0 gebaut (Fundament, Design-System, Galerie), auf Davids Wunsch angehalten.
