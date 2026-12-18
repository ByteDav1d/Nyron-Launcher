# ADR 0005 – Nyron wird GPL-3.0-only; Übernahme von Forge/NeoForge-Code aus einem GPL-Launcher

**Status:** abgelöst durch ADR 0012 (18.12.2026). Der übernommene Forge-/NeoForge-Code ist neu geschrieben,
Nyron ist proprietäre Freeware. Der Text unten beschreibt den damaligen Stand.

## Kontext
Der Nutzer hat den Quellcode eines bestehenden Launchers (Tauri + Rust + React, Version 0.6.32)
bereitgestellt und angewiesen, ihn in Nyron zu integrieren – ausdrücklich unter Aufhebung der
eigenen Regeln (`PROJECT_BRIEF` 1.8 „kein Code aus GPL-Launchern“ und 3.3 „keine Fremdmarke“).
Das Original-Repository steht laut GitHub unter **GPL-3.0**. Das hochgeladene ZIP enthielt keine
Lizenzdatei; maßgeblich ist das öffentliche Repository.

## Entscheidung
1. **Lizenz:** Nyron Client steht ab jetzt unter **GPL-3.0-only** (`LICENSE`, `Cargo.toml`
   `workspace.package.license`). Nur so darf GPL-Code übernommen und weitergegeben werden.
2. **Übernommen wird schrittweise**, nicht als Ganzes. Der fremde Code hängt an einem globalen
   Zustandsobjekt, einer SQLite-Datenbank und den Servern des Originalanbieters; ein 1:1-Einbau
   hätte Nyrons Architektur (Crates, Tasks, Events, `ts-rs`) ersetzt statt ergänzt.
3. **Erster Schritt: Forge und NeoForge** (`crates/nyron-loaders/src/forge/`). Übernommen bzw.
   adaptiert: Routing der Installer-Einträge (`maven/`, `data/`), Fallback auf `versionInfo` bei
   Legacy-Installern, Token-Grammatik der Prozessor-Argumente. Neu geschrieben bzw. bewusst anders:
   - Forge/NeoForge werden wie beim offiziellen Launcher als Versions-JSON mit `inheritsFrom`
     gespeichert (`forge-<version>`, `neoforge-<version>`); das Vanilla-JAR bleibt auf dem
     Klassenpfad. Der Sonderweg des Originals („gepatchtes JAR ersetzt Vanilla“) entfällt.
   - `-DignoreList` wird beim Speichern auf `<minecraft>.jar` umgeschrieben, weil Nyron das
     Vanilla-JAR unter der Spielversion ablegt.
   - Prozessoren werden übersprungen, wenn alle deklarierten Ausgaben mit passender SHA-1
     existieren; nach jedem Lauf werden die Ausgaben geprüft.
   - Bibliotheken ohne Download-URL kommen auf den Klassenpfad; fehlt danach eine Datei, bricht die
     Installation mit Fehler ab statt still ein kaputtes Spiel zu starten.
4. **Nicht übernommen:**
   - **Login-Modul:** meldet sich mit der Client-ID des offiziellen Minecraft-Launchers bzw. der
     Azure-App des Originalanbieters an. Nyron würde sich damit als fremde App ausgeben; es bleibt
     bei Nyrons eigener `NYRON_MSA_CLIENT_ID` (Phase 1).
   - **Dienste des Originalanbieters:** Werbung, Kosmetik/Capes, Freunde, Voice, Pack-Rollout,
     Support, „forgeloader“-Auflösung über deren Asset-Server. Die laufen über deren Backend.
   - **Marke, Logo, Assets, Texte** des Originals: Die GPL gewährt keine Markenrechte. Regel 3.3
     gilt für Oberfläche, Assets und Produkttexte weiter.
5. **Namensnennung:** Die übernommenen Teile nennen ihre Herkunft im Modulkopf; `NOTICE.md` fasst
   das zusammen. Dafür gilt eine Ausnahme von Regel 3.3 (nur Lizenz-/Herkunftshinweise).

## Folgen
- Wer Nyron weitergibt (Installer, Releases), muss den Quellcode unter GPL-3.0 bereitstellen.
- Abhängigkeiten bleiben permissiv (`deny.toml` unverändert streng); `[licenses.private]`
  ignoriert die eigenen Crates.
- Weitere Übernahmen (Kandidaten: Modpack-/`.mrpack`-Import, CurseForge-Import, Import aus anderen
  Launchern, Absturzanalyse) folgen in eigenen Schritten mit eigener Prüfung.
