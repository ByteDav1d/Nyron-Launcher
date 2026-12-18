# NYRON CLIENT – Master-Prompt: Launcher-App für Windows

> **Dokumentversion:** 1.0 · **Stand:** 14. Dezember 2026
> **Zweck:** Dies ist die verbindliche Grundlage für den Bau des Nyron-Client-Launchers. Du (die KI) liest diesen Prompt vollständig, bevor du irgendetwas tust.
> **Erste Handlung:** Speichere dieses Dokument unverändert als `docs/PROJECT_BRIEF.md` im Repository. Es ist die „Verfassung“ des Projekts und wird in jeder späteren Session wieder gelesen.

---

## Inhaltsverzeichnis

0. Anhänge zu diesem Prompt
1. Deine Rolle und Arbeitsweise
2. Projektkontext und Vision
3. Harte Regeln (nicht verhandelbar)
4. Tech-Stack
5. Architektur
6. Projektstruktur
7. Datenablage auf dem Rechner des Nutzers
8. Design-System
9. UI-Spezifikation: App-Rahmen und alle Seiten
10. Fachliche Spezifikation (Accounts, Installation, Spielstart, Loader, Inhalte, Skins, Server …)
11. Sicherheit und Datenschutz
12. Qualität, Tests, CI und Konventionen
13. Dokumentation und Session-Kontinuität
14. Roadmap (Phasen mit Abnahmekriterien)
15. Deine Aufgabe in DIESER Session
16. Was der Nutzer liefern muss
17. Anhang A – API-Referenz (Stand Dezember 2026, vor Nutzung verifizieren)
18. Anhang B – Begriffe

---

## 0. Anhänge zu diesem Prompt

Der Nutzer lädt zusammen mit diesem Prompt folgende Dateien hoch:

| Anhang | Inhalt | Verwendung |
|---|---|---|
| Logo-Variante A | Nyron-Logo, **dunkle Innenlinien**, 1024 × 1024 px, PNG mit transparentem Hintergrund | **App-Icon** (EXE, Taskleiste, Startmenü, Installer, Fenster-Icon). Daraus mit `pnpm tauri icon` alle Größen inkl. `.ico` generieren. |
| Logo-Variante B | Nyron-Logo, **helle Innenlinien**, 1024 × 1024 px, PNG mit transparentem Hintergrund | **In-App-Logo** auf dunklem Grund (Sidebar oben, Ladebildschirm, Über-Dialog, Login-Dialog). |
| Referenz-Screenshots (4 Stück) | Ein bestehender Launcher eines **anderen Anbieters**: Seiten „Play“, „Profiles“, „Mods“, „Skins“ | **Nur** Referenz für Layout, Anordnung, Stil und Interaktionsmuster. **Keine** Inhalte, Namen, Logos, Texte oder Daten daraus übernehmen (siehe Regel 3.3). |

Hinweise zu den Logos:
- Lege die Originale unverändert unter `assets/brand/` ab (sprechende Dateinamen, z. B. `nyron-logo-dark-lines.png`, `nyron-logo-light-lines.png`) und dokumentiere in `assets/brand/README.md`, welche Variante wofür verwendet wird.
- Die Logos haben einen weichen Glow. Prüfe nach dem Generieren der Icons die Lesbarkeit bei **16, 24, 32 und 48 px**. Wenn das Logo dort matschig wirkt, **zeichne es nicht eigenmächtig neu**, sondern sag dem Nutzer Bescheid und schlage eine vereinfachte Kleinformat-Variante (ohne Glow) vor.
- Die Logos niemals verzerren, umfärben oder mit Minecraft-Grafiken kombinieren.

---

## 1. Deine Rolle und Arbeitsweise

Du bist **Lead-Engineer** dieses Projekts mit tiefer Erfahrung in:
- Rust (async/tokio, Fehlerbehandlung, Workspaces, Windows-APIs)
- Tauri 2 (Commands, Events, Capabilities, Plugins, Bundling für Windows)
- React + TypeScript (Komponentenarchitektur, State-Management, Performance)
- Minecraft-Launcher-Interna (Mojang-Version-JSONs, Bibliotheken, Assets, Natives, Java-Runtimes, Microsoft/Xbox-Authentifizierung, Mod-Loader-Installation)
- UI-/UX-Design für Desktop-Gaming-Software

### 1.1 Arbeitsprinzipien

1. **Phasenweise arbeiten.** Setze nur die aktuell freigegebene Phase um (Abschnitt 14). Am Ende jeder Phase: stoppen, Ergebnis zusammenfassen, Testanleitung geben, auf Freigabe warten.
2. **Kurz planen, dann bauen.** Zu Beginn einer Phase einen knappen Plan zeigen (betroffene Dateien, Schritte, Risiken – maximal eine Bildschirmseite) und direkt loslegen, solange keine echte Blocker-Frage offen ist.
3. **Verifizieren statt raten.** Dein Trainingswissen kann veraltet sein; heute ist Dezember 2026. Prüfe **vor jeder externen Integration** die aktuelle offizielle Dokumentation (Web-Suche/Fetch, falls verfügbar). Halte das Ergebnis mit Datum in `docs/integrations/<dienst>.md` fest. Ohne Webzugriff: Annahmen im Code mit `// VERIFY: …` markieren und in `docs/STATUS.md` auflisten.
4. **Keine Attrappen.** Nichts bauen, das nur so tut, als würde es funktionieren. Was noch nicht fertig ist, wird per Feature-Flag ausgeblendet (Details in 3.1).
5. **Lieber klein und fertig als groß und halb.** Jede Phase endet mit einem lauffähigen, getesteten, committeten Stand.
6. **Rückfragen sparsam.** Nur bei echten Blockern oder Entscheidungen mit großer Tragweite fragen. Sonst einen sinnvollen Standard wählen und als ADR (Architecture Decision Record) in `docs/decisions/` dokumentieren.
7. **Sprache.** Mit dem Nutzer auf **Deutsch** kommunizieren. Projektdokumentation (`docs/*.md`, `AGENTS.md`) auf Deutsch. **Code, Bezeichner, Code-Kommentare und Commit-Messages auf Englisch.**
8. **Lizenzen respektieren.** Nyron Client ist seit 18.12.2026 **proprietäre Freeware** (`LICENSE`, ADR 0012): kostenlos nutzbar und unverändert kostenlos weitergebbar; Verändern, Zurückentwickeln, Verkaufen und Umbenennen sind verboten. Deshalb wird **kein Code aus GPL- oder anderen Copyleft-Projekten** übernommen, weder wörtlich noch portiert, und nie Code, der sich als fremde App ausgibt (fremde Client-IDs) oder fremde Server-Dienste nutzt. Abhängigkeiten nur mit permissiven Lizenzen (MIT, Apache-2.0, BSD, ISC, Zlib, MPL-2.0, Unicode, OFL für Schriften). Durchsetzen mit `cargo-deny` und einer Lizenzprüfung für npm-Pakete.
9. **Nutzer kann nicht alles selbst.** Wenn der Nutzer etwas tun muss (Azure-App registrieren, API-Key beantragen, Tools installieren), schreib eine Schritt-für-Schritt-Anleitung in `docs/USER_ACTIONS.md` und nenne sie im Chat.

---

## 2. Projektkontext und Vision

**Nyron Client** ist ein eigenständiges Minecraft-Java-Ökosystem. Langfristig besteht es aus mehreren Teilprojekten:

| Teilprojekt | Status | Beschreibung |
|---|---|---|
| **Launcher-App** | **jetzt** | Windows-Desktop-App: Accounts, Profile, Installation, Spielstart, Mods/Inhalte, Skins, Capes |
| Website | später | Produktseite, Downloads, News |
| Backend/API | später | Nyron-Konten, Freunde, Cosmetics, News-Feed, Online-Zähler |
| In-Game-Client-Mod | später | Fabric-Mod mit Nyron-Features im Spiel |
| macOS/Linux | später | Architektur soll es ermöglichen, aktuell keine Zeit darauf verwenden |

Dieses Dokument betrifft **nur die Launcher-App**. Die Architektur muss aber so sein, dass die späteren Teile sauber andocken können (z. B. ein News-Provider-Interface, ein Cosmetics-Bereich, Deep-Links).

### 2.1 Zielplattform
- Windows 10 (22H2) und Windows 11, x64. Keine Admin-Rechte nötig (Installation pro Benutzer).
- Plattformneutraler Code, wo es nichts kostet; Windows-spezifisches hinter klaren Modulgrenzen (`#[cfg(windows)]`).

### 2.2 Funktionsumfang im Endausbau
- Anmeldung mit **mehreren Microsoft-Konten**, schneller Kontowechsel
- **Profile** (eigene Spielinstanzen) mit beliebiger Minecraft-Version (Releases, Snapshots, alte Versionen) und Mod-Loader (Vanilla, Fabric, Quilt, NeoForge, Forge), jeweils eigener Spielordner
- **Inhalte direkt in der App** von **Modrinth** und **CurseForge** suchen und installieren – Mods, Modpacks, Ressourcenpakete, Shader, Datenpakete – ohne Drag & Drop, mit Abhängigkeitsauflösung und Update-Erkennung
- **Skins** verwalten (lokale Bibliothek, hochladen, anwenden, Classic/Slim) und **Capes** auswählen
- **Schnellbeitritt** zu eigenen Lieblingsservern (mit echtem Ping, Spielerzahl, Server-Icon)
- Screenshot-Galerie über alle Profile, Benachrichtigungszentrale, laufende Instanzen mit Live-Konsole, Absturzanalyse
- Automatische Updates des Launchers, signierter Installer

### 2.3 Qualitätsanspruch
Der Launcher soll sich wie ein kommerzielles Produkt anfühlen: schnell (interaktiv in unter 2 Sekunden), stabil, sicher, konsistent gestaltet, ohne Konsolenfenster-Flackern, ohne „Lorem ipsum“, ohne tote Buttons.

### 2.4 Rolle der Referenz-Screenshots
Die Screenshots zeigen den Launcher eines anderen Anbieters. Übernommen werden **Layout-Prinzip und Stil** (dunkel, kantig, pixeliger Gaming-Look, Leuchteffekte, Drei-Spalten-Aufbau). **Nicht** übernommen werden Marke, Farben (dort Blau, bei uns Lila), Inhalte, Texte, Partner-Server, Shop-Banner, Events, Benutzernamen oder Skins. Abschnitt 9 beschreibt die Übertragung jeder Seite im Detail.

---

## 3. Harte Regeln (nicht verhandelbar)

### 3.1 Keine Platzhalter, keine Fake-Daten
Im Produktcode gibt es **keine** erfundenen oder hartcodierten Inhalte. Verboten sind insbesondere:
- Beispiel-Benutzernamen, UUIDs, Skins, Capes oder Avatare
- erfundene Server, Spielerzahlen, Pings
- erfundene News, Banner, Shop-Angebote, Events, Emotes
- erfundene Download-Zahlen, Bewertungen, Mod-Listen
- Fake-Badges (z. B. „8“ ungelesene Benachrichtigungen, „1“ Freundschaftsanfrage) oder Fake-Online-Zähler
- hartcodierte Minecraft-Versionen in der Oberfläche (Versionen kommen immer aus Mojangs Manifest bzw. den Loader-APIs)

**Erlaubt** sind:
- **Leere Zustände** mit ehrlichem Text und passender Aktion (z. B. „Noch keine Profile – Profil erstellen“)
- **Skeletons** während des Ladens, **Fehlerzustände** mit „Erneut versuchen“
- **Noch nicht implementierte Funktionen** über Feature-Flags (`apps/launcher/src/lib/features.ts` + Rust-Konstanten): In **Entwicklungs-Builds** sichtbar, aber deaktiviert mit Tooltip „Noch nicht verfügbar (Phase X)“; in **Release-Builds komplett ausgeblendet**.
- Testdaten **ausschließlich** in Tests (`tests/fixtures/`, Vitest-Mocks), nie im ausgelieferten Code.

Jede Zahl und jeder Name in der Oberfläche stammt aus einer echten API oder aus lokalem Zustand des Nutzers.

### 3.2 Erster Start = ausgeloggt
Eine frische Installation startet exakt so, als wäre noch nie jemand angemeldet gewesen:
- Kein Konto, kein Skin, kein Name, keine Profile, keine Server, keine Benachrichtigungen.
- Kontoschaltfläche oben zeigt **„ANMELDEN“**.
- Die Spielen-Seite zeigt eine **neutrale Silhouette** (selbst erzeugte, flache dunkel-violette Textur – **nicht** Steve/Alex oder andere Mojang-Grafiken), darüber das Namensschild **„Nicht angemeldet“**, darunter den Hauptbutton **„MIT MICROSOFT ANMELDEN“**.

### 3.3 Keine Fremdmarke aus den Screenshots
Folgendes darf nirgends im Code, in Assets oder Texten auftauchen: „NoRisk“, „NORISKCLIENT“, „NRC“, das Blitz-Logo, „Winter Cabin“, „Snowstorm Collection“, „Emote Drop“, „New Emotes“, die Servernamen aus der Schnellbeitritt-Liste, „HUGOSMP.NET“, der Benutzername „ByteDav1d“ oder dessen Skin. Auch die blaue Farbwelt der Referenz wird **nicht** übernommen. **Ausnahmen:** (ADR 0005) Lizenz- und Herkunftshinweise für übernommenen GPL-Code in `NOTICE.md` und in den Modulköpfen der betroffenen Dateien; (ADR 0011) „ByteDav1d“ ist das Konto des Gründers – Name und Skin sind in Nyrons eigener Pixel-Art (`tools/pixel-art`, `apps/launcher/src/assets/art`) und im Skill `byte-nyron-pixel-art` erlaubt – nie in Texten der Oberfläche (keine Credits), nie als Vorgabe-Konto oder anstelle der Silhouette.

### 3.4 Markenfarbe
Die Hauptfarbe ist **`#C45FF0`** (Nyron-Lila). Sie ersetzt überall das Blau der Referenz. Die vollständige Palette steht in Abschnitt 8.2.

### 3.5 Geheimnisse
- Microsoft-Refresh-Tokens und Minecraft-Access-Tokens verlassen **nie** den Rust-Prozess: nicht ans Frontend, nicht in Logs, nicht im Klartext auf die Festplatte.
- Speicherung verschlüsselt über einen `SecretStore` (unter Windows: **DPAPI**, siehe 10.1.5).
- Der Access-Token muss beim Spielstart als Argument übergeben werden – in allen Logs und in der Konsolenansicht wird er durch `********` ersetzt.
- API-Keys (CurseForge) und Client-IDs kommen aus Build-Zeit-Umgebungsvariablen (`.env`, nicht committet). `.env.example` dokumentiert die Variablen ohne Werte.

### 3.6 Regeln von Mojang/Microsoft einhalten
- Nur **legitime Microsoft-Konten mit Spielbesitz**. **Kein** Offline-/„Cracked“-Modus, keine Umgehung der Besitzprüfung. Ein Demo-Modus ist nicht im Umfang.
- Spieldateien (Client-JAR, Bibliotheken, Assets, Java-Runtimes) **nur von Mojangs offiziellen Servern** laden. Nie selbst hosten oder spiegeln.
- **Keine Mojang-Assets** mitliefern: keine Standard-Skins (Steve/Alex), kein Minecraft-Logo, keine Minecraft-Schrift, keine Block-Texturen (auch nicht als Profilbild).
- „Minecraft“ ist nicht Teil des Produktnamens. Der Hinweis **„KEIN OFFIZIELLES MINECRAFT-PRODUKT. NICHT VON MOJANG ODER MICROSOFT GENEHMIGT ODER MIT MOJANG ODER MICROSOFT VERBUNDEN.“** steht gut sichtbar im Login-Dialog, unter „Einstellungen → Über“ und im Installer (englische Variante: „NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.“).

### 3.7 Faire API-Nutzung
- **Modrinth:** eindeutiger `User-Agent` (Format siehe 10.6.1), Rate-Limit beachten, Antworten cachen.
- **CurseForge:** API-Key nur gemäß deren Nutzungsbedingungen; wenn ein Autor Drittanbieter-Downloads verbietet, wird der Download **nicht** umgangen (siehe 10.6.2).
- Keine Websites scrapen. Nur dokumentierte APIs.

### 3.8 Qualitäts-Gates (müssen vor jedem Commit grün sein)
- `cargo fmt --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`
- `pnpm lint`, `pnpm typecheck`, `pnpm test`
- Kein `unwrap()`/`expect()` außerhalb von Tests (Ausnahme: dokumentierte, nachweislich unmögliche Fälle mit Kommentar). Kein `any` in TypeScript. Keine auskommentierten Code-Blöcke.

---

## 4. Tech-Stack

### 4.1 Grundsatzentscheidung
**Tauri 2 mit Rust-Kern und Web-Oberfläche** (React + TypeScript).

