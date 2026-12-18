# Roadmap

Quelle: `PROJECT_BRIEF.md` Abschnitt 14. Eine Phase ist erst abgeschlossen, wenn alle Kriterien
erfüllt, alle Gates grün und die Phase vom Nutzer freigegeben ist.

## Phase 0 – Fundament  ·  Status: umgesetzt, wartet auf Freigabe

### Aufgaben
- [x] Monorepo (Abschnitt 6), Workspace-Konfiguration, Lints, `cargo-deny`, CI-Workflow
- [x] Pflichtdokumente (13.1), `PROJECT_BRIEF.md` = Prompt unverändert
- [x] Design-Tokens, lokale Schriften, Grundkomponenten (Button, SplitButton, IconButton, SearchInput,
      Tabs, SegmentedControl, Panel, Collapsible, Badge, EmptyState, Skeleton, Modal, Toast, Tooltip,
      DropdownMenu, Popover, ProgressBar, Gated)
- [x] App-Rahmen: rahmenloses Fenster, Titelleiste (Zurück/Vor, Name + echte Version, Screenshots,
      Benachrichtigungen, Instanzen, Anmelden, Fensterknöpfe), Sidebar mit Kürzeln, rechte Leiste
- [x] Alle Seiten mit ehrlichen Leerzuständen; Spielen-Seite mit Gitter, Silhouette, Namensschild,
      Login-Button + Dialog („Noch nicht verfügbar (Phase 1)“, nur Dev-Build)
- [x] `nyron-core`: paths, fs (atomic_write, safe_join + Tests), settings (Modell, Laden/Speichern,
      Migration), task, event, http, Logging mit Rotation
- [x] Tauri-Schicht: AppState, AppError, Bindings (ts-rs), Commands `app_info`, `settings_get`,
      `settings_update`, `system_open_path`, `system_open_url`
- [x] Einstellungen „Allgemein“ (Sprache, Schließen, Animationen) und „Über“; zusätzlich „Speicher“
      (Datenordner öffnen) und „Erweitert“ (Logs öffnen)
- [x] i18n Deutsch/Englisch vollständig (Test prüft gleiche Schlüssel)
- [x] App-Icons aus dem Logo, In-App-Logo (vorläufig dieselbe Variante, siehe `assets/brand/README.md`)
- [x] `nyron-cli paths`, `nyron-cli settings show`
- [x] Zusatz (Nutzerwunsch „mehr Tiefe und Funktionen“): Versionsmanifest + Cache aus Phase 2
      vorgezogen (`nyron-game`), lesende Modrinth-Suche aus Phase 4 vorgezogen (`nyron-content`),
      Systeminfo (RAM, Laufwerk, CPU); Spielen-Seite mit Karten + Update-Verlauf, Profile mit
      Anleitung + Versionsbrowser, Inhalte mit echter Suche + Filtern, Skins mit Vorschau + Hinweisen

### Abnahme (Stand siehe `STATUS.md`)
- [x] `pnpm install` und `pnpm dev` starten ohne Fehler und ohne Konsolenfenster
- [x] Erststart ausgeloggt; Volltextsuche nach Begriffen aus 3.3 außerhalb `docs/` ohne Treffer
- [ ] Navigation, Zurück/Vor, Kürzel, Fensterknöpfe, Größenänderung – **manuell durch den Nutzer bestätigen**
- [x] Layout bei 1100 × 700 geprüft · [ ] 150 % Skalierung – **manuell bestätigen**
- [ ] Sprache umschalten wirkt sofort und bleibt nach Neustart – **manuell bestätigen** (Backend-Persistenz per Test abgedeckt)
- [ ] Gitter pausiert bei minimiertem Fenster / reduzierter Bewegung – **manuell bestätigen** (Logik umgesetzt)
- [x] `pnpm tauri build` erzeugt NSIS-Installer mit Nyron-Icon, Installation pro Benutzer
- [x] Alle Gates grün, CI-Workflow vorhanden (erster CI-Lauf erst mit Remote möglich)
- [x] `STATUS.md`, `ROADMAP.md`, ADR 0001 geschrieben

