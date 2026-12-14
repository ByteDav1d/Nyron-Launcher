# Status

**Aktuelle Phase:** 0 – Fundament · umgesetzt auf Branch `phase/0-foundation`, wartet auf Freigabe.

## Was funktioniert
- App startet (`pnpm dev`), ausgeloggter Erststart, alle Seiten mit ehrlichen Leerzuständen.
- Spielen-Seite mit Gitter, neutraler Silhouette, Login-Dialog („Noch nicht verfügbar (Phase 1)“, nur Dev).
- Einstellungen Allgemein/Speicher/Erweitert/Über, DE/EN, Persistenz in `settings.json`.
- Rust-Kern mit Tests, CLI, Gates grün (Rust + Web), Layout bei 1100 × 700 geprüft.

## Bekannte Probleme / Einschränkungen
- JS-Bundle ~1,1 MB (three.js); Lazy-Loading der 3D-Ansicht später.
- WebGL-Shader-Warnung „Sample Bias“ von three.js/ANGLE in der Dev-Konsole (harmlos).
- Nur eine Logo-Variante vorhanden; Icons vorläufig daraus.
- Release-Installer-Lauf dieser Session: Ergebnis siehe Session-Log.

## Offene VERIFY-Punkte
- Azure-/Entra-Anleitung und CurseForge-Konsole gegen aktuelle Oberfläche prüfen (`USER_ACTIONS.md`).
- CI-Action-Versionen (`actions/checkout@v4` u. a.) beim ersten Remote-Lauf prüfen.
- Hinweis bei wiederhergestellten Einstellungen: Benachrichtigung erst ab Phase 6.
- Manuell zu bestätigen: Fensterknöpfe/Kürzel, 150 % Skalierung, Sprache nach Neustart, Gitter-Pause.

## Nächste Schritte
Freigabe Phase 0 → Merge nach `main`, Tag `phase-0-done` → Phase 1 (Konten).

## Session-Log
### 14.12.2026 – Session 1
- Gemacht: Phase 0 komplett (Workspace, nyron-core, Tauri-Schicht, Frontend, Seiten, Docs).
- Offen: `pnpm tauri build` (NSIS) lief zum Sessionende noch; Installer-Test, Docs-Commit
  ADR 0002–0003, Abschlussprüfung der manuellen Abnahmepunkte.
