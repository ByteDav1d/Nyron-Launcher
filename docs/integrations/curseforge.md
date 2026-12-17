# CurseForge – API v1

**Geprüft am 17.12.2026** (Live-Abruf mit dem Organisationsschlüssel des Nutzers:
`/mods/search` für alle fünf Klassen mit `gameVersion=1.21.1`, `/mods/394468/files` mit
`modLoaderType=4`). Fingerprints und Modpack-Import folgen später (Phase 8).

## Grundlagen
- Basis: `https://api.curseforge.com/v1`, Minecraft = `gameId=432`.
- Schlüssel aus der Konsole (console.curseforge.com → „API keys“, Organisationsschlüssel).
  Er kommt **nur** zur Build-Zeit aus `.env` (`NYRON_CURSEFORGE_API_KEY`, `build.rs`), steht nur im
  Header `x-api-key`, nie in einer URL, nie in Logs oder `Debug`-Ausgaben (`CurseForgeClient`).
- Ohne Schlüssel baut der Launcher keinen Client (`NotConfigured`, Hinweis in der Oberfläche).
- **Offen (USER_ACTIONS 5):** schriftliche Bestätigung, ob der Schlüssel im veröffentlichten
  Launcher mitgeliefert werden darf – im Binärprogramm ist er auslesbar.

## Klassen (`classId`)
| Inhalt | `classId` |
|---|---|
| Mods | 6 |
| Modpacks | 4471 |
| Ressourcenpakete | 12 |
| Shader | 6552 |
| Datenpakete | 6945 |

`modLoaderType`: Forge 1, Fabric 4, Quilt 5, NeoForge 6.

## `GET /mods/search`
Parameter: `gameId`, `classId`, `searchFilter`, `sortField` (2 Beliebtheit, 3 zuletzt
aktualisiert, 6 Downloads, 11 Veröffentlichung, 12 Bewertung), `sortOrder=desc`, `gameVersion`,
`modLoaderType`, `index`, `pageSize` (≤ 50). **`index + pageSize` ≤ 10 000** (`totalCount` meldet
höchstens 10 000).

Gekürzt: `{ "data": [{ "id": 238222, "name": "…", "slug": "…", "summary": "…",
"downloadCount": 1.0e8, "authors": [{"name": "…"}], "logo": {"thumbnailUrl": "https://…"},
"categories": [{"name": "…"}], "links": {"websiteUrl": "https://www.curseforge.com/…"},
"classId": 6, "allowModDistribution": true, "latestFilesIndexes": [{"gameVersion": "1.21.1"}] }],
"pagination": { "index": 0, "pageSize": 20, "resultCount": 20, "totalCount": 10000 } }`

## `GET /mods/{id}/files`
Parameter: `gameVersion`, `modLoaderType`, `pageSize`. Datei: `id`, `fileName`, `releaseType`
(1 Release, 2 Beta, 3 Alpha), `fileDate`, `fileLength`, `downloadUrl`, `hashes`
(`algo` 1 = SHA-1), `gameVersions` (Versionen **und** Loader-Namen wie `Fabric`, `NeoForge`,
`Client`), `dependencies` (`relationType` 3 = erforderlich).

## Stolperfallen
- `allowModDistribution: false` bzw. `downloadUrl: null`: Download nur auf der Website. Nyron baut
  **keine** Ersatz-URL (Regel 3.7), sondern zeigt „Auf der Website“ (`DistributionBlocked`).
  Im Test betraf das z. B. beliebte Ressourcenpakete.
- `downloadCount` ist eine Fließkommazahl.