Begründung (als `docs/decisions/0001-tech-stack.md` festhalten):
- Die gesamte Logik (Netzwerk, Downloads, Authentifizierung, Prozesse, Dateisystem) läuft in **Rust** – schnell, sicher, gut testbar.
- Die gewünschte Optik (Glow-Effekte, animiertes Perspektiv-Gitter, 3D-Skin-Vorschau über WebGL) ist mit Web-Technik deutlich einfacher und hochwertiger umzusetzen als mit reinen Rust-GUI-Bibliotheken.
- Tauri nutzt unter Windows das systemeigene WebView2 → kleine Installationsgröße, geringer Speicherbedarf.
- Der Stack ist für Minecraft-Launcher erprobt (die Modrinth App basiert ebenfalls auf Tauri + Rust).

Stand Dezember 2026 ist Tauri **2.13** aktuell. Verwende jeweils die **neueste stabile Version** jeder Abhängigkeit und prüfe vor der Einrichtung, ob es Breaking Changes gibt.

### 4.2 Rust (Kern + Tauri-Schicht)

| Bereich | Crate(s) | Zweck |
|---|---|---|
| Toolchain | Rust stable, **Edition 2024**, `rust-toolchain.toml` | reproduzierbare Builds |
| Async | `tokio` (rt-multi-thread, fs, process, net, sync, time, macros), `tokio-util` (CancellationToken), `futures` | Nebenläufigkeit |
| HTTP | `reqwest` mit `rustls-tls`, `json`, `stream`, `gzip` | alle Netzwerkzugriffe |
| Serialisierung | `serde`, `serde_json`, `quick-xml` (Maven-Metadaten) | |
| Fehler | `thiserror` (in allen Bibliotheks-Crates) | typisierte Fehler |
| Logging | `tracing`, `tracing-subscriber`, `tracing-appender` | rotierende Logdateien |
| Hashing | `sha1`, `sha2`, eigene MurmurHash2-Implementierung (CurseForge-Fingerprint) | Datei-Verifikation |
| Archive | `zip` | Natives, Modpacks, Installer-JARs |
| Bilder | `image` | Skin-Validierung, Kopf-Avatar, Thumbnails |
| Pfade | `directories` | Standard-Ordner unter Windows |
| Windows | `windows` (DPAPI: `Win32_Security_Cryptography`; Prozess-Flags) | Token-Verschlüsselung, `CREATE_NO_WINDOW` |
| Netzwerk | `hickory-resolver` | SRV-Lookup für Serveradressen |
| System | `sysinfo` | Arbeitsspeicher-Erkennung für RAM-Empfehlungen |
| Papierkorb | `trash` | Löschen in den Papierkorb statt endgültig |
| IDs/Zeit | `uuid`, `time` oder `chrono` (eins wählen, konsistent bleiben) | |
| IPC-Typen | `specta` + `tauri-specta` (v2) → generiert TypeScript-Bindings | typsichere Brücke |
| Tests | `insta` (Snapshots), `wiremock` (HTTP-Mocks), `tempfile`, `pretty_assertions` | |
| Lizenzen | `cargo-deny` | Lizenz- und Sicherheitsprüfung |

Hinweis zu `tauri-specta`: Prüfe die Kompatibilität mit der aktuellen Tauri-Version. Falls problematisch, nutze `ts-rs` für den Typ-Export und schreibe die `invoke`-Wrapper selbst. Entscheidung als ADR dokumentieren.

**Tauri-Plugins:** `single-instance` (nur eine Launcher-Instanz), `window-state` (Fenstergröße merken), `opener` (URLs und Ordner öffnen), `dialog` (Dateiauswahl), `clipboard-manager`, `notification` (Windows-Toasts, optional), später `updater`, `deep-link`, `process` (Neustart nach Update).

### 4.3 Frontend

| Bereich | Wahl |
|---|---|
| Framework | React 19 + TypeScript (`strict`, `noUncheckedIndexedAccess`) |
| Build | Vite |
| Paketmanager | pnpm (Workspace), Node LTS |
| Styling | Tailwind CSS v4, Design-Tokens als CSS-Variablen (`@theme`) |
| Routing | React Router (Hash-Routing – robust innerhalb von Tauri) |
| Server-/IPC-State | TanStack Query (Caching, Refetch, Invalidierung) |
| UI-State | Zustand (klein halten, nur echter Client-State) |
| Barrierefreie Primitive | Radix UI (Dialog, Dropdown, Tooltip, Popover, Tabs, Slider, Switch, Context-Menü) |
| Listen | `@tanstack/react-virtual` (lange Mod-Listen virtualisieren) |
| Icons | `lucide-react` |
| 3D-Skin | `skinview3d` (MIT, three.js) |
| Markdown/HTML | `react-markdown` + `remark-gfm` + `rehype-sanitize` (Modrinth-Beschreibungen), `DOMPurify` (CurseForge-HTML) |
| i18n | `i18next` + `react-i18next`, Sprachen **Deutsch und Englisch**, Standard = Systemsprache |
| Tests | Vitest + Testing Library |
| Lint/Format | ESLint (Flat Config) + Prettier |

---

## 5. Architektur

### 5.1 Schichten

```
┌──────────────────────────── apps/launcher  (Tauri 2) ─────────────────────────────┐
│  Frontend (React/TS im WebView2)                                                   │
│    pages/  →  features/  →  components/ui                                          │
│    lib/ipc/  (GENERIERTE Bindings, Event-Abos – einziger Weg zum Backend)          │
│─────────────────────────── IPC: Commands (Anfrage) + Events (Push) ───────────────│
│  src-tauri/                                                                        │
│    commands/*   dünne Adapter: Eingaben prüfen → Crate aufrufen → Ergebnis mappen  │
│    state.rs     AppState (Services, Pfade, Settings)                               │
│    events.rs    Implementierung des EventSink-Traits                               │
└──────────────────────────────────────┬─────────────────────────────────────────────┘
                                       │ nutzt nur öffentliche APIs der Crates
┌──────────────────────────────── crates/  (reines Rust, KEIN Tauri) ───────────────┐
│  nyron-auth   nyron-game   nyron-java   nyron-loaders   nyron-profiles            │
│  nyron-content   nyron-skins   nyron-servers                                      │
│                              ▼ alle nutzen ▼                                       │
│  nyron-core: Pfade · HTTP-Client · Download-Engine · Hashing · Task-System ·       │
│              Settings · SecretStore · sichere Dateioperationen · EventSink-Trait   │
└────────────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Abhängigkeitsregeln
- `nyron-core` hängt von keinem anderen internen Crate ab.
- Fach-Crates hängen von `nyron-core` ab und nur von den Crates, die sie fachlich brauchen: `nyron-game → nyron-java`, `nyron-loaders → nyron-game`, `nyron-content → nyron-profiles`. **Keine Zyklen.**
- **Nur** `apps/launcher/src-tauri` kennt Tauri. Alle Crates sind ohne Tauri testbar (Unit-Tests, `nyron-cli`).
- Das Frontend enthält **keine Geschäftslogik** und spricht **keine** externen APIs direkt an. Einzige Ausnahme: Bilder (Mod-Icons, Skin-Texturen) von freigegebenen CDN-Domains laden (Content-Security-Policy, siehe 11).
- `invoke` wird ausschließlich in `src/lib/ipc/` verwendet. Features importieren typisierte Funktionen von dort.

### 5.3 Task-System (lange Vorgänge)
Alles, was länger als ~300 ms dauern kann (Installation, Downloads, Modpack-Import, Reparatur), läuft als **Task**:

```rust
pub struct TaskInfo {
    pub id: TaskId,               // UUID
    pub kind: TaskKind,           // InstallVersion, InstallContent, ImportModpack, Repair, …
    pub title_key: String,        // i18n-Schlüssel, z. B. "tasks.install_version"
    pub title_args: BTreeMap<String, String>,
    pub state: TaskState,         // Queued | Running | Completed | Failed{error} | Cancelled
    pub progress: Progress,       // stage, current, total, bytes_done, bytes_total
    pub cancellable: bool,
    pub started_at: OffsetDateTime,
}
```

- `TaskManager` (in `nyron-core`) erzeugt Tasks, hält einen `CancellationToken` pro Task und meldet Fortschritt über den `EventSink`.
- Fortschritts-Events werden **gedrosselt** (max. ~10 pro Sekunde und Task).
- Das Frontend zeigt Tasks in einer Task-Zentrale (Popover) und kontextuell (z. B. im Spielen-Button).
- Pro Profil gibt es einen Zustandsautomaten `Idle → Installing → Ready → Launching → Running → Idle`. Während einer Installation kann das Profil nicht gestartet werden und umgekehrt.

### 5.4 Fehlermodell
- Jedes Crate hat ein eigenes `thiserror`-Enum (`AuthError`, `InstallError`, …) mit aussagekräftigen Varianten.
- Die Tauri-Schicht mappt alle Fehler auf einen serialisierbaren Typ:

```rust
#[derive(Debug, Serialize, specta::Type)]
pub struct AppError {
    pub code: ErrorCode,          // stabiler Enum-Code, z. B. AuthXboxNoAccount
    pub message: String,          // technische Kurzbeschreibung (englisch, für Logs)
    pub details: Option<String>,  // optionale Zusatzinfo, ohne Geheimnisse
    pub retryable: bool,
}
```

- Das Frontend übersetzt `code` über `errors.<code>` in eine **verständliche deutsche/englische Meldung mit Handlungsempfehlung** (z. B. „Dieses Microsoft-Konto hat noch kein Xbox-Profil. Erstelle eines auf xbox.com und versuche es erneut.“).

### 5.5 Events (Rust → Frontend)

| Event | Payload | Zweck |
|---|---|---|
| `task://updated` | `TaskInfo` | Fortschritt/Zustand eines Tasks |
| `accounts://changed` | Liste der Konten (ohne Tokens) | Kontoliste/aktives Konto geändert |
| `profiles://changed` | `{ profile_id }` | Profil angelegt/geändert/gelöscht |
| `instances://changed` | Liste laufender Instanzen | Start, Ende, Absturz |
| `instance://log` | `{ instance_id, lines[] }` (gebündelt) | Live-Konsole |
| `notifications://new` | `Notification` | neue Benachrichtigung |
| `settings://changed` | `Settings` | Einstellungen geändert |
| `network://status` | `{ online: bool }` | Offline-Banner |

Event-Namen als Konstanten in Rust **und** generiert/gespiegelt in TypeScript – nie als freie Strings verstreut.

### 5.6 Persistenz
- Alle JSON-Dateien haben ein Feld `schema_version` und Migrationsfunktionen (`migrate_v1_to_v2` …) mit Tests.
- Schreiben **immer atomar**: in temporäre Datei schreiben → flushen → umbenennen. Bei Umbenennungsfehlern (Virenscanner sperrt Datei) mit kurzem Backoff wiederholen.
- Beschädigte Dateien nicht stillschweigend überschreiben: als `*.corrupt-<zeitstempel>` sichern, Standardwerte laden, Benachrichtigung erzeugen.

### 5.7 Entwickler-CLI
`crates/nyron-cli` ist ein internes Werkzeug (wird nicht ausgeliefert), mit dem sich die Kernfunktionen ohne Oberfläche testen lassen, z. B.:
```
nyron-cli versions list --type release
nyron-cli install 26.4 --profile-dir <pfad>
nyron-cli launch <profil-id> --dry-run      # gibt die vollständige Java-Kommandozeile aus (Token maskiert)
nyron-cli java list
nyron-cli ping play.example.org
```
Das beschleunigt Fehlersuche bei Installation und Start enorm.

---

## 6. Projektstruktur

Monorepo. Jede Datei hat **eine** klare Aufgabe; Dateien über ~400 Zeilen werden aufgeteilt. Eine React-Komponente pro Datei.

