# Modrinth – API v2 (lesend)

**Geprüft am 14.12.2026** (Live-Abruf `/tag/category`: 126 Einträge; `/search` mit Facette
`project_type:modpack`). Installation mit Abhängigkeiten seit 17.12.2026 (siehe unten); Updates und
`.mrpack` folgen in Phase 4.

## Grundlagen
- Basis: `https://api.modrinth.com/v2`
- **User-Agent mit Kontakt ist Pflicht** – `NyronClient/<version> (<NYRON_CONTACT>)`. Ohne
  `NYRON_CONTACT` baut der Launcher keinen Modrinth-Client (`NotConfigured`).
- Rate-Limit: 300 Anfragen pro Minute und IP (`X-Ratelimit-Limit`, `-Remaining`, `-Reset`). Bei
  `429` greift der Retry mit `Retry-After` aus `nyron_core::http`.

## `GET /search`
Parameter: `query`, `facets` (JSON, UND zwischen Gruppen, ODER innerhalb), `index`
(`relevance`, `downloads`, `follows`, `newest`, `updated`), `offset`, `limit` (1–100).

Beispiel-Facetten: `[["project_type:mod"],["versions:26.4"],["categories:fabric"],["categories:optimization"]]`

Gekürzter Treffer:
```json
{ "project_id": "…", "project_type": "modpack", "slug": "…", "author": "…", "title": "…",
  "description": "…", "display_categories": ["optimization"], "versions": ["1.21.11", "26.4"],
  "downloads": 0, "follows": 0, "icon_url": "https://cdn.modrinth.com/…", "date_modified": "…",
  "latest_version": "…", "client_side": "required", "server_side": "optional" }
```
Antwort zusätzlich: `offset`, `limit`, `total_hits`.

## `GET /tag/category`
`[{ "icon": "<svg…>", "name": "optimization", "project_type": "mod", "header": "categories" }]`
`header` ∈ `categories`, `features`, `resolutions`, `performance impact`. Datenpakete nutzen die
Kategorien von `mod`.

## Umsetzung
- `crates/nyron-content/src/modrinth/` (Client + Modelle mit Tests).
- Tauri: `content_search` prüft Eingaben (Länge, erlaubte Zeichen, max. 16 Kategorien) und gibt
  nur `https`-Icons und eine selbst gebaute Projekt-URL `https://modrinth.com/<typ>/<slug>` weiter.
- Speicher-Cache: Suche 5 Minuten (64 Anfragen), Kategorien für die Laufzeit.

## Stolperfallen
- `versions` im Treffer ist aufsteigend sortiert – die neueste Version ist das letzte Element.
- Loader (`fabric`, `quilt`, …) sind Kategorien und werden als `categories:<loader>` gefiltert.

## Installation (17.12.2026)
- `GET /project/{id}/version?loaders=["fabric"]&game_versions=["1.21.1"]` – Werte als JSON-Arrays.
  Quilt-Profile fragen `["quilt","fabric"]` (Quilt lädt Fabric-Mods). Ressourcenpakete tragen den
  Pseudo-Loader `minecraft`, Datenpakete `datapack`, Shader `iris`/`optifine` (dort kein Filter).
- Auswahl (`nyron_content::resolve`): exakte Spielversion, bester Loader, Release vor Beta vor Alpha,
  dann neueste. Datei = `primary`, sonst erste; SHA-1 aus `hashes.sha1`.
- Abhängigkeiten: `dependency_type == "required"`; nur `version_id` → `GET /version/{id}` für die
  Projekt-ID. Höchstens 32 Projekte je Installation.
- Installiertes steht in `<Spielordner>/.nyron-content.json` (Anbieter, Projekt, Version, Datei);
  erneutes Installieren ersetzt die alte Datei (Papierkorb).
