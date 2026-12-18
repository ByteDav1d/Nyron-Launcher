# ADR 0003 – IPC-Typen mit ts-rs statt tauri-specta

**Status:** angenommen (Phase 0, 14.12.2026)

## Kontext
Die Brücke Rust ↔ TypeScript soll typsicher sein (`PROJECT_BRIEF.md` 4.2). Vorgesehen war
`specta` + `tauri-specta` v2. Stand Dezember 2026 ist `tauri-specta` weiterhin nur als
Release-Candidate (2.0.0-rc.x) verfügbar und an bestimmte `specta`-RC-Versionen gekoppelt.

## Entscheidung
- Typen werden mit **ts-rs 12** exportiert (Feature `ts` in `nyron-core`, Derives in der Tauri-Schicht).
- Ein Test (`bindings::tests::export_bindings`, `pnpm bindings`) schreibt alle Typen, die Event-Namen
  (`EVENTS`) und die Feature-Flags (`FEATURES`) in **eine** Datei `apps/launcher/src/lib/ipc/bindings.ts`
  (nur wenn sich der Inhalt ändert).
- Die `invoke`-Wrapper stehen handgeschrieben in `src/lib/ipc/commands.ts` – dem einzigen Ort, an dem
  `invoke` erlaubt ist (ESLint-Regel). Fehler werden dort zu `AppError` normalisiert.
- Die CI erzeugt die Bindings neu und bricht ab, wenn `bindings.ts` dadurch abweicht.
- `u64`-Felder werden als `number` exportiert (`with_large_int("number")`); Werte bleiben unter 2^53.

## Alternativen
- `tauri-specta` RC: generiert auch Command-Wrapper, aber RC-Abhängigkeit im Kern des Projekts.
- Typen von Hand pflegen: fehleranfällig.

## Folgen
Command-Namen und Argumente sind nicht automatisch geprüft – neue Commands brauchen einen Wrapper
in `commands.ts` und einen Eintrag in `build.rs` (`COMMANDS`) sowie in `capabilities/default.json`.
Bei einer stabilen `tauri-specta`-Version kann neu bewertet werden.
