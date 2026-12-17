# Was du selbst erledigen musst

Status: ☐ offen · ☑ erledigt. Anleitungen mit **VERIFY** wurden noch nicht gegen die aktuelle
Oberfläche geprüft – Bezeichnungen können leicht abweichen.

## Sofort / Phase 0

### ☐ 1. Entscheidungen aus der ersten Session bestätigen
- **App-Identifier:** `app.nyronclient.launcher` (ADR 0002). Später kaum änderbar – bitte bestätigen
  oder eine eigene Domain nennen (Identifier wird dann umgekehrt aus der Domain gebildet).
- ☑ **Git-Remote:** öffentliches GitHub-Repository als `origin` verbunden, `main` gepusht (15.12.2026).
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

### ☐ 4. Microsoft-Anmeldung einrichten – Schritt für Schritt
**Stand 15.12.2026:** 4.1–4.4 erledigt (Azure-Konto, App „Nyron Client“, Client-ID in `.env`,
Antrag bei Mojang gestellt) und am 16.12.2026 4.5 (Umleitungs-URI `http://localhost`, von Microsoft
angenommen). Offen: Freigabe durch Mojang.

Damit „Mit Microsoft anmelden“ funktioniert, braucht Nyron eine **eigene App bei Microsoft** und eine
**Freigabe durch Mojang**. Ohne beides scheitert jede Anmeldung, egal wie gut der Code ist.

- **Du brauchst:** ein Microsoft-Konto, eine Kredit- oder Debitkarte (keine Prepaid- oder virtuelle
  Karte), ein Handy für eine SMS, etwa 30 Minuten.
- **Kosten:** 0 €. Die Karte dient nur zur Identitätsprüfung (siehe 4.1).
- **Danach:** Wartezeit auf Mojang (wöchentliche Prüfung, Dauer nicht zugesagt).
- **Stand 15.12.2026:** Links und Feldnamen gegen Microsoft Learn, die Azure-Seite und das
  Mojang-Formular geprüft. Die Azure-Registrierung selbst ließ sich ohne dein Konto nicht
  durchklicken – einzelne Beschriftungen können leicht abweichen.

#### 4.1 Kostenloses Azure-Konto anlegen
Warum: Seit Juni 2024 kann man Apps nur noch in einem *Verzeichnis* registrieren. Ein privates
Microsoft-Konto hat keins – das Azure-Konto legt automatisch eins an („Standardverzeichnis“).

1. Öffne https://azure.microsoft.com/de-de/pricing/purchase-options/azure-account
2. Klicke **„Azure kostenlos testen“** (nicht „Nutzungsbasierte Bezahlung“).
3. Melde dich mit deinem Microsoft-Konto an. Nimm das Konto, dessen E-Mail-Adresse du später auch
   Mojang angibst (4.4).
4. Fülle das Profil aus (Land, Name, Telefonnummer). Wird nach dem Kontotyp gefragt: privat bzw.
   Einzelperson.
5. Bestätige die Telefonnummer per SMS-Code.
6. Gib die Karte ein. Möglich ist eine vorübergehende Autorisierung von 1 USD; sie wird nach der
   Prüfung zurückgenommen.
7. Stimme der Vereinbarung zu und klicke **„Registrieren“**. Du landest im Azure-Portal.

Wichtig zu den Kosten:
- **Nicht** auf „nutzungsbasierte Bezahlung“ upgraden – Nyron braucht keinen einzigen Azure-Dienst.
- Das 30-Tage-Testabo darf einfach auslaufen. Verzeichnis und App-Registrierung bleiben bestehen,
  und eine App-Registrierung kostet nichts.

#### 4.2 App „Nyron Client“ registrieren
1. Öffne https://entra.microsoft.com und melde dich mit demselben Konto an.
2. Klicke oben rechts auf das **Zahnrad (Einstellungen)** und prüfe, dass das **Standardverzeichnis**
   ausgewählt ist; sonst dorthin wechseln. Direkt nach 4.1 kann es ein paar Minuten dauern, bis es
   erscheint – Seite neu laden.
3. Links: **Entra ID → App-Registrierungen → „+ Neue Registrierung“**.
4. **Name:** `Nyron Client`. Der Name darf **nicht** „Mojang“, „Minecraft“, „Microsoft“, „Live“,
   „Xbox“, „Discord“ oder „Hypixel“ enthalten – sonst lehnt Mojang ab.
5. **Unterstützte Kontotypen:** im Dropdown **„Nur persönliche Konten“**.
6. **Umleitungs-URI:** leer lassen (wird in 4.5 nachgetragen). Dann **„Registrieren“**.
7. Links unter *Verwalten*: **Authentifizierung → Erweiterte Einstellungen → „Öffentliche Clientflows
   zulassen“ = Ja → Speichern.** (Nötig für die Anmeldung per Gerätecode.)
8. Sonst nichts ändern: **kein** Clientgeheimnis anlegen, **keine** API-Berechtigungen hinzufügen.
9. Auf der Seite **Übersicht** zwei Werte kopieren (je eine GUID wie `1a2b3c4d-…`):
   - **Anwendungs-ID (Client)** → für 4.3 und 4.4
   - **Verzeichnis-ID (Mandant)** → nur für 4.4

Anleitung von Microsoft dazu: https://learn.microsoft.com/de-de/entra/identity-platform/quickstart-register-app

#### 4.3 Client-ID in Nyron eintragen
1. Öffne die Datei `.env` im Projektordner (gibt es schon; wird nie eingecheckt).
2. Trage ein: `NYRON_MSA_CLIENT_ID=<Anwendungs-ID aus 4.2>`
3. `pnpm dev` neu starten – der Wert wird beim Build eingelesen.

