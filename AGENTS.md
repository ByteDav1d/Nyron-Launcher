# AGENTS.md – Wurzel des Repositorys

Dieses Repository enthält zwei getrennte Projekte. Jede Aufgabe gehört zu genau einem davon; lies zuerst dessen
`AGENTS.md` und arbeite in dessen Ordner.

| Ordner | Projekt | Einstieg | Status und Plan |
|---|---|---|---|
| `Client/` | Launcher (Rust, Tauri 2, React) | [`Client/AGENTS.md`](Client/AGENTS.md) | `Client/docs/STATUS.md`, `Client/docs/ROADMAP.md` |
| `Website/` | nyronclient.com (natives PHP, KeyHelp) | [`Website/AGENTS.md`](Website/AGENTS.md) | `Website/docs/STATUS.md`, `Website/docs/ROADMAP.md` |

## Was im Wurzelordner liegt

| Pfad | Inhalt |
|---|---|
| `.github/workflows/ci.yml` | CI des Launchers (läuft in `Client/`) |
| `.claude/launch.json` | Vorschau-Server: `launcher-web` (Vite, Port 1420) und `nyron-website` (PHP, Port 8080) |
| `.claude/skills/`, `.agents/skills/` | Projekt-Skills (Pixel-Art des Launchers); Pfade darin gelten in `Client/` |
| `.editorconfig`, `.gitattributes` | gelten für beide Projekte |

## Regeln, die beide Projekte betreffen

- Markenfarbe `#C45FF0`, keine blaue Farbwelt, keine Fremdmarke: Die verbotenen Begriffe stehen ausschließlich in
  `Client/docs/PROJECT_BRIEF.md`, Regel 3.3. Suche vor jedem Commit (Treffer nur in den `docs/`-Ordnern erlaubt):
  `git grep -n -I -i -E "<begriff1>|<begriff2>|…" -- . ':!Client/docs' ':!Website/docs'`
- Keine erfundenen Inhalte, keine Geheimnisse im Repository (`.env`, `Website/config/config.local.php` sind ignoriert).
- Die Website übernimmt Werte, Texte und Animationen aus `Client/` nur lesend (Skripte in `Website/tools/`);
  im Launcher ändert eine Website-Aufgabe nichts, außer David verlangt es.
- Sprache: mit David und in `docs/` Deutsch; Code, Bezeichner, Kommentare und Commits Englisch
  (Conventional Commits, Bereich `website` für Website-Änderungen, z. B. `feat(website): …`).