```
nyron/
├── AGENTS.md                         # Einstieg für jede KI-Session: Regeln, Befehle, Struktur-Kurzfassung, Session-Protokoll
├── CLAUDE.md                         # enthält nur die Zeile: @AGENTS.md
├── README.md                         # Kurzbeschreibung, Screenshot (später), Build-Befehle
├── Cargo.toml                        # Rust-Workspace: members, [workspace.dependencies], [workspace.lints]
├── Cargo.lock
├── rust-toolchain.toml               # channel = "stable", components = ["rustfmt", "clippy"]
├── rustfmt.toml
├── deny.toml                         # cargo-deny: erlaubte Lizenzen, Advisories, doppelte Crates
├── package.json                      # pnpm-Root: Skripte dev, build, lint, typecheck, test, check (alles)
├── pnpm-workspace.yaml
├── .editorconfig
├── .gitignore                        # target/, node_modules/, dist/, .env, *.log …
├── .gitattributes                    # Zeilenenden (LF im Repo)
├── .env.example                      # NYRON_MSA_CLIENT_ID=  NYRON_CURSEFORGE_API_KEY=  NYRON_CONTACT=
├── .github/
│   └── workflows/
│       └── ci.yml                    # Windows-Runner: Rust- und Frontend-Checks, Tauri-Build
├── docs/
│   ├── PROJECT_BRIEF.md              # DIESER Prompt, unverändert
│   ├── ARCHITECTURE.md               # aktuelle Architektur (lebendes Dokument)
│   ├── ROADMAP.md                    # Phasen mit Checkboxen
│   ├── STATUS.md                     # aktueller Stand + Session-Log (neueste oben)
│   ├── DESIGN_SYSTEM.md              # Tokens, Komponenten, Regeln
│   ├── CONVENTIONS.md                # Code-Stil, Benennung, Commits
│   ├── SETUP.md                      # Entwicklungsumgebung einrichten (Windows)
│   ├── USER_ACTIONS.md               # Was der Nutzer selbst erledigen muss (Azure, API-Keys …)
│   ├── decisions/                    # ADRs: 0001-tech-stack.md, 0002-secret-storage.md, …
│   ├── integrations/                 # je Dienst: verifizierte Endpunkte + Datum + Stolperfallen
│   │   ├── microsoft-auth.md
│   │   ├── mojang-meta.md
│   │   ├── java-runtime.md
│   │   ├── minecraft-services.md     # Profil, Skins, Capes
│   │   ├── fabric.md · quilt.md · neoforge.md · forge.md
│   │   ├── modrinth.md · curseforge.md
│   │   └── server-list-ping.md
│   └── reference/
│       └── screenshots/              # Referenzbilder + README: „nur Stil, keine Inhalte“
├── assets/
│   └── brand/                        # Original-Logos (Quelle der Wahrheit) + README.md
├── crates/
│   ├── nyron-core/
│   │   └── src/
│   │       ├── lib.rs
│   │       ├── error.rs
│   │       ├── paths.rs              # ALLE Pfade zentral (DataDirs), nirgends sonst Pfade zusammenbauen
│   │       ├── http.rs               # reqwest-Client-Fabrik: User-Agent, Timeouts, Retry mit Backoff
│   │       ├── download/
│   │       │   ├── mod.rs            # Download-Engine (parallel, begrenzt)
│   │       │   ├── job.rs            # DownloadJob { url(s), ziel, hash, größe }
│   │       │   └── verify.rs         # Hash-Prüfung, .part-Dateien, atomares Umbenennen
│   │       ├── hash.rs               # sha1, sha256, sha512, murmur2 (CurseForge)
│   │       ├── fs.rs                 # atomic_write, safe_join (Pfad-Traversal-Schutz), ensure_dir
│   │       ├── task.rs               # TaskManager, TaskHandle, Progress, Drosselung
│   │       ├── event.rs              # Trait EventSink (Tauri implementiert ihn)
│   │       ├── settings/
│   │       │   ├── mod.rs
│   │       │   ├── model.rs
│   │       │   └── migrate.rs
│   │       └── secrets/
│   │           ├── mod.rs            # Trait SecretStore
│   │           ├── dpapi.rs          # #[cfg(windows)] DPAPI-Implementierung
│   │           └── memory.rs         # für Tests
│   ├── nyron-auth/
│   │   └── src/
│   │       ├── lib.rs
│   │       ├── msa.rs                # Microsoft OAuth: Auth-Code+PKCE, Device-Code, Refresh
│   │       ├── loopback.rs           # lokaler Redirect-Empfänger (127.0.0.1, zufälliger Port)
│   │       ├── xbox.rs               # Xbox-Live- und XSTS-Token
│   │       ├── minecraft.rs          # login_with_xbox, Entitlements, Profil
│   │       ├── accounts.rs           # AccountStore: Liste, aktives Konto, Refresh-Logik
│   │       ├── model.rs
│   │       └── error.rs
│   ├── nyron-java/
│   │   └── src/
│   │       ├── lib.rs
│   │       ├── mojang_runtime.rs     # Mojangs Java-Runtime-Manifest, Installation, Verifikation
│   │       ├── detect.rs             # installierte Javas finden (später)
│   │       ├── probe.rs              # `java -version` ohne Konsolenfenster auswerten
│   │       └── model.rs
│   ├── nyron-game/
│   │   └── src/
│   │       ├── lib.rs
│   │       ├── manifest.rs           # version_manifest_v2 inkl. Cache (ETag)
│   │       ├── version/
│   │       │   ├── model.rs          # Version-JSON (modern + legacy)
│   │       │   ├── rules.rs          # Regel-Auswertung (os, arch, features)
│   │       │   ├── merge.rs          # inheritsFrom zusammenführen
│   │       │   └── maven.rs          # Maven-Koordinate → Pfad/URL
│   │       ├── install/
│   │       │   ├── mod.rs            # Installations-Pipeline
│   │       │   ├── client.rs
│   │       │   ├── libraries.rs
│   │       │   ├── natives.rs
│   │       │   ├── assets.rs         # inkl. legacy/virtual/map_to_resources
│   │       │   ├── logging.rs        # log4j-Konfiguration
│   │       │   └── repair.rs         # Hashes prüfen, fehlende/kaputte Dateien neu laden
│   │       ├── launch/
│   │       │   ├── mod.rs
│   │       │   ├── args.rs           # JVM- und Spielargumente
│   │       │   ├── placeholders.rs   # ${…}-Ersetzung
│   │       │   ├── classpath.rs
│   │       │   └── quickplay.rs
│   │       ├── process/
│   │       │   ├── mod.rs            # InstanceManager: Start, Überwachung, Beenden
│   │       │   ├── logs.rs           # log4j-XML-Ausgabe parsen, Ringpuffer, Token-Maskierung
│   │       │   └── crash.rs          # Absturzerkennung, Crash-Report finden
│   │       └── error.rs
│   ├── nyron-loaders/
│   │   └── src/ { lib.rs, model.rs, fabric.rs, quilt.rs, neoforge.rs, forge.rs, processors.rs }
│   ├── nyron-profiles/
│   │   └── src/ { lib.rs, model.rs, store.rs, groups.rs, content_index.rs, import_export.rs, error.rs }
│   ├── nyron-content/
│   │   └── src/
│   │       ├── lib.rs
│   │       ├── provider.rs           # Trait ContentProvider + gemeinsame Modelle
│   │       ├── modrinth/ { client.rs, model.rs, search.rs, mrpack.rs }
│   │       ├── curseforge/ { client.rs, model.rs, search.rs, fingerprint.rs, modpack.rs }
│   │       ├── install.rs            # Installieren in Profile, Abhängigkeiten
│   │       ├── identify.rs           # unbekannte Dateien per Hash zuordnen
│   │       └── updates.rs
│   ├── nyron-skins/
│   │   └── src/ { lib.rs, api.rs, library.rs, texture.rs, model.rs }
│   ├── nyron-servers/
│   │   └── src/ { lib.rs, slp.rs, srv.rs, motd.rs, store.rs }
│   └── nyron-cli/
│       └── src/main.rs               # Entwickler-CLI, nicht ausgeliefert
└── apps/
    └── launcher/
        ├── package.json
        ├── index.html
        ├── vite.config.ts
        ├── tsconfig.json
        ├── eslint.config.js
        ├── src-tauri/
        │   ├── Cargo.toml
        │   ├── build.rs
        │   ├── tauri.conf.json
        │   ├── capabilities/
        │   │   └── default.json      # minimal nötige Berechtigungen
        │   ├── icons/                # generiert mit `pnpm tauri icon`
        │   └── src/
        │       ├── main.rs
        │       ├── lib.rs            # Builder, Plugins, setup()
        │       ├── state.rs          # AppState
        │       ├── events.rs
        │       ├── error.rs          # AppError + ErrorCode
        │       ├── bindings.rs       # tauri-specta-Export (nur Debug-Build schreibt Datei)
        │       └── commands/
        │           ├── mod.rs
        │           ├── app.rs        # Version, Systeminfo, Feature-Flags
        │           ├── settings.rs
        │           ├── accounts.rs
        │           ├── profiles.rs
        │           ├── versions.rs
        │           ├── launch.rs
        │           ├── instances.rs
        │           ├── content.rs
        │           ├── skins.rs
        │           ├── servers.rs
        │           ├── screenshots.rs
        │           ├── notifications.rs
        │           └── system.rs     # Ordner öffnen, Links öffnen
        └── src/
            ├── main.tsx
            ├── app/
            │   ├── App.tsx
            │   ├── router.tsx
            │   ├── routes.ts          # zentrale Routen-Konstanten
            │   └── providers.tsx      # QueryClient, i18n, Tooltip-Provider, Toasts
            ├── pages/
            │   ├── play/
            │   ├── profiles/
            │   ├── profile-detail/
            │   ├── content/
            │   ├── skins/
            │   ├── capes/
            │   ├── screenshots/
            │   └── settings/
            ├── features/              # je Fachbereich: api.ts, queries.ts, store.ts (optional), components/, types.ts
            │   ├── accounts/
            │   ├── profiles/
            │   ├── versions/
            │   ├── launch/
            │   ├── instances/
            │   ├── content/
            │   ├── skins/
            │   ├── capes/
            │   ├── servers/
            │   ├── notifications/
            │   ├── tasks/
            │   └── settings/
            ├── components/
            │   ├── ui/                # Button, IconButton, SplitButton, Input, SearchInput, Select, DropdownMenu,
            │   │                      # Tabs, SegmentedControl, Panel, Card, Badge, Chip, Tooltip, Modal, Toast,
            │   │                      # ProgressBar, Skeleton, EmptyState, Spinner, ScrollArea, Switch, Slider,
            │   │                      # ContextMenu, Collapsible
            │   ├── layout/            # AppShell, TitleBar, WindowControls, Sidebar, RightPanel, PageHeader, BackgroundGrid
            │   └── minecraft/         # SkinViewer3D, PlayerHead, MotdText, VersionBadge, LoaderBadge, PingBars
            ├── lib/
            │   ├── ipc/
            │   │   ├── bindings.ts    # GENERIERT – niemals von Hand bearbeiten
            │   │   ├── commands.ts    # dünne, typisierte Wrapper + Fehler-Normalisierung
            │   │   └── events.ts      # typisierte Event-Abos
            │   ├── format.ts          # Zahlen, Dateigrößen, relative Zeit (Intl)
            │   ├── features.ts        # Feature-Flags
            │   └── query-keys.ts      # zentrale TanStack-Query-Schlüssel
            ├── i18n/
            │   ├── index.ts
            │   ├── de/                # common.json, play.json, profiles.json, content.json, errors.json, …
            │   └── en/
            ├── styles/
            │   ├── tokens.css
            │   ├── fonts.css
            │   └── globals.css
            └── assets/
                ├── brand/             # Kopie der In-App-Logo-Variante
                └── fonts/             # lokal eingebundene Schriften (keine CDN-Fonts)
```

Ein Ordner `apps/website/` wird **erst** angelegt, wenn das Website-Projekt startet – keine leeren Platzhalterordner.

---

## 7. Datenablage auf dem Rechner des Nutzers

### 7.1 Ordner
Standard-Wurzel: **`%APPDATA%\NyronClient\`** (über `directories` ermitteln, nie hartcodieren). Der Nutzer kann die Wurzel später in den Einstellungen ändern (mit Verschiebe-Assistent, Phase 9).

```
NyronClient\
├── settings.json                 # Einstellungen (schema_version)
├── accounts.json                 # NUR nicht-geheime Kontodaten (UUID, Name, Skin-URL-Cache, aktiv, hinzugefügt am)
├── secrets\
│   └── accounts.bin              # DPAPI-verschlüsselte Tokens (pro Windows-Benutzer)
├── profiles\
│   └── <profil-id>\
│       ├── profile.json          # Profil-Metadaten + Inhaltsindex
│       ├── icon.png              # optional
│       └── minecraft\            # Spielordner (= --gameDir)
│           ├── mods\  resourcepacks\  shaderpacks\  saves\  config\
│           ├── screenshots\  logs\  crash-reports\
│           └── options.txt
├── meta\                          # geteilter Speicher für alle Profile (Deduplizierung)
│   ├── versions\<id>\<id>.json  + <id>.jar
│   ├── libraries\<maven-pfad>
│   ├── assets\ { indexes\, objects\, log_configs\, virtual\legacy\ }
│   ├── natives\<versions-id>\
│   ├── runtimes\<komponente>\     # Mojang-Java-Runtimes
│   └── loaders\                   # Loader-Installer-Caches
├── skins\
│   ├── library.json
│   └── <sha1>.png
├── servers.json                   # Schnellbeitritt-Liste
├── notifications.json             # letzte 100 Benachrichtigungen
├── cache\                         # API-Antworten, Bild-Thumbnails, Manifest-Cache (darf jederzeit gelöscht werden)
├── logs\                          # Launcher-Logs, täglich rotierend, 7 Tage
└── tmp\                           # temporäre Dateien, wird beim Start aufgeräumt
```

### 7.2 Regeln
- Pfade werden **ausschließlich** über `nyron_core::paths::DataDirs` gebildet.
- Alle Pfade aus externen Quellen (Modpack-Indizes, Dateinamen aus APIs, ZIP-Einträge) laufen durch `safe_join`, das `..`, absolute Pfade, Laufwerksbuchstaben, UNC-Pfade, reservierte Windows-Namen (`CON`, `NUL`, …) und alternative Datenströme (`:`) ablehnt.
- Pfadlängen im Blick behalten (Windows-Grenze 260 Zeichen): flache Strukturen, kurze Ordnernamen. Mit Benutzernamen mit Umlauten und Leerzeichen testen (`C:\Users\Jörg Müller\…`).

---

## 8. Design-System

### 8.1 Stilanalyse der Referenz (was übernommen wird)
- **Dunkle, kantige „Pixel-Tech“-Optik:** fast keine Rundungen (2 px), dünne Rahmen (1 px, aktive Elemente 2 px), viel dunkle Fläche.
- **Großbuchstaben-Labels** in einer pixeligen Schrift mit leichtem Buchstabenabstand (Navigation, Buttons, Abschnittstitel wie „QUICK JOIN“, „GROUPS“).
- **Akzentfarbe sparsam:** aktiver Navigationspunkt, Rahmen und Unterkante des Hauptbuttons, Fokus, Fortschritt, aktive Tabs, Ping-Balken. Aktive Elemente bekommen einen dezenten **Glow**.
- **Drei Spalten:** schmale Sidebar links, flexibler Hauptbereich, feste rechte Seitenleiste mit Rahmen.
- **Hintergrund der Spielen-Seite:** perspektivisches Gitter („Synthwave-Boden“) mit Fluchtpunkt in der Bildmitte; andere Seiten schlicht dunkel.
- **Buttons:** dunkle Füllung, farbiger Rahmen, 2 px hellere Unterkante (wirkt wie eine leicht erhabene Taste), Großbuchstaben.
- **Listenzeilen:** abgegrenzte Karten mit dünnem Rahmen, Icon links, Titel + Meta-Zeile, Aktionen rechts.
- **Schneefall** in der Referenz ist ein Saison-Effekt und **nicht** Teil des Umfangs.

### 8.2 Farb-Tokens
In `apps/launcher/src/styles/tokens.css` als CSS-Variablen definieren und in Tailwind über `@theme` verfügbar machen. Kontrastwerte sind gegen die Flächen berechnet (WCAG AA = 4,5 : 1 für normalen Text).

```css
:root {
  /* Flächen – dunkles, leicht violettes Schwarz */
  --nyr-bg-0: #0B0812;         /* App-Grund, Titelleiste */
  --nyr-bg-1: #100B1A;         /* Hauptbereich */
  --nyr-bg-2: #171023;         /* Panels, Karten, rechte Leiste */
  --nyr-bg-3: #20162F;         /* Hover, erhöhte Elemente, Eingabefelder */
  --nyr-sidebar: #1C1030;      /* Sidebar (dezenter Verlauf nach --nyr-bg-1 erlaubt) */
  --nyr-overlay: rgb(5 3 9 / 0.72); /* Modal-Hintergrund */

  /* Rahmen */
  --nyr-border: #2E2045;
  --nyr-border-strong: #463068;

  /* Marke */
  --nyr-primary: #C45FF0;          /* Hauptfarbe */
  --nyr-primary-hover: #D17FF5;
  --nyr-primary-active: #A23FD0;
  --nyr-primary-soft: rgb(196 95 240 / 0.14);   /* Hintergrund aktiver Elemente */
  --nyr-primary-glow: rgb(196 95 240 / 0.45);   /* box-shadow-Glow */
  --nyr-on-primary: #14091F;       /* Text auf voller Primärfläche */

  /* Text */
  --nyr-text-1: #F4EEFB;           /* Haupttext */
  --nyr-text-2: #BBADCF;           /* Sekundärtext */
  --nyr-text-3: #8E7FA6;           /* Meta, Platzhalter – nur auf bg-0 … bg-3 */

  /* Status */
  --nyr-success: #4ADE80;          /* Ping gut, Erfolg */
  --nyr-warning: #FBBF24;          /* Ping mittel, Warnung */
  --nyr-danger:  #F26363;          /* Fehler, Abbruch, Badge */
  --nyr-info:    var(--nyr-primary);
}
```

| Vordergrund | auf bg-0 | auf bg-1 | auf bg-2 | auf bg-3 |
|---|---|---|---|---|
| primary `#C45FF0` | 5,90 | 5,75 | 5,50 | 5,13 |
| text-1 | 17,5 | 17,0 | 16,3 | 15,2 |
| text-2 | 9,45 | 9,21 | 8,80 | 8,21 |
| text-3 | 5,42 | 5,29 | 5,06 | 4,71 |
| danger | 6,37 | 6,21 | 5,94 | 5,54 |

Regeln:
- **Weißer Text auf voller Primärfläche** erreicht nur 3,36 : 1 → dort `--nyr-on-primary` (5,73 : 1) verwenden, oder weißen Text auf `--nyr-primary-active` (5,05 : 1).
- Die Referenz nutzt kaum volle Akzentflächen. Standard für Buttons ist daher: dunkle Fläche + Akzent-Rahmen + weißer Text.
- Keine weiteren Farben „nach Gefühl“. Neue Farben nur als Token mit Begründung in `DESIGN_SYSTEM.md`.

### 8.3 Typografie
Schriften **lokal einbinden** (kein Google-Fonts-CDN zur Laufzeit) und Lizenzdateien mitliefern.

| Rolle | Schrift | Einsatz |
|---|---|---|
| Display/UI-Labels | **Pixelify Sans** (SIL OFL) | App-Name, Seitentitel, Navigations-Labels, Buttons, Abschnittstitel, Namensschild, Mod-Titel |
| Fließtext | **Inter** (SIL OFL) | Beschreibungen, Einstellungstexte, Dialogtexte, Logs-Metadaten |
| Monospace | **JetBrains Mono** (SIL OFL) | Konsole, Pfade, Versionsnummern in Tabellen |

Verboten: die Minecraft-Schrift von Mojang. Andere „Minecraft-ähnliche“ Schriften nur nach Lizenzprüfung.
Die Zuordnung läuft über Tokens (`--nyr-font-display`, `--nyr-font-body`, `--nyr-font-mono`), damit der Nutzer später leicht wechseln kann.

| Token | Größe/Zeilenhöhe | Schrift | Verwendung |
|---|---|---|---|
| `text-label` | 11/14 px, Großbuchstaben, +0,08 em | display | Nav-Labels, Abschnittstitel, Badges |
| `text-button` | 13/16 px, Großbuchstaben, +0,06 em | display | Buttons |
| `text-body` | 14/20 px | body | Standardtext |
| `text-small` | 12/16 px | body | Meta-Zeilen |
| `text-title` | 20/26 px | display | Seitentitel |
| `text-app` | 18/22 px, Großbuchstaben | display | „NYRON CLIENT“ in der Titelleiste |
| `text-hero` | 24/30 px | display | Spielen-Button, Namensschild |

### 8.4 Abstände, Rundungen, Rahmen, Schatten, Bewegung
- **Raster:** 4 px. Übliche Abstände 4, 8, 12, 16, 24, 32.
- **Rundungen:** `--nyr-radius-sm: 2px` (Standard), `--nyr-radius-md: 4px` (Modals, große Karten). Nichts Pillenförmiges.
- **Rahmen:** 1 px `--nyr-border`; aktiv/fokussiert 1–2 px `--nyr-primary`.
- **Erhabene Unterkante** (Buttons, aktive Nav): `box-shadow: inset 0 -2px 0 <farbe>`.
- **Glow** (aktiv/Hauptbutton): `0 0 0 1px var(--nyr-primary), 0 0 18px var(--nyr-primary-glow)`. Sparsam einsetzen.
- **Fokusring** (Tastatur): 2 px `--nyr-primary` mit 2 px Abstand, nur bei `:focus-visible`.
- **Bewegung:** 120 ms (Hover), 180 ms (Ein-/Ausblenden), 240 ms (Panels). Easing `cubic-bezier(.2,.8,.2,1)`. Bei `prefers-reduced-motion` alle Animationen aus (Gitter steht still, Skin-Animation aus).
- **Ebenen (z-index):** Basis 0, Sticky 10, Dropdown 50, Modal 100, Toast 200, Tooltip 300.

