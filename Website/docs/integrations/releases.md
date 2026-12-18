# Versionsdaten: `releases.json` (Schema 1)

Quelle für Download-Seite, Changelog, Atom-Feed, Sitemap und die Version in den strukturierten Daten der
Startseite. Gelesen von `app/Releases/FileReleaseSource.php` über die Schnittstelle `ReleaseSource`
(siehe ADR 0001).

## Ort

- Server: `storage/releases/releases.json` (nie im Git, nie beim Upload überschrieben).
- Lokal zum Testen: `releases.file` in `config/config.local.php`, zum Beispiel `tests/fixtures/releases.json`.

## Aufbau

```json
{
  "schema_version": 1,
  "releases": [
    {
      "version": "1.0.0",
      "channel": "stable",
      "published_at": "2027-01-15T18:00:00+01:00",
      "min_windows": "10.0.19045",
      "signed": false,
      "signer": null,
      "notes": { "de": "## Neu\n\n- …", "en": "## New\n\n- …" },
      "files": [
        {
          "platform": "windows-x86_64",
          "kind": "nsis-installer",
          "file_name": "nyron-client-1.0.0-setup.exe",
          "url": "https://nyronclient.com/downloads/nyron-client-1.0.0-setup.exe",
          "size_bytes": 11834368,
          "sha256": "<64 Kleinbuchstaben-Hex>",
          "updater_signature": null
        }
      ]
    }
  ]
}
```

(Werte oben sind ein Format-Beispiel für diese Doku, keine echte Version.)

## Regeln (jede Verletzung verwirft die ganze Datei)

| Feld | Regel |
|---|---|
| `version` | SemVer `x.y.z` oder `x.y.z-suffix`; keine doppelten Versionen |
| `channel` | `stable` (ohne Suffix) oder `prerelease` |
| `published_at` | ISO 8601 mit Zeitzone |
| `min_windows` | `null` oder `10.0.<Build mit 5 Ziffern>` |
| `signed`, `signer` | `signed` ist bool; wenn `true`, ist `signer` Pflicht |
| `notes` | `de` und `en`, Markdown mit `##`-Abschnitten Neu/Geändert/Behoben/Entfernt/Sicherheit (bzw. englisch) |
| `files[].platform`, `kind` | `windows-x86_64`, `nsis-installer` |
| `files[].file_name` | genau `nyron-client-<version>-setup.exe` |
| `files[].url` | beginnt mit `https://nyronclient.com/downloads/` oder (wenn `releases.github_repo` gesetzt) `https://github.com/<repo>/releases/download/` und endet auf den Dateinamen |
| `files[].size_bytes` | ganze Zahl größer 0 |
| `files[].sha256` | 64 Zeichen, `0-9a-f` |
| `files[].updater_signature` | `null` oder Text (für den späteren Auto-Updater) |

Ist die Datei ungültig, zeigt die Website „Noch keine öffentliche Version“, und der Grund steht im Protokoll.

## Neue Version veröffentlichen (heute, Weg B)

1. Installer bauen (Launcher-Repo), Datei heißt `nyron-client-<version>-setup.exe`.
2. `node tools/release-entry.mjs <Datei> <version> [stable|prerelease]` → Eintrag mit Größe und SHA-256.
3. Notes in beiden Sprachen schreiben, `signed`/`min_windows` prüfen, Eintrag oben in `releases` einfügen.
4. Installer per FTP nach `public/downloads/` laden, dann `releases.json` nach `storage/releases/`.
   Reihenfolge wichtig: erst die Datei, dann der Eintrag, sonst zeigt die Seite kurz einen toten Link.
5. Seite `/download` und `/changelog` aufrufen, Prüfsumme der hochgeladenen Datei vergleichen.
