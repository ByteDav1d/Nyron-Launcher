# Entwicklungsumgebung (Windows)

## Geprüfter Stand (Session 1, 14.12.2026)
| Werkzeug | Version | Installation |
|---|---|---|
| Windows | 11 Home (Build 26300) | – |
| Rust | 1.100.1 stable, MSVC (`x86_64-pc-windows-msvc`) | https://rustup.rs → `rustup default stable-msvc` |
| Visual Studio Build Tools | 2022, Workload „Desktopentwicklung mit C++“ | `winget install Microsoft.VisualStudio.2022.BuildTools` (Workload im Installer wählen) |
| Node.js | v26.14.0 | https://nodejs.org (LTS) oder `winget install OpenJS.NodeJS.LTS` |
| pnpm | 12.29.0 | `npm install -g pnpm` (oder `corepack enable`) |
| WebView2 Runtime | 158 | bei Windows 11 vorinstalliert; sonst https://developer.microsoft.com/microsoft-edge/webview2/ |
| Git | 2.56.1 | `winget install Git.Git` |
| cargo-deny | aktuell | `cargo install --locked cargo-deny` |

`rust-toolchain.toml` pinnt den Kanal `stable` inkl. `rustfmt` und `clippy`.

## Erste Schritte
```powershell
git clone <repo> NyronClient
cd NyronClient
pnpm install
copy .env.example .env      # Werte siehe docs/USER_ACTIONS.md (dürfen in Phase 0 leer bleiben)
pnpm dev
```
Der erste `pnpm dev` kompiliert alle Rust-Abhängigkeiten (einige Minuten).

## Nützliche Umgebungsvariablen
| Variable | Wirkung |
|---|---|
| `NYRON_DATA_DIR` | absoluter Pfad → eigener Datenordner statt `%APPDATA%\NyronClient` (Tests, mehrere Instanzen) |
| `NYRON_LOG` | Log-Filter im `tracing`-Format, z. B. `NYRON_LOG=debug` oder `nyron_core=trace` |
| `NYRON_CONTACT` | Kontakt im HTTP-User-Agent (Build-Zeit, aus `.env` oder Umgebung) |
| `NYRON_MSA_CLIENT_ID` | Azure-Client-ID (Build-Zeit, ab Phase 1) |

Beispiel (PowerShell): `$env:NYRON_DATA_DIR = "$env:TEMP\nyron-test"; pnpm dev`

## Qualitäts-Gates
`pnpm check` führt `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test`, `pnpm lint`,
`pnpm typecheck`, `pnpm test` aus. Zusätzlich `cargo deny check`.

## Release-Build
`pnpm tauri build` → `target/release/bundle/nsis/Nyron Client_<version>_x64-setup.exe`
(Installation pro Benutzer, ohne Admin-Rechte). Der Build ist **nicht signiert** – Windows
SmartScreen warnt deshalb beim ersten Start (siehe `USER_ACTIONS.md`, Code-Signing).

Bequemer per Doppelklick auf `rebuild.bat` im Projektordner (im Terminal: `.\rebuild.bat`):
- **[1] Schneller Build:** `pnpm install` + `pnpm tauri build`, baut nur Geändertes neu (wenige Minuten).
- **[2] Kompletter Neubau:** löscht vorher `target\` (`cargo clean`) und `apps\launcher\dist`,
  danach wie [1] (10 Minuten oder mehr). Fragt vorher nach.
- `.\rebuild.bat 1` bzw. `.\rebuild.bat 2` überspringt das Menü und die Sicherheitsfrage vor dem
  Löschen; am Ende wartet es nicht auf einen Tastendruck.

Das Skript schließt auf Nachfrage einen laufenden Nyron Client (sonst kann `NyronClient.exe` nicht
ersetzt werden) und warnt, wenn `NYRON_MSA_CLIENT_ID` fehlt. Scheitert `cargo clean` mit „Zugriff
verweigert (os error 5)“, zeigt es die Programme, die Dateien aus `target\` geladen haben (z. B.
rust-analyzer, ein laufendes `pnpm dev`), und bietet an, sie zu beenden und es erneut zu versuchen.

## Hinweise
- Dateien nicht mit PowerShell 5.1 `Set-Content` umschreiben (Encoding), siehe `CONVENTIONS.md`.
- Bei der Arbeit in KI-Sandboxes kann `%APPDATA%` virtualisiert sein; dann `NYRON_DATA_DIR` setzen.