Die Verzeichnis-ID kommt **nicht** in die `.env`.

#### 4.4 Freigabe bei Mojang beantragen
Formular: https://aka.ms/mce-reviewappid (Microsoft Forms, auf Englisch). Lies vorher die
[EULA](https://www.minecraft.net/eula) und die [Usage Guidelines](https://aka.ms/mcusageguidelines).

| Nr. | Feld | Eintrag |
|---|---|---|
| 1 | EULA and Usage Guidelines | **Yes** |
| 2 | Contact Information | E-Mail-Adresse deines Azure-Kontos (Mojang gleicht sie mit dem Azure-Portal ab) |
| 3 | Type of request | **New AppID for Approval** |
| 4 | Application Name | `Nyron Client` |
| 5 | Application ID | Anwendungs-ID (Client) aus 4.2 |
| 6 | Tenant ID | Verzeichnis-ID (Mandant) aus 4.2 |
| 7 | Website or domain | Öffentliche Seite zum Projekt, am einfachsten ein GitHub-Repository (siehe Punkt 1 „Git-Remote“) |
| 8 | Justification | Text unten kopieren |
| 9 | Other information | leer lassen |

Text für Feld 8:

```text
Nyron Client is an open-source (GPL-3.0) launcher for Minecraft: Java Edition on Windows.
Players sign in with their own Microsoft account using the OAuth 2.0 device code flow. The
launcher then requests Xbox Live and XSTS tokens, signs in to Minecraft services, verifies game
ownership (entitlements) and loads the player profile before starting the game. There is no
offline or cracked mode: players without a valid license cannot play. Game files are downloaded
only from Mojang's official servers. Tokens are stored encrypted on the player's PC (Windows
DPAPI), are sent only to Microsoft, Xbox and Minecraft endpoints, and are never logged or shared
with third parties. We need access to the Minecraft services API to authenticate players and
verify game ownership.
```

Dann **„Absenden“**. Einmal reicht – mehrfaches Senden beschleunigt nichts, Mojang prüft wöchentlich.
Ob die Freigabe da ist, siehst du daran, dass die Anmeldung im Launcher bis zum Ende durchläuft.

#### 4.5 Umleitungs-URI für „Im Browser anmelden“ (erledigt am 16.12.2026)
Ohne diesen Eintrag zeigt Microsoft bei „Im Browser anmelden“ den Fehler „The provided value for the
input parameter 'redirect_uri' is not valid“ (am 15.12.2026 so geprüft). Die Anmeldung mit Code geht
auch ohne.
1. https://entra.microsoft.com → **Entra ID → App-Registrierungen → Nyron Client**.
2. Links unter *Verwalten*: **Authentifizierung**.
3. **„+ Plattform hinzufügen“** (oder „+ Umleitungs-URI hinzufügen“) → **„Mobile und
   Desktopanwendungen“**.
4. Bei **„Benutzerdefinierte Umleitungs-URIs“** genau `http://localhost` eintragen – `http` (nicht
   `https`), **ohne** Port, **ohne** Pfad, **ohne** `/` am Ende. Die drei vorgeschlagenen URIs
   (`…nativeclient`, `msal…://auth`) **nicht** ankreuzen.
5. **„Konfigurieren“** bzw. **„Speichern“**. „Öffentliche Clientflows zulassen“ bleibt auf **Ja**.

Warum so: Microsoft ignoriert bei `localhost` den Port, Nyron nimmt bei jeder Anmeldung einen freien,
zufälligen Port. Einzelheiten: `docs/integrations/microsoft-auth.md`.

#### 4.6 Wenn etwas nicht klappt
| Meldung / Problem | Ursache und Lösung |
|---|---|
| „The ability to create applications outside of a directory has been deprecated“ | Falsches Verzeichnis oder 4.1 fehlt: per Zahnrad ins Standardverzeichnis wechseln |
| Karte wird abgelehnt | Prepaid- und virtuelle Karten gehen nicht; echte Kredit- oder Debitkarte nehmen |
| Kein „Standardverzeichnis“ unter dem Zahnrad | Ein paar Minuten nach 4.1 warten, Seite neu laden |
| Anmeldung endet mit 403 „Invalid app registration“ | Mojang hat noch nicht freigegeben – warten, nicht erneut absenden |
| Browser zeigt „redirect_uri is not valid“ | 4.5 fehlt oder die URI ist nicht exakt `http://localhost` (z. B. mit `/` am Ende oder als „Web“-Plattform) |

## Phase 8 – CurseForge

### ☐ 5. CurseForge-API-Key — VERIFY
Organisationsschlüssel liegt vor und steht in `.env` (17.12.2026, live geprüft). Offen bleibt die
schriftliche Rückfrage bei CurseForge („Contact us“), ob er im veröffentlichten Launcher stecken darf. Klären, ob der Key im veröffentlichten Launcher
mitgeliefert werden darf (Key-Strategie, `PROJECT_BRIEF.md` 10.6.2). Eintrag in `.env`:
`NYRON_CURSEFORGE_API_KEY=…` (wird nie eingecheckt).

## Später (Release)
- ☐ Domain (falls gewünscht; beeinflusst den Identifier, daher früh klären)
- ☐ Code-Signing-Zertifikat (sonst SmartScreen-Warnung beim Installer)
- ☐ Signaturschlüssel für Auto-Updates erzeugen und **sicher** aufbewahren (Verlust = keine Updates mehr)
- ☐ GitHub-Repository für Releases
