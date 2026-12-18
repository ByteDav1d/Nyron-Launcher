# AGENTS.md – Einstieg für jede Session (Launcher)

> Dieser Ordner ist `Client/` im Repository `NyronClient`; daneben liegt die Website in `../Website/`
> (eigene `AGENTS.md`). Alle Pfade und Befehle hier gelten in `Client/`.

## Projekt in 5 Sätzen
Nyron Client ist ein Minecraft-Java-Launcher für Windows 10/11 (x64, Installation ohne Admin-Rechte).
Die gesamte Logik (Netzwerk, Downloads, Auth, Prozesse, Dateisystem) läuft in Rust, die Oberfläche ist
React + TypeScript in Tauri 2 (WebView2). Die Optik ist dunkel, kantig und pixelig mit Lila-Akzent
`#C45FF0`. Gebaut wird phasenweise nach `docs/ROADMAP.md`; jede Phase endet mit Abnahme durch den
Nutzer. Die vollständige Spezifikation steht in `docs/PROJECT_BRIEF.md` – bei Zweifel gilt sie.

## Harte Regeln (Kurzfassung von PROJECT_BRIEF Abschnitt 3 – dort im Wortlaut)
1. **Keine Platzhalter, keine Fake-Daten** (3.1): keine erfundenen Namen, Server, Zahlen, News,
   hartcodierten MC-Versionen. Erlaubt: ehrliche Leerzustände, Skeletons, Fehlerzustände,
   Feature-Flags (Dev: sichtbar + deaktiviert + Tooltip „Noch nicht verfügbar (Phase X)“; Release:
   ausgeblendet). Test-Daten nur in Tests.
2. **Erster Start = ausgeloggt** (3.2), neutrale Silhouette statt fremder Skins.
3. **Keine Fremdmarke aus den Referenz-Screenshots** (3.3): Die Liste der verbotenen Begriffe steht
   ausschließlich in `docs/PROJECT_BRIEF.md`, Regel 3.3 – sie wird hier bewusst **nicht** wiederholt.
   Vor jedem Commit: Volltextsuche außerhalb von `docs/` (siehe „Befehle“). Keine blaue Farbwelt.
4. **Markenfarbe** `#C45FF0` (3.4); Farben nur als Tokens (`apps/launcher/src/styles/tokens.css`).
5. **Geheimnisse** (3.5): Refresh-/Access-Tokens verlassen nie den Rust-Prozess, nie in Logs, nie im
   Klartext auf Platte (DPAPI). Client-IDs/API-Keys nur zur Build-Zeit aus `.env` (nicht eingecheckt).
6. **Mojang/Microsoft-Regeln** (3.6): kein Offline-/Cracked-Modus, Spieldateien nur von Mojang, keine
   Mojang-Assets (Steve/Alex, Logo, Schrift, Texturen); Disclaimer in Login-Dialog, „Über“, Installer.
7. **Faire API-Nutzung** (3.7): Modrinth-User-Agent mit Kontakt, Rate-Limits beachten, keine
   CurseForge-Sperren umgehen, kein Scraping.
8. **Qualitäts-Gates vor jedem Commit** (3.8): siehe unten. Kein `unwrap`/`expect` außerhalb von
   Tests, kein `any`, kein auskommentierter Code. Abhängigkeiten nur permissiv. Nyron ist proprietäre Freeware
   (`LICENSE`, ADR 0012): keinen Code aus GPL- oder anderen Copyleft-Projekten übernehmen, auch nicht portiert.

## Befehle
```powershell
pnpm install                 # Abhängigkeiten
pnpm dev                     # App im Dev-Modus (Vite + Tauri)
pnpm tauri build             # Release + NSIS-Installer (target/release/bundle/nsis)
.\rebuild.bat                # Menü: [1] nur Geändertes neu bauen, [2] alles neu (cargo clean)
pnpm bindings                # TypeScript-Bindings aus Rust neu erzeugen
pnpm check                   # ALLE Gates: fmt, clippy, cargo test, lint, typecheck, vitest
cargo deny check             # Lizenzen/Advisories
cargo run -p nyron-cli -- paths            # Datenordner anzeigen
cargo run -p nyron-cli -- settings show    # Einstellungen anzeigen
pnpm art                     # Pixel-Art neu rendern (tools/pixel-art → assets/art), Skill: byte-nyron-pixel-art
pnpm art:skin                # Skin des Gründers neu von Mojang holen
```
Gates einzeln: `cargo fmt --all --check` · `cargo clippy --workspace --all-targets -- -D warnings` ·
`cargo test --workspace` · `pnpm lint` · `pnpm typecheck` · `pnpm test`.

