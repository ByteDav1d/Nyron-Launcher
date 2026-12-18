# Architektur (Stand: 18.12.2026, Phase 2)

Lebendes Dokument – beschreibt, was **tatsächlich** gebaut ist. Zielbild: `PROJECT_BRIEF.md` Abschnitt 5.
Alle Pfade gelten in `Client/` (Repository-Wurzel: `../`, daneben die Website in `../Website/`).

## Überblick

```
┌──────────────────────── WebView2 (React 19) ─────────────────────┐
│ pages/ · components/ · features/ (TanStack Query, Zustand)       │
│ lib/ipc/commands.ts  ← einziger Ort mit invoke()                 │
│ lib/ipc/bindings.ts  ← generiert aus Rust (ts-rs)                │
└──────────────▲─────────────────────────────┬─────────────────────┘
               │ Events (*://changed, …)     │ Commands (invoke)
┌──────────────┴─────────────────────────────▼─────────────────────┐
│ apps/launcher/src-tauri  (nyron_launcher_lib)                    │
│ AppState · AppError · commands/* · features.rs · tray.rs ·       │
│ sign_in_page.rs (Rückkehrseite der Browser-Anmeldung)            │
└──────────────────────────────┬───────────────────────────────────┘
                               │ nur hier ist Tauri bekannt
┌──────────────────────────────▼───────────────────────────────────┐
│ nyron-auth   nyron-profiles   nyron-content   nyron-game         │
│                                   │           │  └ nyron-loaders │
│                                   │           └── nyron-java     │
│ nyron-core (Pfade, fs, Settings, Tasks, Events, HTTP, Download)  │
└──────────────────────────────────────────────────────────────────┘
crates/nyron-cli → nutzt die Crates direkt (Entwickler-Werkzeug)
```

## Crates

| Crate | Aufgabe |
|---|---|
| `nyron-core` | `paths::DataDirs` (alle Pfade zentral, Override `NYRON_DATA_DIR`), `fs` (`atomic_write`, `safe_join`, `backup_corrupt`), `settings` (Modell, Migration, Hintergrundbild-Import, `SettingsStore`), `task` (`TaskManager`, gedrosselter Fortschritt, Abbruch), `event` (`EventSink` + Event-Namen), `http` (Client-Fabrik, User-Agent, Retry mit Backoff + `Retry-After`), `download` (parallel, SHA-1-geprüft, abbrechbar), `logging` (tägliche Rotation) |
| `nyron-game` | `manifest` (Mojang-Versionsmanifest v2, ETag, Platten-Cache, Offline-Fallback), `version` (Versions-JSON, Regeln, `inheritsFrom`-Merge), `install` (Pipeline: Metadaten → Java → Dateien → Prozessoren → Natives, Marker `.nyron-installed.json`), `launch` (Argumente, Argfile, Quick Play, Geheimnisse maskiert), `process` (`InstanceManager`: `javaw.exe` ohne Konsole, Live-Log mit Ringpuffer, Absturzerkennung) |
| `nyron-java` | Java-Laufzeiten aus Mojangs Runtime-Index nach `meta/runtimes/<component>` |
| `nyron-loaders` | Loader-Versionen aus den Metadaten der Loader (`meta`, `version_order`); `forge`: Installer laden und entpacken, Versions-JSON, Prozessoren |
| `nyron-profiles` | `profile.json` je Profil, Gruppen, `ensure_game_dirs`, Inhalte (Mods, Pakete, Welten, Screenshots, Logs), Datei-Import mit Erkennung, Index installierter Inhalte (`.nyron-content.json`) |
| `nyron-content` | Modrinth (Suche, Kategorien, Versionen), CurseForge (Schlüssel nur im Header), `resolve` (passende Datei + Abhängigkeiten, gesperrte Downloads) |
| `nyron-auth` | Browser-Anmeldung (Auth-Code + PKCE, Loopback-Empfänger), Gerätecode, Refresh mit Rotation, Xbox → XSTS → Minecraft → Besitz → Profil, `AccountStore` (`accounts.json` + DPAPI-verschlüsselte Geheimnisse) |
| `nyron-cli` | `paths`, `settings show`, `install`/`launch` mit `--loader`, `--verify`, `--dry-run` |
| `nyron-launcher` (src-tauri) | Tauri-Einstieg, `AppState`, `AppError` (stabile Codes für i18n), Commands, Feature-Flags, Tray, Bindings-Export, Anmelde-Rückkehrseite |

Feature `ts` der Crates aktiviert die `ts-rs`-Derives (nur die Tauri-Schicht nutzt es).

## Start-Ablauf (`src-tauri/src/lib.rs::run`)
1. `DataDirs::resolve()` → `ensure_base_dirs()` → `init_logging()` → `clean_tmp()`
2. `SettingsStore::load()` – fehlende Datei = Standardwerte; beschädigte Datei → Sicherung + Standardwerte + Warnung
3. HTTP-Client mit User-Agent (ohne `NYRON_CONTACT` keine Modrinth-Suche)
4. Plugins: single-instance → window-state → opener → dialog
5. Asset-Scope nur für `profiles/` und `backgrounds/`; `AppState` registrieren; stiller Refresh aller Konten

Build-Zeit-Werte (`NYRON_MSA_CLIENT_ID`, `NYRON_CONTACT`, `NYRON_CURSEFORGE_API_KEY`) liest `build.rs` aus der
Umgebung oder aus `Client/.env` (nicht eingecheckt) und kompiliert sie ein.

