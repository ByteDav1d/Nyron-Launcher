# Konventionen

## Rust
- Edition 2024, `snake_case`, kleine Module, öffentliche API mit `///` dokumentiert.
- Fehler typisiert mit `thiserror` (`CoreError`, in Tauri `AppError` mit stabilem `ErrorCode`).
- Workspace-Lints (`Cargo.toml`): `clippy::pedantic` = warn, `unwrap_used`/`expect_used`/`panic`/
  `todo`/`dbg_macro` = deny. In Tests erlaubt über `clippy.toml`.
- Begründete Ausnahmen stehen direkt am Code mit Kommentar, z. B.
  `#![allow(clippy::needless_pass_by_value)]` in `commands/mod.rs` (Tauri übergibt Argumente per Wert).
  `#[expect(..., reason = "...")]` statt `allow`, wo möglich.
- Pfade nur über `nyron_core::paths::DataDirs`; Benutzer-/Fremdeingaben nur über `fs::safe_join`.
- Dateien nur über `fs::atomic_write` schreiben.

## IPC
- Felder in `snake_case` (so wie Rust serialisiert); Enums als `snake_case`-Strings.
- Typen leben in Rust und werden mit `ts-rs` nach `src/lib/ipc/bindings.ts` exportiert
  (`pnpm bindings`; CI prüft, dass die Datei aktuell ist). Nie von Hand editieren.
- `invoke` nur in `src/lib/ipc/commands.ts` (ESLint erzwingt das).

## TypeScript / React
- Komponenten `PascalCase.tsx`, eine Komponente pro Datei, Hooks `useXyz.ts`, keine Default-Exports.
- Kein `any`, keine Inline-Styles außer dynamischen Werten.
- UI-Texte **nur** über i18n-Schlüssel (`src/i18n/{de,en}/*.json`); ein Test prüft gleiche Schlüssel.
- Query-Keys nur aus `lib/query-keys.ts`, Routen nur aus `app/routes.ts`.
- Unfertige Funktionen nur hinter Feature-Flags (`Gated`, `featureVisibility`).

## Commits und Branches
- Conventional Commits, Englisch (`feat(core): …`, `fix(launcher): …`, `docs: …`).
- Pro Phase ein Branch (`phase/0-foundation`), Merge nach `main` erst nach Freigabe;
  Tag `phase-N-done` nach Freigabe.

## Werkzeug-Hinweis (Windows)
**Dateien nicht mit Windows PowerShell 5.1 `Set-Content`/`Get-Content -Raw` umschreiben** – das
zerstört UTF-8 (Umlaute, `¹²³`) und fügt BOMs ein. Editor, Git Bash (`sed`) oder `Out-File -Encoding utf8NoBOM`
(PowerShell 7) verwenden. `.editorconfig` und `.gitattributes` erzwingen UTF-8 + LF.