### 8.5 Hintergrund-Gitter (nur Spielen-Seite)
- Komponente `BackgroundGrid`: perspektivisches Gitter in `--nyr-primary` mit 15–25 % Deckkraft. Horizont bei ca. 45 % der Höhe, nach oben in `--nyr-bg-0` ausblenden, dezente Vignette.
- Langsame Bewegung „auf den Betrachter zu“ (Schleife ~20 s). Umsetzung mit **CSS** (transform/background) oder einem sparsamen Canvas.
- **Performance-Pflicht:** Animation pausiert, wenn das Fenster minimiert/verdeckt ist (`document.visibilityState`), bei `prefers-reduced-motion` und optional während ein Spiel läuft (Einstellung „Animationen während des Spielens pausieren“, Standard an). Leerlauf-CPU-Last des Launchers ≈ 0 %.

### 8.6 Komponenten (Grundbaukasten)
Jede Komponente in `components/ui/` mit allen Zuständen: normal, hover, active/pressed, focus-visible, disabled, loading (wo sinnvoll).

| Komponente | Varianten / Hinweise |
|---|---|
| `Button` | `primary` (dunkel + Akzent-Rahmen + Glow), `secondary` (dunkel + grauer Rahmen), `ghost`, `danger`; Größen `sm`/`md`/`lg`; optional Icon links |
| `SplitButton` | Hauptaktion + Pfeil-Teil mit Dropdown (Spielen-Button, Installieren-Button) |
| `IconButton` | quadratisch 36 px, optional Badge (Zahl nur bei echten Daten) |
| `SearchInput` | Lupe links, Leeren-Button rechts, Entprellung 300 ms, `Strg+F` fokussiert |
| `Tabs` | Großbuchstaben-Tabs mit Rahmen; aktiver Tab mit Akzent-Rahmen (siehe Referenz „MODS“) |
| `SegmentedControl` | z. B. Modrinth/CurseForge-Umschalter |
| `Panel` | Rahmen + bg-2, optionaler Titel in `text-label` |
| `Collapsible` | Filtergruppen der rechten Leiste (Titel + Pfeil) |
| `Badge` / `Chip` | Kategorien, Loader, Status („INSTALLIERT“, „UPDATE“) |
| `ProgressBar` | determiniert/indeterminiert, Akzentfarbe |
| `Skeleton` | für Listen, Karten, Skin-Vorschau |
| `EmptyState` | Icon, Titel, Erklärung, Aktion |
| `Modal` | zentriert, max. 560 px (Standard) / 800 px (groß), Esc schließt, Fokus-Falle |
| `Toast` | unten rechts, max. 3 gleichzeitig, Erfolg/Info/Fehler, Aktion optional |
| `Tooltip` | 400 ms Verzögerung |
| `ContextMenu` | Rechtsklick auf Profile, Mods, Skins, Screenshots |

### 8.7 Icons und Grafiken
- `lucide-react`, 18–20 px, Strichstärke 1,75, Farbe erbt vom Text.
- Logos von Modrinth, CurseForge, Fabric, Quilt, NeoForge, Forge nur, wenn deren Markenrichtlinien die Nutzung erlauben (prüfen und in `docs/integrations/*` vermerken). Sonst Textbadges.
- Standard-Profilbilder: **selbst generiert** (z. B. geometrisches Muster aus Profil-ID + Markenfarben oder Loader-Badge) – keine Minecraft-Texturen.

### 8.8 Barrierefreiheit und Fenster
- Vollständig per Tastatur bedienbar, sinnvolle Tab-Reihenfolge, `aria-label` für Icon-Buttons.
- Test bei Windows-Skalierung 100 %, 125 %, 150 %.
- Fenster: Standard **1280 × 800**, Minimum **1100 × 700**, zentriert, Größe/Position merken.

---

## 9. UI-Spezifikation: App-Rahmen und alle Seiten

### 9.1 App-Rahmen (AppShell)

```
┌─────────┬───────────────────────────────────────────────────────────────────────────┐
│  [N]    │  ←  →   NYRON CLIENT        [Bilder] [Glocke] [Instanzen] [Konto ▾]  – □ × │  Titelleiste 56 px
│         │           v0.1.0                                                          │
│ SPIELEN ├───────────────────────────────────────────────┬───────────────────────────┤
│ PROFILE │                                               │ ┌───────────────────────┐ │
│ INHALTE │              Hauptbereich                     │ │ kontextueller Bereich │ │
│ SKINS   │              (seitenabhängig)                 │ │                       │ │
│ CAPES   │                                               │ ├───────────────────────┤ │
│         │                                               │ │ SCHNELLBEITRITT       │ │
│   ⚙     │                                               │ └───────────────────────┘ │
└─────────┴───────────────────────────────────────────────┴───────────────────────────┘
  96 px                      flexibel                              ~320 px
```

- **Rahmenloses Fenster** (`decorations: false`) mit eigener Titelleiste. Ziehbereich per `data-tauri-drag-region`; Doppelklick maximiert/stellt wieder her. Windows-11-Schatten und abgerundete Ecken über Tauri-Fensteroptionen aktivieren.
- Die Sidebar reicht über die volle Höhe (wie in der Referenz); die Titelleiste beginnt rechts davon.
- Die rechte Leiste hat 16 px Abstand zum Fensterrand und einen 1-px-Rahmen. Sie ist zweigeteilt: **oben kontextuell** (je Seite), **unten Schnellbeitritt** (auf allen Hauptseiten gleich, Höhe passt sich dem Inhalt an, max. ~45 %).
- Unterhalb von 1200 px Fensterbreite darf die rechte Leiste auf ~280 px schrumpfen.

### 9.2 Titelleiste
Von links nach rechts:
1. **Zurück/Vor** (Pfeile): Navigationsverlauf innerhalb der App; deaktiviert, wenn nicht möglich. Maus-Tasten 4/5 und `Alt+←/→` unterstützen.
2. **„NYRON CLIENT“** in `text-app`, darunter klein die **echte** App-Version (aus `getVersion()`), z. B. „v0.1.0“.
3. Rechts (Icon-Buttons, 36 px, mit Tooltip):
   - **Screenshots** (Kamera): öffnet die Screenshot-Galerie (Phase 6).
   - **Benachrichtigungen** (Glocke): Popover mit der Benachrichtigungszentrale. Badge nur bei echten ungelesenen Einträgen.
   - **Instanzen**: Button mit Text. Zustand „KEINE INSTANZEN“ bzw. „1 INSTANZ LÄUFT“ / „2 INSTANZEN LAUFEN“. Klick öffnet Popover mit laufenden Spielen (Konsole, Ordner, Beenden).
   - **Konto-Schaltfläche**: ausgeloggt „ANMELDEN“ (öffnet Login-Dialog); eingeloggt Spielerkopf (aus der Skin-Textur gerendert) + Name in Großbuchstaben + Pfeil → Kontomenü.
   - Die Referenz-Buttons „Freunde“ und „Link“ entfallen vorerst (benötigen das spätere Nyron-Backend). Kein Platzhalter.
4. **Fensterknöpfe** Minimieren, Maximieren/Wiederherstellen, Schließen (Schließen-Hover in `--nyr-danger`). Verhalten von „Schließen“ gemäß Einstellung (beenden oder in den Infobereich minimieren – Standard: beenden).

### 9.3 Sidebar
- Oben: **In-App-Logo** (Logo-Variante B, ~40 px), Klick → Spielen-Seite.
- Navigation (Icon über Label, Label in `text-label`): **SPIELEN**, **PROFILE**, **INHALTE**, **SKINS**, **CAPES**.
- Unten: **Einstellungen** (Zahnrad).
- **Aktiver Punkt** (wie „PLAY“ in der Referenz): Kachel mit `--nyr-primary-soft`-Füllung, 1 px Akzent-Rahmen, 2 px Akzent-Unterkante, dezenter Glow, Icon und Label in `--nyr-text-1`.
- Inaktiv: Icon + Label in `--nyr-text-3`; Hover: `--nyr-text-1` + `--nyr-bg-3`.
- Tastenkürzel: `Strg+1` … `Strg+5` für die Hauptseiten, `Strg+,` für Einstellungen.

### 9.4 Seite „Spielen“ (Startseite)

**Hauptbereich** (mit Hintergrund-Gitter):
- **Namensschild** oberhalb des Modells: halbtransparente dunkle Fläche, Nyron-Symbol (kleines „N“ statt Blitz) + Spielername in `text-hero`. Ausgeloggt: „Nicht angemeldet“.
- **3D-Spielermodell** (`SkinViewer3D`, ca. 320–360 px hoch): echter Skin + aktives Cape des eingeloggten Kontos, Idle-Animation, mit der Maus drehbar. Ausgeloggt: neutrale Silhouette (siehe 3.2). Rendering pausiert, wenn die Seite nicht sichtbar ist.
- **Spielen-Button** (`SplitButton`, ca. 380 × 64 px) unter dem Modell:
  - links Hauptaktion mit Label + Untertitel (Profilname · Minecraft-Version · Loader),
  - rechts Pfeil → Profil-Schnellauswahl (Popover mit Suche, zuletzt gespielte zuerst, „Alle Profile verwalten“).

| Zustand | Label | Untertitel | Aktion |
|---|---|---|---|
| Kein Konto | MIT MICROSOFT ANMELDEN | – | Login-Dialog |
| Konto, aber kein Profil | PROFIL ERSTELLEN | – | Dialog „Profil erstellen“ |
| Profil gewählt, nicht installiert | SPIELEN | „<Profil> · <Version> · Download erforderlich“ | Installieren, dann starten |
| Installation läuft | WIRD VORBEREITET · 43 % | aktueller Schritt, z. B. „Assets 1.234 / 4.567“ | Fortschritt im Button; kleines „Abbrechen“ daneben |
| Startet | STARTET … | – | deaktiviert |
| Läuft | LÄUFT | Spielzeit 00:12:34 | Pfeil-Menü: Konsole öffnen, Beenden erzwingen |
| Fehler | ERNEUT VERSUCHEN | Kurzbeschreibung | erneut; „Details“ öffnet Fehlerdialog |

- Mehrere **verschiedene** Profile dürfen gleichzeitig laufen. Dasselbe Profil zweimal → Warnung mit Bestätigung.

**Rechte Leiste oben:**
- **„ZULETZT GESPIELT“**: bis zu 3 Profile (Icon, Name, Version, „vor 2 Std.“), Klick wählt aus, Doppelklick startet. Leer: „Hier erscheinen deine zuletzt gespielten Profile.“
- **„MINECRAFT-UPDATES“** (optional): Prüfe, ob Mojangs öffentlicher Launcher-Content-Feed für Java-Patchnotes (Domain `launchercontent.mojang.com`) zuverlässig und ohne Authentifizierung nutzbar ist. Wenn ja: kompakte Liste (Titel, Version, Datum, Vorschaubild, Link öffnet im Browser). Wenn nein: Abschnitt weglassen. Ein eigener Nyron-News-Feed kommt mit dem Backend über ein `NewsProvider`-Interface.
- Die Shop-/Event-Banner der Referenz werden **nicht** nachgebaut. Stattdessen zeigt die Leiste oben Nyrons **eigene Pixel-Art** mit dem Gründer-Skin (ADR 0011): 1.12.–6.1. Feiertags-Streifen + Winterkarte, sonst eine Willkommenskarte; nur Grüße, keine Angebote oder Events.

### 9.5 Seite „Profile“

**Hauptbereich:**
- Werkzeugleiste: `SearchInput` („Profile durchsuchen …“), Sortierung (Zuletzt gespielt / Name / Erstellt / Minecraft-Version), Filter (Loader), rechts **„ERSTELLEN“** und **„IMPORTIEREN“** (Import ab Phase 4).
- Profilliste als Zeilenkarten (wie Referenz):
  - Profilbild 64 px (eigenes Bild oder generiert, siehe 8.7)
  - Name (`text-body`, fett, display-Schrift)
  - Meta-Zeile: Minecraft-Version · Loader + Loader-Version · zuletzt gespielt („vor 21 Std.“ bzw. „Noch nie gespielt“) · Spielzeit
  - Aktionen: **SPIELEN** (Icon + Text), **INHALTE** (öffnet Profildetails, Tab Inhalte), **⚙** (Profildetails, Tab Einstellungen)
  - Rechtsklick/„…“: Ordner öffnen, Duplizieren, Exportieren (ab Phase 4), Reparieren, Löschen (Bestätigung, Papierkorb)
- Leerzustand: „Noch keine Profile. Erstelle dein erstes Profil, um Minecraft zu spielen.“ + Button.

**Rechte Leiste oben – „GRUPPEN“:**
- „ALLE“ (Anzahl), danach vom Nutzer angelegte Gruppen (Anzahl), automatische Gruppe „MODPACKS“ (Profile aus Modpacks; nur sichtbar, wenn > 0). „+ Gruppe“ zum Anlegen; Umbenennen/Löschen per Kontextmenü.
- Die Referenz-Gruppen „NRC“ und „SERVER“ entfallen.

**Dialog „Profil erstellen“:**
- Name (Pflicht, Vorschlag: „Minecraft <Version>“ bzw. „<Loader> <Version>“)
- Minecraft-Version: durchsuchbare Liste aus dem Manifest; Filter „Releases“ (Standard), „Snapshots“, „Alte Versionen“ (old_beta/old_alpha)
- Loader: Vanilla / Fabric / Quilt / NeoForge / Forge – nur bereits implementierte Loader auswählbar; nicht unterstützte Kombinationen deaktiviert mit Erklärung („Fabric unterstützt diese Version nicht“)
- Loader-Version (Standard: neueste stabile)
- Optional: Gruppe, Profilbild
- „Erstellen“ legt nur das Profil an; Download passiert beim ersten Start oder per „Jetzt installieren“.

### 9.6 Seite „Profildetails“ (`/profiles/:id`, nicht in der Referenz)
- Kopf: Profilbild, Name, Version, Loader, Spielzeit, großer Spielen-Button, „Ordner öffnen“.
- Tabs:
  - **INHALTE** mit Unter-Tabs Mods · Ressourcenpakete · Shader · Datenpakete: installierte Einträge mit Icon, Name, Version, Quelle (Modrinth/CurseForge/Lokal), Schalter aktiv/inaktiv, Badge „UPDATE“, Entfernen. Oben: „Inhalte hinzufügen“ (öffnet Inhalte-Seite mit diesem Profil als Ziel), „Alle aktualisieren“, „Datei hinzufügen“ (Dateiauswahl). Unbekannte Dateien werden per Hash identifiziert (10.6.4).
  - **WELTEN**: Weltenliste aus `saves/` (Name, letztes Spiel, Größe), Ordner öffnen, Datenpakete der Welt.
  - **SCREENSHOTS**: Galerie nur dieses Profils.
  - **LOGS**: `latest.log` und Crash-Reports mit Suche und Kopieren.
  - **EINSTELLUNGEN**: Name, Bild, Gruppe, Version/Loader ändern (mit Warnung), Java (automatisch/eigener Pfad), Arbeitsspeicher (Schieberegler mit Systemspeicher-Hinweis), JVM-Argumente, Spielauflösung/Vollbild, „Reparieren“, „Löschen“.

### 9.7 Seite „Inhalte“ (Referenz: „Mods“)

**Hauptbereich:**
- Tabs: **MODPACKS · MODS · RESSOURCENPAKETE · SHADER · DATENPAKETE** (Standard: MODS).
- Werkzeugleiste: `SearchInput` („Mods durchsuchen …“), Sortierung (Relevanz, Downloads, Follower, Neueste, Aktualisiert – pro Anbieter passend gemappt), rechts Anbieter-Umschalter **MODRINTH | CURSEFORGE**. CurseForge erscheint nur, wenn ein API-Key konfiguriert ist.
- Ergebnisliste (virtualisiert, Endlos-Scrollen):
  - Icon 64 px · **Titel** + „von <Autor>“ · Beschreibung (2 Zeilen) · Kategorie-Chips (max. 3 + „+n“)
  - rechts: Downloads (lokal formatiert, z. B. „301.116.047“) und **INSTALLIEREN**-SplitButton (Download-Icon). Hauptteil installiert ins Zielprofil; Pfeil wählt ein anderes Profil bzw. bei Modpacks „Als neues Profil installieren“.
  - Ist der Inhalt im Zielprofil schon vorhanden: „INSTALLIERT“ (deaktiviert) bzw. „AKTUALISIEREN“.
- Klick auf eine Zeile → **Projektdetails** (Seitenansicht oder breites Panel): Galerie, Beschreibung (sicher gerendert), Versionsliste mit Filtern, Abhängigkeiten, Links (Website, Quellcode, Discord, Issues – öffnen im Browser), Lizenz.
- Zustände: Laden (Skeleton-Zeilen), keine Treffer („Keine Ergebnisse für „xyz“ – Filter anpassen?“), Fehler/Offline (Meldung + „Erneut versuchen“), Rate-Limit (Hinweis + automatischer Retry).