## UI-Refresh (Design-Kit, `docs/design-kit/NYRON-DESIGN-PROMPT.md`)  ·  Branch `phase/ui-refresh`
- [x] 1 Fundament: Tokens aus einem Akzent, Basis-Styles, Akzent/Radius/Glas einstellbar, Fenster (ADR 0006)
- [x] 2 Shell: Rahmen + Leuchtkanten, Sidebar 96 px, Header 80 px, Rail 328 px mit Portal-API, Lazy-Routen
- [x] 3 UI-Kit: Ton × Variante × Größe als CSS-Skin (Button, IconButton, SplitButton, Card, Modal, Toast, Tooltip, Felder, Toggle, Tabs, Badge/TagBadge, EmptyState, Skeleton) + Dev-Galerie
- [x] 4 Hintergrund: Retro-Grid nach Spec, Qualitätsstufen, Effekt-Einstellung, eigenes Bild (ADR 0008)
- [ ] 5 Spielen: 3D-Spielermodell, Launch-Split-Button mit allen Zuständen
- [ ] 6 Willkommen/Abgemeldet, Konto-Button im Header
- [ ] 7 Profile · 8 Mods · 9 Skins/Capes · 10 Einstellungs-Dialog · 11 Feinschliff

## UI-Klon der Referenz (ADR 0009)  ·  Branch `phase/ui-clone`  ·  Status: freigegeben (15.12.2026)
- [x] Shell 1:1 (Rahmen, Sidebar, Header, Rail mit Widgets), Theme-Store, 16-px-Wurzel, Rundung 0
- [x] Schriften mit Referenz-Geometrie (Silkscreen/Monocraft), Solar-Icons als Offline-Bundle
- [x] UI-Kit im Referenz-Look (Buttons, Karten, Modal, Tooltip, Dropdown, Tabs, Akkordeon, Toasts, Suche)
- [x] Seiten Spielen, Profile, Mods, Skins, Capes
- [x] Einstellungen als Dialog (Suche, Abschnitts-Navigation) · Willkommens-Bildschirm · Profil-Details · Profil-Assistent
- [x] Freigabe durch den Nutzer (15.12.2026)
- [ ] Eigene Prüfung im Tauri-Fenster bei 1100 × 700

## Pixel-Art (Nutzerwunsch, ADR 0011)  ·  Branch `phase/1-accounts`  ·  Status: umgesetzt, wartet auf Freigabe
- [x] Generator `tools/pixel-art` (Spielermodell-Renderer, Hintergrund-Bausteine, Gründer-Skin von Mojang)
- [x] Motive: Feiertags-Streifen, Winter-Nachtwald, Gründer-Posen auf Neon-Bühne
- [x] Anzeige oben in der Leiste der Spielen-Seite (nach Datum), Beschriftung DE/EN, Schneefall
- [x] Skill `byte-nyron-pixel-art` für neue Motive
- [ ] Freigabe durch den Nutzer · Ansicht im Tauri-Fenster

## Spielermodell-Animationen (Nutzerwunsch)  ·  Branch `phase/2-launch`  ·  Status: umgesetzt, wartet auf Freigabe
- [x] Atmen, Winken, Umschauen und vier lange Szenen (Lesen, Sonnenliege, Handyspiel, Liegestütze) aus Blockbench
- [x] Zeitplan über ~8 Minuten, Requisiten und Unterarme, drehbar, pausiert bei verborgenem Fenster
- [ ] Freigabe durch den Nutzer · Ansicht im Tauri-Fenster

## Website-Animationen

- [x] Pakete 1–3 mit sieben Figurenclips für beide Armbreiten, Requisiten, Vorschauen und [Katalog](../assets/animations/we-animations/Website/Website-Animationen.json)
- [x] Paket 4 mit schwebender Insel und Wintervariante
- [x] Paket 5 mit sechs animierten Funktionssymbolen
- [x] Paket 6 mit Lade-Würfel, Partikeln, Blickverfolgung und Offline-Vorschau

## Phase 1 – Konten  ·  Branch `phase/1-accounts`  ·  Status: Anmeldung funktioniert (Mojang-Freigabe erteilt, 17.12.2026), Abnahme offen
- [x] Gerätecode-Anmeldung, Kette Microsoft → Xbox → XSTS → Minecraft → Besitz → Profil (`nyron-auth`)
- [x] Browser-Anmeldung (Auth-Code + PKCE, Loopback auf `localhost`), Gerätecode als Ausweichweg –
      Umleitungs-URI `http://localhost` (Mobile und Desktop) in Azure eingetragen und geprüft (16.12.2026)
- [x] DPAPI-Speicherung (ADR 0010), Refresh mit Rotation, stiller Refresh beim Start, Mehrfachkonten,
      Kontomenü, Konto entfernen, Einstellungen → Konten
