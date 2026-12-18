# Status

**Aktuelle Phase:** Phase 2 – Profile und Vanilla-Spielstart auf Branch `phase/2-launch` · Installation, Java von Mojang, Start mit dem aktiven Konto, Instanzen und Live-Konsole verdrahtet (17.12.2026). Offen: Abnahme mit echten Starts. Phase 1 wartet weiter auf ihre Abnahme.

## Was funktioniert
- Microsoft-Anmeldung im Browser und per Gerätecode bis zum Minecraft-Profil (Mojang-Freigabe erteilt,
  vom Nutzer am 17.12.2026 bestätigt). Konten werden verschlüsselt (DPAPI) gespeichert und lassen
  sich per Gedrückthalten und Ziehen sortieren.
- Anmeldung im Browser (Auth-Code + PKCE) gebaut und getestet; `http://localhost` ist in Azure
  eingetragen und wird von Microsoft angenommen (16.12.2026). Sie kommt ebenso bis zum Minecraft-Schritt.
- App startet (`pnpm dev`), ausgeloggter Erststart, alle Seiten mit ehrlichen Leerzuständen.
- Spielen-Seite mit Gitter, neutraler Silhouette (ausgeloggt) bzw. echtem Skin; Login-Dialog (Browser oder Code).
- Einstellungen Allgemein/Speicher/Erweitert/Über, DE/EN, Persistenz in `settings.json`.
- Rust-Kern mit Tests, CLI, Gates grün (Rust + Web), Layout bei 1100 × 700 geprüft.
- Echte Daten statt leerer Flächen: Mojang-Versionsliste (Spielen-Karte, Update-Verlauf,
  Versionsbrowser auf „Profile“, Statistik), Systeminfo (RAM, Laufwerk, CPU, RAM-Empfehlung; auch
  unter Einstellungen → Über), Modrinth-Suche mit Filtern auf „Inhalte“ (nur mit `NYRON_CONTACT`).

## Bekannte Probleme / Einschränkungen
- JS-Bundle ~1,1 MB (three.js); Lazy-Loading der 3D-Ansicht später.
- WebGL-Shader-Warnung „Sample Bias“ von three.js/ANGLE in der Dev-Konsole (harmlos).
- Nur eine Logo-Variante vorhanden; Icons vorläufig daraus.
- Modrinth ohne `NYRON_CONTACT` in `.env` nicht nutzbar (ehrlicher Hinweis statt Ergebnissen);
  Live-Test der Suche steht aus, bis der Wert gesetzt ist.
- Release-Installer-Lauf dieser Session: Ergebnis siehe Session-Log.

## Offene VERIFY-Punkte
- CurseForge: Organisationsschlüssel liegt vor (17.12.2026); offen ist nur, ob er im veröffentlichten
  Launcher mitgeliefert werden darf (`USER_ACTIONS.md` Punkt 5). Azure-/Mojang-Anleitung am
  15.12.2026 neu geschrieben und gegen Microsoft Learn, Azure-Seite und Mojang-Formular geprüft.
- CI-Action-Versionen (`actions/checkout@v4` u. a.) beim ersten Remote-Lauf prüfen.
- Hinweis bei wiederhergestellten Einstellungen: Benachrichtigung erst ab Phase 6.
- Manuell zu bestätigen: Fensterknöpfe/Kürzel, 150 % Skalierung, Sprache nach Neustart, Gitter-Pause bei
  Fokusverlust, eigenes Hintergrundbild (Dateidialog im Hintergrundbetrieb nicht testbar).
- `pause_animations_while_playing` wird noch nicht beachtet (Spielzustand in der Oberfläche fehlt, Schritt 5).

## Nächste Schritte
`phase/ui-clone` ist seit 15.12.2026 in `main` (Fast-Forward; enthält Phase 0, UI-Refresh und UI-Klon).
Offen: Freigabe Phase 0 und Tag `phase-0-done` → Phase 1 (Konten).

## Session-Log
### 14.12.2026 – Session 1
- Gemacht: Phase 0 komplett (Workspace, nyron-core, Tauri-Schicht, Frontend, Seiten, Docs).
- Offen: `pnpm tauri build` (NSIS) lief zum Sessionende noch; Installer-Test, Docs-Commit
  ADR 0002–0003, Abschlussprüfung der manuellen Abnahmepunkte.

### 14.12.2026 – Session 2
- Gemacht: Play-Button als Text-Aktion (Variante 22); Ausbau für mehr Struktur und Tiefe: Crates
  `nyron-game` (Manifest) und `nyron-content` (Modrinth lesend), Commands `minecraft_versions`,
  `content_search`, `content_categories`, `system_info`; neue Seitenaufbauten (Spielen, Profile,
  Inhalte, Skins, Über), Panel-/Sidebar-Optik mit mehr Tiefe. Alle Gates und `cargo deny` grün,
  im echten Fenster per Screenshot geprüft.
- Offen: `NYRON_CONTACT` setzen und Modrinth-Suche live prüfen; Freigabe Phase 0.

### 15.12.2026 – Session 3 (Forge/NeoForge aus fremdem Launcher)
- Entscheidung des Nutzers: fremden GPL-Launcher integrieren, eigene Regeln 1.8/3.3 aufgehoben →
  Nyron ist jetzt **GPL-3.0-only** (`LICENSE`, `NOTICE.md`, ADR 0005).
- Gemacht: Forge + NeoForge (Phase 7 vorgezogen) in `nyron-loaders::forge` – Installer-Download,
  Entpacken (`maven/`, `data/`, Legacy-Universal-JAR), Versions-JSON mit `inheritsFrom`
  (`forge-<v>`/`neoforge-<v>`), Prozessoren mit Ausgabe-Prüfung; eingehängt in
  `nyron-game::install` (Stufe `processors`), Tauri `play.rs`, CLI `--loader forge|neoforge:<v>`.
- Geprüft (echte Downloads, eigener Datenordner): NeoForge 21.1.268 (1.21.1), Forge 1.20.1-47.4.28,
  1.16.5-36.2.34, 1.12.2-14.23.5.2859, 1.7.10-10.13.4.1614 – Installation inkl. Prozessoren ok,
  `launch --dry-run` liefert korrekte Hauptklasse/`ignoreList`. Alle Gates + `cargo deny` grün.
- Nicht übernommen: Login (fremde Client-IDs), Dienste/Marke des Originalanbieters.
- Offen: echter Spielstart braucht Konto (Phase 1); Frontend-Text für Stufe „Prozessoren“;
  weitere Übernahmen (Modpack-/CurseForge-/Launcher-Import, Absturzanalyse) nach Bedarf.

### 15.12.2026 – Session 4 (UI-Refresh, Schritt 1: Fundament)
- Offene Arbeit + `docs/design-kit/` auf `phase/2-profiles` committet, Branch `phase/ui-refresh`.
- Gemacht: Tokens neu – alles aus **einem** Akzent `--nyr-primary` per `color-mix()` abgeleitet
  (Alpha-Stufen a05–a90, Hell/Dunkel, Flächen, Rahmen, Glas-Ersatz), 3D-Schatten, Text-Schatten,
  Bewegungs-/Ebenen-/Layout-Tokens nach Spec (Header 80 px, Rail 328 px). Basis-Styles: Akzent-
  Scrollbar (40/60/80 %), Glas-Utilities + Fallback `html.no-backdrop-blur`, Eingangs-Keyframes.
- Neu: `Settings.appearance` (Rust, validiert: `#RRGGBB`, Radius 0–32, Glas an/aus), Bindings,
  Laufzeit-Anwendung (`features/appearance`), Einstellungen → **Darstellung** (16 Voreinstellungen
  ohne Blau, eigene Farbe, Eckenradius, Glaseffekt). Fenster transparent, min. 1080 × 690 (ADR 0006).
- Geprüft: alle Gates grün; im Dev-Fenster Akzentwechsel zur Laufzeit (Smaragd → Lila) per
  Screenshot bestätigt. Radius-Regler nur per Unit-Test geprüft (Ziehen ging im Hintergrund nicht).
- Abweichung: Screenshots bei exakt 1280 × 800 / 1100 × 700 noch nicht – das Fenster war
  maximiert; Layout ändert sich erst ab Schritt 2, dort wird bei beiden Größen verglichen.
