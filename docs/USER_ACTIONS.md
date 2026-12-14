# Was du selbst erledigen musst

Status: ☐ offen · ☑ erledigt. Anleitungen mit **VERIFY** wurden noch nicht gegen die aktuelle
Oberfläche geprüft – Bezeichnungen können leicht abweichen.

## Sofort / Phase 0

### ☐ 1. Entscheidungen aus der ersten Session bestätigen
- **App-Identifier:** `app.nyronclient.launcher` (ADR 0002). Später kaum änderbar – bitte bestätigen
  oder eine eigene Domain nennen (Identifier wird dann umgekehrt aus der Domain gebildet).
- **Git-Remote:** derzeit nur lokales Repository. Wenn gewünscht: leeres GitHub-Repository anlegen und
  die URL nennen (dann läuft auch die CI).
- **Git-Identität:** Für die Commits wurde *lokal im Repository* `user.name = david`,
  `user.email = david@localhost` gesetzt. Bitte durch deine echten Werte ersetzen:
  `git config user.name "…"` und `git config user.email "…"`.

### ☐ 2. Kontaktangabe für den HTTP-User-Agent (`NYRON_CONTACT`)
Modrinth verlangt einen User-Agent mit Kontaktmöglichkeit. Trage eine E-Mail-Adresse oder eine
GitHub-URL in `.env` ein: `NYRON_CONTACT=dein-name@example.org`. Ohne Wert sendet der Launcher
`NyronClient/<version>` ohne Kontakt. **Jetzt nötig:** Die Inhalte-Seite und die Karte „Beliebt auf
Modrinth“ sprechen Modrinth bereits lesend an und zeigen ohne `NYRON_CONTACT` nur den Hinweis
„Modrinth ist nicht eingerichtet“. Der Wert wird beim Build eingelesen – nach dem Eintragen `pnpm dev`
neu starten.

### ☐ 3. Logo-Variante A (dunkle Innenlinien)
Geliefert wurde nur die Variante mit hellen Innenlinien. Bitte Variante A als
`assets/brand/nyron-logo-dark-lines.png` (1024 × 1024, PNG mit Alpha) nachliefern – sie wird das
App-Icon. Optional: eine vereinfachte Kleinformat-Variante ohne Glow für 16–32 px
(Begründung in `assets/brand/README.md`).

## Phase 1 – Konten

### ☐ 4. Azure-/Entra-App registrieren — VERIFY
1. https://entra.microsoft.com → **Anwendungen → App-Registrierungen → Neue Registrierung**.
2. Name: „Nyron Client“. Unterstützte Kontotypen: **Nur persönliche Microsoft-Konten**
   (bzw. „Konten in einem beliebigen Organisationsverzeichnis und persönliche Microsoft-Konten“).
3. Umleitungs-URI: Plattform **Öffentlicher Client/nativ (mobil und Desktop)**, URI `http://localhost`.
4. Nach dem Anlegen: **Authentifizierung → Erweiterte Einstellungen → Öffentliche Clientflows
   zulassen = Ja** (für den Device-Code-Fallback). Speichern.
5. **Anwendungs-ID (Client-ID)** von der Übersichtsseite kopieren und in `.env` eintragen:
   `NYRON_MSA_CLIENT_ID=<guid>`. Kein Client-Secret anlegen – der Launcher ist ein öffentlicher Client.

### ☐ 5. Freigabe der Minecraft-API beantragen — VERIFY
Formular https://aka.ms/mce-reviewappid mit der Client-ID aus Schritt 4 ausfüllen. Bis zur Freigabe
schlägt der letzte Anmeldeschritt (`login_with_xbox`) mit **403** fehl – das ist erwartet und wird
im Launcher verständlich angezeigt. Die Prüfung kann einige Tage dauern.

## Phase 8 – CurseForge

### ☐ 6. CurseForge-API-Key — VERIFY
Über https://console.curseforge.com beantragen. Klären, ob der Key im veröffentlichten Launcher
mitgeliefert werden darf (Key-Strategie, `PROJECT_BRIEF.md` 10.6.2). Eintrag in `.env`:
`NYRON_CURSEFORGE_API_KEY=…` (wird nie eingecheckt).

## Später (Release)
- ☐ Domain (falls gewünscht; beeinflusst den Identifier, daher früh klären)
- ☐ Code-Signing-Zertifikat (sonst SmartScreen-Warnung beim Installer)
- ☐ Signaturschlüssel für Auto-Updates erzeugen und **sicher** aufbewahren (Verlust = keine Updates mehr)
- ☐ GitHub-Repository für Releases