- [x] Alle Fehlerfälle aus 10.1.4 mit Meldungen und Aktionen; `wiremock`-Tests aller Fehlerpfade
- [x] Spielen-Seite eingeloggt: echter Name, 3D-Skin + Cape, Kopf in der Titelleiste (lokal gerendert,
      Texturen gecacht); Namensschild dreht mit dem Modell, Nyron-Logo vor dem Namen
- [x] Konten per Gedrückthalten und Ziehen sortieren (Kontomenü und Einstellungen → Konten);
      Anmeldeseite im Browser mit Launcher-Schriften und CSS-Animationen
- [x] Zusatz (Nutzerwunsch): Dateien ins Profil ziehen (Mods, Ressourcen-, Shader-, Datenpakete werden
      erkannt und einsortiert), Unterordner pro Profil sofort angelegt, eigene Block-Texturen als
      Profilbilder, Leiste nur noch „Weiterspielen“ (Rechner, Notizen, Uhr entfernt)
- [x] Token-Erneuerung vor dem Spielstart (`launch_auth` in `commands/play.rs`)
- [ ] Abnahme: echtes Konto (nach Azure-Freigabe), Neustart behält Anmeldung, keine Tokens im Klartext

## Phase 2 – Profile und Vanilla-Spielstart
- [ ] ~~Versionsmanifest + Cache~~ (in Phase 0 vorgezogen), Profil-CRUD inkl. Gruppen, Profil-Dialog, Profilliste, Profildetails
- [x] Installations-Pipeline, Download-Engine, Task-Zentrale, Java-Runtimes von Mojang
- [x] Argumentaufbau, Start, Live-Konsole, Instanzen-Popover, Spielzeit, Absturzerkennung, Reparieren
- [ ] Abnahme: 26.4, 1.21.11, 1.20.1, 1.16.5, 1.12.2, 1.8.9 und eine Beta starten; `--dry-run`-Snapshots

## Phase 3 – Fabric und Quilt
- [ ] Loader-Auswahl, Installation über Meta-APIs, `inheritsFrom`-Merge
- [ ] Abnahme: Fabric/Quilt für aktuelle 26.x und 1.20.1 starten; Fabric API aus `mods/` lädt

## Phase 4 – Modrinth
- [x] Inhalte-Seite komplett (Suche/Filter lesend bereits in Phase 0), Installation mit Abhängigkeiten, Inhaltsindex, Profil-Tab „Inhalte“ (17.12.2026 vorgezogen; Modpacks noch nicht)
- [ ] Hash-Identifikation, Update-Prüfung, `.mrpack`-Import/-Export
- [ ] Abnahme: Sodium + Iris + Shaderpack; Modpack-Import; Updates erkannt; Rate-Limits beachtet

## Phase 5 – Skins und Capes
- [ ] Skin-Bibliothek, Hochladen/Anwenden/Zurücksetzen, Classic/Slim, Import, Capes-Auswahl

## Phase 6 – Schnellbeitritt, Screenshots, Benachrichtigungen
- [ ] Serverliste mit Ping/SRV/Favicon/MOTD, Quick Play, Screenshot-Galerie, Benachrichtigungszentrale
- [ ] Hinweis bei wiederhergestellten (beschädigten) Einstellungen als Benachrichtigung

## Phase 7 – NeoForge und Forge
- [x] Installer-Prozessoren, Versionen, Tests (vorgezogen 15.12.2026; am 18.12.2026 nach ADR 0012 neu
      geschrieben, Backend + CLI, echte Installationen geprüft)
- [ ] Fortschrittsanzeige der Stufe „Prozessoren“ im Frontend, Start mit echtem Konto (Phase 1)

## Phase 8 – CurseForge
- [x] Anbieter-Umschalter, Suche, Installation, gesperrte Downloads (17.12.2026 vorgezogen)
- [ ] Fingerprints, Modpack-Import

## Phase 9 – Release 1.0
- [ ] Signierter Auto-Updater, Installer-Feinschliff, Code-Signing, Datenordner verschieben,
      Java-Erkennung, Diagnose-Export, generierte vollständige Lizenzliste (Lizenztexte aller Rust- und
      npm-Abhängigkeiten im Ordner `licenses` des Installers, ADR 0012), Performance- und A11y-Audit
- [ ] Lizenztext (`LICENSE`, ADR 0012) und beibehaltenes Aussehen vor dem ersten öffentlichen Release
      anwaltlich prüfen lassen