- Offen: Freigabe Schritt 1 → Schritt 2 (Shell: Rahmen mit Leuchtkanten, Sidebar, Header, Rail).

### 15.12.2026 – Session 4, Schritt 2 (Shell)
- Freigabe Schritt 1 durch den Nutzer.
- Gemacht: Fensterrahmen (Fläche aus Akzent × 0,1, Rand + vier Leuchtkanten, Einblendung 0,8 s);
  Sidebar als Akzent-Glas mit 3D-NavButtons (aktiv/inaktiv/Hover/Druck), gestaffeltem Einflug und
  Glas-Tooltips rechts (+12 px, ohne Verzögerung); Kopfleiste 80 px mit Verlauf-Pfeilen, Wortmarke +
  Version, Kamera/Glocke rahmenlos, Instanzen/Konto als flache 40-px-Knöpfe, eigene Pixel-Fensterknöpfe;
  Rail 328 px + 12 px Abstand mit Portal-API (`RailPanel`, `RailHeader`), Schnellbeitritt unten fest;
  alle Seiten als Lazy-Routen (three.js nur noch im Skin-Chunk). Einstellung „Beschriftung in der
  Navigation“ (`appearance.show_nav_labels`). Fenster-Hintergrund jetzt wirklich transparent.
- Geprüft im Dev-Fenster bei **1280 × 800** und **1100 × 700**: Spielen, Profile (Gruppen in der Rail),
  Inhalte (Filter in der Rail), Einstellungen (ohne Rail) – nichts abgeschnitten. Alle Gates grün.
- Bewusste Abweichungen von der Referenz: Icons aus lucide (Linien) statt gefüllter Solar-Icons;
  Logo führt zu „Über“ statt Credits-Dialog; Einstellungen noch Seite statt Dialog (Schritt 10);
  keine Freunde-/Social-Knöpfe, kein rotes Zählbadge ohne echte Benachrichtigungen.
- Offen: Freigabe Schritt 2 → Schritt 3 (UI-Kit + Galerie).

### 15.12.2026 – Session 4, Schritt 3 (UI-Kit)
- Freigabe Schritt 2 durch den Nutzer.
- Gemacht:
  - Gemeinsamer Skin `styles/components.css` mit Ton × Variante × Größe (ADR 0007), Grau- und
    Status-Text-Tokens.
  - Neu gebaut: Button (default/flat/3d/ghost; 36–66 px; Hover-Zoom des Inhalts; 1 px Druck),
    IconButton, SplitButton (zwei 3D-Teile, Fortschritt), Card (neu), Modal (Glas, Kopfband, 5 Breiten,
    `raised`), Toasts (oben rechts, Tonrahmen, Einflug von rechts), Tooltip, SearchInput, TextField,
    Select, Switch (3 Größen), Tabs, SegmentedControl, Checkbox, Badge + TagBadge (neu), EmptyState,
    Skeleton.
  - Glas-Oberflächen für Menü und Popover; Panel und Collapsible nutzen den Karten-Skin.
  - Alle Aufrufe auf die neuen Varianten und Größen umgestellt.
  - Dev-Galerie unter Einstellungen → Erweitert → „Komponenten-Galerie“ (nur Dev-Build).
- Geprüft im Dev-Fenster bei **1280 × 800** und **1100 × 700**: Galerie (alle Varianten, Modal,
  Toast), Spielen, Profile, Inhalte, Anmelde-Dialog. Dabei behoben: Pfeil im Sortier-Button brach um;
  ladende Buttons waren auf 50 % gedimmt. Alle Gates grün (44 Vitest-Tests). Der Release-Build
  enthält keinen Galerie-Chunk.
- Bewusste Abweichungen von der Referenz:
  - keine blaue `info`-Variante;
  - Ton und Variante sind getrennte Props;
  - Slider noch im alten Stil (kommt mit dem Einstellungs-Dialog, Schritt 10);
  - Icons weiter lucide.
- Offen: Freigabe Schritt 3 → Schritt 4 (Hintergrund).

### 15.12.2026 – Session 4, Schritt 4 (Hintergrund)
- Freigabe Schritt 3 durch den Nutzer.
- Gemacht:
  - Retro-Gitter nach Kit 6: Boden und Decke, 40 × 20 px, Akzent 50 %, Maske 10 → 60 %, 10-s-Schleife,
    Decke läuft rückwärts. Die Bewegung pausiert bei Fokusverlust, verstecktem Fenster und Animationen
    ≠ „An“.
  - Die Perspektive skaliert mit der Höhe (`20cqh`), siehe ADR 0008.
  - Einstellungen → Darstellung:
    - „Hintergrund-Effekt“ (Gitter/Partikel/Schlicht/Aus);
    - „Effekt-Qualität“ (Niedrig/Mittel/Hoch, wirkt auf Partikel);
    - „Eigenes Hintergrundbild“ mit Deckkraft, Unschärfe, „Nur auf Spielen“ und „Effekt ausblenden“.
  - Partikel: eigene Pixel-Quadrate (Canvas, DPR-scharf, FPS-Deckel je Stufe).
  - Rust:
    - neue Settings-Felder (`background_effect`, `effect_quality`, `custom_background`) mit
      Validierung;
    - Bild-Import mit Prüfung der Dateisignatur nach `backgrounds/`;
    - Commands `appearance_set_background` und `appearance_background_path`;
    - Asset-Scope nur auf diesen Ordner.
- Geprüft im Dev-Fenster bei **1280 × 800** und **1100 × 700**: Gitter auf Spielen, Einstellungen,
  Partikel (Hoch).
  - Dabei behoben: Bei 1100 × 700 war das Gitter wegen der festen 150-px-Perspektive zu einem
    dünnen Band zusammengeklappt.
  - Alle Gates grün (48 Vitest-Tests, neue Rust-Tests für Settings und Bild-Import).
- Bewusste Abweichungen von der Referenz:
  - keine Fremd-Effekte, stattdessen Pixel-Partikel;
  - Perspektive relativ statt fix;
  - Qualität gilt nur für Partikel (das Gitter ist reines CSS).
- Offen: Freigabe Schritt 4 → Schritt 5 (Spielen-Seite).

### 15.12.2026 – Session 5 (UI-Klon der Referenz, Branch `phase/ui-clone`)
- Auftrag des Nutzers: Oberfläche 1:1 wie die Referenz (Schrift, Animationen, Texte, Struktur), Name
  „Nyron Client“ und Akzent `#C45FF0` bleiben. Entscheidungen in ADR 0009.
- Gemacht:
  - Shell portiert: Fensterrahmen mit Leuchtkanten, Sidebar (Solar-Icons, gestaffelter Eingang),
    Header (Verlauf, Titel, Screenshots, Benachrichtigungen, „Keine Instanzen“, Konto-Knopf,
    Pixel-Fensterknöpfe), Rail mit Widget-Karussell (Weiterspielen, Uhr, Notizen, Rechner).
  - Theme-Store (Akzent-Varianten, Rundung, Labels) aus den Einstellungen; Wurzelschrift 16 px;
    Standard-Rundung 0 px (Rust + TS, Test angepasst).
  - Schriften: Silkscreen und Monocraft mit `size-adjust` auf die Referenz-Geometrie gemessen
    (Versalhöhe/Vorschub identisch). Icons: Solar/Pixel/SVG-Spinners als Offline-Bundle
    (`pnpm icons`), Lucide vollständig ersetzt (Codemod über 43 Dateien).
  - UI-Kit im Referenz-Look: Button/IconButton (Varianten, 3D, `heightClassName`), ActionButton,
    ToolbarButton, Card, Modal, Tooltip, Dropdown, Tabs, Accordion, Panel, EmptyState (Eingang +
    elastisches Icon), Toaster, Suchleiste mit Sortierung (`SearchWithFilters`), SearchInput.
  - Seiten: Spielen (Spielermodell 225 × 450 mit Namensschild „ANMELDEN“, Launch-Split-Button
    w-80 × h-20 über den Beinen), Profile (Suche + Sortierung, Ansicht Liste/Raster/Kompakt –
    gespeichert –, ERSTELLEN/IMPORTIEREN, Karten mit Spielen/Mods/Einstellungen), Mods (Typ-Tabs,
    Suchleiste, Anbieter-Umschalter, Ergebniszeilen, Filter-Akkordeons in der Rail), Skins und Capes
    (Abgemeldet-Zustand mit Anmelde-Knopf wie die aktuelle Referenz).
  - `NOTICE.md`, Lizenzliste unter „Über“, `DESIGN_SYSTEM.md`, ADR 0009.