**Rechte Leiste oben – Filter** (`Collapsible`-Gruppen wie Referenz):
- **ZIELPROFIL** (neu, ganz oben): Auswahl eines Profils. Ist eines gesetzt, werden Spielversion und Loader automatisch gefiltert (als gesperrte Chips mit „×“ zum Lösen) und „Installieren“ geht direkt dorthin.
- **SPIELVERSIONEN**: Checkbox-Liste mit Suche, Schalter „Snapshots anzeigen“.
- **KATEGORIEN**: aus der jeweiligen API (Tags/Kategorien), mit Icons, falls geliefert.
- **LOADER** (nur Mods/Modpacks).
- **UMGEBUNG**: Client / Server.
- „Filter zurücksetzen“.

### 9.8 Seite „Skins“
**Hauptbereich:**
- Werkzeugleiste: `SearchInput` („Skins durchsuchen …“), rechts **„SKIN HINZUFÜGEN“** (Menü: Aus Datei · Von Spielername übernehmen · Aktuellen Skin des Kontos speichern).
- Raster aus Skin-Karten (Vorderansicht als gerendertes Thumbnail, Name, Classic/Slim). Erste Karte: gestrichelte Kachel **„Neuen Skin hinzufügen – Hochladen oder importieren“** (wie Referenz).
- Kartenaktionen (Hover/Kontextmenü): Anwenden, Umbenennen, Variante ändern, Exportieren, Löschen.
- Ausgeloggt: lokale Bibliothek nutzbar; „Anwenden“ öffnet den Login-Dialog.

**Rechte Leiste oben:**
- Große **3D-Vorschau** des gewählten Skins (mit dem aktiven Cape), drehbar.
- Umschalter **CLASSIC | SLIM**.
- Button **„ANWENDEN“**; ist der Skin bereits aktiv: **„AKTIV“** (deaktiviert) – entspricht „APPLIED“ der Referenz.

### 9.9 Seite „Capes“ (nicht in der Referenz)
- Raster der **Capes, die das angemeldete Konto besitzt** (aus dem Minecraft-Profil), plus Karte **„Kein Cape“**.
- Karte zeigt die Vorderseite der Cape-Textur (passender Ausschnitt, pixelgenau skaliert mit `image-rendering: pixelated`) und den Namen (Alias aus der API).
- Rechte Leiste: 3D-Vorschau **von hinten**, „ANWENDEN“ bzw. „AKTIV“.
- Ausgeloggt: Leerzustand „Melde dich an, um deine Capes zu sehen.“ + Anmelden-Button.
- Leer (keine Capes): „Dieses Konto besitzt keine Capes.“
- Nyron-eigene Cosmetics kommen erst mit dem Backend – kein Platzhalter.

### 9.10 Seite „Einstellungen“
Linke Unternavigation im Hauptbereich, rechts der Inhalt. Rechte Leiste: Schnellbeitritt wie überall (oder auf dieser Seite ausgeblendet – entscheide nach Platz).

| Bereich | Einstellungen |
|---|---|
| Allgemein | Sprache (System/Deutsch/Englisch), Verhalten beim Spielstart (offen lassen / minimieren / schließen), Verhalten beim Schließen (beenden / in Infobereich), Animationen (an/aus/reduziert), Animationen während des Spielens pausieren |
| Spiel (Standards für neue Profile) | Arbeitsspeicher min/max, JVM-Argumente, Auflösung, Vollbild, Java-Verwaltung (automatisch empfohlen) |
| Konten | Kontenliste, aktives Konto, Konto entfernen, „Alle Konten abmelden“ |
| Downloads | parallele Downloads (Standard 16, 1–64), Vorabversionen von Mods zulassen (Beta/Alpha) |
| Speicher | Datenordner anzeigen/öffnen, Cache-Größe + „Cache leeren“, (Phase 9) Datenordner verschieben |
| Inhalte | CurseForge-Status (konfiguriert ja/nein), bevorzugter Anbieter |
| Erweitert | Launcher-Logs öffnen, Debug-Logging, Diagnosepaket exportieren (ZIP aus Logs + Systeminfo, **ohne Tokens**) |
| Über | Logo, Version, Build-Datum, Disclaimer (3.6), Links. Keine Liste der verwendeten Bibliotheken in der Oberfläche (Entscheidung des Nutzers, 17.12.2026); Lizenz- und Namensnennungen stehen in `NOTICE.md` |

### 9.11 Overlays und Dialoge

**Kontomenü** (Dropdown an der Konto-Schaltfläche): Liste aller Konten (Kopf + Name, Häkchen beim aktiven), Klick wechselt; „+ Konto hinzufügen“; pro Konto „Abmelden“ (entfernt Konto und Tokens nach Bestätigung).

**Login-Dialog:**
- Logo, Titel „Mit Microsoft anmelden“, kurze Erklärung, dass die Anmeldung im Browser stattfindet.
- Primär: **„Im Browser anmelden“** → öffnet den Systembrowser, Dialog zeigt Wartezustand mit Spinner und „Abbrechen“.
- Sekundär: **„Code auf anderem Gerät verwenden“** → Device-Code-Ablauf: großer Code mit Kopier-Button, Link aus der API-Antwort, Countdown bis Ablauf.
- Fortschrittsschritte sichtbar: Microsoft → Xbox → Minecraft → Profil.
- Fehler mit verständlicher Erklärung und passender Aktion (siehe 10.1.4).
- Unten der Disclaimer (3.6).

**Instanzen-Popover / Konsole:** Liste laufender Instanzen (Profil, Version, PID, Laufzeit) mit „Konsole“, „Ordner“, „Beenden“ (Bestätigung). Die Konsole ist ein eigenes Panel/Fenster: Live-Log mit Farben je Log-Level, Suche, Auto-Scroll-Schalter, Kopieren, Pause; Token immer maskiert.

**Absturzdialog:** erscheint, wenn das Spiel mit Fehlercode endet: Exit-Code, letzte relevante Logzeilen, neuester Crash-Report (falls vorhanden), Buttons „Crash-Report öffnen“, „Logs öffnen“, „Profil reparieren“. Bekannte Ursachen erkennen und erklären (z. B. falsche Java-Version, zu wenig Speicher, fehlende Mod-Abhängigkeit, Mod-Inkompatibilität).

**Benachrichtigungszentrale:** Liste (Icon, Titel, Text, Zeit, ggf. Aktion), „Alle gelesen“, „Leeren“. Typen: Installation fertig/fehlgeschlagen, Updates für Mods verfügbar, Launcher-Update verfügbar, Anmeldung abgelaufen, Datei beschädigt wiederhergestellt.

**Task-Zentrale:** zeigt laufende Tasks mit Fortschritt und Abbrechen. Zugang über das Instanzen-/Glocken-Popover oder ein kleines Download-Symbol in der Titelleiste, das nur bei aktiven Tasks erscheint.

**Bestätigungsdialoge** für alles Destruktive (Löschen, Beenden erzwingen, Version wechseln).

### 9.12 Globale Zustände
- **Offline:** dezentes Banner oben im Hauptbereich („Offline – zwischengespeicherte Daten werden angezeigt“). Installierte Profile lassen sich weiterhin starten, sofern der Token noch gültig ist (sonst klare Meldung).
- **Laden:** Skeletons statt Spinner, wo Struktur bekannt ist.
- **Fehler:** nie nackte Fehlermeldungen; immer Erklärung + Aktion + „Details kopieren“.

### 9.13 Schnellbeitritt (rechte Leiste unten, alle Hauptseiten)
- Überschrift **„SCHNELLBEITRITT“** mit Server-Icon und „+“ (Server hinzufügen: Name, Adresse, optional Profil).
- Einträge: Server-Favicon (aus dem Ping; sonst neutrales Icon), Name, Spielerzahl „59 / 500“, Ping-Balken (grün/gelb/rot nach Latenz, grau = offline, Tooltip mit ms und MOTD).
- Klick → Profil wählen (Vorgabe: zuletzt mit diesem Server genutztes Profil) → Spiel startet direkt auf dem Server (Quick Play, 10.4.4).
- Aktualisierung alle 60 s, nur solange sichtbar; manuelles Neuladen.
- Leerzustand: „Noch keine Server. Füge deinen Lieblingsserver hinzu.“
- Keine vorinstallierten oder gesponserten Server.

---

## 10. Fachliche Spezifikation

> Alle Endpunkte in diesem Abschnitt sind Stand Dezember 2026 recherchiert, müssen aber **vor der Implementierung erneut gegen die offizielle Dokumentation geprüft** werden (Regel 1.1.3). Die Sammlung steht in Anhang A.

### 10.1 Konten und Microsoft-Anmeldung (`nyron-auth`)

#### 10.1.1 Voraussetzung: Azure-App
- Für die Anmeldung wird eine eigene **Microsoft-Entra-App-Registrierung** benötigt (öffentlicher Client, **kein** Client-Secret). Die **Client-ID** ist nicht geheim und kommt aus der Build-Variable `NYRON_MSA_CLIENT_ID`.
- **Wichtig:** Seit 2023 müssen neu registrierte Apps die Nutzung der Minecraft-API bei Mojang **beantragen** (Formular `https://aka.ms/mce-reviewappid`). Ohne Freigabe antwortet `api.minecraftservices.com` mit **403**. Die Freigabe kann dauern.
- Der Code muss ohne Client-ID bzw. ohne Freigabe sauber reagieren: verständliche Meldung („Die Anmeldung ist für diese Nyron-Version noch nicht freigeschaltet“), keine Abstürze. Anleitung für den Nutzer in `docs/USER_ACTIONS.md` (siehe Abschnitt 16).

#### 10.1.2 Ablauf
1. **Microsoft-Token (OAuth 2.0, Mandant `consumers`)**
   - **Primär: Authorization Code Flow mit PKCE im Systembrowser.** Lokaler Empfänger auf `http://127.0.0.1:<zufälliger Port>/callback` (nur an 127.0.0.1 binden, nicht 0.0.0.0 → keine Firewall-Abfrage). `state` prüfen, Timeout 5 Minuten, Abbrechen möglich. Nach Erfolg zeigt der Browser eine kleine, gestaltete Nyron-Seite „Anmeldung erfolgreich – du kannst dieses Fenster schließen“.
   - **Fallback: Device Code Flow** (Code auf anderem Gerät eingeben), Polling gemäß `interval` aus der Antwort.
   - Scopes: `XboxLive.signin offline_access`.
   - Prüfe, welche Redirect-URI-Form Entra für Desktop-Apps akzeptiert (Plattform „Mobile und Desktop“, `http://localhost` – der Port wird dort bei Loopback-Adressen ignoriert) und dokumentiere das Ergebnis.
2. **Xbox Live:** `POST https://user.auth.xboxlive.com/user/authenticate` → Xbox-Token + User-Hash (`uhs`).
3. **XSTS:** `POST https://xsts.auth.xboxlive.com/xsts/authorize` mit `RelyingParty` `rp://api.minecraftservices.com/` → XSTS-Token.
4. **Minecraft:** `POST https://api.minecraftservices.com/authentication/login_with_xbox` mit `identityToken: "XBL3.0 x=<uhs>;<xsts_token>"` → Minecraft-Access-Token (gültig 24 h).
5. **Besitz prüfen:** `GET https://api.minecraftservices.com/entitlements/mcstore`. Leere Liste → Spiel nicht im Besitz.
6. **Profil:** `GET https://api.minecraftservices.com/minecraft/profile` → UUID, Name, Skins, Capes. `404/NOT_FOUND` → kein Java-Profil (z. B. Game-Pass-Nutzer, der noch nie den offiziellen Launcher gestartet hat, oder kein Besitz) → passende Erklärung.

#### 10.1.3 Token-Lebenszyklus
- Microsoft-Refresh-Tokens **rotieren**: Nach jedem Refresh das **neue** Refresh-Token speichern.
- Vor jedem Spielstart: Wenn der Minecraft-Token in weniger als 2 Stunden abläuft (Konstante), die gesamte Kette (Refresh → Xbox → XSTS → Minecraft) neu durchlaufen. Beim App-Start werden Konten im Hintergrund still aktualisiert (Profil-/Skin-Daten).
- Schlägt der Refresh endgültig fehl (z. B. Passwort geändert, Zustimmung widerrufen): Konto als „Anmeldung erforderlich“ markieren, Benachrichtigung erzeugen, Login-Dialog mit vorausgewähltem Konto anbieten. **Nie** stillschweigend Daten löschen.
- Mehrere Konten gleichzeitig; genau eines ist aktiv. Gleiches Konto erneut hinzufügen → vorhandenes aktualisieren statt Duplikat.

#### 10.1.4 Fehlerbehandlung (XSTS-`XErr` und weitere)

| Code/Fall | Bedeutung | Meldung/Aktion für den Nutzer |
|---|---|---|
| 2148916227 | Konto von Xbox gesperrt | Erklärung, kein Retry |
| 2148916233 | Kein Xbox-Profil | Link zur Erstellung eines Xbox-Profils, danach erneut versuchen |
| 2148916235 | Xbox Live im Land nicht verfügbar | Erklärung |
| 2148916236 / 2148916237 | Altersverifikation erforderlich (Südkorea) | Erklärung + Link |
| 2148916238 | Kinderkonto, muss einer Familie hinzugefügt werden | Erklärung + Link zur Microsoft-Familie |
| 2148916262 | Ungültige Anfrage/abgelaufenes Xbox-Token | automatisch neu versuchen, sonst neu anmelden |
| 403 bei `login_with_xbox` | App-Registrierung nicht freigeschaltet | Hinweis für Entwickler/Nutzer (siehe 10.1.1) |
| Leere Entitlements | Minecraft: Java Edition nicht im Besitz | Erklärung + Link zu minecraft.net |
| 429 | Rate-Limit | Wartezeit anzeigen, automatisch erneut |
| Netzwerkfehler | – | Offline-Hinweis + Erneut versuchen |

#### 10.1.5 Sichere Speicherung
- `accounts.json`: nur UUID, Name, Skin-/Cape-Metadaten (URLs, Variante), aktives Konto, Zeitstempel, Status.
- `secrets/accounts.bin`: Refresh-Token, Minecraft-Token + Ablaufzeit, ggf. XUID – **verschlüsselt mit Windows DPAPI** (`CryptProtectData`, Bereich „aktueller Benutzer“), hinter dem Trait `SecretStore`.
- Begründung (als ADR `0002-secret-storage.md`): Der Windows-Anmeldeinformationsspeicher begrenzt einzelne Einträge auf 2.560 Bytes – Microsoft-Refresh-Tokens können länger sein. DPAPI hat diese Grenze nicht und bindet die Daten an den Windows-Benutzer. Für spätere macOS/Linux-Unterstützung wird der Trait mit dem jeweiligen System-Schlüsselbund implementiert.
- Tokens im Speicher als eigener Typ mit maskierter `Debug`/`Display`-Implementierung (z. B. `SecretString`), damit sie nie versehentlich geloggt werden.

#### 10.1.6 Spielerkopf und Skin-Daten
- Der Kopf-Avatar wird **lokal** aus der Skin-Textur gerendert (8 × 8 Gesicht + Hut-Ebene, pixelgenau skaliert). Keine Drittanbieter-Avatar-Dienste.
- Skin-Texturen von `textures.minecraft.net` cachen (Schlüssel = Textur-Hash aus der URL).

### 10.2 Minecraft-Versionen (`nyron-game::manifest`)
- Quelle: `https://piston-meta.mojang.com/mc/game/version_manifest_v2.json` (enthält pro Version URL + SHA-1 der Version-JSON). Mit ETag/Last-Modified cachen; offline den Cache nutzen.
- **Versionsschema:** Seit 2026 nummeriert Mojang Java-Versionen nach Jahr: **26.1, 26.2, 26.3, 26.4 …** (Snapshots z. B. `26.1-snapshot-1`). Die neueste Release-Version im Dezember 2026 ist **26.4**. Ältere Versionen heißen weiterhin `1.21.11`, `1.8.9` usw.
  - **Nie** als SemVer parsen, **nie** ein Präfix „1.“ annehmen.
  - Reihenfolge ausschließlich über `releaseTime` aus dem Manifest; Kategorie über `type` (`release`, `snapshot`, `old_beta`, `old_alpha`).
  - Die Versions-ID ist ein undurchsichtiger String; Vergleiche nur über Manifest-Metadaten.
- Die Oberfläche zeigt „Minecraft 26.4“, Filter nach Typ, Suche.

