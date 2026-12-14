# Mojang – Versionsmanifest

**Geprüft am 14.12.2026** (Live-Abruf, 933 Versionen, neueste Release 26.4, Snapshot 26.4.1-rc-2).

## Endpunkt
`GET https://piston-meta.mojang.com/mc/game/version_manifest_v2.json`

- Antwort-Header: `ETag`, `Cache-Control: public, max-age=120`.
- Bedingte Anfrage mit `If-None-Match: <etag>` → `304 Not Modified` ohne Body.

## Gekürzte Antwort
```json
{
  "latest": { "release": "26.4", "snapshot": "26.4.1-rc-2" },
  "versions": [
    { "id": "26.4.1-rc-2", "type": "snapshot", "url": "https://piston-meta.mojang.com/v1/packages/<sha1>/26.4.1-rc-2.json",
      "time": "2026-12-14T14:18:36+00:00", "releaseTime": "2026-12-14T14:09:59+00:00",
      "sha1": "<sha1>", "complianceLevel": 1 }
  ]
}
```
`type` ∈ `release`, `snapshot`, `old_beta`, `old_alpha` (unbekannte Werte → `Unknown`).

## Umsetzung (`crates/nyron-game/src/manifest.rs`)
- Cache-Datei `cache/version_manifest_v2.json` mit `{etag, fetched_at, manifest}` (atomar geschrieben).
- Netzfehler oder Fehlerstatus → Rückfall auf den Cache mit `stale = true` (UI zeigt „Offline – Stand …“).
- Zusätzlicher Speicher-Cache in der Tauri-Schicht: 10 Minuten; „Aktualisieren“ umgeht ihn.

## Stolperfallen
- Die Liste ist nach `releaseTime` absteigend sortiert – nicht nach Versionsnummer.
- Die Detail-URL je Version (`url`) wird erst ab Phase 2 (Installation) gebraucht; `sha1` dort prüfen.