- Geprüft im Browser-Vorschaufenster bei 1280 × 800 (Profile und Mods mit temporären Testdaten im
  Browser, nicht im Code): Shell, Spielen, Profile, Mods, Skins, Einstellungen, Dev-Galerie.
  Dabei behoben: Basisregeln lagen außerhalb von `@layer base` und überstimmten Utilities
  (Profilname in falscher Schrift); synthetische Kapitälchen wichen sichtbar von der Referenz ab.
- Gates: Lint, Prettier, Typecheck, Vitest (48) grün; `nyron-core` fmt/clippy/test grün.
  `cargo fmt/clippy/test --workspace` scheitert an der unfertigen, nicht eingecheckten Kiste
  `crates/nyron-auth` (fehlende `flow.rs`) einer anderen Session – nicht Teil dieses Commits.
- Bewusste Abweichungen von der Referenz:
  - keine fremden Dienste (News, Freunde, Schnellbeitritt-Server, Werbung, Kosmetik, Referral);
  - Pfeil am Launch-Knopf öffnet die Profilauswahl statt zur Profilseite zu springen;
  - Gitter animiert nach Nyrons Bewegungs-Einstellung (Referenz standardmäßig statisch);
  - Wortmarke zeigt „Nyron Client“, Silhouette statt Standard-Skin.
- Offen: Einstellungen als Modal, Willkommens-Bildschirm, Profil-Detailseite und Profil-Dialog im
  Referenz-Look; Prüfung im echten Tauri-Fenster und bei 1100 × 700.

### 15.12.2026 – Session 5, Teil 2 (restliche Teile im Referenz-Look)
- Freigabe durch den Nutzer: „Ja, weitermachen“ (Einstellungen, Willkommen, Profil-Details, Assistent).
- Gemacht:
  - **Einstellungen als Dialog** statt Route: Seitenleiste mit Suche (filtert Zeilen und Abschnitte),
    Tabs mit Icons, Sprungmarken mit Scroll-Verfolgung, „Verzeichnis öffnen“ im Kopf. Tabs:
    Allgemein (Sprache, Akzentfarbe, Verhalten, Oberfläche), Hintergrund (Effekt, eigenes Bild),
    Speicher, Erweitert, Über; Spiel/Konten/Downloads/Inhalte gesperrt mit Phasen-Tooltip (Dev) bzw.
    ausgeblendet (Release). Strg+, und das Logo öffnen ihn; die Routen `/settings/*` entfallen.
  - Bausteine im Referenz-Look: Schalter, Segment-Umschalter, Schieberegler, Farbfelder, Zeilen und
    Abschnitte; neue ActionButton-Variante `highlight`; `rounded-full` folgt der Rundung.
  - **Willkommens-Bildschirm** beim Start ohne Konto (Retro-Gitter statt Fremd-Artwork, Parallaxe,
    gestaffelter Eingang). Anmelden ist bis Phase 1 gesperrt (Tooltip), „Ohne Account fortfahren“
    wird gespeichert; Disclaimer im Fußtext.
  - **Profil-Details:** Kopfleiste mit „PROFILE / Name“, Ordner-Knopf und Menü; Kopfbereich mit
    Icon, Loader-Marke, Zuletzt gespielt, Chips (Version → Versionsdialog, Loader, Gruppe), großem
    Spielen-Knopf und Einstellungs-Knopf; Bereichs-Navigation (Inhalte/Welt mit Mod-Anzahl) in der
    Rail. Inhaltszeilen im Referenz-Stil.
  - **Profil-Assistent:** Quellenauswahl wie die Referenz, Versions-Raster mit Release/Snapshot/
    Beta-Alpha, Lader-Kacheln mit eigenen Pixel-Motiven.
  - Alte Design-Tokens (`text-text-*`, `bg-bg-*`, `border-border*`) in Profil-Unterseiten und
    Formularfeldern per Skript auf Referenz-Werte umgestellt.
- Geprüft im Browser-Vorschaufenster bei 1280 × 800 mit temporären Testdaten (nur im Browser):
  Einstellungen (alle Tabs, Suche), Willkommen (inkl. Überspringen), Profil-Details, Assistent
  (Start, Version), Dev-Galerie. Dabei behoben: Filterknöpfe im Assistenten liefen aus dem Dialog,
  „Weiter“-Pfeil brach um, Importzeilen waren nicht volle Breite und nicht sichtbar gesperrt, Wert
  „0 px“ am Regler brach um.
- Gates: Lint, Prettier, Typecheck, Vitest (48) grün; Rust unverändert. Verbotene-Begriffe-Suche
  ohne Treffer außerhalb der Herkunftshinweise.
- Offen: Prüfung im echten Tauri-Fenster (inkl. Fensterknöpfe auf dem Willkommens-Bildschirm) und
  bei 1100 × 700; Welten-, Screenshot- und Log-Ansicht des Profils nur farblich angeglichen.
- Freigabe: Der Nutzer hat den UI-Klon am 15.12.2026 abgenommen („Passt so“). Eine eigene Prüfung im
  Tauri-Fenster bei 1100 × 700 durch mich steht weiter aus.
- Merge: Auf Wunsch des Nutzers `phase/ui-clone` per Fast-Forward nach `main` übernommen (kein Remote,
  nichts gepusht).

### 15.12.2026 – Session 5, Teil 3 (Vorbereitung Microsoft-Anmeldung)
- Recherche: einfachster regelkonformer Weg ist die Gerätecode-Anmeldung mit eigener Azure-App; ohne
  Mojang-Freigabe endet jede Anmeldung mit 403, ohne Verzeichnis (Azure-Konto) ist keine App-Registrierung
  mehr möglich. Anleitung in `USER_ACTIONS.md` Punkt 4 neu geschrieben.
- Nutzer hat Azure-Konto und App angelegt, öffentliche Clientflows aktiviert, Antrag bei Mojang gestellt;
  Client-ID steht in `.env` (nicht eingecheckt).
- GitHub-Repository verbunden; der Erst-Upload über die Weboberfläche (enthielt `.env`, nur mit Client-ID)
  wurde per Force-Push durch den vollständigen Verlauf ersetzt. README um englische Beschreibung ergänzt.
- Erster CI-Lauf auf GitHub gestartet; Ergebnis beim nächsten Mal prüfen.

### 15.12.2026 – Session 6 (Phase 1: Microsoft-Anmeldung)
- Fortgesetzt an der Stelle, an der die vorige Session wegen des Nutzungslimits stoppte (unfertiges
  `crates/nyron-auth`: Fehler, Modell, `SecretString`/DPAPI).
- Gemacht: `nyron-auth` fertig – Gerätecode-Ablauf mit Abbruch, `slow_down`, Ablaufzeit; Refresh mit
  Rotation; Xbox → XSTS (XErr 2148916262 einmal neu) → `login_with_xbox` (403 = nicht freigegeben) →
  Besitz → Profil; `refresh_account` (nur Profil neu laden, solange der Token ≥ 2 h gilt);
  `AccountStore` (`accounts.json` + `secrets/accounts.bin` mit DPAPI, atomar, nie still löschen).
  Endpunkte gegen Microsoft Learn und minecraft.wiki geprüft, Gerätecode-Anfrage live mit der echten
  Client-ID erfolgreich (`docs/integrations/microsoft-auth.md`, ADR 0010).
- Tauri: Commands `accounts_list`, `account_login_start/finish/cancel`, `account_set_active`,
  `account_remove`, `account_skin_texture` (Texturen nur von `textures.minecraft.net`, Cache
  `cache/textures`), Event `accounts://login-step`, 14 neue Fehlercodes, stiller Refresh beim Start,
  `AppInfo.sign_in_configured`. Feature `accounts` an, neues Flag `browser_sign_in` (aus).
