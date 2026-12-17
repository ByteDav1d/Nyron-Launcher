# Integrationen

Je externem Dienst eine Datei: verifizierte Endpunkte **mit Datum der Prüfung**, gekürzte
Beispielantworten, Rate-Limits und Stolperfallen (`PROJECT_BRIEF.md` 13.1).

Geplante Dateien (werden mit der jeweiligen Phase angelegt):

| Datei | Phase |
|---|---|
| `microsoft-auth.md` (inkl. Minecraft-Dienste) | 1 – angelegt |
| `mojang-meta.md`, `java-runtime.md` | 2 |
| `fabric.md`, `quilt.md` | 3 |
| `modrinth.md` | 4 |
| `server-list-ping.md` | 6 |
| `neoforge.md`, `forge.md` | 7 |
| `curseforge.md` | 8 – angelegt (Suche, Installation vorgezogen) |

Vorgezogen (nur lesend): `mojang-meta.md` (Versionsliste) und `modrinth.md` (Suche, Kategorien).

Die HTTP-Grundlage (`nyron_core::http`: User-Agent
`NyronClient/<version> (<NYRON_CONTACT>)`, Timeouts, Retry mit Backoff und `Retry-After`) wird von allen Diensten genutzt.
