# ADR 0010 – Speicherung der Anmeldedaten (DPAPI)

**Status:** angenommen (15.12.2026, Phase 1)

(Der Brief nennt diese Entscheidung „ADR 0002-secret-storage“; die Nummer 0002 war schon vergeben.)

## Kontext
Microsoft-Refresh-Tokens und Minecraft-Access-Tokens dürfen nie im Klartext auf die Platte, nie ins
Frontend und nie in Logs (`PROJECT_BRIEF` 3.5, 10.1.5). Der Windows-Anmeldeinformationsspeicher
begrenzt einen Eintrag auf 2.560 Bytes; Microsoft-Refresh-Tokens können länger sein.

## Entscheidung
- `accounts.json` enthält nur öffentliche Daten: UUID, Name, Skin-/Cape-Metadaten, Status,
  Zeitstempel, aktives Konto.
- `secrets/accounts.bin` enthält die Tokens aller Konten als JSON, verschlüsselt mit **DPAPI**
  (`CryptProtectData`, Bereich „aktueller Benutzer“, zusätzliche Entropie `nyron-client/accounts/v1`,
  `CRYPTPROTECT_UI_FORBIDDEN`). Zugriff nur über den Trait `SecretStore` (`DpapiStore`).
- Tokens sind im Speicher `SecretString`: `Debug`/`Display` geben `********` aus.
- Schreiben: erst die Geheimnisse, dann `accounts.json`, beides atomar. Eine Änderung wird erst nach
  erfolgreichem Schreiben sichtbar.
- Nie still löschen: Unlesbare Dateien werden als `*.corrupt-<Zeit>` beiseitegelegt. Konten ohne
  lesbare Tokens (z. B. Datenordner von einem anderen PC kopiert) bleiben mit Status „Anmeldung
  erforderlich“ erhalten. Eine Datei mit neuerem Schema wird nie überschrieben (Konten dann nur lesbar).

## Folgen
- Die Daten lassen sich nur unter demselben Windows-Benutzer entschlüsseln. Das ist gewollt.
- Für macOS/Linux wird `SecretStore` später mit dem jeweiligen Schlüsselbund umgesetzt.
- Der einzige `unsafe`-Code des Projekts steckt in `nyron-auth::secret::dpapi` (zwei API-Aufrufe und
  `LocalFree`), mit `SAFETY`-Kommentaren.