- Oberfläche: Login-Dialog (Code mit Kopieren, Link aus der Antwort, Countdown, Schritte, Fehler mit
  Erklärung + Link + „Erneut versuchen“ nur wo sinnvoll), Kontomenü in der Titelleiste (Kopf lokal aus
  der Skin-Textur gerendert, wechseln, hinzufügen, abmelden mit Bestätigung), Einstellungen → Konten,
  Spielen-Seite mit echtem Namen, Skin und Cape, Start-Knopf mit echtem Anmeldestatus („Starten“ bleibt
  bis Phase 2 gesperrt), Willkommen verschwindet bei angemeldetem Konto, Skins/Capes zeigen angemeldet
  „Phase 5“.
- Geprüft: alle Gates grün (Rust-Tests inkl. 16 `wiremock`-Tests aller Fehlerpfade und DPAPI-Roundtrip,
  Vitest), `cargo deny` grün, Verbotene-Begriffe-Suche ohne neue Treffer. Dialog im Browser-Pane mit
  simulierten Backend-Antworten angesehen (Start, Code, Abbrechen, „nicht freigeschaltet“); dabei
  Umbruch des Codes behoben.
- Nicht geprüft: echte Anmeldung bis zum Ende (braucht Mojang-Freigabe), Darstellung im echten
  Tauri-Fenster, Kopf/Skin mit echter Textur.
- Offen: Browser-Anmeldung (PKCE), Token-Erneuerung vor dem Spielstart (Phase 2), Benachrichtigung bei
  „Anmeldung erforderlich“ (Phase 6). `apps/launcher/src-tauri/src/commands/play.rs` ist eingecheckt,
  aber nicht eingebunden und nutzt `ErrorCode::NotSignedIn`, den es nicht gibt.

### 15.12.2026 – Session 7 (Phase 1: Anmeldung im Browser)
- Gemacht: Auth-Code + PKCE im Systembrowser als primärer Weg, Gerätecode bleibt Ausweichweg.
  `nyron-auth`: `loopback.rs` (Empfänger nur auf Loopback – `127.0.0.1` und, falls vorhanden, `[::1]`
  mit demselben zufälligen Port; nur `GET /`, `state`-Prüfung, fremde/alte Anfragen ignoriert, 16 KiB,
  10 s je Verbindung, 5 Minuten Gesamtzeit, Abbruch; Antwortseite mit CSP, ohne Skript), in `oauth.rs`
  `start_browser_login`/`finish_browser_login` (S256-Challenge, 16-Byte-`state`, `prompt=select_account`,
  Einlösen ohne Geheimnis). Neue Fehler `TimedOut`, `BrowserFlow` → `SignInTimedOut`,
  `BrowserSignInFailed`. Neue Abhängigkeiten `sha2`, `base64`, `getrandom` (MIT/Apache, `cargo deny` grün).
- Redirect-URI geprüft (Brief 10.1.2): `http://localhost` ohne Pfad, Port wird von Entra ignoriert;
  `/callback` würde nicht passen, `127.0.0.1` nur per Manifest. Live-Probe mit der echten Client-ID:
  Microsoft meldet noch „redirect_uri is not valid“ → Eintrag in Azure fehlt (USER_ACTIONS 4.5).
- Tauri: Command `account_browser_login_start` (öffnet den Browser selbst, meldet, ob das klappte),
  `account_login_finish` für beide Wege, holt das Fenster nach der Rückkehr nach vorn. Gestaltete
  Rückkehrseite (`sign_in_page.rs`: Logo inline, Pixel-Haken/-Kreuz, Akzentfarbe aus den Einstellungen,
  Texte übersetzt aus dem Dialog, escaped). Flag `browser_sign_in` an.
- Oberfläche: „Im Browser anmelden“ primär, „Code auf anderem Gerät verwenden“ sekundär; Wartezustand
  mit Spinner, „Anmeldeseite erneut öffnen“, „Link kopieren“, Hinweis + „Stattdessen Code verwenden“,
  „Abbrechen“; Fehler im Browser-Weg bieten den Code-Weg an.
- Geprüft: alle Gates grün (u. a. 24 Unit-Tests in `nyron-auth` mit echten Sockets und dem
  RFC-7636-Testvektor, 19 `wiremock`-Tests inkl. drei für den Browser-Weg: ganze Kette, Verifier passt
  zur Challenge, Ablehnung, `invalid_grant`, Zeitlimit, Abbruch), Vitest 54, `cargo deny`, Verbotene-
  Begriffe-Suche ohne neue Treffer. Dialog im Browser-Pane mit simulierten Antworten (Warten, Browser
  nicht geöffnet, Port-Fehler, Zeitlimit, Wechsel zum Code) und beide Rückkehrseiten angesehen.
- Nicht geprüft: echte Anmeldung im Browser (braucht Umleitungs-URI in Azure und Mojang-Freigabe),
  Verhalten im echten Tauri-Fenster.

### 16.12.2026 – Session 7, Nachtrag (Umleitungs-URI)
- Nutzer hat in Azure unter „Authentication (Preview)“ die Plattform „Mobile und Desktopanwendungen“
  mit `http://localhost` eingetragen (vorgeschlagene URIs nicht angekreuzt).
- Live-Probe mit der echten Client-ID: `http://localhost:53682` und `http://localhost:61234` werden
  angenommen (Microsoft-Anmeldeseite erscheint), `http://localhost:53682/callback` wird abgelehnt –
  bestätigt die Wahl „ohne Pfad“. Offen bleibt nur die Mojang-Freigabe.

### 16.12.2026 – Session 7, Nachtrag (`rebuild.bat`)
- Neues Skript `rebuild.bat` im Projektordner: Menü [1] schneller Build (`pnpm install` +
  `pnpm tauri build`), [2] kompletter Neubau (vorher `cargo clean` und `apps\launcher\dist` löschen,
  mit Sicherheitsfrage); `.\rebuild.bat 1|2` ohne Menü. Schließt auf Nachfrage einen laufenden
  Nyron Client, warnt bei fehlender `NYRON_MSA_CLIENT_ID`.