## AppState (`state.rs`)
Datenordner, Settings, `EventSink`, `TaskManager`, `InstanceManager`, Install-Sperre je Versions-ID, HTTP-Client,
Modrinth-/CurseForge-Client (optional), `ProfileStore`, `LoaderMeta`, `AccountStore`, `AuthClient` (optional),
laufende Anmeldung, Speicher-Caches (Manifest 10 min, Suchseiten 5 min / max. 64, Kategorien, Loader-Listen).

## Datenablage
`%APPDATA%\NyronClient\` (`nyron-cli paths` listet alle): `settings.json`, `accounts.json`, `secrets/`,
`profiles/<id>/` (`profile.json`, `icon.png`, `minecraft/` als Spielordner), `profiles/groups.json`,
`meta/` (`versions`, `libraries`, `assets`, `natives`, `runtimes`), `cache/`, `backgrounds/`, `logs/`, `tmp/`
(wird beim Start geleert).

## IPC
Commands (vollständige Liste in `lib.rs::handler`, jeweils auch in `build.rs` und `capabilities/default.json`):

| Bereich | Commands |
|---|---|
| App, System, Settings | `app_info`, `system_info`, `system_open_path`, `system_open_url`, `settings_get`, `settings_update`, `appearance_set_background`, `appearance_background_path` |
| Konten | `accounts_list`, `account_browser_login_start`, `account_login_start`, `account_login_finish`, `account_login_cancel`, `account_set_active`, `account_remove`, `account_reorder`, `account_skin_texture` |
| Spiel und Loader | `minecraft_versions`, `loader_versions` |
| Profile | `profiles_list`, `profile_get`, `profile_create`, `profile_update`, `profile_duplicate`, `profile_delete`, `profile_set_icon`, `profile_open_folder`, `profile_groups`, `profile_group_create/rename/delete`, `profile_content`, `profile_content_toggle/remove/add_files/classify/import`, `profile_worlds`, `profile_screenshots`, `profile_screenshot_open`, `profile_logs`, `profile_log_read` |
| Installieren und Starten | `profile_install`, `profile_install_status`, `profile_launch`, `tasks_list`, `task_cancel`, `instances_list`, `instance_log`, `instance_kill`, `instances_clear` |
| Inhalte | `content_search`, `content_categories`, `content_install`, `content_installed` |

Fehler: jeder Command liefert `AppError { code, message, details, retryable }`; das Frontend übersetzt über
`errors.<code>`. Events (`nyron_core::event::names`): `settings://changed`, `task://updated`,
`accounts://changed`, `accounts://login-step`, `profiles://changed`, `instances://changed`, `instance://log`;
reserviert: `notifications://new`, `network://status`.

## Spielstart (`commands/play.rs`)
`profile_launch` → aktives Konto prüfen, Minecraft-Token bei Bedarf erneuern (`launch_auth`, kein Start ohne
Konto) → installiert? sonst `run_install` als abbrechbarer Task (Sperre je Versions-ID) → Java wählen (Mojang
oder eigenes `javaw.exe`) → `build_command` → `InstanceManager::spawn` → beim Ende Spielzeit ins Profil.

## Feature-Flags
Einzige Quelle: `src-tauri/src/features.rs` → `FEATURES` in `bindings.ts`. `featureVisibility()` im Frontend:
aktiv → normal; Dev-Build → deaktiviert + Tooltip „Noch nicht verfügbar (Phase X)“; Release → ausgeblendet.

## Frontend (`apps/launcher/src`)
- **Routing:** `createHashRouter` (`app/router.tsx`), alle Seiten lazy; Route-`handle` steuert Hintergrund und
  rechte Leiste. Einstellungen sind ein Dialog (`pages/settings/SettingsModal.tsx`), keine Route.
- **Shell:** `components/layout/AppShell.tsx` (Rahmen, Sidebar, Titelleiste, Rail mit Portal-API) plus globale
  Dialoge (Anmeldung, Profil erstellen, Einstellungen, Willkommen).
- **State:** IPC-Daten in TanStack Query (`lib/query-keys.ts`), Backend-Events schreiben direkt in den Cache
  (`useGameEvents`, `useProfileEvents`, `useAccountEvents`); UI-State in Zustand-Stores (`features/*/…-store.ts`).
- **features/:** accounts, launch, profiles, content, settings, theme (Akzent → Palette), appearance, background
  (Gitter, Partikel, Nachthimmel), art (Pixel-Art in der Leiste), welcome, navigation, system, game, ui.
- **components/:** `ui` (eigenes UI-Kit, Skin in `styles/components.css`), `layout`, `background`, `minecraft`
  (`SkinViewer3D`, Namensschild, `ambient/` mit Clip-Abtastung und Zeitplan der Spieler-Animationen).
- **Stile:** `styles/tokens.css` (einzige Farbquelle), `foundation.css`, `components.css`, `controls.css`,
  `globals.css`, `fonts.css`.
- **Animationen:** laufen nur bei sichtbarem, fokussiertem Fenster und Bewegung „An“ (`useAmbientMotion`).

## Werkzeuge
- `tools/pixel-art`: deterministischer Pixel-Art-Renderer (`pnpm art`, `art:skin`, `art:blocks`).
- `apps/launcher/scripts`: `generate-icon-bundle.mjs` (Offline-Icon-Bundle), `import-animations.mjs`
  (`assets/animations/Alle Animationen` → `src/assets/animations`).

## Sicherheit
CSP ohne `unsafe-eval`, `freezePrototype`, minimale Capabilities (nur eigene Commands + nötige Fensterrechte),
Asset-Scope nur `profiles/` und `backgrounds/`, URL-Validierung, kein freier Pfad über IPC, Tokens nur als
`SecretString` und DPAPI-verschlüsselt, Geheimnisse in Logs und Startkommando maskiert, keine Telemetrie.