Verbotene-Begriffe-Suche (Begriffe aus Regel 3.3 einsetzen; Treffer sind nur in `docs/` erlaubt, ebenso der
Gründername in der eigenen Pixel-Art laut ADR 0011). Im Wurzelordner des Repositorys ausführen, damit die Website
mitgeprüft wird: `git grep -n -I -i -E "<begriff1>|<begriff2>|…" -- . ':!Client/docs' ':!Website/docs'`

## Ordner
| Pfad | Inhalt |
|---|---|
| `crates/nyron-core` | Pfade, Dateisystem (atomic_write, safe_join), Settings, Tasks, Events, HTTP, Logging |
| `crates/nyron-game` | Mojang-Versionsmanifest, Versions-JSON, Installations-Pipeline, Startkommando, laufende Instanzen mit Live-Log |
| `crates/nyron-java` | Java-Laufzeiten von Mojang (`meta/runtimes/<component>`) |
| `crates/nyron-loaders` | Loader-Metadaten (Fabric, Quilt, NeoForge, Forge) und Forge/NeoForge-Installer mit Prozessoren |
| `crates/nyron-profiles` | Profile, Gruppen, Inhalte im Spielordner (Mods, Pakete, Welten, Screenshots, Logs), Datei-Import |
| `crates/nyron-content` | Modrinth- und CurseForge-Client (Suche, Versionen), Auswahl passender Dateien mit Abhängigkeiten |
| `crates/nyron-auth` | Microsoft-Anmeldung (Browser mit PKCE + Loopback, Gerätecode, Xbox/XSTS, Minecraft), Konten-Speicher mit DPAPI |
| `crates/nyron-cli` | Entwickler-CLI (`paths`, `settings show`, Installieren/Starten zum Testen) |
| `apps/launcher/src-tauri` | Tauri-Schicht: AppState, AppError, Commands, Feature-Flags, Bindings, Tray, Anmeldeseite |
| `apps/launcher/src` | Frontend: `app/` (Router), `components/` (ui, layout, background, minecraft), `features/`, `pages/`, `i18n/`, `lib/ipc/`, `styles/` |
| `apps/launcher/src/assets` | eingebundene Bilder (`art`, `blocks`, `brand`) und Spieler-Animationen (`animations`, erzeugt per `pnpm --filter @nyron/launcher animations`) |
| `assets/brand` | Original-Logos (Quelle der Wahrheit) |
| `assets/animations` | Animations-Quellen: `Alle Animationen` (Blockbench, Quelle der Launcher-Clips), `anime-jump` (Sprung-Emote), `we-animations` (Website-Animationen mit Katalog, Werkzeugen und Vorlagen) |
| `tools/pixel-art` | Pixel-Art-Generator (Szenen, Spielermodell-Renderer, Gründer-Skin, Block-Texturen) → `apps/launcher/src/assets/art` und `…/blocks` |
| `docs/` | Brief, Roadmap, Status, Architektur, Design-System, Konventionen, Setup, User-Actions, ADRs |

## Session-Protokoll
**Zu Beginn:** `AGENTS.md`, `docs/STATUS.md`, `docs/ROADMAP.md` lesen (bei Bedarf `PROJECT_BRIEF.md`,
`docs/integrations/*.md`), `git status` + letzte Commits prüfen, dem Nutzer in 3–5 Zeilen Stand und Plan nennen.

**Am Ende:** alle Gates laufen lassen · `docs/STATUS.md` (Session-Log!) und `docs/ROADMAP.md`
aktualisieren, ggf. ADRs/Integrations-Docs · committen (Conventional Commits) · dem Nutzer berichten:
fertig, wie testen, was als Nächstes, was er selbst tun muss.

## Dokumente
[PROJECT_BRIEF](docs/PROJECT_BRIEF.md) · [ROADMAP](docs/ROADMAP.md) · [STATUS](docs/STATUS.md) ·
[ARCHITECTURE](docs/ARCHITECTURE.md) · [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md) ·
[CONVENTIONS](docs/CONVENTIONS.md) · [SETUP](docs/SETUP.md) · [USER_ACTIONS](docs/USER_ACTIONS.md) ·
[ADRs](docs/decisions/) · [Integrationen](docs/integrations/)

**Sprache:** mit dem Nutzer und in `docs/` Deutsch; Code, Bezeichner, Kommentare und Commits Englisch.
