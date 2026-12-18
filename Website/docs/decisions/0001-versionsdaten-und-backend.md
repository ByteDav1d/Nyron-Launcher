# ADR 0001: Versionsdaten aus einer Datei, austauschbar gegen ein Backend

- Status: angenommen (2026-12-18)
- Kontext: Phase W1, Entscheidung D5 (Weg A oder B)

## Kontext

Download-Seite, Changelog, Feed und Sitemap brauchen die veröffentlichten Versionen. David möchte später ein
eigenes Backend, das Launcher und Website gemeinsam nutzen: Neuigkeiten schreiben, neue Versionen über eine
Administrationsseite veröffentlichen, und der Launcher prüft beim Start, ob es eine neue Version gibt, und
installiert sie automatisch. Das kommt ausdrücklich später; jetzt soll die Website fertig werden.

## Entscheidung

- Heute **Weg B**: eine geprüfte Datei `storage/releases/releases.json` (Schema 1, siehe
  `docs/integrations/releases.md`), von Hand gepflegt mit `tools/release-entry.mjs`.
- Alle Seiten lesen nur über die Schnittstelle `Nyron\Releases\ReleaseSource` (`releases()`, `problem()`) und
  den `ReleaseCatalog` (Sortierung, aktuelle Version, Vorabversionen, Nachbarn). Keine Seite kennt die Datei.
- Das Schema enthält schon `updater_signature` und `min_windows`, damit ein Auto-Updater dieselben Daten nutzen
  kann.

## Später (eigene Phase, nach Freigabe)

- `DatabaseReleaseSource` implementiert dieselbe Schnittstelle; die Administrationsseite schreibt in die
  Datenbank. Seiten bleiben unverändert.
- Eine öffentliche, nur lesende Update-API für den Launcher (Tauri-Updater-Format: Version, Notes, URL,
  Signatur je Plattform), erzeugt aus derselben Quelle. Signatur mit dem Updater-Schlüssel, der nie auf dem
  Server liegt: signiert wird beim Bauen, der Server liefert nur aus.
- Neuigkeiten für Launcher und Website als zweite Quelle mit demselben Muster (Schnittstelle, Datei oder
  Datenbank dahinter).

## Folgen

- Kein Datenbankzugang nötig, bis das Backend kommt; ein Fehler in der Datei legt nichts lahm, sondern zeigt
  ehrlich „Noch keine öffentliche Version“.
- Der Wechsel auf das Backend ist eine neue Klasse plus Konfiguration, kein Umbau der Seiten.