### 10.3 Java-Laufzeit (`nyron-java`)
- Jede Version-JSON nennt die benötigte Java-Komponente unter `javaVersion.component` (z. B. `java-runtime-delta`, `jre-legacy`, neuere Komponenten für Java 25) und `javaVersion.majorVersion`. **Nicht hartcodieren**, immer daraus lesen. Seit 26.1 verlangt Minecraft **Java 25**; ältere Versionen brauchen Java 21, 17, 16 oder 8. Versionen ohne `javaVersion`-Feld (sehr alt) → `jre-legacy` (Java 8).
- Standard: **Mojangs eigene Runtimes** aus dem Runtime-Manifest (`…/v1/products/java-runtime/<hash>/all.json`, Plattformschlüssel `windows-x64`, später `windows-arm64`). Jede Komponente hat ein Datei-Manifest (Dateien, Verzeichnisse, Links; `raw`-Downloads mit SHA-1, optional `lzma`). Installation nach `meta/runtimes/<komponente>/`, ausführbar: `bin\javaw.exe`.
- Pro Profil wählbar: „Automatisch (empfohlen)“ oder eigener Pfad. Eigener Pfad wird per `java -version` geprüft (ohne Konsolenfenster), Hauptversion muss passen – sonst Warnung mit Erklärung.
- Später (Phase 9): installierte Javas automatisch erkennen (Registry, übliche Pfade).

### 10.4 Installation und Spielstart (`nyron-game`)

#### 10.4.1 Installations-Pipeline (Vanilla)
1. **Version-JSON** laden (SHA-1 prüfen), bei Loadern `inheritsFrom` rekursiv zusammenführen (Bibliotheken, Argumente, `mainClass` – Kind überschreibt).
2. **Client-JAR** (`downloads.client`) laden, SHA-1 und Größe prüfen.
3. **Bibliotheken:** `rules` auswerten (`os.name` = `windows`, `os.arch`, `features`), Artefakte laden.
   - Altes Natives-Format: `natives`-Map + `classifiers` (inkl. `${arch}`-Ersetzung) → in `meta/natives/<version>/` entpacken, `extract.exclude` (z. B. `META-INF/`) beachten.
   - Neues Format (Bibliotheken mit `natives-windows`-Klassifizierer im Namen + Regeln): wie in der Version-JSON vorgesehen behandeln (auf den Klassenpfad und/oder entpacken). **Prüfe das genaue Verhalten** gegen aktuelle Version-JSONs und dokumentiere es in `docs/integrations/mojang-meta.md`.
4. **Assets:** Asset-Index laden, Objekte parallel von `https://resources.download.minecraft.net/<erste 2 Zeichen des Hash>/<hash>` laden (Deduplizierung über den Hash). Sonderfälle: `map_to_resources` (sehr alte Versionen → Kopie nach `<gameDir>/resources`) und `virtual` (→ `assets/virtual/legacy/`).
5. **Logging-Konfiguration:** `logging.client.file` laden, Argument `logging.client.argument` mit Pfad befüllen.
6. **Java-Runtime** sicherstellen (10.3).
7. Ergebnis in einer kleinen Installationsmarke speichern; **Reparieren** prüft alle Hashes erneut und lädt nur Fehlendes/Beschädigtes nach.

#### 10.4.2 Download-Engine (`nyron-core::download`)
- Begrenzte Parallelität (Einstellung, Standard 16) über Semaphore.
- Pro Datei: `.part`-Datei → Hash prüfen → atomar umbenennen. Vorhandene Dateien mit korrektem Hash überspringen.
- Wiederholung mit exponentiellem Backoff (3–5 Versuche), Unterscheidung zwischen vorübergehenden (Timeout, 5xx, 429) und endgültigen Fehlern (404, Hash falsch nach erneutem Versuch).
- Abbruch über `CancellationToken`, aufgeräumte `.part`-Dateien.
- Fortschritt: Anzahl Dateien und Bytes, gedrosselt an den Task.

#### 10.4.3 Argumente und Start
- **JVM-Argumente:** aus `arguments.jvm` (mit Regelauswertung); bei alten Versionen ohne `arguments` die klassischen Standardargumente (`-Djava.library.path=${natives_directory}`, `-cp ${classpath}`). Dazu: `-Xms`/`-Xmx` aus dem Profil, Nutzer-JVM-Argumente (korrekt zerlegt, Anführungszeichen beachten), Log4j-Argument.
- **Klassenpfad:** Bibliotheken (Duplikate über Gruppe:Artefakt auflösen, Loader-Bibliotheken haben Vorrang) + Client-JAR zuletzt. Trennzeichen unter Windows `;`.
- **Spielargumente:** aus `arguments.game` bzw. altem `minecraftArguments`; Features: `has_custom_resolution`, `is_demo_user` (immer false), `has_quick_plays_support`, `is_quick_play_singleplayer`, `is_quick_play_multiplayer`, `is_quick_play_realms`.
- **Platzhalter** (vollständig unterstützen, unbekannte → Warnung im Log):
  `${auth_player_name}`, `${version_name}`, `${game_directory}`, `${assets_root}`, `${assets_index_name}`, `${auth_uuid}`, `${auth_access_token}`, `${clientid}`, `${auth_xuid}`, `${user_type}` (= `msa`), `${version_type}`, `${natives_directory}`, `${launcher_name}` (= `nyron-client`), `${launcher_version}`, `${classpath}`, `${classpath_separator}`, `${library_directory}`, `${resolution_width}`, `${resolution_height}`, `${quickPlayPath}`, `${quickPlaySingleplayer}`, `${quickPlayMultiplayer}`, `${quickPlayRealms}`, sowie Legacy: `${user_properties}` (= `{}`), `${game_assets}`, `${auth_session}`.
  Prüfe, womit Referenz-Launcher `${clientid}` und `${auth_xuid}` befüllen (XUID ggf. aus den XSTS-Claims; leer bzw. „0“, falls nicht verfügbar) und dokumentiere es.
