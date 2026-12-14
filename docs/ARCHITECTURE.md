# Architektur (Stand: Phase 0)

Lebendes Dokument – beschreibt, was **tatsächlich** gebaut ist. Zielbild: `PROJECT_BRIEF.md` Abschnitt 5.

## Überblick

```
┌──────────────────────── WebView2 (React) ────────────────────────┐
│ pages/ · components/ · features/ (TanStack Query, Zustand)       │
│ lib/ipc/commands.ts  ← einziger Ort mit invoke()                 │
│ lib/ipc/bindings.ts  ← generiert aus Rust (ts-rs)                │
└──────────────▲─────────────────────────────┬─────────────────────┘
               │ Events (settings://changed) │ Commands (invoke)
┌──────────────┴─────────────────────────────▼─────────────────────┐
│ apps/launcher/src-tauri  (nyron_launcher_lib)                    │
│ AppState · AppError · commands/* · features.rs · tray.rs         │
└──────────────────────────────┬───────────────────────────────────┘
                               │
┌──────────────────────────────▼───────────────────────────────────┐
│ crates/nyron-core  (keine Tauri-Abhängigkeit, voll testbar)       │
│ paths · fs · settings · task · event · http · logging · error    │
└──────────────────────────────────────────────────────────────────┘
crates/nyron-game, crates/nyron-content → nutzen nyron-core (HTTP, Pfade)
crates/nyron-cli  → nutzt nyron-core direkt (Entwickler-Werkzeug)
```

## Crates

| Crate | Aufgabe |
|---|---|
| `nyron-core` | `paths::DataDirs` (alle Pfade zentral, Override `NYRON_DATA_DIR`), `fs` (`atomic_write`, `safe_join`, `backup_corrupt`), `settings` (Modell v1, Migration, `SettingsStore`), `task` (`TaskManager`, gedrosselter Fortschritt, Abbruch per `CancellationToken`), `event` (`EventSink`-Trait + Event-Namen), `http` (Client-Fabrik, User-Agent, Retry mit Backoff + `Retry-After`), `logging` (tägliche Rotation, 7 Dateien) |
| `nyron-launcher` (src-tauri) | Tauri-Einstieg, `AppState`, `AppError` (stabile Codes für i18n), Commands, Feature-Flags, Tray, Bindings-Export |
| `nyron-game` | `manifest`: Mojang-Versionsmanifest v2 laden – bedingte Anfrage mit `If-None-Match`, Cache in `cache/version_manifest_v2.json`, bei Netzfehler Rückfall auf den Cache (`stale`) |
| `nyron-content` | `modrinth`: Suche (`/search` mit Facetten) und Kategorien (`/tag/category`); nur lesend, Installation folgt in Phase 4 |
| `nyron-cli` | `paths`, `settings show` |

Die Tauri-Schicht hält zusätzlich Speicher-Caches (`state.rs::Caches`): Manifest 10 min, Suchergebnisse 5 min (max. 64 Anfragen), Kategorien für die Laufzeit. Ohne `NYRON_CONTACT` wird kein Modrinth-Client gebaut; die Commands melden dann `NotConfigured`.

Feature `ts` von `nyron-core` aktiviert die `ts-rs`-Derives (nur die Tauri-Schicht nutzt es).

## Start-Ablauf (`lib.rs::run`)
1. `DataDirs::resolve()` → `ensure_base_dirs()` → `init_logging()` → `clean_tmp()`
2. `SettingsStore::load()` – fehlende Datei = Standardwerte (nichts wird geschrieben);
   beschädigte Datei → Sicherung `settings.json.corrupt-<zeit>` + Standardwerte + Warnung im Log
3. Plugins: single-instance (holt vorhandenes Fenster nach vorn) → window-state → opener
4. `AppState` mit `TauriEventSink` registrieren; `CloseRequested` beachtet „Verhalten beim Schließen“

## Datenablage
`%APPDATA%\NyronClient\` (über `directories::BaseDirs::config_dir`): `settings.json`, `logs/`,
`cache/`, `tmp/` (wird beim Start geleert) sowie vorbereitete Pfade für Konten, Secrets, Profile,
Meta, Skins, Server, Benachrichtigungen (`nyron-cli paths` listet alle).

## IPC

| Command | Ein-/Ausgabe | Hinweise |
|---|---|---|
| `app_info` | → `AppInfo` | Version, Build-Datum, Build-Typ, Identifier, OS/Arch, WebView2-Version, Pfade |
| `settings_get` | → `Settings` | |
| `settings_update` | `Settings` → `Settings` | validiert, atomar gespeichert, Event `settings://changed`; Tray-Option nur, wenn Feature aktiv |
| `system_open_path` | `OpenTarget` (`data_dir`/`logs_dir`) | keine freien Pfade vom Frontend |
| `system_open_url` | `url` | nur `https`, Host Pflicht, keine Zugangsdaten in der URL |

Fehler: jeder Command liefert `AppError { code, message, details, retryable }`; das Frontend
übersetzt über `errors.<code>`.

Events (`nyron_core::event::names`, im Frontend `EVENTS`): `settings://changed` aktiv; `task://updated`,
`accounts://changed`, `profiles://changed`, `instances://changed`, `instance://log`,
`notifications://new`, `network://status` sind reserviert.

## Feature-Flags
Einzige Quelle: `src-tauri/src/features.rs` → exportiert als `FEATURES` in `bindings.ts`.
`featureVisibility()` im Frontend: aktiv → normal; Dev-Build → deaktiviert + Tooltip
„Noch nicht verfügbar (Phase X)“; Release → ausgeblendet (`Gated`-Komponente).

## Frontend
- **Routing:** `createHashRouter` (`app/router.tsx`); Route-`handle` steuert die rechte Leiste
  (`aside`-Komponente bzw. `hideAside`).
- **State:** Server-/IPC-State in TanStack Query (`lib/query-keys.ts`), UI-State in Zustand
  (`features/ui/ui-store.ts`: Bewegungsstufe, Login-Dialog).
- **Einstellungen wirken live:** `useSettingsEffects` setzt Sprache (i18next + `<html lang>`) und
  `<html data-motion>` (Einstellung kombiniert mit Windows „Animationen anzeigen“).
- **Animationen:** Gitter (CSS) und Skin-Idle-Animation laufen nur bei `motion = full` und sichtbarem
  Dokument (`visibilitychange`); `renderPaused` stoppt die WebGL-Schleife bei verstecktem Fenster.

## Sicherheit (Phase-0-Anteil)
CSP ohne `unsafe-eval`, `freezePrototype`, minimale Capabilities (nur die eigenen Commands +
nötige Fensterrechte), URL-Validierung, kein freier Pfad über IPC, keine Telemetrie.