- Anlass: `cargo clean` scheiterte beim Nutzer mit „Zugriff verweigert (os error 5)“. Das Skript
  listet in dem Fall die Programme, die Dateien aus `target\` geladen haben (z. B. `rustc`,
  `build_script_main`, rust-analyzer), erkennt einen noch laufenden Build und beendet sie auf „S“.
- Fehler im ersten Entwurf: Die Variable `RC` (Rückgabewert) wurde an den Build vererbt;
  `embed-resource` liest `RC` als Pfad zum Ressourcen-Compiler → „Are you sure you have RC.EXE …“.
  Alle Skript-Variablen heißen jetzt `REBUILD_*` (Kommentar im Skript erklärt warum).
- Geprüft: Menü (1/2/Q, Sicherheitsfrage, unbekannte Eingabe), Sperr-Fall mit absichtlich
  gesperrter Datei (erkannt, beendet, Löschen danach erfolgreich), RC-Fehler nachgestellt und
  eingegrenzt (direktes `pnpm tauri build` und `cargo build` gehen, nur über das Skript nicht).
  Kompletter Neubau über das korrigierte Skript beim Nutzer durchgelaufen (Installer 19:48).
- Hinweis: Zwei Builds gleichzeitig im selben Ordner (z. B. Skript + `pnpm dev` oder zwei Fenster)
  sperren sich gegenseitig bzw. löschen sich Dateien weg; das Skript zeigt das jetzt an.

### 16.12.2026 – Session 7, Nachtrag (Namensschild)
- Namensschild über dem 3D-Modell dreht jetzt mit dem Spieler (Wunsch des Nutzers nach Referenz-
  Screenshots): eigenes `NameTag` (`components/minecraft/nameTag.ts`) statt des Sprites von
  skinview3d, das immer zur Kamera zeigt. Zwei Flächen Rücken an Rücken, daher auch von hinten
  lesbar; hängt am `playerWrapper`, der auch die Grunddrehung trägt (vorher am Modell, das
  skinview3d beim Animationswechsel zurücksetzt).
- Angemeldet steht das Nyron-Logo vor dem Namen (statt des Symbols der Referenz), ausgeloggt nur
  „ANMELDEN“. Farben aus Tokens (`--nyr-text-1`, neu `--nyr-name-tag-bg`), Schrift aus
  `--nyr-font-body`, wird nach dem Laden von Schrift und Logo neu gemalt. Kein Servername o. Ä.
- `three` (MIT, gleiche Version wie in skinview3d, keine zweite Kopie) als direkte Abhängigkeit.
- Geprüft: alle Gates grün (160 Rust-Tests, Vitest 57 inkl. Layout-Test des Schilds); im
  Browser-Pane ausgeloggt und mit simuliertem Konto angesehen und gedreht (vorn, seitlich, hinten),
  keine Konsolenfehler. Im echten Tauri-Fenster mit echtem Konto noch nicht gesehen.

### 16.12.2026 – Session 8 (Pixel-Art mit dem Gründer-Skin)
- Wunsch des Nutzers: eigene, gepixelte Bilder wie in der Referenz, alle Figuren mit dem Skin des
  Gründers „ByteDav1d“ (eigenes Konto des Nutzers). Dafür Ausnahme von Regel 3.3 → ADR 0011,
  Brief 3.3/9.4 und `AGENTS.md` angepasst. Regel 3.1 bleibt: nur Grüße/Willkommen, keine Events.
- Neu: `tools/pixel-art` – Generator ohne Fremd-Abhängigkeiten (Node führt TypeScript direkt aus):
  PNG-Codec, Software-Renderer fürs Spielermodell (Posen, Randlicht, Innenkontur, Z-Puffer),
  Hintergrund-Bausteine (Dithering, Sterne, Mond, Polarlicht, Berge, Tannen, Geschenke, Schnee),
  Skin-Abruf über Mojangs Profil-API (`pnpm art:skin`), Rendern mit `pnpm art`. Typprüfung läuft
  in `pnpm typecheck` mit. Ergebnis ist deterministisch (zweimal gerendert = byte-gleich).
- Drei Motive in `apps/launcher/src/assets/art/` (7–21 KB): Feiertags-Streifen (300 × 60),
  Winter-Nachtwald (300 × 170), Gründer in vier Posen auf Neon-Bühne (300 × 150).
- Spielen-Seite: `features/art/ArtShowcase` oben in der Leiste – 1.12.–6.1. Streifen + Winterkarte,
  sonst Willkommenskarte; Beschriftung über i18n (DE/EN), Alternativtexte, Schneefall als CSS
  (folgt `data-motion`), neues Token `--nyr-art-scrim`.
- Skill `.claude/skills/byte-nyron-pixel-art/SKILL.md`: Regeln, Ablauf, Stil-Checkliste, Baukasten,
  erprobte Posen und eine Prompt-Vorlage (auch in `tools/pixel-art/README.md`).
- Geprüft: `pnpm typecheck`, `pnpm lint`, `pnpm test` (Vitest 60 inkl. Saison-Test), Prettier;
  Browser-Pane bei 1280 × 800 und 1100 × 700 (Bilder exakt 300 px, pixelgenau, keine
  Konsolenfehler), Willkommenskarte mit simuliertem Datum (März). Rust nicht geändert, Rust-Gates
  trotzdem grün (160 Tests). Im Tauri-Fenster noch nicht gesehen. Committet nach Zustimmung des
  Nutzers; die Freigabe der Optik in der EXE steht noch aus.
- Hinweis: Der Skin trägt ein kleines Katzenmotiv auf der Hose, das an eine fremde Marke erinnert
  (siehe ADR 0011, „Folgen“).
- Nachtrag (Wunsch des Nutzers): keine Credits. Untertitel und Alternativtexte nennen den Gründer
  nicht mehr („und ein gutes neues Jahr“, „Schön, dass du da bist“; DE/EN), `FOUNDER_NAME` entfernt,
  ADR 0011 und Brief 3.3 entsprechend enger gefasst. Daneben ein persönlicher Claude-Skill
  `byte-nyron-launcher-art` (außerhalb des Repos) für neue Launcher-Bilder, Icons und Embleme.

### 16.12.2026 – Session 9 (Durchsicht der Codestruktur, Aufräumen)
- Gemacht: kompletter Code des Launchers gelesen (Crates, Tauri-Schicht, Frontend, Styles,
  Pixel-Art-Werkzeug, CI). Gefunden und behoben: `appearance_set_background` und
  `appearance_background_path` fehlten in `build.rs` (COMMANDS) und `capabilities/default.json` –
  der eigene Hintergrund wurde dadurch von Tauris Rechteprüfung blockiert.
- Entfernt (unbenutzt): `src-tauri/src/commands/play.rs` (nie eingebunden; Entwurf der
  Start-Pipeline steht in Commit `68bfc0b`, Grundlage für Phase 2), `components/layout/PixelIcons.tsx`,
  `ChromeButton.tsx`, `QuickJoinPanel.tsx`, `components/ui/Meter.tsx`.
- Geprüft: `pnpm check` (alle Gates) grün. Eigenen Hintergrund im echten Tauri-Fenster noch nicht
  ausprobiert.
- Offen aus der Durchsicht: Forge-Installer ohne Prüfsumme, Processor-Pfade ohne `safe_join`,
  Objekt-URLs von `useTextureUrl` werden nie freigegeben, `ARCHITECTURE.md` veraltet (Stand
  Phase 0), nicht committetes `welcome-banner.png` + `tools/pixel-art/motifs/` (nur mit dem
  persönlichen Skill außerhalb des Repos renderbar, im Launcher nicht eingebunden).

### 16.12.2026 – Session 10 (Willkommenskarte mit dem Gründer-Skin)
- Gemacht: neue Szene `tools/pixel-art/scenes/welcome-wave.ts` → `assets/art/welcome-wave.png`
  (300 × 150): der Gründer steht rechts auf einem Hügel und winkt (zwei kleine Winke-Bögen),
  violetter Abendhimmel mit Sternen und Polarlicht nur in Lila/Pink, ruhige linke Hälfte. Text
  kommt vom Launcher in der eigenen Pixelschrift: „Willkommen“ / „beim Nyron Client“
  (EN: „Welcome“ / „to Nyron Client“), Titel 20 px. Nachtrag: Untertitel auf Wunsch des Nutzers
  in derselben Pixelschrift wie der Titel (Großbuchstaben, gesperrt, helles Akzent-Lila).
- Spielen-Seite: Die Willkommenskarte steht jetzt ganzjährig in der Leiste; vom 1.12. bis 6.1.
  liegt der Feiertags-Streifen darüber. Winterwald und Vier-Posen-Bild sind dafür nicht mehr
  eingebunden (Szenen und PNGs bleiben im Repo), `art.winter` aus der Übersetzung entfernt.
- Geprüft: `pnpm lint`, `format:check`, `typecheck`, `test` (60) grün; Rendern ist
  deterministisch (zweimal gerendert = byte-gleich); Browser-Vorschau bei 1280 × 800 und
  1100 × 700: Bild exakt 300 × 150 px, Text endet bei 158 px vor der Figur, Konsole leer.
  Im Tauri-Fenster noch nicht gesehen. Nicht committet (wartet auf die Freigabe der Optik).

### 17.12.2026 – Session 11 (Konten sortieren, Dateien ins Profil ziehen, Profilbilder, Anmeldeseite)
- Nutzer meldet: Mojang hat die App freigegeben, die Anmeldung funktioniert.
- Konten sortieren: Eintrag gedrückt halten (220 ms) und nach oben/unten ziehen – im Kontomenü und
  unter Einstellungen → Konten, ohne Griffe oder Knöpfe; Alt + Pfeiltaste per Tastatur, Esc bricht ab.
  Hook `lib/useDragReorder.ts` (mit Tests), Command `account_reorder` → `AccountStore::reorder`
  (nur vollständige Reihenfolgen, aktives Konto bleibt aktiv, Test).
- Leiste der Spielen-Seite: Rechner, Notizen und Uhr entfernt, nur noch „Weiterspielen“
  (`features/rail/calculator.ts` gelöscht, Icon-Bundle neu erzeugt).
- Profilordner: Jedes Profil hatte schon seinen eigenen Spielordner
  (`%APPDATA%\NyronClient\profiles\<ID>\minecraft`); `mods`, `resourcepacks`, `shaderpacks`,
  `saves`, `screenshots`, `config` werden jetzt beim Anlegen, Ändern, Duplizieren und Öffnen sofort
  angelegt (`ProfileStore::ensure_game_dirs`).
- Dateien ins Profil ziehen: `dragDropEnabled` in `tauri.conf.json` an (die App nutzt kein HTML5-
  Drag-and-Drop). `content::classify` erkennt `.jar` als Mod und schaut in `.zip`-Dateien
  (`shaders/` → Shader, `pack.mcmeta` + nur `data/` → Datenpaket, `pack.mcmeta` → Ressourcenpaket);
  `content::import_files` sortiert ein, meldet pro Datei „schon vorhanden“, „unbekannt“, „braucht Welt“.
  Commands `profile_content_classify`, `profile_content_import` (max. 200 Dateien). Oberfläche
  `pages/profiles/detail/ProfileDropZone.tsx`: Auf Wunsch des Nutzers kein Pop-up – beim Drüberziehen
  bekommt nur das Inhaltsfeld einen laufenden Pixelrahmen (rot, wenn nichts Brauchbares dabei ist).
  Danach je Art eine Erfolgs- bzw. Fehlermeldung („Mod wurde erfolgreich hinzugefügt“, „Mod konnte
  nicht hinzugefügt werden“ + Grund und Dateiname, DE/EN). Datenpakete gehen in die einzige Welt
  oder per Auswahl-Dialog in eine von mehreren.
- Profilbilder: Statt des erzeugten Musters eigene 16 × 16-Block-Texturen aus
  `tools/pixel-art/blocks` (`pnpm art:blocks`, 15 Blöcke, nichts aus dem Spiel kopiert – die vom
  Nutzer genannte Textur-Webseite wurde wegen Regel 3.6 bewusst nicht genutzt). Ohne Auswahl wählt die
  ID den Block; in den Profil-Einstellungen gibt es eine Block-Auswahl (`Profile.icon_block`,
  Patch mit Prüfung `[a-z_]`). Ein eigenes PNG hat weiter Vorrang.
- Anmeldeseite im Browser (`src-tauri/src/sign_in_page.rs`): Logo und Schriftzug „NYRON / CLIENT“
  oben statt der Fußzeile, Titel in Silkscreen, Text in Monocraft (Schriften als data:-URI eingebettet,
  Lizenztexte in `src-tauri/assets/fonts/`, CSP um `font-src data:` ergänzt), nur CSS-Animationen:
  Karte steigt auf, Haken zeichnet sich Pixel für Pixel, Ring und Puls, Glanz über dem Schriftzug,
  aufsteigende Pixel, wanderndes Gitter, Hover hebt die Karte; Fehlerseite rot mit Schütteln;
  `prefers-reduced-motion` schaltet alles ab. Weiterhin keine Skripte, nichts von außen geladen (Test).
- Geprüft: `pnpm check` (alle Gates) grün; Anmeldeseiten (Erfolg/Fehler) und Zieh-Overlay in der
  Browser-Vorschau angesehen. Im Tauri-Fenster noch nicht gesehen: echtes Ziehen aus dem Explorer,
  Sortieren mit echten Konten, Block-Auswahl. Nicht committet (wartet auf die Freigabe der Optik).
- Nachtrag (Rückmeldung des Nutzers): Sortieren der Konten repariert. Wer ein Konto drückte und
  sofort zog, brach das Halten ab, und beim Loslassen wurde das Konto darunter ausgewählt. Jetzt
  startet das Ziehen auch sofort bei einer Bewegung nach oben/unten (seitwärts bricht ab); DOM-Tests
  mit echtem Menü (`useDragReorder.dom.test.tsx`) und im Browser mit echter Maus geprüft.
- Nachtrag Anmeldeseite: kleine runde Ecken (6 px) an Karte und Symbolfeld, Ecken-Quadrate und
  gestrichelte Linie entfernt, Haken/Kreuz als schattierte Pixel-Textur (Kontur, Licht-, Schattenkante),
  ruhigere Hintergrundanimation; Logo und Glanz über dem Schriftzug unverändert.
- Nachtrag: Einstellungen → Über zeigt auf Wunsch des Nutzers keine Liste der verwendeten
  Open-Source-Komponenten mehr (Tauri, Tokio, Pixel Icons …): Abschnitt, `pages/settings/licenses.ts`
  und Texte entfernt, `PROJECT_BRIEF` (Seite „Über“) angepasst. Lizenz- und Namensnennungen bleiben in
  `NOTICE.md`; der Installer liefert jetzt `LICENSE`, `NOTICE.md` und die OFL-Texte der Schriften im
  Unterordner `licenses` des Installationsordners mit (`bundle.resources`, im Build geprüft; ein
  kompletter NSIS-Lauf steht noch aus).

### 17.12.2026 – Session 12 (Phase 2: Spielstart)
- Gemacht: `commands/play.rs` (aus dem früheren Entwurf) eingebunden – `profile_install`,
  `profile_install_status`, `profile_launch`, `tasks_list`, `task_cancel`, `instances_list`,
  `instance_log`, `instance_kill`, `instances_clear`. Vor jedem Start wird das aktive Konto
  geprüft und das Minecraft-Token bei Bedarf erneuert (`refresh_account`); ein abgelehntes Konto
  wird als „erneut anmelden“ markiert. Kein Start ohne Konto (Regel 3.6). Neue Fehlercodes
  `NotSignedIn`, `AlreadyRunning`, `Unsupported`.
- Oberfläche: Spielen-Knopf, Profilliste und Profildetails starten wirklich (Fortschritt beim
  Installieren, „Startet …“, „Läuft“, Fehler mit Grund); Instanzen-Popover in der Titelleiste mit
  Konsole (Live-Log), Beenden mit Rückfrage und „Beendete entfernen“; Absturz-Toast; „Spieldateien
  reparieren“ im Profilmenü. Feature-Flags `launch` und `instances` eingeschaltet.
- Geprüft: `pnpm check` grün (71 Web-Tests), Vorschau rendert ohne Konsolenfehler.
- Nicht geprüft: echter Spielstart im Tauri-Fenster (braucht dein Konto) – Abnahmeliste der Roadmap.
- CurseForge: Nutzer hat einen Organisationsschlüssel in der Konsole; Einbau erst in Phase 8.

### 17.12.2026 – Session 12, Nachtrag (Mods installieren, CurseForge)
- Anlass: Der CurseForge-Knopf war absichtlich gesperrt (Phase 8) und der Schlüssel wurde noch nicht
  gelesen; „Installieren“ fehlte (Phase 4). Beides auf Wunsch des Nutzers vorgezogen.
- Gemacht: `nyron-content` mit `curseforge` (Suche, Dateien, Schlüssel nur im Header) und
  `resolve` (passende Datei für Spielversion + Loader, erforderliche Abhängigkeiten, gesperrte
  Downloads); Modrinth-Versionen. `nyron-profiles::installed` (`.nyron-content.json`).
  Commands `content_install`, `content_installed`; Suche mit Anbieter. `build.rs` reicht
  `NYRON_CURSEFORGE_API_KEY` durch. Neue Fehlercodes `NoCompatibleVersion`,
  `DistributionBlocked`, `NeedsModLoader`, `NeedsWorld`. Flags `content`, `curseforge` an.
- Oberfläche: Anbieter-Umschalter funktioniert, Zielprofil in der Filterspalte (setzt Version und
  Loader), Hinweisleiste, „Installieren“/„Installiert“/„Auf der Website“; im Profil öffnet
  „Mods hinzufügen“ (usw.) die Inhalte-Seite mit Zielprofil, „Aus Datei“ bleibt daneben.
- Geprüft: `pnpm check` grün; CurseForge-Schlüssel live geprüft (alle Klassen-IDs, Dateien mit
  Loader-Filter); Vorschau ohne Konsolenfehler.
- Nicht geprüft: echte Installation im Tauri-Fenster. Modpacks installieren noch nicht.

### 17.12.2026 – Session 13 (Animationen für das Spielermodell)
- Anlass: Das Modell auf der Spielen-Seite stand nur da. Der Nutzer hat mit Blockbench Animationen
  gebaut (`assets/animations/Alle Animationen`); sie laufen jetzt im Launcher, am Modell hinter dem
  Starten-/Anmelden-Knopf, weiter drehbar.
- Ablauf (`components/minecraft/ambient/`, Zeitplan in `scheduler.ts`):
  - **Atmen** (4 s, Schleife) läuft immer. Jeder Clip beginnt und endet auf dessen erstem Bild – ohne
    Überblendung; ein Test prüft das für alle Dateien.
  - **Winken** (1,5 s) einmal pro App-Sitzung, kurz nach dem Öffnen. **Umschauen** (12 s) die
    „Seele“: erstmals nach 16–28 s, danach alle 30–60 s ruhige Zeit.
  - **Vier lange Szenen** (Lesen im Lehnstuhl 24 s, Sonnenliege 30 s, Handyspiel 16 s, Liegestütze
    21 s): frühestens nach 45 s, danach alle 70–110 s ruhige Zeit; aus einem gemischten Beutel, also
    jede Szene einmal pro Runde (~8 Minuten), nie zweimal hintereinander. Mindestens 10 s Ruhe
    zwischen zwei Clips. Die Zeit steht still, solange das Fenster verborgen ist.
  - Clips starten nicht, solange der Nutzer das Modell dreht (und 2,5 s danach). Das Namensschild blendet
    während der Szenen aus (es schwebt auf Stehhöhe); Liegestütze drehen das Modell zur Seite.
  - Aus bei Bewegung ≠ „An“ (wie vorher das Atmen).
- Technik: ein einziges `PlayerAnimation` für die ganze Lebensdauer (`AvatarAnimation`), Abtastung
  ohne Allokation (2–4 µs pro Bild gemessen), Requisiten nur während ihrer Szene als je ein Mesh pro
  Gruppe (Atlas aus dem Rig, `NearestFilter`), danach freigegeben. Jeder Clip ist ein eigener Chunk
  (Liegestütze 129 kB, Rest 8–52 kB), geladen eine Schleife vor dem Start. Skin-Texturen werden
  nie kopiert (Unterarme der Liegestütze teilen die Materialien des Skins).
- Daten: `pnpm --filter @nyron/launcher animations` (Skript `scripts/import-animations.mjs`) kopiert
  die Quelldateien mit ASCII-Namen und ohne Einrückung nach `src/assets/animations/`.
- Geprüft: Lint, Typecheck, Prettier, Vitest (89, davon 18 neue: Abtastung, Datenprüfung aller Clips
  inkl. Start/Ende = Idle und Requisiten-Tracks, Zeitplan über viele Zufallsläufe), Vite-Build. In der
  Browser-Vorschau: alle fünf Szenen und Umschauen mit dem Gründer-Skin in einer Testseite (nicht
  eingecheckt) angesehen; auf der echten Spielen-Seite lief Winken bei 3,7 s, danach Lesen mit
  eingeblendetem Stuhl und ausgeblendetem Namensschild.
- Nicht geprüft: Darstellung im Tauri-Fenster, Slim-Arme in den Szenen, Verhalten mit echtem Konto/Cape,
  dauerhafte Last über Minuten. Nicht committet (wartet auf die Freigabe der Optik).
- Offen: Der Knopf verdeckt unten Beine und Teile von Stuhl/Liege (gewollt, Modell steht dahinter);
  `docs/ARCHITECTURE.md` kennt das Verzeichnis `ambient/` noch nicht.
- Nachtrag (Rückmeldung des Nutzers): Die Leinwand des Modells (420 × 540 px) schnitt Szenen ab (Kopf der
  Liegestütze, Schirm der Sonnenliege). Jetzt füllt sie die ganze Seite links der Leiste
  (`PlayerStage` in `PlayPage.tsx`, Größe per `useElementSize`) und ist wie der Fußabdruck des Modells
  zentriert – es steht an derselben Stelle und ist gleich groß (`camera.zoom = 540 / Höhe`, gleiche
  Kameraposition und Perspektive). Der Knopf liegt weiter über dem Modell; Ziehen funktioniert überall
  auf der Fläche. `SkinViewer3D` erzeugt den Viewer nur noch einmal und ändert die Größe per `setSize`
  (kein neuer WebGL-Kontext beim Verändern des Fensters). Geprüft bei 1024 × 768 und 1100 × 700
  (Liegestütze, Sonnenliege, Lehnstuhl vollständig sichtbar); im Tauri-Fenster und bei 1912 × 1012
  noch nicht gesehen. Der `drop-shadow`-Filter liegt nun auf der großen Leinwand (GPU-Last etwas höher).

### 17.12.2026 – Session 14 (Nachthimmel als Hintergrund)
- Anlass: Der Hintergrund hinter dem Modell wirkte leer (fast nur dunkle Fläche). Der Nutzer wollte
  dezente, schöne Hintergrundanimationen, ohne den Launcher zu überfüllen.
- Neu, in zwei Schichten (Gitter und Partikel zeigen sie, Schlicht und Aus nicht; ein eigenes Bild mit
  „Effekt ausblenden“ blendet sie wie bisher aus):
  1. **Polarlicht** (`AuroraGlow`, rein CSS): drei sehr große, weiche Akzent-Lichtflächen, die in
     58–83 s langsam wandern und atmen. Nur `transform`/`opacity`, je eine eigene Compositor-Ebene,
     kein Blur-Filter, kein Skript pro Bild. Farben aus den Akzent-Tokens, also auch bei anderem Akzent.
  2. **Sternenfeld** (`StarField`, ein Canvas): Pixel-Sterne in drei Tiefen (dunkel/klein/langsam bis
     hell/2 px/schneller, die hellsten mit vier Strahlen), Funkeln in vier Stufen, Drift nach links
     (1,5–5 px/s), ab und zu (alle 22–52 s) eine Sternschnuppe mit Schweif. Anzahl nach Fensterfläche und
     Qualität (45/85/130 je Megapixel, 12–220), 10/15/20 Bilder pro Sekunde. Logik rein in
     `features/background/effects.ts` (getestet).
- Pausieren/Bewegung: alles hängt an `useAmbientMotion` (Fenster ohne Fokus oder versteckt → Animation
  steht, Stern-Canvas zeichnet nur noch ein Standbild); bei Bewegung „Reduziert“ stehen die CSS-Lichter
  still (`.motion-ambient`), bei „Aus“ ohnehin.
- Einstellungen: keine neue Auswahl, kein Rust-Eintrag. Der Nachthimmel gehört zu **Gitter** (Standard)
  und **Partikel**; die Qualitätsstufe gilt jetzt für beide (vorher nur Partikel). Texte in
  `settings:appearance.effect.*` und `…quality.*` (DE/EN) angepasst.
- Geprüft: Lint, Typecheck, Prettier, Vitest (96, davon 7 neue für Sterne, Sternschnuppe und `lighten`).
  Browser-Vorschau mit Testseite (nicht eingecheckt) bei 1100 × 700 und 1912 × 1012: Gitter, Partikel,
  Schlicht und Aus; Sterne, Strahlen und Sternschnuppe gezeichnet, Polarlicht bewegt sich, Pause bei
  fehlendem Fokus greift, auf der Profile-Seite liegt der Himmel hinter dem Inhalt.
- Nicht geprüft: Tauri-Fenster (WebView2), Dauerlast über Minuten, GPU-Last auf schwacher Hardware,
  Lesbarkeit von Text über hellen Sternen bei hohem Kontrast-Modus.
- Nachtrag (Rückmeldung des Nutzers): Der ovale Lichtkreis samt Ringen unter dem Modell (`StageGlow`,
  Spielen-Seite) wirkte seltsam und ist wieder entfernt – Komponente, `.nyr-stage-*`-Regeln und
  Hinweise in den Einstellungstexten sind weg. Polarlicht und Sternenfeld bleiben.

### 18.12.2026 – Website-Animationen, Paket 3

- Werkbank-Hämmern (4 s, Schleife), Paket auspacken (10 s) und Papierflieger (6 s) ergänzen die vier bisherigen Website-Clips. Die [Dateien und Prüfergebnisse](../assets/animations/we-animations/Website/BERICHT.md) liegen neben dem Katalog. Sieben bestehende Launcher-Clips sind relativ verknüpft.
- Für beide Armbreiten stimmen die Exportwerte und Übergänge exakt. Bei 240 Hz ergaben 201.740 Paarprüfungen der sieben Website-Clips keine Durchdringung der geprüften Körperteile. Die drei neuen Szenen wurden zusätzlich im Player unter Node mit ersetztem Texturlader geprüft.
- Offen bleiben die Sichtprüfung in Blockbench und die spätere Website-Einbindung. Die schwebende Insel mit Wintervariante folgt nach Freigabe.

### 18.12.2026 – Website-Animationen, Paket 4

- [Schwebende Insel](../assets/animations/we-animations/Website/BERICHT.md) mit Wintervariante, jeweils als Blockbench-Projekt und GLB mit 6 s Schweben und 40 s Drehung. Die Spielerfigur bleibt separat.
- GLB-Lesetest, Blender-Import, Three.js-Wiedergabe mit simuliertem Bilddecoder, Vorschauen, `pnpm check` und `cargo deny check` bestanden. Beide Dateien bleiben unter 250 KB.
- Offen bleiben die Sichtprüfung in Blockbench und die saisonale Umschaltung auf der Website. Paket 5 mit Funktionssymbolen folgt nach Freigabe.

### 18.12.2026 – Website-Animationen, Paket 5

- Sechs [Funktionssymbole](../assets/animations/we-animations/Website/BERICHT.md) mit 18 Animationen als Blockbench-Projekte und GLB. Das größte Modell belegt 77.820 Byte. Die [gemeinsame Vorschau](../assets/animations/we-animations/Website/Vorschau/Funktionssymbole.mp4) zeigt alle sechs Abläufe.
- Lesetests, Übergänge, Zahneingriff, Blender-Import, Three.js mit simuliertem Bilddecoder, `pnpm check` und `cargo deny check` bestanden. Die Sichtprüfung in Blockbench und die Einbindung in die Website bleiben offen.
- Nach Freigabe folgt Paket 6 mit Lade-Würfel, Partikeln, Blickverfolgung und Offline-Vorschau.

### 18.12.2026 – Website-Animationen, Paket 6

- Alle sechs Pakete sind erstellt. Die [Offline-Vorschau](../assets/animations/we-animations/Website/Vorschau.html) enthält 14 Figurenclips, neun Objekte und vier Partikelarten. Lade-Würfel, Blicksteuerung und Sprite-Streifen ergänzen den [Katalog](../assets/animations/we-animations/Website/Website-Animationen.json).
- Geprüft wurden der lokale Aufruf in Chrome, alle Szenen an mehreren Zeitpunkten, die Blicksteuerung bei 24, 60 und 144 Hz, der Würfel in Blender und Three.js, Paketaufbau, `pnpm check` und `cargo deny check`.
- Die sieben vorhandenen Clips bleiben im Katalog über den Launcher-Bestand referenziert. Die produktive Einbindung und die Sichtprüfung in Blockbench stehen noch aus.

### 18.12.2026 – Session 15 (eigene Lizenz, ADR 0012 Weg B)

- Nutzerwunsch: Nyron frei herunterladbar, aber nicht verändern, verkaufen oder unter anderem Namen
  herausbringen. Mit dem übernommenen GPL-Code ging das nicht; der Nutzer wählte Weg B mit gleichem Aussehen.
- Alle übernommenen Teile in fünf Stufen neu geschrieben und einzeln committet: Forge/NeoForge-Lader
  (`5ff08e6`), UI-Kit (`60b68cd`), Fensterrahmen, Seitenleiste, Titelleiste (`97d1710`), Seiten und Dialoge
  (`f80c686`), Stylesheets und Texte (`b15ccd7`, `reference.css` ersetzt durch eigenes `foundation.css`).
- Gleiches Aussehen belegt: 16 Ansichten, Kit-Zustände, 26 Schritte einer Klick-Tour und 13 Hover-Punkte
  pixelgleich gegen einen Vorher-Stand (eigene Testseite mit Testdaten, nicht eingecheckt); Scrollleisten
  gemessen gleich.
- Lizenz umgestellt (`cfee568`): eigene Lizenzbedingungen in `LICENSE` (deutsch verbindlich, englische
  Übersetzung, Rechteinhaber Clear-Media UG), `NOTICE.md` nur noch Dritte, `Cargo.toml`
  `LicenseRef-Nyron-Freeware`, Installer-Zustimmungsseite mit Kurzfassung, Copyright im Installer,
  Willkommensseite „Kostenlos nutzbar“ statt „Open Source (GPL-3.0)“, `docs/design-kit/reference-source/`
  gelöscht, AGENTS Regel 8, PROJECT_BRIEF 1.8, README, Design-Kit und USER_ACTIONS angepasst, ADR 0005 und
  0009 abgelöst. Icon-Bundle neu erzeugt (zwei benutzte Icons fehlten darin).
- Website: Lizenzseite und Nutzungsbedingungen erklären die neue Lizenz, `/lizenzen/lizenz.txt` liefert
  `LICENSE` wörtlich (lokal geprüft), GPL-Text entfernt.
- Gates: `pnpm check` und `cargo deny check` grün, Begriffs-Suche außerhalb von `docs/` ohne Treffer.
- Offen (Nutzer): Rechteinhaber bestätigen, Anwalt prüfen lassen (Lizenz, Aussehen), Git-Historie vor einer
  Veröffentlichung des Quelltexts bereinigen; vollständige Lizenzliste der Bibliotheken bis Phase 9.

### 18.12.2026 – Session 16 (Repository neu geordnet: `Client/` und `Website/`)

- Wunsch des Nutzers: Website und Launcher in einem Ordner sauber getrennt, Überflüssiges entfernt.
- Neuer Aufbau: Das Repository `NyronClient` enthält `Client/` (der Launcher, per `git mv` mit Verlauf) und
  `Website/` (bisher `NyronClient - Web\NyronClient - Website` mit leerem eigenem Repo, jetzt Teil dieses Repos).
  Im Wurzelordner nur noch `README.md`, `AGENTS.md`/`CLAUDE.md` (Wegweiser), `.github` (CI läuft in `Client/`),
  `.claude` (Vorschau `launcher-web` und `nyron-website`, Skills), `.agents`, `.editorconfig`, `.gitattributes`.
  Portables PHP liegt in `Website/.tools/php85` (ignoriert).
- Gelöscht (vom Nutzer freigegeben): `docs/website/WEBSITE_PROMPT.md` (ältere Kopie von `Website/docs/PROMPT.md`),
  `docs/design-references/`, `docs/concepts/`, `assets/animations/afk/` (Vorfassung der AFK-Szenen),
  `we-animations - Paket 1–6.zip` (alle 573 Dateien liegen entpackt vor; geprüft), ungetrackter Ordner
  `Animation/`, Sessions und Logs der lokalen Website-Tests. `target/` und `node_modules/` neu erzeugt.
- Umgeräumt: lose Dateien des Sprung-Emotes nach `assets/animations/anime-jump/`, Animations-Prompt und
  Vorlagen-ZIP nach `assets/animations/we-animations/`; Pfade in den Werkzeugen von `we-animations/Website`
  angepasst. Folge: `afk/glance.animation.json` (nur für einen Neubau von Paket 3 nötig) fehlt jetzt – vor einem
  Neubau in Blockbench neu exportieren (steht in `werkzeuge/Anleitung.md`).
- Docs: `ARCHITECTURE.md` neu (Stand Phase 2), `AGENTS.md` (Ordnertabelle mit allen Crates, Begriffs-Suche über
  das ganze Repo), README-Stand, Design-Kit-Pfade, Skills. Website: neue `Website/AGENTS.md`, Pfade in
  `PROMPT.md`, `STATUS.md`, `integrations/animationen.md`, `tools/build-icons.mjs` (findet die Icons jetzt in
  `../Client`), `.htaccess` sperrt auch `AGENTS.md`/`CLAUDE.md`.
- Geprüft: `pnpm check` (alle Gates nach komplettem Neubau, 99 Vitest-Tests) und `cargo deny check` grün, Bindings
  unverändert; Begriffs-Suche über das ganze Repository nur mit erlaubten Treffern (ADR 0011); Website-Vorschau
  `nyron-website`: alle Seiten 200, `php -l`/`node --check` fehlerfrei, `icons.svg` byte-gleich neu erzeugt.
- Nicht geprüft: CI auf GitHub mit dem neuen `working-directory` (beim nächsten Push ansehen), `rebuild.bat` und
  `pnpm tauri build` aus `Client/`.
- Weiter ungetrackt wie vorher: `assets/animations/Alle Animationen`, `anime-jump/`, Animations-Prompt und
  Vorlagen-ZIP.