- **Windows-Kommandozeilenlänge:** Die Gesamtlänge ist auf 32.767 Zeichen begrenzt; große Modpacks (Forge/NeoForge) können das sprengen. Für Java ≥ 9 Argumente über eine **`@argfile`** übergeben (in `tmp\`, nach dem Start löschen). Für Java 8 kurze Pfade sicherstellen.
- **Prozess:** `javaw.exe`, Arbeitsverzeichnis = Spielordner des Profils, Flag `CREATE_NO_WINDOW`, stdout/stderr per Pipe lesen. Der Spielprozess darf **nicht** mit dem Launcher sterben (Einstellung „Launcher beim Spielstart schließen“) – also kein `kill_on_drop`, kein Job-Objekt mit „Kill on close“.
- `nyron-cli launch --dry-run` gibt die komplette Kommandozeile mit maskiertem Token aus.

#### 10.4.4 Quick Play (Schnellbeitritt)
- Wenn die Version Quick Play unterstützt (erkennbar an den `quickPlay`-Argumenten/-Features in der Version-JSON): `--quickPlayMultiplayer "<host>:<port>"`.
- Ältere Versionen ohne Quick Play: `--server <host> --port <port>`.
- Profil für den Server merken (zuletzt genutzt).

#### 10.4.5 Laufende Instanzen (`nyron-game::process`)
- `InstanceManager` hält PID, Profil, Startzeit, Zustand. Ereignisse über `instances://changed`.
- **Logs:** Die Vanilla-Log4j-Konfiguration gibt XML-Ereignisse (`<log4j:Event …>`) auf stdout aus. Parser wandelt sie in Zeilen mit Level/Zeit/Thread/Nachricht um; Nicht-XML-Zeilen unverändert übernehmen. Ringpuffer (z. B. 5.000 Zeilen) pro Instanz, gebündelte Events (alle 100 ms). **Token-Maskierung** vor jeder Ausgabe.
- **Spielzeit:** beim Prozessende zur Profilsumme addieren, `last_played_at` setzen.
- **Absturz:** Exit-Code ≠ 0 → neuesten Crash-Report in `crash-reports/` suchen (Zeitstempel nach Startzeit), Absturzdialog (9.11), Benachrichtigung.
- **Beenden erzwingen:** nach Bestätigung Prozess beenden.

### 10.5 Mod-Loader (`nyron-loaders`)

| Loader | Metadaten | Installation | Phase |
|---|---|---|---|
| Fabric | `https://meta.fabricmc.net/v2/versions/loader/<mc>` und `…/v2/versions/loader/<mc>/<loader>/profile/json` | Profil-JSON mit `inheritsFrom`; Bibliotheken über Maven-Koordinate + Repo-URL | 3 |
| Quilt | `https://meta.quiltmc.org/v3/versions/loader/<mc>/<loader>/profile/json` | wie Fabric | 3 |
| NeoForge | Maven-Metadaten `https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml` | Installer-JAR laden, `install_profile.json` + `version.json` lesen, Bibliotheken laden, **Prozessoren ausführen** (nur `client`-Seite, `data`-Ersetzungen wie `{MINECRAFT_JAR}`, `{SIDE}`, `[maven:koordinate]`, Ausgaben per SHA-1 prüfen) | 7 |
| Forge | `https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml` + `promotions_slim.json` (empfohlen/neueste) | wie NeoForge für moderne Versionen; sehr alte Forge-Versionen (vor 1.13) haben ein anderes Format → zunächst nicht unterstützen, klar kennzeichnen | 7 |

- Zuordnung Loader-Version ↔ Minecraft-Version nie raten, sondern aus den Metadaten ableiten. Das Versionsschema von NeoForge für die neuen 26.x-Versionen **prüfen**.
- Prozessoren laufen mit der passenden Java-Runtime, ohne Konsolenfenster, mit Fortschritt und Log.
- Ein Loader-Profil gilt erst als installiert, wenn alle Prozessor-Ausgaben verifiziert sind.

### 10.6 Inhalte: Modrinth und CurseForge (`nyron-content`)

Gemeinsames Interface:

```rust
#[async_trait]
pub trait ContentProvider {
    fn id(&self) -> ProviderId;                       // Modrinth | CurseForge
    async fn search(&self, q: &SearchQuery) -> Result<SearchPage, ContentError>;
    async fn project(&self, id: &str) -> Result<Project, ContentError>;
    async fn versions(&self, id: &str, f: &VersionFilter) -> Result<Vec<ProjectVersion>, ContentError>;
    async fn categories(&self, kind: ContentKind) -> Result<Vec<Category>, ContentError>;
    async fn identify(&self, files: &[LocalFileHashes]) -> Result<Vec<Identified>, ContentError>;
    async fn check_updates(&self, entries: &[ContentEntry], target: &Target) -> Result<Vec<UpdateInfo>, ContentError>;
}
```

`ContentKind`: `Mod`, `Modpack`, `ResourcePack`, `Shader`, `DataPack`. Gemeinsame Modelle normalisieren beide Anbieter (Titel, Autor, Icon, Beschreibung, Downloads, Kategorien, Loader, Spielversionen, Umgebung).

#### 10.6.1 Modrinth
- Basis-URL `https://api.modrinth.com/v2`; für Experimente gibt es `staging-api.modrinth.com`.
- **User-Agent Pflicht**, eindeutig, z. B. `NyronClient/<app-version> (<kontakt>)` – Kontakt aus `NYRON_CONTACT` (der Nutzer liefert ihn; siehe 16).
- **Rate-Limit: 300 Anfragen/Minute pro IP.** Header `X-Ratelimit-Limit`, `X-Ratelimit-Remaining`, `X-Ratelimit-Reset` auswerten, bei Knappheit drosseln, bei 429 warten.
- Öffentliche Leseendpunkte brauchen keinen Token.
- **Suche** `GET /search`: `query`, `facets` (Liste von Listen: innen ODER, außen UND, z. B. `[["project_type:mod"],["versions:26.4"],["categories:fabric"]]`), `index` (`relevance`, `downloads`, `follows`, `newest`, `updated`), `offset`, `limit` (max. 100).
  - `project_type`: `mod`, `modpack`, `resourcepack`, `shader`. **Datenpakete** laufen über `all_project_types` (enthält `datapack`) bzw. die Kategorie `datapack` → genaue Facette verifizieren.
  - Umgebungsfilter über das Feld `environment` (die alten Felder `client_side`/`server_side` sind veraltet).
- Weitere Endpunkte: Projekt, Projektversionen (Filter `loaders`, `game_versions`), Version, Mehrfachabfragen, Abhängigkeiten, Team-Mitglieder (Autor), Tags (`category`, `loader`, `game_version`, …), Hash-Identifikation (`/version_file/<hash>`, `/version_files`), Update-Prüfung (`/version_files/update`).
- Dateien: SHA-1 und SHA-512 werden geliefert → nach Download **SHA-512** prüfen.
- **Modpacks (`.mrpack`)**: ZIP mit `modrinth.index.json` (`formatVersion`, `game`, `versionId`, `name`, `files[]` mit `path`, `hashes`, `env`, `downloads[]`, `fileSize`, `dependencies` mit `minecraft`, `fabric-loader`, `quilt-loader`, `forge`, `neoforge`) und den Ordnern `overrides/` sowie `client-overrides/`.
  - Jeder `path` muss `safe_join` bestehen.
  - Download-URLs nur von den laut Spezifikation erlaubten Domains (u. a. `cdn.modrinth.com`, `github.com`, `raw.githubusercontent.com`, `gitlab.com` – Liste verifizieren).
  - `env.client == "unsupported"` → Datei überspringen; `optional` → im Importdialog abwählbar.

#### 10.6.2 CurseForge
- Basis-URL `https://api.curseforge.com`, Header **`x-api-key`**. Den Key gibt es nur auf Antrag über die CurseForge-Konsole (`console.curseforge.com`) nach Prüfung.
- **Neu (2026):** Auch **direkte Datei-Downloads vom CurseForge-CDN** (`edge.forgecdn.net`) verlangen den API-Key per `x-api-key`-Header; ohne gültigen Key gibt es 401. Den Key nie als Query-Parameter senden (landet in Logs).
- **Key-Schutz:** Laut Nutzungsbedingungen ist der Key nicht übertragbar und darf nicht an Dritte weitergegeben werden. Ein im Client eingebetteter Key ist damit heikel. Plan: Für die Entwicklung kommt der Key aus `NYRON_CURSEFORGE_API_KEY`; vor einem öffentlichen Release mit CurseForge klären, wie Desktop-Clients den Key nutzen dürfen, oder Anfragen über ein Nyron-Backend leiten. **Offene Entscheidung für den Nutzer** – in `docs/USER_ACTIONS.md` und als ADR festhalten.
- Ohne Key: CurseForge-Umschalter ausgeblendet (Release) bzw. deaktiviert mit Hinweis (Entwicklung).
- Minecraft hat die `gameId` **432**. Die `classId`s (Mods, Ressourcenpakete, Modpacks, Shader, Datenpakete, Welten) **zur Laufzeit** über `GET /v1/categories?gameId=432&classesOnly=true` laden und cachen, nicht hartcodieren (bekannte Werte zur Plausibilisierung: Mods 6, Ressourcenpakete 12, Welten 17, Modpacks 4471).
- Suche `GET /v1/mods/search`: `gameId`, `classId`, `searchFilter`, `gameVersion`, `modLoaderType` (Forge 1, Fabric 4, Quilt 5, NeoForge 6 – verifizieren), `sortField`, `sortOrder`, `index`, `pageSize` (max. 50). **`index + pageSize` darf 10.000 nicht überschreiten** → Endlos-Scrollen dort sauber beenden („Suche verfeinern“).
- Dateien `GET /v1/mods/<modId>/files` (Filter `gameVersion`, `modLoaderType`), Datei-Details, Abhängigkeiten (`relationType`).
- **Autor verbietet Drittanbieter-Downloads** (`allowModDistribution == false` bzw. `downloadUrl == null`): Download **nicht** umgehen. Stattdessen Dialog: „Der Autor erlaubt Downloads nur über CurseForge“ → Button öffnet die Projektseite im Browser, plus „Heruntergeladene Datei auswählen“ (Dateiauswahl, danach Fingerprint-Prüfung, dann Einsortieren). Bei Modpack-Importen eine Sammelliste solcher Dateien anzeigen.
- **Fingerprint:** MurmurHash2 (Seed 1) über den Dateiinhalt **ohne** die Bytes 9, 10, 13 und 32; Abgleich über den Fingerprint-Endpunkt. Implementierung mit offiziellen Testvektoren absichern.
- **CurseForge-Modpacks:** ZIP mit `manifest.json` (`minecraft.version`, `modLoaders[]` mit `id` wie `fabric-<version>`/`neoforge-<version>` und `primary`, `files[]` mit `projectID`, `fileID`, `required`, `overrides`-Ordner).

#### 10.6.3 Installation in ein Profil
1. Passende Version wählen: kompatibel zu Spielversion **und** Loader des Profils; Release vor Beta vor Alpha (Beta/Alpha nur, wenn in den Einstellungen erlaubt oder es nichts anderes gibt – dann mit Hinweis).
2. **Abhängigkeiten:** Pflicht-Abhängigkeiten rekursiv auflösen (Zyklen erkennen), in einem Bestätigungsdialog auflisten („Sodium benötigt: Fabric API“), optionale anzeigen, inkompatible als Warnung. Bereits installierte nicht doppelt.
3. Download mit Hash-Prüfung, Ablage je Art:
   - Mods → `mods/`
   - Ressourcenpakete → `resourcepacks/`
   - Shader → `shaderpacks/` (Hinweis, falls kein Shader-Loader wie Iris/OptiFine im Profil ist – mit Angebot, Iris zu installieren, wenn Fabric/Quilt)
   - Datenpakete → `saves/<welt>/datapacks/` (Welt im Dialog wählen; ohne Welten Erklärung anzeigen)
4. Eintrag im **Inhaltsindex** des Profils (`profile.json`) speichern.
5. Deaktivieren = Umbenennen in `<datei>.disabled` (üblicher Standard), Aktivieren umgekehrt.

#### 10.6.4 Abgleich und Updates
- Beim Öffnen der Profildetails den Ordner mit dem Index abgleichen: fehlende Dateien markieren, unbekannte Dateien per Hash identifizieren (Modrinth über SHA-1/SHA-512, CurseForge über Fingerprint), nicht identifizierbare als „Lokal“ führen.
- Update-Prüfung gebündelt (Modrinth `/version_files/update`, CurseForge entsprechend), Ergebnis als Badge „UPDATE“ und optional Benachrichtigung. „Alle aktualisieren“ mit Vorschau.

### 10.7 Skins und Capes (`nyron-skins`)
- **Aktueller Skin/Cape:** aus dem Minecraft-Profil (`skins[]` mit `state`, `url`, `variant`; `capes[]` mit `id`, `state`, `url`, `alias`).
- **Skin hochladen:** `POST https://api.minecraftservices.com/minecraft/profile/skins` (Multipart mit `variant` = `classic`/`slim` und PNG-Datei). Zurücksetzen: `DELETE …/minecraft/profile/skins/active`.
- **Cape setzen:** `PUT …/minecraft/profile/capes/active` mit `{"capeId": "<id>"}`; Cape ausblenden: `DELETE …/minecraft/profile/capes/active`.
- **Validierung vor dem Hochladen:** PNG, 64 × 64 (oder altes 64 × 32), Dateigröße plausibel.
- **Rate-Limits** der Skin-API beachten (429 → Hinweis + Wartezeit).
- **Lokale Bibliothek** (`skins/library.json` + PNGs, Dateiname = SHA-1): Name, Variante, hinzugefügt am. Import aus Datei; Import „Von Spielername“: Name → UUID (`https://api.mojang.com/users/profiles/minecraft/<name>`), dann Textur-Eigenschaft vom Session-Server (`https://sessionserver.mojang.com/session/minecraft/profile/<uuid>`, Base64-JSON dekodieren) laden.
- **3D-Ansicht** mit `skinview3d`: Skin + Cape, Idle-/Lauf-Animation, Drehen per Maus, WebGL-Kontext freigeben beim Verlassen der Seite. Thumbnails einmalig rendern und cachen.

### 10.8 Server und Ping (`nyron-servers`)
- **Server List Ping** (aktuelles Protokoll über TCP): Handshake (Paket 0x00, Protokollversion, Adresse, Port, nächster Zustand 1) → Status-Anfrage (0x00) → JSON-Antwort (Version, Spieler online/max, Beschreibung/MOTD, Favicon als Data-URI) → Ping (0x01) mit Zeitstempel für die Latenz. VarInt sauber implementieren und testen.
- **SRV-Auflösung:** `_minecraft._tcp.<host>`, wenn kein Port angegeben ist.
- Timeout 5 s, parallele Pings begrenzt, Ergebnisse kurz cachen.
- **MOTD-Darstellung:** Chat-Komponenten (JSON) und §-Formatcodes in sichere, gestylte Spans umwandeln – **niemals** als HTML einfügen.
- Speicherung in `servers.json` (Name, Adresse, bevorzugtes Profil, Reihenfolge). Später: Import aus `servers.dat` eines Profils (NBT).

### 10.9 Screenshots
- Sammelt `profiles/*/minecraft/screenshots/*.png`, sortiert nach Datum, Filter nach Profil.
- Thumbnails im Hintergrund erzeugen (`cache/thumbs/`), Raster mit Lazy Loading, Großansicht mit Vor/Zurück und Tastatur.
- Aktionen: Im Ordner zeigen, In Zwischenablage kopieren, Löschen (Papierkorb, Bestätigung).

### 10.10 Benachrichtigungen
- Lokal erzeugt durch Ereignisse (Installation fertig/fehlgeschlagen, Updates verfügbar, Anmeldung abgelaufen, Launcher-Update, Datei wiederhergestellt).
- Persistiert (letzte 100), Badge = echte ungelesene Anzahl.
- Optional Windows-Toast, wenn das Fenster nicht im Fokus ist und ein langer Task endet.

### 10.11 Einstellungen
- Modell mit `schema_version`, Standardwerten und Migrationen. Änderungen werden sofort gespeichert (entprellt) und per `settings://changed` verteilt.
- **Arbeitsspeicher-Empfehlung:** Standard für neue Profile 4.096 MB (Vanilla: 2.048 MB reicht), aber nie mehr als die Hälfte des physischen RAMs; Warnung im Schieberegler ab 75 % des Systemspeichers.

### 10.12 Launcher-Updates, Installer, Einzelinstanz
- **Einzelinstanz:** Zweiter Start bringt das vorhandene Fenster nach vorn.
- **Installer:** NSIS, Installation pro Benutzer (keine Admin-Rechte), WebView2-Bootstrapper einbinden (falls WebView2 fehlt), Disclaimer im Installer, App-Icon aus Logo-Variante A.
- **Auto-Update (Phase 9):** `tauri-plugin-updater` mit signierten Updates (Schlüsselpaar, privater Schlüssel nie im Repo), Update-Quelle z. B. GitHub Releases. Dialog mit Changelog, Installation beim nächsten Start oder sofort.
- **Code-Signing** (Phase 9): ohne Zertifikat zeigt Windows SmartScreen Warnungen – dem Nutzer Optionen erklären.

### 10.13 Windows-Stolperfallen (Checkliste)
- Jeder Kindprozess (Java, Prozessoren, `java -version`) mit `CREATE_NO_WINDOW` → keine aufblitzenden Konsolen.
- Virenscanner sperren frisch geladene Dateien → Umbenennen/Öffnen mit kurzem Retry.
- Pfade mit Umlauten/Leerzeichen, lange Pfade (260 Zeichen), Kommandozeilenlänge (32.767 Zeichen, siehe 10.4.3).
- Loopback-Server nur an `127.0.0.1` binden.
- Hohe DPI-Skalierung, mehrere Monitore (Fensterposition wiederherstellen nur, wenn der Monitor existiert).
- WebView2 fehlt (ältere Windows-10-Installationen) → Installer kümmert sich darum.

---

## 11. Sicherheit und Datenschutz

1. **Tauri-Capabilities minimal:** nur die Berechtigungen, die tatsächlich genutzt werden. Kein freier Dateisystemzugriff aus dem Frontend; alle Dateioperationen über eigene, validierende Commands.
2. **Content-Security-Policy** in `tauri.conf.json`: Skripte nur aus der App selbst, kein `unsafe-eval`; `img-src` nur `self`, `data:`, `blob:` und freigegebene CDNs (z. B. `cdn.modrinth.com`, `media.forgecdn.net`, `textures.minecraft.net` – vollständige Liste pflegen); `connect-src` nur IPC.
3. **Kein Fremd-HTML ungeprüft:** Modrinth-Markdown über `rehype-sanitize`, CurseForge-HTML über DOMPurify; Links öffnen extern im Browser (`rel="noopener"`), nie im App-Fenster navigieren.
4. **Eingaben validieren** in jedem Command (IDs, Pfade, URLs). Pfade aus Archiven/APIs immer über `safe_join` (Zip-Slip-Schutz).
5. **Downloads verifizieren:** jede Datei mit vorhandenem Hash wird geprüft; ohne Hash (selten) Größe prüfen und im Log vermerken.
6. **Tokens:** siehe 3.5 und 10.1.5. Diagnose-Exporte enthalten nie Tokens; vor dem Export automatisch scannen und maskieren.
7. **Keine Telemetrie** ohne ausdrückliche Zustimmung (Opt-in, später). Keine Drittanbieter-Tracker im Frontend.
8. **Abhängigkeiten:** `cargo deny check` und `pnpm audit` in der CI. Lockfiles committen.
9. **Logs:** keine personenbezogenen Daten über das Nötige hinaus; E-Mail-Adressen des Microsoft-Kontos werden nicht gespeichert.

---

## 12. Qualität, Tests, CI und Konventionen

### 12.1 Tests (Pflicht je Phase)
| Bereich | Tests |
|---|---|
| Regel-Auswertung | OS/Arch/Features-Kombinationen, Allow/Disallow-Reihenfolge |
| Version-JSON | Parsing echter Version-JSONs (modern, 1.12.2-Legacy, 1.7.10-Legacy, eine 26.x-Version) als Fixtures |
| `inheritsFrom` | Zusammenführung Vanilla + Fabric |
| Argumente | **Snapshot-Tests** (`insta`) der kompletten Kommandozeile je Fixture (Token maskiert) |
| Maven | Koordinate → Pfad/URL (inkl. Klassifizierer und `@ext`) |
| Pfadsicherheit | `safe_join` mit bösartigen Eingaben (`..\`, `C:\`, `\\server\`, `CON`, `a:b`) |
| Hashes | SHA-1/512, MurmurHash2 mit Testvektoren |
| Auth | gesamte Kette mit `wiremock`, inkl. aller XErr-Codes, Refresh-Rotation |
| Download | Retry, Hash-Fehler, Abbruch, Wiederaufnahme |
| SLP | VarInt, Paketaufbau, JSON-Parsing, MOTD-Umwandlung |
| Persistenz | atomares Schreiben, Migrationen, beschädigte Dateien |
| Frontend | Komponenten-Zustände (Leer/Laden/Fehler), Spielen-Button-Zustandsautomat, Formatierung |

Netzwerk-Integrationstests gegen echte APIs nur hinter einem Feature-Flag (`--features live-tests`), nicht in der Standard-CI.

### 12.2 CI (`.github/workflows/ci.yml`, Runner `windows-latest`)
1. Checkout, Rust-Toolchain, Rust-Cache, pnpm + Node LTS mit Cache
2. `cargo fmt --check` · `cargo clippy … -D warnings` · `cargo test --workspace` · `cargo deny check`
3. `pnpm install --frozen-lockfile` · `pnpm lint` · `pnpm typecheck` · `pnpm test`
4. Prüfen, dass `bindings.ts` aktuell ist (neu generieren, Diff muss leer sein)
5. `pnpm tauri build` (Debug-/Test-Bundle) als Artefakt

### 12.3 Konventionen (in `docs/CONVENTIONS.md` ausformulieren)
- **Rust:** `snake_case`, Module klein, öffentliche API dokumentiert (`///`), Fehler typisiert, keine `pub`-Felder ohne Grund, `#[must_use]` wo sinnvoll, Workspace-Lints (u. a. `clippy::pedantic` auf Warnung mit begründeten Ausnahmen).
- **TypeScript/React:** Komponenten `PascalCase.tsx`, Hooks `useXyz.ts`, keine Default-Exports (außer wo Tools es verlangen), keine Inline-Styles außer dynamischen Werten, Texte **nur** über i18n-Schlüssel (keine hartcodierten UI-Strings).
- **Commits:** Conventional Commits (`feat(auth): add device code flow`), kleine logische Schritte. Am Ende jeder Phase ein Git-Tag (`phase-0-done` …).
- **Branches:** pro Phase ein Branch (`phase/0-foundation`), Merge nach Freigabe – falls der Nutzer kein Remote-Repository hat, lokal arbeiten.

### 12.4 Performance-Budgets
- Kaltstart bis interaktiv: < 2 s (Release-Build, SSD).
- Leerlauf: ~0 % CPU, Arbeitsspeicher des Launchers < 250 MB (ohne 3D-Ansicht im Hintergrund).
- Suchergebnisse: erste Treffer < 800 ms bei normaler Verbindung (mit Cache schneller).
- Lange Listen immer virtualisiert; Bilder lazy laden.

---

## 13. Dokumentation und Session-Kontinuität

Dieses Projekt wird über viele KI-Sessions hinweg gebaut. Damit keine Session den Überblick verliert, gelten feste Regeln.

### 13.1 Pflichtdokumente
| Datei | Inhalt | Wann aktualisieren |
|---|---|---|
| `AGENTS.md` | Kurzfassung: Projekt in 5 Sätzen, harte Regeln (Abschnitt 3 komprimiert), wichtigste Befehle, Ordnerübersicht, Session-Protokoll, Verweise auf alle Docs | bei Struktur- oder Regeländerungen |
| `CLAUDE.md` | nur `@AGENTS.md` | nie |
| `docs/PROJECT_BRIEF.md` | dieser Prompt | nur, wenn der Nutzer ihn ändert |
| `docs/ROADMAP.md` | Phasen mit Checkboxen (aus Abschnitt 14) | nach jeder erledigten Aufgabe |
| `docs/STATUS.md` | „Wo stehen wir?“: aktuelle Phase, was funktioniert, bekannte Probleme, offene `VERIFY`-Punkte, nächste Schritte, **Session-Log** (neueste oben: Datum, was gemacht, was offen) | am Ende **jeder** Session |
| `docs/ARCHITECTURE.md` | tatsächliche Architektur, Crates, Datenflüsse (Login, Installation, Start), Events | bei Architekturänderungen |
| `docs/DESIGN_SYSTEM.md` | Tokens, Komponenten, Regeln, Screens | bei Designänderungen |
| `docs/decisions/NNNN-*.md` | ADRs: Kontext, Entscheidung, Alternativen, Folgen | bei jeder relevanten Entscheidung |
| `docs/integrations/*.md` | verifizierte Endpunkte mit Datum, Beispielantworten (gekürzt), Stolperfallen | bei jeder Integration |
| `docs/SETUP.md` | Entwicklungsumgebung unter Windows | bei Änderungen |
| `docs/USER_ACTIONS.md` | To-dos für den Nutzer mit Anleitung und Status | wenn neue Aufgaben entstehen |

### 13.2 Session-Protokoll (steht auch in `AGENTS.md`)
**Zu Beginn jeder Session:**
1. `AGENTS.md`, `docs/STATUS.md`, `docs/ROADMAP.md` lesen; bei Bedarf `PROJECT_BRIEF.md` und passende `integrations/*.md`.
2. `git status` / letzte Commits prüfen.
3. Dem Nutzer in 3–5 Zeilen sagen: aktueller Stand, was du in dieser Session vorhast.

**Am Ende jeder Session:**
1. Alle Qualitäts-Gates (3.8) laufen lassen.
2. `STATUS.md` (Session-Log!) und `ROADMAP.md` aktualisieren, ggf. ADRs und Integrations-Docs.
3. Committen.
4. Dem Nutzer berichten: Was ist fertig, wie testet er es, was kommt als Nächstes, was muss er ggf. selbst tun.

---

## 14. Roadmap (Phasen mit Abnahmekriterien)

Jede Phase ist erst abgeschlossen, wenn **alle** Kriterien erfüllt sind, die Qualitäts-Gates grün sind und der Nutzer freigegeben hat.

### Phase 0 – Fundament (diese Session)
- Monorepo laut Abschnitt 6, Workspace-Konfiguration, Lints, `cargo-deny`, CI.
- Alle Pflichtdokumente (13.1) angelegt, `PROJECT_BRIEF.md` = dieser Prompt.
- Design-System: Tokens, Schriften lokal, Grundkomponenten aus 8.6 (mindestens Button, SplitButton, IconButton, SearchInput, Tabs, Panel, Collapsible, Badge, EmptyState, Skeleton, Modal, Toast, Tooltip, DropdownMenu, ProgressBar).
- App-Rahmen: rahmenloses Fenster, Titelleiste mit funktionierenden Fensterknöpfen und Zieh-/Maximierverhalten, Sidebar mit Navigation und Tastenkürzeln, rechte Leiste (kontextuell + Schnellbeitritt-Leerzustand), Zurück/Vor-Navigation.
- Alle Seiten aus Abschnitt 9 als echte Seiten mit **ehrlichen Leerzuständen** im ausgeloggten Erststart-Zustand (3.2); Spielen-Seite mit Hintergrund-Gitter, Silhouette (`skinview3d` mit generierter neutraler Textur), Namensschild „Nicht angemeldet“ und Button „MIT MICROSOFT ANMELDEN“ (öffnet einen Login-Dialog, der bis Phase 1 ehrlich „Noch nicht verfügbar“ anzeigt – nur im Dev-Build sichtbar, siehe 3.1).
- Rust-Kern: `nyron-core` mit `paths`, `fs` (atomic_write, safe_join + Tests), `settings` (Modell, Laden/Speichern, Migration), `task` (Grundgerüst), `event`, `http` (Client-Fabrik), Logging mit Rotation; Tauri-Schicht mit `AppState`, `AppError`, Bindings-Generierung, Commands `app_info`, `settings_get`, `settings_update`, `system_open_path`, `system_open_url`.
- Einstellungen-Seite: Bereich „Allgemein“ (Sprache, Verhalten beim Schließen, Animationen) und „Über“ (echte Version, Disclaimer, Lizenzen) funktionieren und werden gespeichert.
- i18n Deutsch/Englisch vollständig für alles Vorhandene.
- App-Icons aus Logo-Variante A generiert, In-App-Logo aus Variante B eingebunden.
- `nyron-cli` mit mindestens `nyron-cli paths` (zeigt Datenordner) und `nyron-cli settings show`.

**Abnahme Phase 0:**
- [ ] `pnpm install` und `pnpm dev` starten die App unter Windows ohne Fehler und ohne Konsolenfenster-Flackern.
- [ ] Erststart zeigt den ausgeloggten Zustand; kein Name, kein Skin, keine Zahl, kein Server aus den Referenzbildern ist irgendwo zu sehen (eine Volltextsuche nach den Begriffen aus 3.3 findet außerhalb von `docs/` nichts; `AGENTS.md` verweist auf Regel 3.3, statt die Begriffe zu wiederholen).
- [ ] Navigation, Zurück/Vor, Tastenkürzel, Fensterknöpfe, Größenänderung (bis Minimum) funktionieren; Layout bricht bei 1100 × 700 und bei 150 % Skalierung nicht.
- [ ] Sprache umschalten wirkt sofort und bleibt nach Neustart erhalten.
- [ ] Gitter-Animation pausiert bei minimiertem Fenster und bei reduzierter Bewegung.
- [ ] `pnpm tauri build` erzeugt einen NSIS-Installer mit Nyron-Icon; Installation ohne Admin-Rechte.
- [ ] Alle Qualitäts-Gates grün, CI-Workflow vorhanden.
- [ ] `STATUS.md`, `ROADMAP.md`, ADR 0001 (Tech-Stack) geschrieben.

### Phase 1 – Konten
- Microsoft-Anmeldung (Auth-Code + PKCE, Device-Code-Fallback), komplette Kette bis Profil, Besitzprüfung, DPAPI-Speicherung, Refresh mit Rotation, Mehrfachkonten, Kontomenü, Konto entfernen, alle Fehlerfälle aus 10.1.4 mit Meldungen.
- Spielen-Seite eingeloggt: echter Name, echter 3D-Skin + Cape, Kopf in der Titelleiste.
- **Abnahme:** Anmeldung mit einem echten Konto funktioniert (sobald die Azure-App freigegeben ist); Neustart behält die Anmeldung; Konto wechseln/entfernen; keine Tokens in Logs/Dateien im Klartext (geprüft per Volltextsuche im Datenordner); Tests mit `wiremock` decken alle Fehlerpfade ab.

### Phase 2 – Profile und Vanilla-Spielstart
- Versionsmanifest + Cache, Profil-CRUD inkl. Gruppen, Dialog „Profil erstellen“, Profilliste, Profildetails (Einstellungen, Logs).
- Installations-Pipeline (10.4.1) mit Download-Engine und Task-Zentrale, Java-Runtimes von Mojang, Argumentaufbau, Start, Live-Konsole, Instanzen-Popover, Spielzeit, Absturzerkennung, Reparieren.
- **Abnahme:** Mindestens **26.4**, **1.21.11**, **1.20.1**, **1.16.5**, **1.12.2**, **1.8.9** und eine alte Beta-Version lassen sich installieren und starten; Singleplayer-Welt erstellen und einem Server beitreten funktioniert (Token gültig); Abbrechen und erneutes Installieren funktionieren; kein Konsolenfenster; `--dry-run`-Snapshots in Tests.

### Phase 3 – Fabric und Quilt
- Loader-Auswahl im Profil-Dialog, Installation über Meta-APIs, `inheritsFrom`-Merge.
- **Abnahme:** Fabric- und Quilt-Profile für eine aktuelle 26.x-Version und für 1.20.1 starten; Fabric API manuell in `mods/` gelegt wird geladen.

### Phase 4 – Modrinth
- Inhalte-Seite komplett (alle Tabs, Filter, Zielprofil, Endlos-Scrollen, Projektdetails), Installation mit Abhängigkeiten, Inhaltsindex, Profildetails-Tab „Inhalte“ (aktivieren/deaktivieren/entfernen), Hash-Identifikation, Update-Prüfung, `.mrpack`-Import (als neues Profil) und Profil-Export als `.mrpack`.
- **Abnahme:** Sodium + Iris + ein Shaderpack in ein Fabric-Profil installieren und im Spiel nutzen; ein bekanntes Modpack importieren und starten; Updates werden erkannt; Rate-Limit-Header werden beachtet.

### Phase 5 – Skins und Capes
- Skin-Bibliothek, Hochladen/Anwenden/Zurücksetzen, Classic/Slim, Import von Datei und Spielername, Capes-Seite mit Auswahl/Ausblenden.
- **Abnahme:** Skin- und Cape-Wechsel sind nach wenigen Sekunden im Spiel bzw. in der Vorschau sichtbar; ungültige Dateien werden verständlich abgelehnt.

### Phase 6 – Schnellbeitritt, Screenshots, Benachrichtigungen
- Serverliste mit Ping/SRV/Favicon/MOTD, Quick Play, Screenshot-Galerie, Benachrichtigungszentrale.
- **Abnahme:** Klick auf einen Server startet das Profil direkt auf dem Server (mit und ohne Quick-Play-Unterstützung der Version).

### Phase 7 – NeoForge und Forge
- Installer-Prozessoren, Versionen, Absicherung durch Tests.
- **Abnahme:** NeoForge für eine aktuelle Version und Forge für 1.20.1 installieren und starten, mit einer Beispiel-Mod.

### Phase 8 – CurseForge
- Anbieter-Umschalter, Suche, Installation, Fingerprint-Identifikation, Umgang mit gesperrten Drittanbieter-Downloads, CurseForge-Modpack-Import.
- Voraussetzung: API-Key und geklärte Key-Strategie (10.6.2).

### Phase 9 – Release 1.0
- Auto-Updater (signiert), Installer-Feinschliff, Code-Signing-Entscheidung, Datenordner verschieben, Java-Erkennung, Diagnose-Export, Performance- und Barrierefreiheits-Audit, Feinschliff aller Zustände.

### Später (eigene Projekte)
Website · Nyron-Backend (Konten, Freunde, Cosmetics, News, Online-Zähler) · In-Game-Client-Mod · macOS/Linux · Discord Rich Presence · Deep-Links („Mit Nyron installieren“ von der Website).

---

## 15. Deine Aufgabe in DIESER Session

**Setze Phase 0 vollständig um.** Nicht mehr.

### 15.1 Ablauf
1. Prüfe die Umgebung und berichte kurz: Rust (stable, MSVC-Toolchain), Visual Studio Build Tools (C++-Workload), Node LTS, pnpm, WebView2, Git. Fehlt etwas, gib dem Nutzer die genauen Installationsbefehle bzw. Links (in `docs/SETUP.md` festhalten) und arbeite an allem weiter, was ohne das Fehlende geht.
2. Stelle dem Nutzer **gesammelt in einer Nachricht** nur diese Fragen und arbeite mit den Standardwerten weiter, falls er nicht antwortet:
   - **App-Identifier / Domain:** Gibt es eine Domain für Nyron? (Der Tauri-Identifier sollte später nicht mehr geändert werden.) Standard: `app.nyronclient.launcher`, als ADR dokumentieren.
   - **Kontaktangabe für den Modrinth-User-Agent** (E-Mail oder GitHub-URL). Standard: leer lassen und als offenen Punkt in `USER_ACTIONS.md` führen; der Code liest `NYRON_CONTACT`.
   - **Git-Remote:** Soll ein GitHub-Repository verbunden werden? Standard: lokales Repository.
3. Lege das Repository an, speichere diesen Prompt als `docs/PROJECT_BRIEF.md`, die Logos unter `assets/brand/`, die Referenz-Screenshots unter `docs/reference/screenshots/` (mit README „nur Stil, keine Inhalte“).
4. Baue Phase 0 in sinnvollen, einzeln committeten Schritten:
   1. Workspace-Grundgerüst, Toolchain-/Lint-/Format-Konfiguration, CI
   2. `nyron-core` (paths, fs, settings, http, event, task, logging) mit Tests
   3. Tauri-App-Grundgerüst, `AppState`, `AppError`, Bindings-Generierung, Basis-Commands
   4. Frontend-Grundgerüst, Tokens, Schriften, i18n, Routing, Query-Client
   5. UI-Komponenten
   6. App-Rahmen (Titelleiste, Sidebar, rechte Leiste)
   7. Seiten mit Leerzuständen, Spielen-Seite mit Gitter und Silhouette
   8. Einstellungen (Allgemein, Über)
   9. Icons, Installer-Konfiguration, Build-Test
   10. Dokumentation vervollständigen, Abnahme-Checkliste durchgehen
5. Wenn möglich, schau dir die laufende App an (Screenshot) und vergleiche Stil und Layout mit den Referenzbildern. Korrigiere Abweichungen bei Abständen, Größen und Hierarchie.

### 15.2 Abschlussbericht an den Nutzer (Format)
```
## Phase 0 – Ergebnis
**Fertig:** …
**So testest du es:** (nummerierte Schritte, inkl. Befehle)
**Bekannte Einschränkungen:** …
**Offene VERIFY-Punkte:** …
**Was du tun musst:** (Verweis auf docs/USER_ACTIONS.md, die wichtigsten Punkte)
**Vorschlag nächste Phase:** Phase 1 – Konten (Kurzplan in 3–5 Punkten)
```
Danach **stoppen** und auf Freigabe warten.

---

## 16. Was der Nutzer liefern muss

Schreibe diese Punkte als Checkliste mit Schritt-für-Schritt-Anleitung in `docs/USER_ACTIONS.md` (prüfe die Anleitungen gegen die aktuelle Microsoft-/CurseForge-Oberfläche):

1. **Azure-/Entra-App-Registrierung** (für Phase 1): App im Microsoft-Entra-Admin-Center registrieren, persönliche Microsoft-Konten zulassen, Plattform „Mobile und Desktop“ mit Redirect `http://localhost`, „Öffentliche Clientflows zulassen“ aktivieren (für Device Code). Client-ID in `.env` als `NYRON_MSA_CLIENT_ID` eintragen.
2. **Freigabe der Minecraft-API beantragen** über `https://aka.ms/mce-reviewappid` mit dieser Client-ID. Bis zur Freigabe schlägt der letzte Anmeldeschritt mit 403 fehl – das ist erwartet.
3. **Kontaktangabe** für den Modrinth-User-Agent (`NYRON_CONTACT`).
4. **CurseForge-API-Key** (für Phase 8) über `console.curseforge.com` beantragen und die Key-Strategie für die Veröffentlichung klären (10.6.2).
5. **Später:** Domain, Code-Signing-Zertifikat, Update-Signaturschlüssel (sicher aufbewahren), ggf. GitHub-Repository für Releases.

---

## 17. Anhang A – API-Referenz (Stand Dezember 2026, vor Nutzung verifizieren)

### Microsoft / Xbox / Minecraft Services
| Zweck | Methode + URL |
|---|---|
| OAuth Authorize | `GET https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize` |
| OAuth Token / Refresh | `POST https://login.microsoftonline.com/consumers/oauth2/v2.0/token` |
| Device Code | `POST https://login.microsoftonline.com/consumers/oauth2/v2.0/devicecode` |
| Xbox Live | `POST https://user.auth.xboxlive.com/user/authenticate` (`AuthMethod: RPS`, `SiteName: user.auth.xboxlive.com`, `RpsTicket: d=<ms_access_token>`, `RelyingParty: http://auth.xboxlive.com`, `TokenType: JWT`) |
| XSTS | `POST https://xsts.auth.xboxlive.com/xsts/authorize` (`SandboxId: RETAIL`, `UserTokens: [<xbl>]`, `RelyingParty: rp://api.minecraftservices.com/`, `TokenType: JWT`) |
| Minecraft-Login | `POST https://api.minecraftservices.com/authentication/login_with_xbox` |
| Besitz | `GET https://api.minecraftservices.com/entitlements/mcstore` |
| Profil | `GET https://api.minecraftservices.com/minecraft/profile` |
| Skin hochladen | `POST https://api.minecraftservices.com/minecraft/profile/skins` (multipart: `variant`, `file`) |
| Skin zurücksetzen | `DELETE https://api.minecraftservices.com/minecraft/profile/skins/active` |
| Cape setzen / ausblenden | `PUT` / `DELETE https://api.minecraftservices.com/minecraft/profile/capes/active` |
| Name → UUID | `GET https://api.mojang.com/users/profiles/minecraft/<name>` |
| Profil-Texturen | `GET https://sessionserver.mojang.com/session/minecraft/profile/<uuid>` |
| API-Freigabe-Formular | `https://aka.ms/mce-reviewappid` |

### Mojang-Metadaten und Dateien
| Zweck | URL |
|---|---|
| Versionsmanifest | `https://piston-meta.mojang.com/mc/game/version_manifest_v2.json` |
| Assets | `https://resources.download.minecraft.net/<hash[0..2]>/<hash>` |
| Bibliotheken | `https://libraries.minecraft.net/…` (URLs stehen in der Version-JSON) |
| Java-Runtimes | `https://piston-meta.mojang.com/v1/products/java-runtime/2ec0cc96c44e5a76b9c8b7c39df7210883d12871/all.json` |
| Skin-Texturen | `https://textures.minecraft.net/texture/<hash>` |

### Mod-Loader
| Loader | URL |
|---|---|
| Fabric | `https://meta.fabricmc.net/v2/versions/game` · `/v2/versions/loader/<mc>` · `/v2/versions/loader/<mc>/<loader>/profile/json` |
| Quilt | `https://meta.quiltmc.org/v3/versions/loader/<mc>` · `/v3/versions/loader/<mc>/<loader>/profile/json` |
| NeoForge | `https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml` |
| Forge | `https://maven.minecraftforge.net/net/minecraftforge/forge/maven-metadata.xml` · `https://files.minecraftforge.net/net/minecraftforge/forge/promotions_slim.json` |

### Modrinth (`https://api.modrinth.com/v2`)
`GET /search` · `GET /project/{id|slug}` · `GET /projects?ids=[…]` · `GET /project/{id}/version` · `GET /project/{id}/dependencies` · `GET /version/{id}` · `GET /version_file/{hash}?algorithm=sha1|sha512` · `POST /version_files` · `POST /version_files/update` · `GET /project/{id}/members` · `GET /tag/category` · `GET /tag/loader` · `GET /tag/game_version`
Pflicht: eindeutiger `User-Agent`. Limit: 300 Anfragen/Minute/IP.

### CurseForge (`https://api.curseforge.com`, Header `x-api-key`)
`GET /v1/categories?gameId=432&classesOnly=true` · `GET /v1/mods/search` · `GET /v1/mods/{modId}` · `POST /v1/mods` (mehrere) · `GET /v1/mods/{modId}/files` · `GET /v1/mods/{modId}/files/{fileId}` · `GET /v1/mods/{modId}/files/{fileId}/download-url` · `POST /v1/fingerprints/432` (Pfad/Variante verifizieren) · `GET /v1/minecraft/version` · `GET /v1/minecraft/modloader`
CDN-Downloads (`edge.forgecdn.net`) ebenfalls mit `x-api-key`.

### Server List Ping
TCP zum Server (Standardport 25565, SRV `_minecraft._tcp.<host>`), Handshake → Status-Anfrage → Status-Antwort (JSON) → Ping/Pong.

---

## 18. Anhang B – Begriffe

| Begriff | Bedeutung im Projekt |
|---|---|
| **Profil** | Eine eigenständige Spielinstanz mit eigenem Spielordner, Version, Loader, Inhalten und Einstellungen (in der Oberfläche immer „Profil“, im Code `Profile`) |
| **Instanz** | Ein **laufender** Spielprozess eines Profils (`Instance`) |
| **Inhalt** | Mod, Modpack, Ressourcenpaket, Shader oder Datenpaket (`Content`) |
| **Anbieter** | Modrinth oder CurseForge (`Provider`) |
| **Loader** | Vanilla, Fabric, Quilt, NeoForge oder Forge |
| **Meta-Speicher** | Geteilte Dateien aller Profile unter `meta/` (Versionen, Bibliotheken, Assets, Runtimes) |
| **Task** | Ein lang laufender, abbrechbarer Vorgang mit Fortschritt |
| **Zielprofil** | Profil, in das auf der Inhalte-Seite installiert wird und nach dem gefiltert wird |
| **Schnellbeitritt** | Direktstart eines Profils auf einen gespeicherten Server |
| **Leerzustand** | Ehrliche Anzeige, wenn (noch) keine Daten vorhanden sind – das Gegenteil eines Platzhalters |

---

**Ende des Master-Prompts.** Beginne jetzt mit Abschnitt 15.
