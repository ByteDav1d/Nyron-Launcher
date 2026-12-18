# NYRON CLIENT: Prompt für die Website nyronclient.com

> **Dokumentversion:** 1.0, Stand 17.12.2026
> **Ablage:** `Website/docs/PROMPT.md` im gemeinsamen Repository `NyronClient` (Launcher in `Client/`, Website in
> `Website/`). Die frühere Kopie im Launcher (`docs/website/WEBSITE_PROMPT.md`) ist entfernt.
> **Zweck:** Verbindlicher Auftrag für den Bau der offiziellen Website von Nyron Client. Du (die KI) liest dieses
> Dokument vollständig, bevor du irgendetwas tust.
> **Pflicht-Skill:** `byte-php-website`. Lade ihn zuerst und lies ihn vollständig, samt aller Referenzdateien,
> die er für die jeweilige Aufgabe nennt.

---

## Inhaltsverzeichnis

0. Wie dieser Prompt zu lesen ist
1. Der Auftrag in einem Absatz
2. Projektkontext: Was Nyron Client ist und was es schon gibt
3. Quellen im Launcher-Repository (Quelle der Wahrheit für Optik und Fakten)
4. Harte Regeln dieses Projekts
5. Marke gegen Verbotsliste: welche Merkmale hier erlaubt sind und welche nicht
6. Design-System der Website
7. Komponenten
8. Benachrichtigungen (Toasts) im Detail
9. Informationsarchitektur, Routen und Sprachen
10. Kopfleiste (Header)
11. Fußbereich (Footer)
12. Startseite
13. Download
14. Changelog
15. Hilfe und FAQ
16. Kontakt
17. Fehler- und Sonderseiten
18. Rechtliche Seiten: Impressum, Datenschutz, Nutzungsbedingungen, Lizenzen
19. Konto: Anmeldung mit dem Minecraft-Konto
20. Ticket-System (spätere Phase, jetzt nur vorbereiten)
21. Weitere Funktionen für ein besseres Nutzererlebnis (Rechercheergebnis)
22. Texte, Tonfall und Übersetzungen
23. Bilder, Pixel-Art, Logos und Icons
24. Technische Festlegungen dieses Projekts
25. Phasen und Abnahme
26. Was David liefern oder entscheiden muss
27. Checkliste vor dem Livegang
28. Anhang A: Design-Tokens zum Übernehmen
29. Anhang B: Textentwürfe (Deutsch und Englisch)
30. Anhang C: Fehlercodes der Anmeldung
31. Anhang D: Beobachtungen auf der Referenzseite

---

## 0. Wie dieser Prompt zu lesen ist

### 0.1 Verhältnis zum Skill `byte-php-website`

Der Skill legt fest, **wie** gebaut, gesichert, geprüft und ausgeliefert wird. Dieser Prompt legt fest,
**was** gebaut wird und **wie es aussieht**. Deshalb steht hier bewusst nichts, was der Skill schon regelt:

- keine Angaben zu Programmiersprache, Version, Framework, Projektstruktur oder Autoloader
- keine allgemeinen Sicherheitsregeln (Sessions, CSRF, CSP, Escaping, Passwörter, Uploads, Rate-Limits,
  Header, Webshell-Schutz, Fehlerseiten mit Referenz-ID)
- keine Angaben zu Hosting, `.htaccess`, Setup-Prüfung, Deployment per FTP, Lieferliste und Berichtsformat
- keine allgemeinen Rechtshinweise (Impressumspflicht, Cookie-Einwilligung, keine Fremdanfragen)
- keine allgemeine Liste von KI-Design-Merkmalen

Wo dieser Prompt eines dieser Themen berührt, dann nur mit einer **projektspezifischen Festlegung**
(zum Beispiel: welche Fremd-Origins genau auf welcher Route in der CSP stehen dürfen). Fehlt hier eine Regel,
gilt der Skill. Widerspricht dieser Prompt dem Skill in einer Sicherheitsfrage, gewinnt der Skill, und du sagst
David Bescheid.

### 0.2 Vorrang

1. Gesetz, Plattformregeln (Microsoft, Mojang, Xbox), harte Sicherheitsgrenzen aus dem Skill
2. Davids ausdrückliche Aussagen im Chat
3. Dieser Prompt
4. Skill `byte-php-website`
5. Werte und Texte aus dem Launcher-Repository (Abschnitt 3)
6. Beobachtungen auf der Referenzseite (Anhang D): nur Struktur und Ablauf, nie Inhalt oder Marke

### 0.3 Schlüsselwörter

**MUSS** = Pflicht, **DARF NICHT** = verboten, **SOLL** = Standard, Abweichung nur mit Begründung im Bericht,
**KANN** = freigestellt. Wo eine Entscheidung bei David liegt, steht **ENTSCHEIDUNG DAVID** mit einer
empfohlenen Antwort. Bis David entschieden hat, gilt die Empfehlung, und der betroffene Inhalt bleibt
unveröffentlicht oder ausgeblendet.

### 0.4 Erste Handlungen in der ersten Session

1. Skill `byte-php-website` laden und lesen (SKILL.md plus `references/ai-tells.md`, `references/security.md`,
   `references/keyhelp.md`, `references/checks.md`).
2. Projektordner: `C:\Users\david\Desktop\Projects\NyronClient\Website\` (seit 18.12.2026 im gemeinsamen
   Repository mit dem Launcher, der in `..\Client\` liegt).
   Existiert der Ordner schon, zuerst lesen, nichts überschreiben.
3. Diesen Prompt unverändert als `docs/PROMPT.md` ablegen.
4. Die Dateien aus Abschnitt 3 im Launcher-Repository lesen (nur lesen, dort nichts ändern).
5. Die Referenzseite einmal im Browser ansehen (Abschnitt 4.1 und Anhang D), dann nicht mehr als Vorlage
   benutzen, sondern diesen Prompt.
6. David in höchstens acht Zeilen sagen: verstanden, offene Entscheidungen (Abschnitt 26), Plan für Phase W0.
7. Danach Phase W0 umsetzen (Abschnitt 25) und an deren Ende anhalten.

### 0.5 Sprache in diesem Projekt

Wie im Skill festgelegt. Zusätzlich: Dokumente im Ordner `docs/` des Website-Projekts sind Deutsch.

---

## 1. Der Auftrag in einem Absatz

Baue die offizielle Website von **Nyron Client** unter **https://nyronclient.com**. Sie stellt den Launcher vor,
bietet ihn zum Download an, erklärt Installation und häufige Probleme, führt die Versionshistorie, hat ein
Kontaktformular, alle rechtlichen Seiten (Impressum, Datenschutz, Nutzungsbedingungen, Lizenzen) und eine
Anmeldung mit dem eigenen Minecraft-Konto (über Microsoft), auf der später ein Ticket-System aufbaut. Die Optik
ist **die des Launchers**: dunkel, kantig, pixelig, Lila-Akzent `#C45FF0`, Rundung 0, Pixelschriften, Buttons
mit dicker Unterkante, Glas nur dort, wo der Launcher es auch hat. Die Seite soll sich anfühlen wie ein
Fenster des Launchers, das man im Browser öffnet, ohne eine Kopie des Fensters zu sein. Professionell heißt
hier: jede Zahl echt, jeder Text geprüft, jeder Zustand gestaltet (leer, ladend, Fehler, Erfolg), alles per
Tastatur bedienbar, schnell auf dem Handy, keine Platzhalter, keine toten Buttons.

---

## 2. Projektkontext: Was Nyron Client ist und was es schon gibt

### 2.1 Das Produkt

- Nyron Client ist ein **Minecraft-Java-Launcher für Windows 10 (22H2) und Windows 11, x64**. Installation pro
  Benutzer, ohne Administratorrechte.
- Technik des Launchers (nur zur Einordnung, nicht für die Website übernehmen): Rust-Kern, Oberfläche in
  Tauri 2 mit WebView2.
- Lizenz des Launchers: **eigene Freeware-Lizenz** seit 18.12.2026 (Datei `LICENSE`, Launcher-ADR 0012):
  kostenlos nutzbar und unverändert kostenlos weitergebbar, kein Verändern, Verkaufen oder Umbenennen.
  Drittanbieter-Hinweise in `NOTICE.md`.
- Betreiber und Anbieter der Website: **Clear-Media UG (haftungsbeschränkt)**, Europaring 90,
  53757 Sankt Augustin. Kontakt: **contact@nyronclient.com**.
- Domain: **nyronclient.com** (von David gekauft). Ob `www.nyronclient.com` auf die Hauptdomain umleitet,
  regelst du nach Skill (eine kanonische Adresse, die andere leitet mit 301 um). Kanonisch ist
  `https://nyronclient.com` ohne `www`.
- Der Gründer spielt mit dem Minecraft-Konto **ByteDav1d**. Dieses Konto und sein Skin erscheinen
  ausschließlich in Nyrons eigener Pixel-Art (Abschnitt 4.5), nie als Name in Texten.

### 2.2 Stand des Launchers am 17.12.2026 (nur echte Fakten)

| Bereich | Stand |
|---|---|
| Microsoft-Anmeldung (Browser mit PKCE, Gerätecode als Ausweichweg), mehrere Konten | funktioniert, Mojang-Freigabe für die Minecraft-Dienste erteilt (17.12.2026) |
| Tokens verschlüsselt mit Windows DPAPI, verlassen nie den Rust-Prozess | umgesetzt |
| Profile mit eigenem Spielordner, Versionen aus Mojangs Manifest | in Arbeit (Phase 2) |
| Installation und Start, Java-Laufzeiten von Mojang, Live-Konsole, Absturzerkennung | verdrahtet, Abnahme offen |
| Mod-Loader Fabric, Quilt | geplant (Phase 3) |
| Mod-Loader NeoForge, Forge | Backend fertig, Oberfläche teilweise |
| Inhalte von Modrinth und CurseForge suchen und installieren | umgesetzt (Modpacks noch nicht) |
| 3D-Spielermodell mit Animationen, Skins, Capes | Modell fertig, Skin-Verwaltung geplant (Phase 5) |
| Akzentfarbe (16 Voreinstellungen ohne Blau plus eigene Farbe), Eckenradius, Hintergründe | umgesetzt |
| Sprachen Deutsch und Englisch | umgesetzt |
| Telemetrie | keine |
| Öffentliche Version, signierter Installer, Auto-Updater | **noch nicht** (Phase 9) |
| macOS, Linux | nicht in Arbeit, nur architektonisch vorbereitet |

Folge für die Website: **Es gibt noch keinen öffentlichen Download.** Die Website MUSS diesen Zustand ehrlich
darstellen können und automatisch umschalten, sobald es eine Version gibt (Abschnitt 13). Jede Aussage über
Funktionen kommt aus einer Funktionsliste, die David freigibt (Abschnitt 22.4), nicht aus dieser Tabelle.

### 2.3 Was es noch nicht gibt (und die Website deshalb nicht behaupten darf)

- keine Spielerzahlen, Downloadzahlen, Bewertungen, Erfahrungsberichte, Partner, Server
- keinen Blog und keine News (die Website bekommt einen Changelog, keinen Blog, Abschnitt 14)
- kein Nyron-Backend (Freunde, Cosmetics, Online-Zähler)
- keinen Shop, keine Abos, keine Zahlungen
- keine In-Game-Mod
- keine bestätigten Community-Kanäle: welche es gibt (Discord, YouTube, GitHub, weitere), sagt David
  (Abschnitt 26). Bis dahin erscheint keiner davon.
- keine bestätigte Aussage, ob Nyron kostenlos bleibt (sehr wahrscheinlich, aber **ENTSCHEIDUNG DAVID**)
- keine bestätigte Aussage, ob das Repository öffentlich ist (`github.com/ByteDav1d/Nyron-Launcher`,
  **ENTSCHEIDUNG DAVID**; wichtig für die Lizenzseite, Abschnitt 18.4)

### 2.4 Verhältnis Website und Launcher

- Die Website ist ein **eigenes Projekt** mit eigenem Repository und eigenem Ordner. Sie hängt zur Laufzeit
  nicht vom Launcher-Repository ab.
- Werte (Farben, Maße, Dauer), Texte (Fehlermeldungen, Disclaimer) und Bilder werden **einmalig übernommen**
  und im Website-Projekt mit Herkunftsangabe (Pfad und Commit im Launcher-Repo) dokumentiert
  (`docs/DESIGN.md`, Abschnitt „Herkunft der Werte“).
- Spätere Verbindungen, die jetzt schon mitgedacht werden, aber erst in späteren Phasen kommen:
  - Der Launcher verlinkt bei Anmeldefehlern direkt auf Hilfe-Artikel der Website (Abschnitt 15.4).
  - Die Website liefert die Update-Datei für den Auto-Updater des Launchers aus (Abschnitt 21, Punkt U9).
  - Links von der Website öffnen Inhalte direkt im Launcher (Deep-Links, Abschnitt 21, Punkt U10).
  - Anmeldung auf der Website über den bereits angemeldeten Launcher (Abschnitt 19.12).

---

## 3. Quellen im Launcher-Repository

Pfad: `C:\Users\david\Desktop\Projects\NyronClient\Client\` (vom Website-Ordner aus `../Client/`). **Nur lesen.** Im Launcher wird in diesem
Projekt nichts geändert, außer David verlangt es ausdrücklich.

| Datei | Wofür |
|---|---|
| `apps/launcher/src/styles/tokens.css` | alle Farb-, Form-, Schatten-, Bewegungs- und Ebenen-Tokens (Anhang A enthält die übernommene Auswahl) |
| `apps/launcher/src/styles/components.css` | Ton-Varianten-Größen-Mechanik für Buttons, Karten, Felder, Badges, Glas, Toasts, Tabs: Werte übernehmen |
| `apps/launcher/src/styles/fonts.css` | Schriftzuordnung und `size-adjust`-Werte (Silkscreen 79,4 %, Monocraft 112,2 %) |
| `apps/launcher/src/styles/globals.css` | Keyframes (`nyr-toast-in`, `nyr-toast-out`, `nyr-rise`, `nyr-sweep`, `nyr-drop-in`, `nyr-skeleton-pulse`, `nyr-grid-move`) |
| `apps/launcher/src/components/ui/Toaster.tsx`, `toast-store.ts` | Verhalten der Toasts (oben rechts, höchstens 3, Dauer 5 s bzw. 9 s bei Fehlern) |
| `apps/launcher/src/components/background/RetroGrid.tsx` | Retro-Gitter (Werte in `docs/DESIGN_SYSTEM.md`, Abschnitt Hintergrund) |
| `apps/launcher/src/features/appearance/accent.ts` | 16 Akzent-Voreinstellungen ohne Blau (für die optionale Akzent-Vorschau, Abschnitt 12.6) |
| `apps/launcher/src/i18n/de/*.json`, `apps/launcher/src/i18n/en/*.json` | Wortwahl, Disclaimer (`common.json` → `disclaimer`), Anmeldefehler (`auth.json`, `errors.json`) |
| `apps/launcher/src/assets/art/*.png` | fertige Pixel-Art (Willkommen, Feiertage, Gründer-Posen, Winterwald) |
| `apps/launcher/src/assets/blocks/*.png` | eigene Block-Texturen (keine Mojang-Grafiken) |
| `assets/brand/nyron-logo-light-lines.png` und `assets/brand/README.md` | Logo (Quelle der Wahrheit) und Regeln zur Logo-Nutzung |
| `docs/DESIGN_SYSTEM.md` | Grundsätze des Design-Systems, Komponentenliste, Hintergründe, Pixel-Art-Regeln |
| `docs/design-kit/DESIGN-SPEC.md` | genaue Maße des Launcher-Looks (Navigation, Buttons, Modal, Welcome-Bildschirm) |
| `docs/decisions/0009-ui-clone-reference.md` | warum Rundung 0, welche Schriften, welche Icons |
| `docs/decisions/0011-founder-skin-pixel-art.md` | Regeln für den Gründer-Skin in Bildern |
| `docs/integrations/microsoft-auth.md` | geprüfte Anmeldekette Microsoft, Xbox, XSTS, Minecraft, Fehlercodes |
| `docs/PROJECT_BRIEF.md` Abschnitte 3.3 und 3.6 | Liste verbotener Begriffe, Mojang-Regeln, Disclaimer |
| `NOTICE.md`, `LICENSE` | Lizenz und Drittanbieter-Hinweise für die Lizenzseite |

### 3.1 Wichtige Einschränkung beim Übernehmen

Der Launcher ist proprietär (eigene Lizenz). Früher übernommene Teile eines GPL-3.0-Launchers sind seit
18.12.2026 neu geschrieben. Für die Website gilt trotzdem:

- Du übernimmst **Werte** (Farben, Maße, Dauern, Kurven, Abstände) und schreibst das CSS und JavaScript für
  die Website **neu**. Du kopierst keine Dateien und keine Codeblöcke aus dem Launcher.
- Kommentare im Website-Code nennen als Quelle nur das Nyron-Launcher-Repository, nie ein anderes Projekt.
- Hintergrund: So bleibt die Lizenzfrage der Website offen (**ENTSCHEIDUNG DAVID**, Abschnitt 26), und kein
  fremder Name landet im Website-Code.

---

## 4. Harte Regeln dieses Projekts

Die Regeln des Skills gelten vollständig. Die folgenden kommen für dieses Projekt dazu.

### 4.1 Keine Fremdmarke

Die Referenzseite ist **https://norisk.gg/**, die Website eines anderen Minecraft-Launchers. Sie dient nur
als Vorbild für Aufbau, Reihenfolge der Abschnitte und Bedienabläufe (was sie zeigt, steht in Anhang D).

- Name, Logo (ein Blitz), Wortmarke, Texte, Slogans, Bilder, Event-Namen, Produktnamen, Screenshots, Farben
  (Blau) und Domain der Referenzseite DÜRFEN NICHT in Code, Kommentaren, Dateinamen, Assets, Texten,
  Commit-Nachrichten oder Metadaten des Website-Projekts vorkommen.
- Einzige Ausnahme: diese Datei, abgelegt als `docs/PROMPT.md`.
- Die vollständige Liste verbotener Begriffe steht in `docs/PROJECT_BRIEF.md`, Regel 3.3, im
  Launcher-Repository. Lies sie dort. Schreib die Begriffe in keine Datei des Website-Projekts.
- Vor jeder Lieferung: Volltextsuche über das ganze Website-Projekt außer `docs/` nach allen Begriffen aus
  Regel 3.3 und nach dem Namen und der Domain der Referenzseite. Die Begriffe gibst du dabei nur im Befehl an.
  Erlaubter Treffer: keiner. Ergebnis gehört in den Bericht.
- Keine blaue Farbwelt. Auch keine blauen Info-Töne, keine blauen Links. Info-Ton ist der Akzent.
- Übernommen wird nicht, was die Referenz an Diensten hat, die Nyron nicht hat: Shop, Event-Leiste mit
  Countdown, Spielerzähler, Einladungslinks, Abo-Stufen, mobile App, Sprach-Chat, Minispiele und Ähnliches.

### 4.2 Keine erfundenen Inhalte (projektspezifische Ergänzung)

Die Regel des Skills gilt. Für Nyron ausdrücklich verboten:

- Spielerzahlen („Spieler in den letzten 24 Stunden“), Modulzahlen, Versionszahlen („24 Versionen“),
  Downloadzahlen, Sterne, Bewertungen, Erfahrungsberichte, Logos „bekannt aus“
- nachgebaute Launcher-Ansichten mit ausgedachten Profilnamen, Versionen, Zeitangaben („vor 2 Minuten“),
  Kontonamen oder Mod-Listen. Ansichten des Launchers kommen nur als **echte Bildschirmfotos** (Abschnitt 23.4)
  oder als echte, lauffähige Bausteine der Website selbst (Abschnitt 12.6).
- Blogartikel, News, Events, Gewinnspiele, Rabatte, Countdown-Leisten
- Versionsnummern von Minecraft im Text („unterstützt 1.8.9 bis 26.x“), solange David die Aussage nicht
  freigegeben hat. Grund: Die Abnahme der Spielstarts ist offen (Abschnitt 2.2).
- Social-Media-Links, die David nicht bestätigt hat
- Aussagen wie „kostenlos“, „Open Source“, „sicher“, „schnell“, „mehr FPS“ ohne Freigabe (Abschnitt 22.4)

Was erlaubt ist: ehrliche Leerzustände („Noch keine öffentliche Version“), Skeletons beim Laden,
Fehlerzustände mit „Erneut versuchen“, und Funktionen, die per Schalter in `config` ausgeblendet sind, bis sie
fertig sind. Ein ausgeblendeter Bereich hinterlässt keine Lücke, keinen Link und keinen Menüpunkt.

### 4.3 Mojang und Microsoft

- Auf jeder Seite im Footer und im Anmeldedialog steht der Hinweis, wortgleich mit dem Launcher
  (`apps/launcher/src/i18n/*/common.json`, Schlüssel `disclaimer`):
  - Deutsch: „KEIN OFFIZIELLES MINECRAFT-PRODUKT. NICHT VON MOJANG ODER MICROSOFT GENEHMIGT ODER MIT MOJANG
    ODER MICROSOFT VERBUNDEN.“
  - Englisch: „NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.“
- Keine Mojang-Assets: kein Minecraft-Logo, keine Minecraft-Schrift, keine Standard-Skins (Steve, Alex und die
  anderen Standard-Skins), keine Block-Texturen aus dem Spiel, keine Spielscreenshots mit dem
  Minecraft-Logo im Bild. Die Block-Texturen in `apps/launcher/src/assets/blocks/` sind Nyrons eigene und
  erlaubt.
- „Minecraft“ darf beschreibend vorkommen („Launcher für Minecraft: Java Edition“), nie als Teil des
  Produktnamens, nie im Logo, nie größer oder auffälliger als „Nyron Client“.
- Vor dem Livegang die aktuellen **Minecraft Usage Guidelines** von Mojang und die
  **Branding-Richtlinien von Microsoft für Anmeldeknöpfe** lesen und das Ergebnis mit Datum in
  `docs/integrations/mojang-brand.md` festhalten. Was dort verboten ist, wird nicht gebaut.
- Kein Offline- oder „Cracked“-Hinweis, keine Anleitung zum Umgehen der Besitzprüfung, keine Downloads von
  Spieldateien über die Website.

### 4.4 Marke Nyron

- Markenfarbe **`#C45FF0`**. Alle Farben als Tokens, abgeleitet aus einem Akzentwert (Anhang A).
- Logo nur in der Datei aus `assets/brand/` (helle Innenlinien), nie verzerrt, nie umgefärbt, nie mit
  Minecraft-Grafiken kombiniert, nie neu gezeichnet. Wie es auf Kleinformaten (Favicon) wirkt, siehe
  Abschnitt 23.1.
- Produktname in Texten: „Nyron Client“, in der Wortmarke in Großbuchstaben „NYRON CLIENT“ (die Schrift
  kennt nur Großbuchstaben). Kurzform „Nyron“ ist im Fließtext erlaubt.
- Firmenname wird nur dort genannt, wo es rechtlich nötig ist (Impressum, Datenschutz, Nutzungsbedingungen,
  Copyright-Zeile im Footer), sonst spricht die Seite als „Nyron Client“ bzw. „wir“.

### 4.5 Gründer-Skin in Bildern

Wie im Launcher (ADR 0011):

- Pixel-Art-Figuren der Website tragen den Skin des Gründers. Neue Motive entstehen mit dem Skill
  `byte-nyron-launcher-art` (Abschnitt 23.3).
- Der Name „ByteDav1d“ erscheint nirgends auf der Website: nicht in Texten, Bildunterschriften,
  Alternativtexten, Dateinamen, Metadaten, Credits oder als Namensschild im Bild.
- Die Figur ist Markengrafik, kein Konto. Sie steht nie dort, wo Daten des angemeldeten Nutzers stehen
  (Kontoknopf, Kontoseite, Anmeldedialog als „Vorschau deines Kontos“).
- Alternativtexte beschreiben, was zu sehen ist, ohne jemanden zu nennen
  („Pixel-Figur winkt vor einem Nachthimmel mit lila Polarlicht“).

### 4.6 Geheimnisse und Kontodaten

Die Regeln des Skills gelten. Zusätzlich für dieses Projekt:

- Microsoft-, Xbox-, XSTS- und Minecraft-Tokens existieren **nur während der Verarbeitung der einen
  Callback-Anfrage** im Arbeitsspeicher. Sie werden nie gespeichert, nie geloggt, nie an den Browser gegeben.
  Es wird kein Refresh-Token angefordert (Scope ohne `offline_access`, Abschnitt 19.4).
- Gespeichert werden vom Minecraft-Konto nur: Profil-UUID, aktueller Spielername, Hash der Skin-Textur, daraus
  gerenderter Kopf, Zeitstempel. Keine E-Mail-Adresse des Microsoft-Kontos, kein Xbox-Gamertag, keine XUID.
- Das Client-Geheimnis der Azure-App steht nur in `config.local.php` auf dem Server. Ablaufdatum des Geheimnisses
  steht im README des Website-Projekts (Abschnitt 19.3).

### 4.7 Keine Attrappen, keine toten Elemente

- Jeder Button tut etwas Echtes. Jeder Link führt auf eine existierende Seite.
- „Bald verfügbar“-Knöpfe gibt es nicht. Ein Bereich, der noch nicht fertig ist, ist ausgeblendet.
- Einzige Ausnahme, von David gewünscht: das Kontaktformular in Phase W1 (Abschnitt 16.6). Es ist vollständig
  gestaltet und prüft Eingaben, verschickt aber noch nichts, und sagt das ehrlich, sobald man es abschickt.

---

## 5. Marke gegen Verbotsliste

Der Skill verbietet in `references/ai-tells.md` unter anderem Lila als Akzent, Glow, Glas, Großbuchstaben-Labels
und Partikel, **außer die Marke verlangt es ausdrücklich**. Bei Nyron verlangt die Marke einiges davon. Diese
Tabelle ist die ausdrückliche Festlegung. Was nicht in der Spalte „erlaubt“ steht, bleibt verboten.

| Merkmal laut Verbotsliste | Für Nyron | Genau so und nicht anders |
|---|---|---|
| Lila als Akzentfarbe | **erlaubt, Marke** | nur `--nyr-primary` (`#C45FF0`) und seine Ableitungen aus Anhang A |
| Verläufe Lila zu Pink, Blau zu Lila, Cyan zu Blau | **verboten** | einzige Verläufe: Akzent zu transparent bzw. Akzent zu Fast-Schwarz in derselben Farbfamilie (Flächen, Abdunklung über Bildern) |
| Dunkler Grund mit Neon-Leuchten, Glow-Kugeln, Aurora | **teilweise** | Glow nur als Ring um den Hauptknopf eines Bereichs und als Fokusring. Keine Glow-Kugeln, keine Aurora-Flächen, keine Leuchtflecken als Deko |
| Glas (Transparenz plus Unschärfe) | **teilweise** | nur bei Elementen, die über Inhalt schweben: Toasts, Dropdown-Menüs, Tooltips, Modal, Kopfleiste beim Scrollen. Keine Glaskarten im Seitenfluss. Ersatz ohne Unschärfe, wenn der Browser es nicht kann |
| Großbuchstaben-Labels | **erlaubt, Marke** | die Pixelschrift Silkscreen hat nur Großbuchstaben, daher sind Überschriften, Navigation und Buttons versal. Verboten bleibt das „Eyebrow“-Label: kein kleines Zusatzlabel über jeder Überschrift |
| Monospace-Schrift als Deko | **erlaubt, Marke** | Monocraft ist die Fließtextschrift des Launchers. JetBrains Mono nur für Hashes, UUIDs, Befehle, Versionsnummern in Tabellen |
| Pixel-Partikel, Sterne | **verboten** auf der Website | der Launcher hat sie als wählbaren Effekt, die Website nicht |
| Animiertes Perspektiv-Gitter | **erlaubt, Marke** | nur im Hero der Startseite und im letzten Download-Abschnitt, pausiert außerhalb des Bildschirms und bei reduzierter Bewegung (Abschnitt 6.8) |
| Harte Schatten, dicke Unterkanten | **erlaubt, Marke** | exakt die 3D-Werte aus Anhang A, nicht stärker |
| Hover-Anheben | **teilweise** | nur bei klickbaren Elementen: Buttons (Inhalt `scale(1.05)` wie im Launcher), Navigationskacheln (−2 px). Karten im Seitenfluss heben sich nicht |
| Drei gleiche Karten mit Icon, Titel, Text | **verboten** | Funktionen werden mit echten Bildschirmfotos und Tabs gezeigt (Abschnitt 12.3) |
| Nummerierte Etiketten `01 02 03` | **verboten**, außer bei echter Reihenfolge | erlaubt nur bei Installationsschritten (Abschnitt 13.5), dort als „Schritt 1“ usw. |
| Fade-in-Parade beim Scrollen | **verboten** | einzige Eingangsanimation: Hero beim Laden (Abschnitt 6.7). Abschnitte erscheinen ohne Animation |
| Gedankenstriche | **verboten** | wie im Skill. Gilt für alle sichtbaren Texte, auch Rechtstexte und Anhang B |
| Pillenförmige Buttons | **verboten** | Rundung 0 überall (`--nyr-radius: 0px`) |
| Floskeln, Werbewörter | **verboten** | wie im Skill |
| Ein Bereich, der nicht zum Rest passt | **verboten** | der Launcher ist die Referenz; jeder neue Bereich nutzt dieselben Bausteine |

Diese Tabelle kommt als Abschnitt „Markenausnahmen“ in `docs/DESIGN.md` des Website-Projekts. Die
Musterprüfung des Skills findet bei Nyron zwangsläufig Treffer (Lila, `backdrop-filter`). Jeder Treffer wird im
Bericht einer Zeile dieser Tabelle zugeordnet. Ein Treffer ohne passende Zeile ist ein Fehler.

---

## 6. Design-System der Website

Grundsatz: **gleiche Werte wie der Launcher, an das Web angepasst**. Der Launcher ist ein Fenster mit fester
Größe; die Website scrollt, ist responsiv und wird auch auf Handys gelesen. Darum werden Werte übernommen,
Layouts aber neu gedacht. Alles in diesem Abschnitt kommt in `docs/DESIGN.md` des Website-Projekts, mit
Herkunft jedes Wertes.

### 6.1 Grundidee

- Dunkle, leicht lila getönte Flächen, die nach unten rechts fast schwarz werden (wie die Fensterfläche des
  Launchers, Token `--nyr-surface`).
- Kanten statt Rundungen: Rundung 0, Rahmen 1 px, aktive und erhabene Elemente mit 2 px Rahmen und 4 px
  Unterkante.
- Akzent sparsam: Hauptknopf eines Bereichs, aktive Navigation, Fokus, Links im Fließtext, Fortschritt,
  Auswahl. Große volle Akzentflächen gibt es nicht.
- Pixelschrift für alles, was ein Label ist; Pixel-Fließschrift für Text.
- Bilder sind Pixel-Art mit harter Vergrößerung oder echte Bildschirmfotos des Launchers.

### 6.2 Farben

- Alle Tokens aus Anhang A übernehmen, Namen mit Präfix `--nyr-` beibehalten, damit Werte zwischen Launcher
  und Website vergleichbar bleiben.
- `--nyr-primary` ist der einzige Ausgangswert. Alles Farbige leitet sich per `color-mix()` daraus ab.
- Für Browser ohne `color-mix()` (sehr alte Versionen) gibt es keine Sonderbehandlung über Hex-Kopien in
  Komponenten. Stattdessen: `@supports not (color: color-mix(in srgb, red, blue))` setzt einmal zentral in
  `tokens.css` feste Ersatzwerte für die wichtigsten Tokens (berechnet für `#C45FF0`). Komponenten benutzen nur
  Tokens.
- Textfarben fest: `--nyr-text-1` `#F4EEFB` (Haupttext), `--nyr-text-2` `#BBADCF` (Nebentext),
  `--nyr-text-3` `#8E7FA6` (Meta, nur auf den dunklen Flächen bg-0 bis bg-3, nie auf Bildern).
- Statusfarben: Erfolg `#4ADE80`, Warnung `#FBBF24`, Fehler `#F26363` (dunkle Stufe `#C93C3C`), Info = Akzent.
- Links im Fließtext: Akzentfarbe, Unterstreichung 1 px mit 3 px Abstand (`text-underline-offset`), beim
  Hovern hellere Stufe `--nyr-primary-light`, besuchte Links gleich gefärbt.
- Text auf voller Akzentfläche: `--nyr-on-primary` `#14091F`. Weißer Text auf voller Akzentfläche ist verboten
  (Kontrast 3,36 : 1).
- Kontrast: Jede Kombination aus Vordergrund und Hintergrund, die auf der Website vorkommt, steht mit Wert in
  `docs/DESIGN.md` (Tabelle wie in `PROJECT_BRIEF` 8.2). Werte unter 4,5 : 1 für Text sind ein Fehler;
  Bedienelemente und große Schrift mindestens 3 : 1. Text auf Bildern immer über einer Abdunklung
  (`--nyr-art-scrim` bzw. `--nyr-hero-fade`), geprüft am hellsten Bildpunkt hinter dem Text.
- `color-scheme: dark` auf `html`. Es gibt nur ein dunkles Design, keinen hellen Modus und keinen Umschalter.
- Markierungsfarbe (`::selection`): Hintergrund `--nyr-primary-a40`, Text `--nyr-text-1`.

### 6.3 Flächen und Aufbau einer Seite

- Seitengrund: `--nyr-bg-0`, darüber fest (nicht mitscrollend) der Verlauf `--nyr-surface`
  (`linear-gradient(to bottom right, --nyr-base, rgb(0 0 0 / 0.9))`).
- Kopfleiste: `--nyr-chrome` mit 92 % Deckkraft, beim Scrollen Glas (Abschnitt 10.2), Unterkante 2 px
  `--nyr-primary-a25`.
- Abschnitte: kein Wechsel heller und dunkler Bänder. Abschnitte trennt Abstand, bei Bedarf eine Haarlinie
  `--nyr-hairline`.
- Erhöhte Flächen (Tabellen, Code-Blöcke, Formularbereiche ohne Rahmen um das Formular, Akkordeons):
  `--nyr-bg-2`, Rahmen 1 px `--nyr-border`.
- Footer: `--nyr-bg-0` mit oberer Kante 2 px `--nyr-primary-a20`.
- Der Rahmen des Launcherfensters (2 px Akzent 20 % plus vier Leuchtkanten) wird **nicht** um die ganze
  Website gelegt. Er erscheint nur dort, wo ein Element wie ein Launcherfenster wirken soll: um echte
  Bildschirmfotos des Launchers (Abschnitt 23.4).

### 6.4 Schriften

Lokal ausgeliefert, nie von einem CDN. Dateien aus den npm-Paketen des Launchers
(`@fontsource/silkscreen`, `@fontsource/monocraft`, `@fontsource-variable/jetbrains-mono`) einmalig ins
Website-Projekt kopieren, mit Lizenztext (SIL OFL 1.1) daneben.

| Rolle | Schrift | Familienname im CSS | Einsatz |
|---|---|---|---|
| Anzeige | Silkscreen 400 und 700 | „Nyron SmallCaps“ | Wortmarke, Überschriften, Navigation, Buttons, Labels, Badges, Tabellenköpfe |
| Fließtext | Monocraft 400 und 700 | „Nyron Minecraft“ | Absätze, Formulareingaben, Beschreibungen, Rechtstexte, FAQ-Antworten, Toast-Beschreibung |
| Technik | JetBrains Mono (variabel) | „JetBrains Mono Variable“ | SHA-256-Werte, UUIDs, PowerShell-Befehle, Pfade, Versionsnummern in Tabellen |

Pflichtdetails:

- `@font-face` mit denselben `size-adjust`-Werten wie der Launcher: Silkscreen **79,4 %**, Monocraft
  **112,2 %**. Dadurch stimmen Maße mit dem Launcher überein.
- `font-display: swap`. Vorladen (`<link rel="preload" as="font" crossorigin>`) nur für die zwei Schnitte, die im
  ersten Bildschirm sichtbar sind (Silkscreen 700, Monocraft 400).
- Teilmengen: Silkscreen latin und latin-ext, Monocraft latin. Prüfe, dass alle im Text benutzten Zeichen
  vorhanden sind: `Ä Ö Ü ä ö ü ß § € „ “ ‚ ‘ … × ©` sowie die Zeichen der englischen Texte. Fehlt ein Zeichen,
  greift JetBrains Mono als Ersatz in der Fallback-Kette. Ergebnis der Prüfung in `docs/DESIGN.md`.
- Monocraft hat Ligaturen (zum Beispiel wird `->` zum Pfeil). Für Fließtext und Eingaben:
  `font-variant-ligatures: none`.
- Silkscreen kennt nur Großbuchstaben. Texte stehen in der Übersetzungsdatei normal geschrieben, die
  Versalien kommen aus CSS (`text-transform: uppercase`), damit Screenreader normale Wörter vorlesen. Mit
  `lang="de"` macht der Browser aus „ß“ ein „SS“; prüfen, dass das korrekt aussieht.
- Laufweite: Anzeige `0.05em`, Überschriften der Stufen 1 und 2 `0.03em`, Fließtext `0.02em`.
- Textschatten wie im Launcher nur auf Text über Bildern und auf der Wortmarke: `--nyr-text-shadow`.
- Fett: Silkscreen 700 für Überschriften und Wortmarke, 400 für Navigation, Buttons und Labels.
- Schärfe: Pixelschriften müssen bei 100 % und 125 % Browser-Zoom scharf wirken. Schriftgrößen so wählen,
  dass das Pixelraster auf ganze Gerätepixel fällt (am Bildschirmfoto prüfen, nicht raten). Ergebnis und
  gewählte Größen in `docs/DESIGN.md`.

Größenstufen der Website (Wurzelschrift 16 px wie im Launcher):

| Stufe | Schrift | Größe | Zeilenhöhe | Verwendung |
|---|---|---|---|---|
| `display` | Silkscreen 700 | `clamp(2.5rem, 4.4vw, 4.25rem)` | 1,05 | eine Überschrift im Hero der Startseite |
| `h1` | Silkscreen 700 | `clamp(2rem, 3.2vw, 3rem)` | 1,1 | Seitentitel der Unterseiten |
| `h2` | Silkscreen 700 | `clamp(1.5rem, 2.4vw, 2.25rem)` | 1,15 | Abschnittsüberschriften |
| `h3` | Silkscreen 700 | `1.25rem` | 1,25 | Unterabschnitte, FAQ-Fragen, Kartentitel |
| `label` | Silkscreen 400 | `0.75rem` | 1,3 | Footer-Spaltentitel, Tabellenköpfe, Badges, Feldbeschriftungen |
| `button` | Silkscreen 400 | nach Buttongröße (Abschnitt 7.1) | 1 | Buttons |
| `nav` | Silkscreen 400 | `0.875rem` | 1 | Hauptnavigation |
| `body` | Monocraft 400 | `1rem` | 1,75 | Fließtext |
| `body-lg` | Monocraft 400 | `1.125rem` | 1,7 | Einleitungssatz unter einer Seitenüberschrift |
| `small` | Monocraft 400 | `0.875rem` | 1,6 | Metazeilen, Hinweise unter Feldern, Footer-Text |
| `mono` | JetBrains Mono 400 | `0.875rem` | 1,6 | Hashes, Befehle, UUIDs |

Zeilenlänge für Fließtext höchstens `68ch`. Rechtstexte höchstens `72ch`.

### 6.5 Raster, Abstände, Breiten

- Raster 4 px. Abstände nur aus der Reihe 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px als Tokens
  (`--nyr-space-1` bis `--nyr-space-10`).
- Inhaltsbreite: `--nyr-container: 1200px` plus Seitenrand `--nyr-gutter`
  (`clamp(16px, 4vw, 32px)`; 32 px entspricht dem Seitenrand des Launchers).
- Textseiten (Rechtliches, Hilfe-Artikel): Lesespalte `72ch`, daneben ab 1100 px Breite ein mitlaufendes
  Inhaltsverzeichnis (Abschnitt 18.1).
- Abstand zwischen Abschnitten der Startseite: nicht überall gleich (Verbotsliste: „Stapel gleicher Blöcke“).
  Die Abstände folgen dem Inhalt: nach dem Hero 96 px, zwischen eng verwandten Abschnitten 64 px, vor dem
  Abschluss 128 px. Festgehalten in `docs/DESIGN.md`.
- Umbruchpunkte: 375 px (kleinstes Ziel), 640 px, 900 px, 1100 px, 1440 px. Jede Seite wird bei 375 px und
  1440 px per Bildschirmfoto geprüft (wie im Skill), zusätzlich bei 900 px (Tablet, Navigation wechselt).

### 6.6 Form, Rahmen, Schatten, Glow, Fokus

- Rundung: `--nyr-radius: 0px` für alles. Kein Element weicht ab, auch keine Avatare oder Punkte
  (wie im Launcher: bei Rundung 0 sind auch Schalterknöpfe und Statuspunkte eckig).
- Rahmen Standard: 1 px `--nyr-border`. Rahmen von Bedienelementen: 1 px Ton 50 %, Unterkante 2 px dunkle Stufe.
- Erhaben (`3d`): 2 px Rahmen, 4 px Unterkante, Schatten `--nyr-shadow-3d`, beim Hovern `--nyr-shadow-3d-hover`,
  beim Drücken `--nyr-shadow-3d-press` und `translateY(1px)`.
- Glow (`--nyr-glow`: Ring 1 px Akzent plus 18 px Schein in 45 %): nur am Hauptknopf im Hero, am Hauptknopf im
  Download-Bereich und an der aktiven Navigationskachel. Nirgends sonst.
- Fokusring: 2 px durchgezogen in `--t-light` (helle Stufe des Tons), Abstand 2 px, nur bei `:focus-visible`.
  Fokus ist auf jedem Hintergrund sichtbar (auch über Pixel-Art).
- Glas: Hintergrund `color-mix(in srgb, var(--nyr-primary) 12%, var(--nyr-glass-tint))`, Unschärfe 16 px
  (Toasts 8 px), Rahmen 1 px Akzent 50 %, Unterkante 2 px Akzent. Ohne `backdrop-filter`-Unterstützung
  (`@supports not`) und bei `prefers-reduced-transparency: reduce`: deckend `--nyr-glass-solid`.

### 6.7 Bewegung

Dauern und Kurven aus dem Launcher (Anhang A):

| Zweck | Dauer | Kurve |
|---|---|---|
| Hover-Farben, Rahmen | 120 ms | `--nyr-ease` |
| Ein- und Ausblenden (Dropdown, Tooltip) | 180 ms | `--nyr-ease` |
| Drücken, Schatten | 200 ms | `--nyr-ease-out` |
| Panels (Mobilmenü, Akkordeon) | 240 ms | `--nyr-ease` |
| Toast herein | 400 ms | `cubic-bezier(0.22, 1.2, 0.36, 1)` (leichter Überschwung, wie Launcher) |
| Toast hinaus | 250 ms | `ease-in` |
| Hero-Eingang | 550 ms je Element, gestaffelt | `--nyr-ease-rise` |
| Glanzstreifen über dem Anmeldeknopf beim Hovern | 650 ms, einmal | linear |
| Retro-Gitter | 10 s je Durchlauf, endlos | linear |

Regeln:

- `transition` immer mit genannten Eigenschaften, nie `all`.
- Hero-Eingang wie der Willkommen-Bildschirm des Launchers: Elemente steigen 12 px auf und werden sichtbar
  (`nyr-rise`), Reihenfolge Überschrift 60 ms, Unterzeile 140 ms, Knöpfe 240 ms, Bild 80 ms. Der Grundzustand
  ist sichtbar; fällt die Animation aus, bleibt alles lesbar (`animation-fill-mode: backwards`).
- Sonst gibt es keine Eingangsanimationen beim Scrollen.
- `prefers-reduced-motion: reduce`: kein Gitterlauf (Gitter steht), kein Hero-Eingang, Toasts nur ein- und
  ausblenden ohne Bewegung, kein Glanzstreifen, kein `scale` beim Hovern, `scroll-behavior: auto`.
- Daueranimationen laufen nur, solange sie sichtbar sind (Intersection Observer) und der Tab sichtbar ist
  (`document.visibilityState`).

### 6.8 Retro-Gitter

Das Markenzeichen der Spielen-Seite des Launchers. Auf der Website im Hero der Startseite und im
Abschlussbereich „Download“ der Startseite.

- Nur CSS, kein Canvas, kein WebGL. Zwei Ebenen in einem Container mit `perspective`: Boden mit
  `rotateX(140deg)`, Decke mit `rotateX(-140deg)`, je 150 % breit und 60 % hoch, links −25 %.
- Linien 1 px in `--nyr-primary-a50`, Kachelgröße 40 × 20 px (zwei `linear-gradient`).
- Ausblenden über `mask-image: linear-gradient(to top, #000 10%, transparent 60%)` (Decke umgekehrt).
- Bewegung `nyr-grid-move`: `background-position-y` von 0 auf −200 px in 10 s, Decke rückwärts.
- Unter dem Gitter die Fläche `--nyr-base`, darüber eine Abdunklung zur Seitenmitte, damit Text lesbar bleibt.
- Pausiert über eine Klasse, die ein kleines Modul per Intersection Observer setzt; ohne JavaScript läuft es
  (außer bei reduzierter Bewegung).
- Auf Handys (unter 640 px) nur die Bodenebene, halbe Deckkraft, damit der Text Platz hat.

### 6.9 Bildlauf, Cursor, Auswahl

- Scrollbalken wie im Launcher: 12 px, Daumen `--nyr-primary-a40`, beim Hovern 60 %, beim Ziehen 80 %, Spur
  `rgb(0 0 0 / 0.3)`, eckig. `scrollbar-color` für Firefox, `::-webkit-scrollbar` für Chromium.
- Sprungmarken scrollen weich (`scroll-behavior: smooth`, außer bei reduzierter Bewegung) und berücksichtigen die
  Kopfleiste (`scroll-margin-top: calc(var(--nyr-header-height) + 16px)`).
- Kein eigener Mauszeiger.

### 6.10 Ebenen (z-index)

| Ebene | Wert |
|---|---|
| Inhalt | 0 |
| Kopfleiste | 10 |
| Dropdown, Sprachwahl, Kontomenü | 50 |
| Mobilmenü | 60 |
| Modal (Anmeldedialog, Löschbestätigung) | 100 |
| Toasts | 200 |
| Tooltip | 300 |
| Sprunglink „Zum Inhalt springen“ | 400 |

### 6.11 Pixel-Bilder

- Alle Pixel-Art mit `image-rendering: pixelated` und in ganzzahligen Vielfachen ihrer Kunstpixel angezeigt.
- Ausgeliefert in doppelter Darstellungsgröße (für hochauflösende Bildschirme), angezeigt in einfacher Größe
  über `width` und `height`.
- Rahmen um Pixel-Art-Karten: 1 px `--nyr-primary-a40` (wie im Launcher).
- Keine Unschärfe, kein Weichzeichnen, keine Skalierung um krumme Faktoren.

---

## 7. Komponenten

Alle Komponenten sind Server-Vorlagen (Teil-Views) plus CSS, bei Bedarf mit einem kleinen ES-Modul. Jede
Komponente hat alle Zustände: normal, Hover, gedrückt, `:focus-visible`, deaktiviert, ladend (wo sinnvoll),
Fehler (wo sinnvoll). Jede funktioniert ohne JavaScript, soweit das technisch geht; Abweichungen stehen bei der
Komponente.

### 7.0 Gemeinsame Mechanik: Ton, Variante, Größe

Wie im Launcher (`components.css`), als Datenattribute:

- **Ton** `data-tone`: `accent` (Standard), `neutral` (grau), `success`, `warning`, `danger`. Der Ton setzt die
  vier Variablen `--t`, `--t-light`, `--t-dark`, `--t-text`.
- **Variante** `data-variant`: `default` (Rahmen 1 px Ton 50 %, Unterkante 2 px `--t-dark`, Füllung Ton 19 %),
  `flat` (wie default, Füllung bleibt beim Hovern, nur die Unterkante wird hell), `3d` (Rahmen 2 px,
  Unterkante 4 px, harter Schatten, Lichtkante innen oben), `ghost` (rahmenlos, Text 75 % Weiß, Hover
  Weiß 10 %).
- **Größe** `data-size`: `xs` 36 px, `sm` 42 px, `md` 50 px, `lg` 58 px, `xl` 66 px Höhe;
  Innenabstand seitlich 20, 24, 32, 40, 48 px; Schrift 12, 13, 14, 16, 18 px.
- Hover: Füllung Ton 31 %, Rahmen `--t-light`, `filter: brightness(1.1)`, Inhalt `scale(1.05)`.
- Gedrückt: `translateY(1px)`. Deaktiviert: 50 % Deckkraft, `cursor: not-allowed`. Beschäftigt
  (`aria-busy="true"`): volle Deckkraft, `cursor: progress`, Spinner statt Icon.
- Mindestgröße für Touch-Ziele: 44 × 44 px auf Geräten mit grobem Zeiger (`@media (pointer: coarse)`):
  `xs` wird dort zu 44 px.

### 7.1 Button

- Als `<button>` für Aktionen, als `<a>` mit gleicher Optik für Navigation. Nie ein `<div>` mit Klick.
- Standard: `default`, `accent`, `sm`. Hauptknopf eines Bereichs: `3d`, `accent`, `lg` oder `xl`, mit Glow
  (nur an den in 6.6 genannten Stellen).
- Pro Bereich höchstens **ein** Hauptknopf. Der zweite Knopf ist `ghost` oder ein Textlink (Verbotsliste:
  zwei gleich starke Knöpfe nebeneinander).
- Icon links oder rechts (20 px, Solar bold), Abstand 8 px.
- Externe Links bekommen rechts das Icon für „extern“ (Pfeil aus dem Kasten) und `rel="noopener noreferrer"`.
  Sie öffnen im **selben Tab**, außer David entscheidet anders; der Hinweis „öffnet externe Seite“ steht als
  versteckter Text für Screenreader.
- Auf Breiten unter 640 px dürfen Hauptknöpfe die volle Breite einnehmen.

### 7.2 IconButton

Quadratisch, Standard `ghost`, Größe `xs`. Pflicht: `aria-label` und Tooltip mit demselben Text.
Einsatz: Menü öffnen, Schließen, Kopieren, Sprachwahl auf dem Handy, Nach oben.

### 7.3 Download-Knopf (SplitButton)

Das Gegenstück zum Launch-Knopf des Launchers.

- Hauptteil: Variante `3d`, Größe `xl`, Mindestbreite 320 px (auf dem Handy volle Breite). Inhalt zweizeilig:
  oben „DOWNLOAD“ in Silkscreen 700 (28 px), darunter in Monocraft 12 px eine echte Angabe, zum Beispiel
  „Version 1.0.0 für Windows“. Icon links: Download-Pfeil.
- Rechter Teil: angedockter Knopf gleicher Höhe mit Pfeil nach unten, öffnet ein Menü mit: „Alle Versionen“
  (Changelog), „Prüfsumme anzeigen“ (Sprung zur Prüfsumme auf `/download`), „Systemanforderungen“. Innere Ecken
  eckig, dazwischen Haarlinie `rgb(255 255 255 / 0.12)`, Abstand 2 px (wie `.nyr-split` im Launcher).
- Zustände:
  1. **Version vorhanden, Windows erkannt**: wie oben, Link direkt auf die Installer-Datei.
  2. **Version vorhanden, anderes System erkannt** (macOS, Linux, Handy): Hauptteil wird zu einem
     `default`-Knopf „FÜR WINDOWS LADEN“, darunter eine Zeile „Nyron Client gibt es derzeit nur für Windows
     10 und 11.“ Kein Versprechen für andere Systeme.
  3. **Keine Version veröffentlicht**: kein Download-Knopf. An seiner Stelle ein Hinweis im Stil eines
     `EmptyState` in klein: Titel „NOCH KEINE ÖFFENTLICHE VERSION“, Satz „Nyron Client ist in Entwicklung.
     Sobald die erste Version erscheint, kannst du sie hier laden.“ und, falls David einen bestätigten Kanal
     nennt, ein `ghost`-Link dorthin.
  4. **Datenquelle nicht erreichbar** (Abschnitt 13.2): Knopf führt auf `/download`, die Seite zeigt den
     Fehlerzustand.
- Betriebssystem-Erkennung nur als Verbesserung per JavaScript (User-Agent Client Hints, sonst User-Agent). Ohne
  JavaScript zeigt der Knopf Zustand 1 mit dem Zusatz „für Windows“; es wird nie falsch geraten, im Zweifel gilt
  Zustand 1 mit Systemhinweis.

### 7.4 Navigationskachel

Für die Hauptnavigation der Kopfleiste, abgeleitet von den Navigationsknöpfen des Launchers:

- Inaktiv: Text 56 % Weiß, ohne Rahmen; Hover: Text Weiß, `translateY(-2px)`, `brightness(1.1)`.
- Aktiv (aktuelle Seite, `aria-current="page"`): Rahmen 2 px, Unterkante 4 px, Füllung Akzent 25 %, Rahmen
  Akzent 56 %, obere Kante helle Stufe, untere Kante dunkle Stufe, Schatten `--nyr-shadow-tile`, Glanz
  `--nyr-sheen` mit 30 % Deckkraft, Glow.
- Höhe 42 px, Innenabstand seitlich 16 px, Schrift Stufe `nav`.

### 7.5 Karte

Nur dort, wo ein Inhalt eine abgeschlossene Einheit ist (ein Changelog-Eintrag in der Übersicht, ein
Bildschirmfoto mit Beschriftung, eine Pixel-Art-Karte). **Keine Karte um jedes Element, keine Karte in einer Karte.**

- `default`: Rahmen 1 px Ton 50 %, Unterkante 2 px Ton, Füllung Ton 19 %, ohne Unschärfe im Seitenfluss.
- `flat`: Füllung Ton 12 %.
- `3d`: Rahmen 2 px, Unterkante 4 px dunkel, Schatten `--nyr-shadow-3d-lg`, Lichtlinie 2 px oben.
- Klickbare Karte: ganze Karte ist ein Link (ein `<a>` um den Titel, Klickfläche per Pseudo-Element), Hover nur
  Unterkante hell und `brightness(1.1)`, kein Anheben.

### 7.6 Formularfelder

Feldoptik `nyr-field` aus dem Launcher: Rahmen 1 px Ton 50 %, Unterkante 2 px dunkel, Füllung Ton 19 %; Hover und
Fokus Füllung 31 %, Rahmen hell; Fehler schaltet den Ton auf `danger`.

- **Beschriftung** über dem Feld (Stufe `label`), nie nur Platzhalter. Pflichtfelder mit Zusatz „Pflichtfeld“ als
  Text (nicht nur Sternchen); optionale Felder mit „optional“.
- **Hinweis** unter dem Feld (Stufe `small`, `--nyr-text-2`), verbunden über `aria-describedby`.
- **Fehler** unter dem Feld: Icon plus Text in `--nyr-danger`, `aria-invalid="true"`, Fokus springt beim
  Absenden ohne Erfolg auf das erste fehlerhafte Feld, über dem Formular eine Fehlerzusammenfassung mit
  Sprunglinks (nicht als Toast, siehe 8.9).
- **Textfeld**: Höhe `md` (50 px). **Textbereich**: 8 Zeilen, nur senkrecht vergrößerbar, Zähler unten rechts
  „0 von 5000 Zeichen“ (`aria-live="polite"`, erst ab 80 % sichtbar).
- **Auswahl**: natives `<select>` mit eigener Optik und Pfeil-Icon; kein nachgebautes Dropdown.
- **Kontrollkästchen**: 20 × 20 px, eckig, Häkchen als Pixel-Icon, Beschriftung rechts klickbar.
- **Segmentwahl** (zum Beispiel Thema im Kontaktformular auf breiten Bildschirmen): Gruppe aus Optionsfeldern
  (`<fieldset>` mit `<legend>`), optisch wie der `SegmentedControl` des Launchers: dunkle Schiene, Auswahl mit
  Akzentfüllung und Unterkante.
- Autovervollständigung richtig setzen (`autocomplete="email"`, `"name"`, `"off"` nur wo nötig).
- Eingaben bleiben nach einem Fehler erhalten (der Server rendert sie zurück).

### 7.7 Badge und Tag

Pixel-Versalien, Varianten `soft` (Füllung Ton 15 %, Text helle Stufe) und `outline` (Rahmen 50 %, Füllung 19 %),
Größen 20, 24, 28 px.

Feste Badges der Website:

| Badge | Ton | Wo |
|---|---|---|
| AKTUELL | success | neueste Version im Changelog und auf `/download` |
| VORABVERSION | warning | Versionen, die als Vorabversion markiert sind |
| NEU, GEÄNDERT, BEHOBEN, ENTFERNT, SICHERHEIT | accent, neutral, success, neutral, danger | Abschnitte eines Changelog-Eintrags |
| ANGEMELDET | success | Kontoseite, aktuelle Sitzung |

### 7.8 Tabs

Für die Funktionsvorstellung (Abschnitt 12.3). Optik wie im Launcher: Tabs sind `ghost`-Buttons, der aktive ist
gerahmt (Rahmen Ton 50 %, Unterkante dunkel, Füllung Ton 25 %).

- Muster „Tabs“ der WAI-ARIA Authoring Practices: Pfeiltasten wechseln, `Home`/`Ende`, nur der aktive Tab
  ist in der Tab-Reihenfolge.
- Ohne JavaScript: alle Tab-Inhalte untereinander mit Überschrift, die Tab-Leiste wird zu Sprunglinks.
- Auf schmalen Bildschirmen scrollt die Tab-Leiste waagerecht, der aktive Tab wird sichtbar gehalten.

### 7.9 Akkordeon (FAQ)

- Natives `<details>`/`<summary>`. Frage in Stufe `h3`, Pfeil-Icon rechts dreht sich um 180 Grad (240 ms).
- Mehrere Fragen dürfen gleichzeitig offen sein.
- Jede Frage hat eine Sprungmarke (`/hilfe#xbox-profil`). Ruft man die Seite mit Sprungmarke auf, ist die
  Frage offen und im Blick (kleines Modul; ohne JavaScript steht das `open`-Attribut schon serverseitig, wenn
  die Marke als Abfrage übergeben wird, siehe 15.3).
- Neben jeder Frage ein IconButton „Link kopieren“ (Toast „Link kopiert“).

### 7.10 Modal

Für den Anmeldedialog (Abschnitt 19.6) und die Bestätigung beim Löschen des Kontos. Sonst nirgends.

- Natives `<dialog>` mit `showModal()`, Rückfall ohne JavaScript: eigene Seite unter derselben Adresse
  (`/konto/anmelden`).
- Hintergrund `--nyr-overlay` (Schwarz 70 %) mit 8 px Unschärfe.
- Panel: Glas, Rahmen 1 px Akzent 50 %, Unterkante 2 px Akzent, Kopfband mit Titel (Silkscreen 18 px), optionalem
  Untertitel, Schließen-Knopf rechts (`solar:close-circle-bold`).
- Breiten: `sm` 480 px, `md` 640 px, `lg` 880 px; auf dem Handy volle Breite, unten angedockt.
- Esc schließt. Klick daneben schließt nur, wenn auch das Drücken der Maustaste auf dem Hintergrund begann
  (wie im Launcher). Fokus kehrt zum auslösenden Element zurück.
- Seite dahinter scrollt nicht (`overflow: hidden` am `html`, ohne Layoutsprung durch den Scrollbalken:
  `scrollbar-gutter: stable`).

### 7.11 Dropdown-Menü

Für Kontomenü, Sprachwahl, Zusatzmenü des Download-Knopfs.

- Muster „Menu Button“ der WAI-ARIA Authoring Practices: Knopf mit `aria-expanded`, `aria-controls`; Pfeiltasten,
  Esc schließt und gibt den Fokus zurück; Klick außerhalb schließt.
- Optik Glas, Mindestbreite 220 px, Einträge 40 px hoch, Hover Akzent 15 %, aktueller Eintrag mit Häkchen.
- Einblenden `nyr-drop-in` (10 px von oben, 180 ms).
- Ohne JavaScript: das Menü ist eine Liste von Links unter `<details>`.

### 7.12 Tooltip

Nur für IconButtons und abgeschnittene Texte. Akzent-Glas, 400 ms Verzögerung, erscheint auch bei
Tastaturfokus, verschwindet mit Esc, nie auf Touch-Geräten als einziger Informationsweg.

### 7.13 Code- und Prüfsummenblock

- `--nyr-bg-2`, Rahmen 1 px `--nyr-border`, JetBrains Mono, waagerecht scrollbar statt Umbruch bei Befehlen;
  Prüfsummen brechen um (`overflow-wrap: anywhere`).
- IconButton „Kopieren“ oben rechts. Erfolg: Icon wechselt 2 s lang zum Häkchen und Toast „In die
  Zwischenablage kopiert“. Fehler (keine Berechtigung): Toast vom Typ Fehler „Kopieren nicht möglich. Markiere
  den Text und kopiere ihn von Hand.“
- Ohne JavaScript ist der Kopieren-Knopf ausgeblendet (per Klasse `js` am `html`), der Text bleibt markierbar.

### 7.14 Tabelle

Für Lizenzen und Systemanforderungen.

- Kopfzeile Stufe `label`, `--nyr-bg-2`, beim Scrollen der Seite fest (`position: sticky` unter der Kopfleiste).
- Zeilen getrennt durch `--nyr-hairline`, keine Zebrastreifen.
- Auf schmalen Bildschirmen scrollt die Tabelle in ihrem Rahmen waagerecht; ein Schatten am Rand zeigt, dass es
  weitergeht. Bei mehr als vier Spalten auf dem Handy: Darstellung als Liste (jede Zeile ein Block mit
  Beschriftungen).
- Echte `<th scope="col">`, Beschriftung über `<caption>`.

### 7.15 Leerzustand

Wie `EmptyState` im Launcher: großes weißes Icon (48 px, Solar bold), Titel in Silkscreen 700 (18 px), ein Satz
in Monocraft, optional eine Aktion. Zentriert im verfügbaren Raum, kein Rahmen.

### 7.16 Skeleton und Spinner

- Skeleton: Block in `--nyr-primary-a15`, Puls `nyr-skeleton-pulse` (2 s, Deckkraft 0,5 bis 0,8). Nur dort, wo
  per JavaScript nachgeladen wird (kommt auf dieser Website selten vor, meist rendert der Server fertig).
- Spinner: SVG aus „SVG Spinners“ (MIT), 20 px, `currentColor`, mit `aria-hidden`; der umgebende Knopf trägt
  `aria-busy`.

### 7.17 Hinweisbox

Für echte Hinweise und Warnungen (Windows-SmartScreen, Anmeldung nicht verfügbar, Wartung). Linker Rand 4 px
im Ton ist hier erlaubt (Verbotsliste erlaubt Linksränder für echte Hinweise). Icon links, Titel in Silkscreen,
Text in Monocraft. Töne `accent` (Info), `warning`, `danger`. Nie als Deko, nie mehr als eine pro Bildschirmhöhe.

### 7.18 Kopf-Avatar

Das 8 × 8 Pixel große Gesicht plus Hutebene aus der Skin-Textur des angemeldeten Kontos, serverseitig gerendert
(Abschnitt 19.8). Anzeige 32 px (Kopfleiste) und 96 px (Kontoseite), eckig, Rahmen 2 px Akzent 50 %,
`image-rendering: pixelated`. Ohne Skin: neutrale Silhouette (eigene Grafik, flach dunkel-violett, wie die
Silhouette des Launchers), nie ein Standard-Skin.

### 7.19 Inhaltsverzeichnis

Für Rechtstexte und lange Hilfe-Artikel. Ab 1100 px rechts neben dem Text, `position: sticky`; darunter als
aufklappbarer Block über dem Text. Aktiver Abschnitt hervorgehoben (Akzent, linke Kante 2 px), per
Intersection Observer; ohne JavaScript nur Liste.

### 7.20 Sprunglink und „Nach oben“

- „Zum Inhalt springen“ als erstes fokussierbares Element jeder Seite, sichtbar bei Fokus.
- „Nach oben“: IconButton unten rechts, erscheint erst nach zwei Bildschirmhöhen, hält Abstand zu den Toasts
  (die oben rechts sind) und zum Footer.

### 7.21 Komponenten-Galerie

- Route `/dev/komponenten`, nur erreichbar, wenn `app.env` = `dev` (sonst 404, Route gar nicht registriert).
- Zeigt jede Komponente in jedem Ton, jeder Variante, jeder Größe und jedem Zustand, alle Toast-Arten mit
  Knöpfen zum Auslösen (auch vier schnell hintereinander, um die Grenze von drei zu prüfen), alle Badges,
  Felder mit Fehlern, Tabellen, Leerzustände, Download-Knopf in allen vier Zuständen.
- Mit dieser Seite nimmt David das Design in Phase W0 ab.

---

## 8. Benachrichtigungen (Toasts) im Detail

Davids Vorgabe: Rückmeldungen erscheinen **nicht als Pop-up** (kein Dialog in der Bildschirmmitte, kein
`alert()`), sondern **oben rechts**, **höchstens drei gleichzeitig**. Kommt eine vierte, verschwindet die älteste.

### 8.1 Position und Größe

- Bereich fest oben rechts: Abstand oben = Höhe der Kopfleiste plus 16 px, rechts 24 px.
- Breite 360 px, höchstens `100vw - 32px`.
- Abstand zwischen Toasts 8 px.
- Reihenfolge: neue Meldung kommt unten an den Stapel; die älteste steht oben und geht als erste.
- Unter 640 px Breite: Abstand oben = Kopfleiste plus 8 px, links und rechts je 16 px, volle Breite.
- Toasts überdecken nie die Kopfleiste und nie das geöffnete Mobilmenü (Mobilmenü offen = neue Toasts warten,
  bis es zu ist, höchstens 2 s, danach erscheinen sie trotzdem).

### 8.2 Aussehen

Wie im Launcher (`.nyr-toast`):

- Glas: Rahmen 1 px Ton 50 %, Unterkante 2 px Ton, Hintergrund `color-mix(in srgb, var(--t) 20%, var(--nyr-glass-tint))`,
  Unschärfe 8 px, Schatten `0 12px 32px -12px rgb(0 0 0 / 0.7)`. Ohne Unschärfe-Unterstützung deckend.
- Innenabstand 12 px oben und unten, 20 px seitlich. Mindestbreite 300 px auf breiten Bildschirmen.
- Links Icon 20 px (Erfolg `solar:check-circle-bold`, Info `solar:info-circle-bold`, Warnung
  `solar:danger-triangle-bold`, Fehler `solar:close-circle-bold`), in der hellen Stufe des Tons.
- Titel in Silkscreen 14 px (versal), Beschreibung darunter in Monocraft 12 px, 80 % Deckkraft, normal
  geschrieben.
- Rechts Schließen-Knopf 24 × 24 px (`solar:close-circle-bold`, 16 px, Weiß 60 %, Hover Weiß), mit
  `aria-label` „Meldung schließen“.
- Optional **eine** Aktion als kleiner Knopf unter dem Text (zum Beispiel „Details kopieren“, „Erneut versuchen“).
- Unten im Toast eine 2 px hohe Zeitleiste im Ton, die abläuft (zeigt, wann die Meldung verschwindet). Bei
  reduzierter Bewegung keine laufende Leiste.

### 8.3 Arten und Dauer

| Art | Ton | Dauer | Rolle für Screenreader |
|---|---|---|---|
| Erfolg | success | 5 s | `role="status"` (höflich) |
| Info | accent | 5 s | `role="status"` |
| Warnung | warning | 7 s | `role="status"` |
| Fehler | danger | 9 s | `role="alert"` (sofort) |

Länger lesen: Bei Hover, bei Fokus im Toast und während der Tab unsichtbar ist, **pausiert** die Zeit und läuft
danach mit der Restzeit weiter. Toasts mit Aktion bleiben mindestens 9 s.

### 8.4 Stapelregel

- Höchstens drei sichtbar. Eine vierte Meldung schiebt die älteste hinaus (Ausblende-Animation 250 ms), dann
  fährt die neue herein.
- Gleiche Meldung (gleicher Titel und Text) innerhalb von 3 s: keine neue Kachel, sondern die bestehende startet
  ihre Zeit neu und blinkt nicht (kein Zähler „×2“).
- Mehr als drei Meldungen auf einmal (zum Beispiel drei Flash-Meldungen nach einer Weiterleitung plus eine neue)
  werden nicht gesammelt; es gilt immer: die drei neuesten.

### 8.5 Bewegung

- Herein: von rechts, `translateX(calc(100% + 32px))` nach 0, Deckkraft 0 nach 1, 400 ms,
  `cubic-bezier(0.22, 1.2, 0.36, 1)` (Keyframe wie `nyr-toast-in`).
- Hinaus: 250 ms, `ease-in`, Deckkraft auf 0 und leicht nach rechts (wie `nyr-toast-out`).
- Wischen nach rechts auf Touch-Geräten schließt (ab 80 px Weg).
- Reduzierte Bewegung: nur Deckkraft, 150 ms.

### 8.6 Herkunft der Meldungen

1. **Nach einer Formular-Aktion mit Weiterleitung** (Post/Redirect/Get, wie im Skill): Der Server legt die
   Meldung als Flash in der Session ab (Art, Übersetzungsschlüssel, Parameter, nie fertiges HTML). Die nächste
   Seite rendert sie **serverseitig** in den Toast-Bereich. Damit funktionieren Toasts auch ohne JavaScript:
   ohne JavaScript bleiben sie stehen und haben einen Schließen-Link, der eine `<details>`-Hülle schließt bzw.
   per Anker ausblendet (kein JavaScript nötig, Lösung im Code dokumentieren).
2. **Nach einer Aktion ohne Seitenwechsel** (Kopieren, Link kopieren): das Modul `toast.js` erzeugt die Kachel per
   `<template>` und `textContent`, nie per `innerHTML`.
3. **Nach einer Hintergrundanfrage** (falls später nötig): Antwort enthält Art und Übersetzungsschlüssel, nie
   fertigen Text aus Nutzereingaben ohne Escaping.

Die JavaScript-Schnittstelle (für alle Module gleich):

```js
toast.success(title, description?)
toast.info(title, description?)
toast.warning(title, description?)
toast.error(title, description?, action?)   // action = { label, onClick }
```

### 8.7 Barrierefreiheit

- Bereich `<section aria-label="Benachrichtigungen">` (englisch „Notifications“), immer im DOM, auch leer.
- Toasts stehlen nie den Fokus. Die Tastenkombination `F6` oder ein Sprunglink in der Kopfleiste ist **nicht**
  nötig; stattdessen erreicht man Toasts mit Aktion in der normalen Tab-Reihenfolge direkt nach der Kopfleiste.
- Screenreader lesen Titel und Beschreibung genau einmal vor.
- Farbe ist nie die einzige Unterscheidung: jedes Toast hat Icon und Wortlaut, der die Art klar macht.

### 8.8 Wo Toasts vorkommen (vollständige Liste für W1 und W2)

| Auslöser | Art | Titel (de) | Beschreibung (de) |
|---|---|---|---|
| Kopieren erfolgreich | Erfolg | In die Zwischenablage kopiert | (keine) |
| Kopieren nicht möglich | Fehler | Kopieren nicht möglich | Markiere den Text und kopiere ihn von Hand. |
| Link zu FAQ-Frage kopiert | Erfolg | Link kopiert | (keine) |
| Kontaktformular abgeschickt, Versand noch aus (W1) | Info | Noch nicht verschickt | Der Versand über das Formular wird gerade eingerichtet. Deine Eingaben sind noch da. Schreib uns bis dahin an contact@nyronclient.com. |
| Kontaktformular verschickt (ab W3) | Erfolg | Nachricht verschickt | Wir antworten an die angegebene Adresse. |
| Kontaktformular zu oft benutzt | Warnung | Bitte kurz warten | Du kannst in {minutes} Minuten wieder eine Nachricht schicken. |
| Anmeldung erfolgreich | Erfolg | Angemeldet | Willkommen, {name}. |
| Abgemeldet | Info | Abgemeldet | (keine) |
| Überall abgemeldet | Info | Überall abgemeldet | Alle anderen Sitzungen sind beendet. |
| Sitzung abgelaufen | Info | Sitzung abgelaufen | Melde dich erneut an, um weiterzumachen. |
| Datenexport erstellt | Erfolg | Export bereit | Die Datei wird heruntergeladen. |
| Konto gelöscht | Info | Konto gelöscht | Alle Daten zu deinem Konto sind entfernt. |
| Sprache gewechselt | (keiner) | | Der Wechsel ist selbsterklärend, kein Toast. |

Englische Fassungen in Anhang B. Weitere Toasts nur nach diesem Muster und mit Eintrag in dieser Tabelle in
`docs/DESIGN.md`.

### 8.9 Wo Toasts nicht hingehören

- **Feldfehler** im Formular: stehen am Feld und in der Zusammenfassung über dem Formular. Kein Toast.
  (Ein zusätzlicher Fehler-Toast „Bitte prüfe deine Eingaben“ ist nicht nötig und entfällt.)
- **Anmeldefehler** (kein Xbox-Profil, Spiel nicht gekauft usw.): eigene Ergebnisseite bzw. Bereich im
  Anmeldedialog mit Erklärung und Aktion (Abschnitt 19.9). Kein Toast, weil die Erklärung länger ist und nicht
  verschwinden darf.
- **Seitenfehler** (404, 500, Wartung): eigene Seiten (Abschnitt 17).
- **Zerstörende Aktionen** (Konto löschen): Bestätigung im Modal, Ergebnis danach als Toast.
- **Rechtlich nötige Hinweise**: nie als Toast.

---

## 9. Informationsarchitektur, Routen und Sprachen

### 9.1 Sprachen

- Zwei Sprachen: **Deutsch** (Hauptsprache, ohne Präfix) und **Englisch** (Präfix `/en`).
- Keine automatische Weiterleitung nach Browsersprache (würde Caching und Suchmaschinen stören). Stattdessen:
  Ist die bevorzugte Browsersprache Englisch und die Seite deutsch, erscheint einmal pro Sitzung eine schmale
  Leiste unter der Kopfleiste: „This page is also available in English.“ mit Link „Switch to English“ und
  Schließen-Knopf. Wird sie geschlossen oder benutzt, kommt sie nicht wieder (Merker in der Session, kein
  eigenes Cookie nötig; falls doch ein Cookie: nur notwendig, siehe Datenschutz).
- Sprachwahl in Kopfleiste und Footer. Sie führt auf **dieselbe Seite** in der anderen Sprache (Zuordnung
  der Routen über eine Tabelle, nicht über Textersetzung).
- Ein Sprachwechsel setzt ein Cookie `lang` (notwendig, ein Jahr, `SameSite=Lax`), damit Weiterleitungen nach
  der Anmeldung die richtige Sprache treffen. Kein Toast beim Wechsel.
- `<html lang="de">` bzw. `"en"`, `hreflang`-Verweise auf beide Fassungen plus `x-default` (Deutsch).
- Rechtstexte: Deutsch ist verbindlich. Die englische Fassung trägt oben den Satz
  „This is a translation. The German version is legally binding.“ mit Link zur deutschen Fassung.

### 9.2 Routen

Alle öffentlichen Seiten gibt es in beiden Sprachen. Methoden, Anmeldung und Berechtigung jeder Route stehen
im Router (wie im Skill verlangt); hier nur die Zuordnung.

| Seite | Deutsch | Englisch | Anmeldung | Phase |
|---|---|---|---|---|
| Startseite | `/` | `/en` | nein | W1 |
| Download | `/download` | `/en/download` | nein | W1 |
| Changelog | `/changelog` | `/en/changelog` | nein | W1 |
| Changelog-Eintrag | `/changelog/{version}` | `/en/changelog/{version}` | nein | W1 |
| Changelog-Feed | `/changelog.atom` | `/en/changelog.atom` | nein | W1 |
| Hilfe (FAQ, Übersicht) | `/hilfe` | `/en/help` | nein | W1 |
| Hilfe-Artikel | `/hilfe/{slug}` | `/en/help/{slug}` | nein | W1 |
| Anmeldefehler-Hilfe | `/hilfe/anmeldung/{code}` | `/en/help/sign-in/{code}` | nein | W1 |
| Kontakt | `/kontakt` | `/en/contact` | nein | W1 |
| Impressum | `/impressum` | `/en/imprint` | nein | W1 |
| Datenschutz | `/datenschutz` | `/en/privacy` | nein | W1 |
| Nutzungsbedingungen | `/nutzungsbedingungen` | `/en/terms` | nein | W1 |
| Lizenzen | `/lizenzen` | `/en/licenses` | nein | W1 |
| Anmelden (Seite, Rückfall für den Dialog) | `/konto/anmelden` | `/en/account/sign-in` | nein | W2 |
| Anmeldung starten (POST) | `/konto/anmelden/microsoft` | gleiche Route, Sprache aus Session | nein | W2 |
| Rückkehr von Microsoft | `/auth/microsoft/callback` | sprachneutral | nein | W2 |
| Anmeldefehler-Ergebnis | `/konto/anmelden/fehler` | `/en/account/sign-in/error` | nein | W2 |
| Mein Konto | `/konto` | `/en/account` | ja | W2 |
| Kopf-Avatar | `/konto/avatar/{hash}.png` | sprachneutral | ja | W2 |
| Abmelden (POST) | `/konto/abmelden` | sprachneutral | ja | W2 |
| Überall abmelden (POST) | `/konto/sitzungen/beenden` | sprachneutral | ja | W2 |
| Datenexport (POST) | `/konto/export` | sprachneutral | ja | W2 |
| Konto löschen (POST) | `/konto/loeschen` | sprachneutral | ja | W2 |
| Komponenten-Galerie | `/dev/komponenten` | nur Dev | nein | W0 |
| Sicherheitskontakt | `/.well-known/security.txt` | | nein | W1 |
| Sitemap, Robots | `/sitemap.xml`, `/robots.txt` | | nein | W1 |

Spätere Routen (Ticket-System, Abschnitt 20) werden erst in ihrer Phase angelegt.

### 9.3 Regeln für Adressen

- Kleinbuchstaben, Wörter mit Bindestrich, keine Umlaute in Adressen (`/loeschen`).
- Kein Schrägstrich am Ende; Aufrufe mit Schrägstrich leiten mit 301 auf die Fassung ohne um (Achtung auf die
  Lehre im Skill zu Ordner-Adressen auf Apache).
- Alte oder falsche Sprachpräfixe (`/de/...`) leiten mit 301 auf die deutsche Fassung ohne Präfix um.
- Seitentitel im Format „Seitenname | Nyron Client“, Startseite „Nyron Client: Launcher für Minecraft: Java
  Edition“ (endgültiger Text in Anhang B, Freigabe durch David).

---

## 10. Kopfleiste (Header)

### 10.1 Aufbau auf breiten Bildschirmen (ab 900 px)

Höhe `--nyr-header-height: 72px`, Inhalt auf Containerbreite.

Von links nach rechts:

1. **Logo und Wortmarke** (Link zur Startseite der aktuellen Sprache): Logo 36 × 36 px, daneben „NYRON CLIENT“
   in Silkscreen 700, 20 px, Laufweite 0,08 em, Textschatten wie im Launcher. Kein Zusatz („Beta“ o. ä.), außer
   David will ihn.
2. **Hauptnavigation** (Navigationskacheln, Abschnitt 7.4): Download, Changelog, Hilfe, Kontakt. Nicht mehr.
3. Freiraum.
4. **Sprachwahl**: `ghost`-Knopf mit Weltkugel-Icon und Kürzel „DE“ bzw. „EN“, öffnet Dropdown mit
   „Deutsch“ und „English“ (jeweils in der eigenen Sprache geschrieben, `lang`-Attribut am Eintrag).
5. **Konto** (ab W2): abgemeldet `default`-Knopf „ANMELDEN“ mit Icon `solar:login-3-bold`, öffnet den
   Anmeldedialog; angemeldet: Kopf-Avatar 32 px plus Spielername (Monocraft, höchstens 16 Zeichen, passt immer)
   plus Pfeil, öffnet Kontomenü: „Mein Konto“, Trennlinie, „Abmelden“ (Formular mit POST, sieht aus wie ein
   Menüeintrag). In W1 fehlt dieser Knopf ganz.
6. **Download** (Hauptknopf der Kopfleiste): `3d`, `accent`, `sm`, Icon Download-Pfeil, Text „DOWNLOAD“.
   Führt immer auf `/download` (nicht direkt auf die Datei, damit Hinweise zu SmartScreen gelesen werden).
   Kein Glow in der Kopfleiste.

### 10.2 Verhalten

- Fest oben (`position: sticky`). Oben auf der Seite: Hintergrund `--nyr-chrome` mit 0 % Deckkraft über dem Hero
  (Hero liegt darunter), Unterkante unsichtbar. Sobald 8 px gescrollt: Glas (Akzent 12 % über
  `--nyr-glass-tint`, 16 px Unschärfe), Unterkante 2 px `--nyr-primary-a25`. Übergang 180 ms.
  Umsetzung ohne Scroll-Ereignis-Schleife: ein Sentinel-Element plus Intersection Observer; ohne JavaScript
  immer im gescrollten Zustand.
- Keine automatisch ausblendende Kopfleiste.
- Aktive Seite: Kachel aktiv, `aria-current="page"`; bei Hilfe-Artikeln und Changelog-Einträgen ist der
  Bereich aktiv.

### 10.3 Schmale Bildschirme (unter 900 px)

- Höhe 64 px. Links Logo und Wortmarke (unter 380 px nur Logo plus „NYRON“). Rechts: Download-Knopf als
  IconButton mit Beschriftung für Screenreader, Konto-IconButton (Avatar bzw. Anmelde-Icon), Menü-Knopf
  (`solar:hamburger-menu-bold`).
- Menü-Knopf öffnet ein Panel, das von rechts hereinfährt (240 ms), volle Höhe unter der Kopfleiste, Glas.
  Inhalt: die vier Navigationspunkte als große Kacheln (Höhe 56 px), darunter Sprachwahl als Segmentwahl
  „DEUTSCH | ENGLISH“, darunter (ab W2) Konto-Einträge, ganz unten der Disclaimer klein.
- Panel ist ein Dialog: Fokus wandert hinein, Esc schließt, Hintergrund scrollt nicht.
- Ohne JavaScript: Menü-Knopf ist ein Link auf `#navigation` im Footer (dort stehen alle Links).

### 10.4 Ankündigungsleiste (optional)

- Nur für **echte** Ankündigungen, die David in `config.local.php` einträgt (Text de/en, optional Link, Ende-Datum).
  Ohne Eintrag gibt es die Leiste nicht.
- Über der Kopfleiste, Höhe 36 px, `--nyr-bg-2`, Text Monocraft 13 px, Link in Akzent, Schließen-Knopf
  (Merker in der Session).
- Nie mit Countdown, nie mit „nur noch X Tage“, nie mit Event-Badge.

---

## 11. Fußbereich (Footer)

Davids Wunsch: ein gut gestalteter Footer, in dem **alle Links** stehen, auch die externen.

### 11.1 Aufbau auf breiten Bildschirmen

Obere Kante 2 px `--nyr-primary-a20`, Hintergrund `--nyr-bg-0`, oben 64 px Innenabstand.

**Zeile 1: Marke und Spalten** (Raster 12 Spalten):

- Links (4 Spalten): Logo 48 px, Wortmarke, darunter ein Satz in Monocraft `small`, `--nyr-text-2`, der sagt, was
  Nyron ist (Entwurf in Anhang B, Freigabe durch David). Darunter die Sprachwahl als Segmentwahl.
- Rechts (8 Spalten) vier Linkspalten, Titel in Stufe `label` mit `--nyr-text-3`, Links in Monocraft `small`,
  `--nyr-text-2`, Hover `--nyr-text-1` mit Unterstreichung. Abstand zwischen Links 12 px, Klickfläche mindestens
  32 px hoch.

| Spalte | Links |
|---|---|
| **Launcher** | Download · Changelog · Systemanforderungen (Sprung auf `/download#systemanforderungen`) · Prüfsumme (Sprung auf `/download#pruefsumme`) |
| **Hilfe** | Hilfe und FAQ · Anmeldeprobleme (`/hilfe#anmeldung`) · Kontakt · Sicherheitslücke melden (Sprung auf `/kontakt#sicherheit`, Abschnitt 16.6) |
| **Community** (extern) | nur bestätigte Kanäle aus `config` (zum Beispiel GitHub, Discord, YouTube, X, TikTok, Instagram), je mit Marken-Icon nur, wenn dessen Richtlinien es erlauben, sonst Text; jeder mit Extern-Icon. Ohne bestätigte Kanäle entfällt die Spalte und die anderen rücken auf |
| **Rechtliches** | Impressum · Datenschutz · Nutzungsbedingungen · Lizenzen |

(Die Punkte in dieser Tabelle trennen nur Einträge im Prompt; im Footer steht jeder Link in einer eigenen Zeile.)

Ab W2 bekommt die Spalte „Hilfe“ den Eintrag „Mein Konto“ bzw. „Anmelden“.

**Zeile 2: Wortmarke groß**

Die Wortmarke „NYRON“ in Silkscreen 700, so breit wie der Container (`font-size` per `clamp`, etwa 18vw, höchstens
220 px), Farbe `--nyr-primary-a15`, darüber eine 1-px-Pixelkante in `--nyr-primary-a40`. Rein dekorativ:
`aria-hidden="true"`. Keine Animation (die Referenz baut ihre Wortmarke animiert auf; das entfällt hier, siehe
Verbotsliste).

**Zeile 3: Grundzeile** (Haarlinie darüber, 24 px Innenabstand):

- Links: „© {Jahr} Clear-Media UG (haftungsbeschränkt)“. Das Jahr setzt der Server (aktuelles Jahr, Zeitzone
  Europe/Berlin), nie fest im Code.
- Mitte: der Mojang-Disclaimer in Stufe `small`, `--nyr-text-3` (Kontrast prüfen; bei Bedarf `--nyr-text-2`).
- Rechts: „Nach oben“-Link mit Pfeil-Icon.
- Keine Aneinanderreihung mit Mittelpunkten.

### 11.2 Schmale Bildschirme

- Marke oben, dann die Linkspalten als zwei Spalten nebeneinander (ab 375 px passt das), Community und
  Rechtliches darunter.
- Keine Akkordeons im Footer: alle Links sind sofort sichtbar (Davids Wunsch „alle Links“).
- Wortmarke groß bleibt, kleiner skaliert.
- Grundzeile untereinander: Copyright, Disclaimer, Nach oben.

### 11.3 Regeln

- `<footer>` mit `<nav aria-label="Fußbereich">`, Spaltentitel als Überschriften (`h2` visuell klein).
- Jeder externe Link mit Extern-Icon und Screenreader-Text, `rel="noopener noreferrer"`.
- Keine Formulare im Footer (kein Newsletter, Begründung in Abschnitt 21, Punkt U20).
- Der Footer ist auf allen Seiten gleich, auch auf Fehlerseiten (dort ohne Konto-Link).

---

## 12. Startseite

Reihenfolge der Abschnitte (orientiert an der Referenz, angepasst an das, was es bei Nyron wirklich gibt):

1. Hero
2. Funktionen mit echten Bildschirmfotos (Tabs)
3. Der Launcher im Detail (Schritte mit Bildschirmfotos)
4. Sicherheit und Datenschutz im Launcher
5. Letzte Version (nur wenn es eine gibt)
6. Häufige Fragen (Auswahl)
7. Hilfe und Community
8. Abschluss: Download

### 12.1 Hero

- Höhe: mindestens 640 px, höchstens `100svh - 72px`, damit der nächste Abschnitt anschneidet (kein
  bildschirmfüllender Hero, der Inhalt versteckt).
- Hintergrund: Retro-Gitter (6.8) über `--nyr-base`, dahinter auf breiten Bildschirmen ein Pixel-Art-Motiv
  (Abschnitt 23.3, Motiv H1), stark abgedunkelt (Helligkeit 55 %, wie das Willkommensbild im Launcher), plus
  Abdunklung nach links für den Text.
- Links (7 von 12 Spalten):
  - Überschrift Stufe `display`, zwei Zeilen, **zweite Zeile in Akzentfarbe** (wie die Headline des
    Willkommen-Bildschirms im Launcher). Text aus Anhang B, Freigabe David.
  - Unterzeile Stufe `body-lg`, `--nyr-text-2`, höchstens zwei Sätze, nur Fakten.
  - Download-Knopf (7.3) mit Glow.
  - Darunter ein Textlink in `--nyr-text-2`: „Systemanforderungen und Prüfsumme“ (auf `/download`).
  - Darunter **eine** Zeile mit echten Eckdaten in Monocraft `small` (zum Beispiel „Windows 10 und 11 (x64)“,
    „Ohne Administratorrechte“, „Anmeldung mit Microsoft“), als kurze Liste mit Pixel-Häkchen-Icons, nur
    freigegebene Fakten (22.4).
- Rechts (5 von 12 Spalten): ein echtes Bildschirmfoto der Spielen-Seite des Launchers im Launcherrahmen
  (Abschnitt 23.4), leicht angeschnitten, oder, solange es kein freigegebenes Bildschirmfoto gibt, Pixel-Art-Motiv
  H1 als Bild. Kein nachgebauter Launcher.
- Eingangsanimation wie in 6.7.
- Unter 900 px: Text oben, Bild darunter in voller Breite, Gitter nur Boden.

### 12.2 Saisonmotiv

Wie im Launcher: Vom 1. Dezember bis 6. Januar zeigt der Hero das Feiertagsmotiv (aus
`apps/launcher/src/assets/art/holiday-strip.png` bzw. einer Website-Fassung), sonst das Willkommensmotiv. Die
Umschaltung macht der Server nach Datum (Zeitzone Europe/Berlin). Kein Schneefall auf der Website.

### 12.3 Funktionen mit echten Bildschirmfotos

- Überschrift `h2` in zwei Zeilen, zweite Zeile Akzent (dasselbe Muster wie der Hero, nicht öfter als in diesem
  und dem Abschlussabschnitt verwenden).
- Darunter eine Tab-Leiste (7.8) mit den freigegebenen Funktionen, zum Beispiel: „Konten“, „Profile“,
  „Inhalte“, „Spielermodell“, „Darstellung“. Welche, entscheidet David anhand der Funktionsliste (22.4).
- Pro Tab: ein Satz Beschreibung (zentriert über dem Bild, `--nyr-text-2`) und ein großes Bildschirmfoto im
  Launcherrahmen (Breite bis 1040 px). Das Bild hat `width`/`height`, lädt verzögert (außer dem ersten Tab),
  Alternativtext beschreibt die Ansicht.
- Kein Bildwechsel per Autoplay.

### 12.4 Der Launcher im Detail

Muster der Referenz „links Liste, rechts Bild“, mit echten Inhalten:

- Links eine Liste von vier bis sechs Punkten (Titel in Silkscreen 16 px, ein bis zwei Sätze in Monocraft). Der
  aktive Punkt hat links eine 2-px-Akzentkante und `--nyr-bg-2` (wie aktive Einträge in Listen des Launchers).
- Rechts ein festes (sticky) Bildschirmfoto, das zum aktiven Punkt passt.
- Bedienung: Klick oder Tastatur wählt den Punkt; auf breiten Bildschirmen wechselt der Punkt zusätzlich beim
  Scrollen (Intersection Observer), ohne dass die Seite „festhängt“ (kein Scroll-Kapern, keine
  Mindestscrollstrecke).
- Unter 900 px: jedes Bild direkt unter seinem Punkt, keine Sticky-Mechanik.
- Inhaltsvorschläge (nur nach Freigabe): „Jede Version für sich“ (Profile mit eigenem Ordner), „Inhalte mit
  einem Klick“ (Modrinth und CurseForge, Abhängigkeiten), „Mehrere Konten“ (schneller Wechsel),
  „Deine Farbe“ (Akzent und Ecken einstellbar, siehe 12.6).

### 12.5 Sicherheit und Datenschutz im Launcher

Ein eigener Abschnitt, weil das ein echter Unterschied ist und sich belegen lässt (Quelle: `PROJECT_BRIEF` 3.5,
3.6, 11, ADR 0010).

- Kein Kartenraster. Gestaltung als zweispaltige Liste mit Pixel-Icons in der Akzentfarbe links, jeweils Titel und
  ein Satz, darunter ein Link „Wie das genau funktioniert“ auf einen Hilfe-Artikel.
- Inhalte (nur nach Freigabe, alle belegt):
  - Anmeldung direkt bei Microsoft, dein Passwort sieht Nyron nie.
  - Anmeldedaten verschlüsselt mit Windows (DPAPI) und nur für deinen Windows-Benutzer lesbar.
  - Spieldateien kommen nur von Mojang.
  - Keine Telemetrie, keine Werbung im Launcher.

### 12.6 Akzent-Vorschau (optional, ENTSCHEIDUNG DAVID)

Ein echter, kleiner Baustein statt eines nachgebauten Launchers: Im Punkt „Deine Farbe“ (12.4) steht eine Reihe
aus den 16 Akzent-Voreinstellungen des Launchers (`accent.ts`, keine blauen Töne) als eckige Farbfelder
(Optionsfelder mit Namen für Screenreader). Eine Auswahl setzt `--nyr-primary` **nur für diesen Abschnitt**
(nicht für die ganze Website). Weil alle Tokens aus dem Akzent abgeleitet sind, färben sich die Bausteine des
Abschnitts sofort um: der Rahmen um das Bildschirmfoto, ein Muster-Knopf, ein Muster-Feld und ein Muster-Toast.
Das Bildschirmfoto selbst bleibt unverändert (kein CSS-Filter, der eine falsche Launcher-Ansicht vortäuschen würde).
Hinweis darunter: „So stellst du es im Launcher unter Einstellungen → Darstellung ein.“
Empfehlung: einbauen, weil es zeigt, wie der Launcher funktioniert, ohne Daten zu erfinden. Ohne JavaScript ist
der Baustein ausgeblendet. Die Auswahl wird nicht gespeichert.

### 12.7 Letzte Version

- Nur sichtbar, wenn es eine veröffentlichte Version gibt.
- Zeigt: Versionsnummer, Datum, Badge AKTUELL, die ersten drei Punkte der Versionshinweise, Link „Alle Änderungen“
  (auf den Changelog-Eintrag) und Link „Changelog“.
- Gestaltung: eine Karte `flat`, links Versionsnummer groß in Silkscreen, rechts die Punkte.

### 12.8 Häufige Fragen (Auswahl)

- Fünf bis sieben Fragen aus der Hilfe (15.2) als Akkordeon, zwei Spalten ab 1100 px (links Überschrift und Satz
  „Weitere Antworten findest du in der Hilfe.“ mit Link, rechts das Akkordeon).
- Gleiche Daten wie auf `/hilfe`, nicht doppelt gepflegt.

### 12.9 Hilfe und Community

- Zwei Wege nebeneinander, nicht als gleiche Karten mit Icon-Kästchen, sondern als zwei breite Zeilen mit Titel,
  Satz und Knopf:
  1. „Hilfe und Kontakt“: Link zur Hilfe, zweiter Link Kontakt.
  2. Ein bestätigter Community-Kanal (zum Beispiel Discord), nur wenn David einen bestätigt. Sonst entfällt
     die Zeile, und Zeile 1 steht allein.
- Ab Phase W4 (Ticket-System) kommt „Problem melden“ dazu.

### 12.10 Abschluss: Download

- Retro-Gitter als Hintergrund (Decke und Boden), mittig: Überschrift `h2` in zwei Zeilen (zweite Akzent), ein Satz,
  Download-Knopf (7.3) mit Glow, darunter Textlink „Systemanforderungen“.
- Keine Zahlen („in drei Minuten spielen“), außer David belegt sie.

---

## 13. Download

### 13.1 Ziel der Seite

Wer hier landet, soll in einer Minute wissen: Gibt es eine Version, läuft sie auf meinem Rechner, ist die Datei
echt, was passiert bei der Installation, und was tue ich, wenn Windows warnt.

### 13.2 Datenquelle für Versionen

Alle Versionsangaben (Download-Knopf überall, Download-Seite, Changelog, Startseite) kommen aus **einer** Quelle:
einem Versionsverzeichnis, das der Server liest, prüft und zwischenspeichert. Es gibt zwei Wege, **ENTSCHEIDUNG
DAVID** (Empfehlung: Weg B jetzt, Weg A später zusätzlich, sobald das Repository öffentlich ist).

**Weg A: GitHub Releases** (nur bei öffentlichem Repository)

- Ein Cron-Job (im Panel, wie im Skill beschrieben) fragt alle 15 Minuten die GitHub-API nach Releases des
  Repositorys ab, mit `ETag`, speichert das Ergebnis in der Datenbank.
- Prüfsummen kommen aus einer Datei `SHA256SUMS.txt`, die jedem Release beiliegt, oder aus dem Feld, das die
  GitHub-API für Release-Dateien liefert (vor Nutzung in der aktuellen API-Doku prüfen, Ergebnis in
  `docs/integrations/github-releases.md`).
- Versionshinweise kommen aus dem Release-Text (Markdown, Abschnitt 14.4).
- Fällt GitHub aus, bleibt der letzte gespeicherte Stand gültig.

**Weg B: Versionsdatei von David**

- David lädt pro Version eine Datei `releases.json` per FTP in `storage/releases/` hoch (außerhalb von `public/`)
  und die Installer-Datei in den Download-Ordner (Abschnitt 13.3).
- Der Server prüft die Datei gegen ein Schema (unten), lehnt sie bei Fehlern ab und zeigt den Fehler in der
  Setup-Prüfung (nicht Besuchern).
- Ein kleines lokales Werkzeug `tools/release-entry.mjs` (läuft auf Davids PC mit Node, wie der Launcher) erzeugt
  den Eintrag: liest die Installer-Datei, berechnet Größe und SHA-256, fragt Version und Kanal ab, liest die
  Versionshinweise aus einer Markdown-Datei, schreibt die fertige `releases.json`. So tippt David keine Hashes ab.

Schema (Version 1):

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
      "notes": { "de": "Markdown", "en": "Markdown" },
      "files": [
        {
          "platform": "windows-x86_64",
          "kind": "nsis-installer",
          "file_name": "nyron-client-1.0.0-setup.exe",
          "url": "https://nyronclient.com/downloads/nyron-client-1.0.0-setup.exe",
          "size_bytes": 0,
          "sha256": "64 Hexzeichen",
          "updater_signature": null
        }
      ]
    }
  ]
}
```

(Die Werte im Beispiel zeigen nur das Format. In `releases.json` stehen nur echte Daten.)

Regeln:

- `version` nach SemVer, eindeutig. `channel` ist `stable` oder `prerelease`. Vorabversionen erscheinen nur im
  Changelog und auf `/download` unter „Vorabversionen“, nie im Hauptknopf.
- `url` zeigt nur auf `https://nyronclient.com/downloads/...` oder (Weg A) auf `https://github.com/<Repo>/releases/download/...`.
  Andere Hosts lehnt die Prüfung ab.
- `updater_signature` ist für den späteren Auto-Updater (Abschnitt 21, U9) und bleibt bis dahin `null`.
- Fehlt die Datei oder ist sie leer: Zustand „Noch keine öffentliche Version“ (7.3, Zustand 3).
- Ist sie fehlerhaft: Besucher sehen den letzten gültigen Stand oder, falls keiner existiert, Zustand 3.
  Der Fehler steht im Log mit Referenz-ID.

### 13.3 Auslieferung der Installer-Dateien

- Weg B: Ordner `public/downloads/`. Dort liegen nur `.exe`-Dateien von Nyron. Die Root-`.htaccess` des Skills
  darf in diesem Ordner nichts ausführen; zusätzlich für diesen Ordner: Typ `application/octet-stream`,
  `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, langes Caching mit Versionsnummer im
  Dateinamen (eine Datei wird nie ersetzt, nur eine neue hinzugefügt).
- Dateinamen-Schema: `nyron-client-<version>-setup.exe` (Kleinbuchstaben).
- Download zählen: **nein**. Keine Downloadzähler, keine Weiterleitung über ein Zählskript (Datensparsamkeit,
  keine erfundenen oder halbgaren Zahlen).

### 13.4 Aufbau der Seite

1. **Kopf**: `h1` „Download“, ein Satz Einleitung.
2. **Download-Bereich**: Download-Knopf (7.3) groß, daneben bzw. darunter eine Definitionsliste mit echten Werten:
   Version, Datum (lokalisiert: „15. Januar 2027“ bzw. „January 15, 2027“), Dateigröße (MB mit einer
   Nachkommastelle), System „Windows 10 (22H2) und Windows 11, 64 Bit“, Art „Installer, Installation pro
   Benutzer“.
3. **Prüfsumme** (`id="pruefsumme"`): Prüfsummenblock (7.13) mit SHA-256, darunter eine Kurzanleitung mit Befehl
   zum Kopieren:
   ```powershell
   Get-FileHash .\nyron-client-1.0.0-setup.exe -Algorithm SHA256
   ```
   (Dateiname kommt aus den Versionsdaten.) Satz dazu: Stimmt der angezeigte Wert nicht mit dem auf dieser Seite
   überein, die Datei nicht ausführen und uns schreiben.
4. **Windows-Warnung** (nur solange `signed` = `false`): Hinweisbox (7.17) im Ton `warning`: Der Installer ist
   noch nicht mit einem Code-Signatur-Zertifikat signiert, deshalb kann Windows SmartScreen beim ersten Start
   warnen. Erklärung, was SmartScreen ist, und die genauen Schritte („Weitere Informationen“, dann „Trotzdem
   ausführen“), mit dem Hinweis, das nur zu tun, wenn die Prüfsumme stimmt. Echte Bildschirmfotos der Warnung
   nur, wenn David sie liefert. Ist `signed` = `true`, entfällt die Box und es erscheint stattdessen der Name des
   Signaturinhabers (aus den Versionsdaten, Feld wird dann ergänzt).
5. **Installation** (`id="installation"`): echte Schritte mit Nummern (hier sind Nummern erlaubt, weil es eine
   Reihenfolge ist):
   1. Installer starten (keine Administratorrechte nötig).
   2. Fehlt auf dem Rechner die WebView2-Laufzeit (vor allem bei älteren Windows-10-Installationen), lädt der
      Installer sie selbst herunter (Einstellung `webviewInstallMode: downloadBootstrapper` im Launcher;
      vor dem Veröffentlichen mit David bestätigen).
   3. Nyron Client starten und mit Microsoft anmelden.
   4. Profil anlegen und spielen.
   Die Texte prüft David gegen den echten Installer. Bildschirmfotos nur echte.
6. **Systemanforderungen** (`id="systemanforderungen"`): Tabelle (7.14) mit nur belegten Zeilen:
   Betriebssystem, Architektur, Konto (Microsoft-Konto mit Minecraft: Java Edition), Internet (für Anmeldung und
   Downloads), WebView2 (wird bei Bedarf installiert), Administratorrechte (nicht nötig). Keine Angaben zu
   Arbeitsspeicher, Prozessor oder Speicherplatz, solange David keine gemessenen Werte freigibt.
7. **Wo Nyron Daten ablegt**: Datenordner `%APPDATA%\NyronClient` (Quelle: `crates/nyron-core/src/paths.rs`),
   mit Befehl zum Öffnen (`explorer %APPDATA%\NyronClient`) im Codeblock. Satz: Anmeldedaten liegen dort nur
   verschlüsselt.
8. **Deinstallieren**: über Windows-Einstellungen → Apps. Ob der Datenordner dabei bleibt, prüft David am echten
   Deinstaller; der Text sagt dann genau, was bleibt und wie man es entfernt.
9. **Vorabversionen** (nur wenn es welche gibt): Liste mit Badge VORABVERSION, Hinweis, dass sie Fehler enthalten
   können.
10. **Andere Systeme**: ein Satz, dass es derzeit nur Windows gibt. Kein Datum, kein Versprechen.

### 13.5 Zustand ohne Version

Die Seite zeigt Kopf, den Leerzustand (7.3, Zustand 3), die Systemanforderungen (damit man weiß, worauf es
hinausläuft) und die Hilfe-Verweise. Prüfsumme, Installation und Warnung entfallen.

---

## 14. Changelog

### 14.1 Zweck

Versionshistorie des Launchers. Ersetzt den Blog der Referenz: Nyron schreibt keine News, aber jede Version
bekommt nachvollziehbare Hinweise.

### 14.2 Übersicht `/changelog`

- `h1` „Changelog“, ein Satz.
- Liste aller Versionen, neueste zuerst, je Eintrag: Versionsnummer (Silkscreen 24 px), Datum, Badges (AKTUELL,
  VORABVERSION), die Abschnittsüberschriften mit Anzahl („3 neu, 5 behoben“ nur als Badges, keine Mittelpunkt-Kette),
  Link „Details“.
- Seitenweise je 20 Einträge, Links „Neuere“ und „Ältere“ (echte Links, keine Endlos-Liste).
- Leerzustand, solange es keine Version gibt: „Noch keine Versionen. Der Changelog beginnt mit der ersten
  öffentlichen Version.“
- Link zum Feed (14.5) mit Feed-Icon.

### 14.3 Eintrag `/changelog/{version}`

- `h1` „Version 1.0.0“, Datum, Badges, Download-Knopf für genau diese Version (nur Windows-Datei, mit Prüfsumme),
  bei älteren Versionen ein Hinweis „Es gibt eine neuere Version“ mit Link.
- Versionshinweise gerendert aus Markdown.
- Navigation „Vorherige Version“ und „Nächste Version“.

### 14.4 Markdown

- Erlaubter Umfang: Überschriften `##` und `###`, Absätze, Listen, Fett, Kursiv, Code im Text, Codeblöcke, Links
  (nur `https`), keine Bilder, kein HTML.
- Überschriften `## Neu`, `## Geändert`, `## Behoben`, `## Entfernt`, `## Sicherheit` (englisch `## New`,
  `## Changed`, `## Fixed`, `## Removed`, `## Security`) werden zu Abschnitten mit dem passenden Badge.
- Umsetzung: eine kleine, permissiv lizenzierte Markdown-Bibliothek im vorab gebauten `vendor/` oder ein eigener
  Parser für genau diesen Umfang. Ausgabe wird in jedem Fall nach dem Rendern bereinigt (Allowlist von Tags und
  Attributen), wie der Skill es für fremde Inhalte verlangt. Entscheidung und Begründung in
  `docs/decisions/`.

### 14.5 Feed

- Atom-Feed je Sprache mit den letzten 20 Versionen (Titel, Datum, Link, Zusammenfassung als Text).
- `<link rel="alternate" type="application/atom+xml">` im Kopf der Changelog-Seiten.

---

## 15. Hilfe und FAQ

### 15.1 Aufbau `/hilfe`

- `h1` „Hilfe“, ein Satz.
- **Suche** (oben, ab 10 Artikeln): Suchfeld mit Lupe, Taste `/` fokussiert es (Hinweis im Feld rechts als
  Tastenkappe „/“). Suche läuft serverseitig über Titel, Fragen und Antworten (einfache Volltextsuche, Ergebnisliste
  mit Hervorhebung des Treffers durch `<mark>`, Escaping beachten). Ohne JavaScript ein normales Formular mit GET.
  Kein Treffer: Leerzustand mit Link zum Kontakt.
- **Themen** als Sprungleiste: Installation, Anmeldung, Profile und Spielstart, Mods und Inhalte, Konto auf der
  Website, Datenschutz und Sicherheit.
- **FAQ** je Thema als Akkordeon (7.9).
- **Artikel** für längere Anleitungen (eigene Seiten `/hilfe/{slug}`), je Thema als Liste von Links.
- Am Ende: „Nicht gefunden, was du suchst?“ mit Link zum Kontakt (ab W4 zusätzlich „Problem melden“).

### 15.2 Inhalte (nur echte, Freigabe durch David)

Fragenentwürfe in Anhang B. Pflichtthemen:

- Was ist Nyron Client?
- Auf welchen Systemen läuft Nyron? (Windows 10 und 11, 64 Bit; andere Systeme derzeit nicht)
- Brauche ich ein Minecraft-Konto? (ja, Microsoft-Konto mit Minecraft: Java Edition; kein Offline-Modus)
- Sieht Nyron mein Passwort? (nein, Anmeldung direkt bei Microsoft)
- Wo speichert Nyron meine Anmeldung? (verschlüsselt mit Windows, nur für deinen Windows-Benutzer)
- Warum warnt Windows beim Installieren? (SmartScreen, unsigniert, solange `signed` = false)
- Wie prüfe ich, ob die Datei echt ist? (Prüfsumme)
- Woher kommen die Spieldateien? (nur von Mojang)
- Woher kommen Mods? (Modrinth und CurseForge; Downloads, die Autoren für Drittprogramme gesperrt haben, lädt
  Nyron nicht)
- Sammelt Nyron Daten über mich? (keine Telemetrie)
- Ist Nyron kostenlos? (nur nach ENTSCHEIDUNG DAVID)
- Ist der Quellcode offen? (nur wenn das Repository öffentlich ist)
- Wie deinstalliere ich Nyron?
- Wie melde ich einen Fehler? (Kontakt; ab W4 Ticket)

### 15.3 Sprungmarken und Aufruf von außen

- Jede FAQ-Frage hat eine feste Sprungmarke (Slug aus dem deutschen Titel, in Englisch eigener Slug, Zuordnung
  in der Inhaltsdatei, damit Links stabil bleiben, auch wenn sich der Titel ändert).
- Aufruf mit `?frage={slug}` setzt serverseitig `open` an der Frage und springt per Marke dorthin (funktioniert
  auch ohne JavaScript).

### 15.4 Hilfe zu Anmeldefehlern

Für jeden Fehlercode der Anmeldung (Anhang C) gibt es eine Seite `/hilfe/anmeldung/{code}` (Code in Kleinbuchstaben
mit Bindestrichen, zum Beispiel `xbox-no-profile`):

- Titel (was passiert ist), Erklärung (warum), Lösung in Schritten, offizielle Links (Xbox-Profil anlegen,
  Microsoft-Familie, minecraft.net), alle Links vor Veröffentlichung geprüft.
- Diese Seiten dienen zwei Zwecken: als Ziel für die Fehleranzeige der Website-Anmeldung (19.9) und später
  als Ziel für Links aus dem Launcher (der Launcher zeigt bei einem Fehler „Mehr Hilfe“, Änderung am Launcher ist
  ein eigenes Thema im Launcher-Repo und nicht Teil dieses Auftrags).
- Texte aus `apps/launcher/src/i18n/*/auth.json` übernehmen (dort `errors.*`), für das Web ausführlicher.

### 15.5 Inhaltsablage

- FAQ und Artikel liegen als Inhaltsdateien im Projekt (zum Beispiel `content/help/de/*.md` mit Kopfdaten
  für Slug, Thema, Reihenfolge, Stand), nicht in der Datenbank. Gerendert mit demselben Markdown-Umfang wie der
  Changelog plus Bilder aus `public/assets/help/` (nur eigene Bilder, mit `width`/`height`).
- Jede Seite zeigt unten „Stand: {Datum}“ aus den Kopfdaten.

---

## 16. Kontakt

### 16.1 Ziel

Ein echtes Kontaktformular, das in Phase W1 vollständig gestaltet ist und Eingaben prüft, aber noch nicht
verschickt (Davids Vorgabe „erstmal nur visuell“). Der Versand kommt in Phase W3 per Schalter dazu, ohne dass
sich am Aussehen etwas ändert.

### 16.2 Aufbau

Zwei Spalten ab 900 px. **Kein Rahmen um das Formular** (Verbotsliste: umrahmtes Kontaktformular). Das Formular
steht direkt auf der Seitenfläche; nur die Felder tragen ihre Feldoptik.

- **Links (5 Spalten)**: `h1` „Kontakt“, ein Satz, wofür das Formular da ist. Darunter direkt die E-Mail-Adresse
  als Link (`mailto:`) mit Kopieren-Knopf. Darunter das Impressum in Kurzform (Firma, Anschrift) als `<address>`,
  ohne zusätzliche Fülltexte („antwortet meist innerhalb von 24 Stunden“ und Ähnliches nur, wenn David das
  wirklich zusagt).
  Ab W2: Ist man angemeldet, steht hier „Angemeldet als {name}“ mit Avatar; das hilft bei Kontofragen.
- **Rechts (7 Spalten)**: das Formular.

### 16.3 Felder

| Feld | Typ | Pflicht | Regeln |
|---|---|---|---|
| Thema | Segmentwahl (breit) bzw. Auswahl (schmal) | ja | Werte: Frage zum Launcher, Fehler melden, Konto und Anmeldung, Datenschutz, Rechtliches, Presse, Sonstiges |
| Name | Text | nein | höchstens 80 Zeichen, `autocomplete="name"` |
| E-Mail-Adresse | E-Mail | ja | Prüfung wie im Skill, höchstens 254 Zeichen, Hinweis „Nur für die Antwort.“ |
| Minecraft-Name | Text | nein | nur sichtbar bei Thema „Fehler melden“ und „Konto und Anmeldung“, Format `^[A-Za-z0-9_]{3,16}$`, Hinweis „Nur angeben, wenn es um dein Konto geht.“ (ab W2 bei Anmeldung vorausgefüllt und nicht änderbar) |
| Launcher-Version | Text | nein | nur bei „Fehler melden“, Format SemVer, Hinweis wo man sie findet („Einstellungen → Über“) |
| Nachricht | Textbereich | ja | 20 bis 5000 Zeichen, Zähler |
| Datenschutz | Kontrollkästchen | ja | „Ich habe die Datenschutzhinweise gelesen.“ mit Link; nur, wenn die Datenschutzerklärung es so vorsieht (Rechtsgrundlage klären, Abschnitt 18.2). Sonst statt Kästchen ein Satz mit Link unter dem Knopf |

Dazu die Schutzfelder und Grenzen, die der Skill für Kontaktformulare vorschreibt.

Abschicken: Hauptknopf `3d`, `accent`, `md`, Text „NACHRICHT SENDEN“, Icon Papierflieger
(`solar:plain-2-bold`), beim Senden `aria-busy` und Spinner.

Abhängige Felder: Ohne JavaScript sind alle Felder sichtbar, mit JavaScript werden die abhängigen Felder je nach
Thema ein- und ausgeblendet (`hidden`, nicht nur unsichtbar). Der Server prüft unabhängig davon.

### 16.4 Ablauf in Phase W1 (Versand aus)

- `config`: `contact.delivery` = `off`.
- Der Server prüft alles wie beim echten Versand (Pflichtfelder, Formate, Schutzfelder, Rate-Limit, CSRF).
- Bei Fehlern: Seite neu mit Feldfehlern und Zusammenfassung (7.6), Eingaben erhalten.
- Ohne Fehler: **keine Weiterleitung**, die Seite wird mit den Eingaben neu gerendert, und es erscheint der
  Info-Toast „Noch nicht verschickt“ (8.8). Zusätzlich direkt über dem Knopf eine Hinweisbox `accent` mit:
  - der Adresse contact@nyronclient.com als Link,
  - einem Knopf „Nachricht kopieren“ (kopiert Thema und Nachricht als Text in die Zwischenablage, Toast „In die
    Zwischenablage kopiert“),
  - einem Link „E-Mail-Programm öffnen“ (`mailto:` mit Betreff aus dem Thema, **ohne** Nachrichtentext in der
    Adresse, weil lange Texte dort abgeschnitten werden).
- Es wird nichts gespeichert und nichts geloggt außer dem Rate-Limit-Zähler.
- Es gibt **keinen** Erfolgs-Toast „Nachricht verschickt“, solange nichts verschickt wird.

### 16.5 Ablauf ab Phase W3 (Versand an)

- `config`: `contact.delivery` = `smtp`. Versand über SMTP mit TLS über das Postfach der Domain (Einrichtung im
  KeyHelp-Panel durch David, Abschnitt 26), Absender eine eigene Adresse (zum Beispiel
  `no-reply@nyronclient.com`), Empfänger `contact@nyronclient.com`, `Reply-To` die geprüfte Adresse des
  Absenders, Betreff `[Nyron Kontakt] {Thema}`.
- Inhalt der Mail: alle Felder als Text, Sprache der Seite, Zeitpunkt, Referenz-ID, bei Anmeldung die
  Profil-UUID. Keine IP-Adresse in der Mail.
- Optional (ENTSCHEIDUNG DAVID): Eingangsbestätigung an den Absender. Empfehlung: nein, weil sie Missbrauch
  ermöglicht (fremde Adressen zuspammen). Stattdessen zeigt die Seite nach dem Senden die Referenz-ID.
- Nach Erfolg: Post/Redirect/Get, Toast „Nachricht verschickt“, Formular leer, Referenz-ID im Text unter dem
  Formular („Deine Referenz: K-2027-0001“) für Rückfragen.
- Speichern in der Datenbank: nein. Die Mail ist der einzige Speicherort (Datensparsamkeit). Mit dem
  Ticket-System (W4) ändert sich das.

### 16.6 Sicherheitskontakt

Abschnitt `id="sicherheit"` unten auf der Kontaktseite: kurzer Satz, dass Sicherheitslücken bitte vertraulich
an die Adresse aus `security.txt` gehen (Adresse: **ENTSCHEIDUNG DAVID**, Empfehlung `security@nyronclient.com`
als Weiterleitung auf contact@), mit Link auf `/.well-known/security.txt`.

---

## 17. Fehler- und Sonderseiten

Alle mit Kopfleiste und Footer, im gleichen Stil, mit Pixel-Art (Abschnitt 23.3). Technische Seite (Referenz-ID,
keine Details) wie im Skill.

| Seite | Inhalt |
|---|---|
| **404** | Motiv F1 (Figur schaut ratlos auf eine Karte), Titel „Seite nicht gefunden“, Satz, Suchfeld der Hilfe, Links Startseite, Download, Hilfe. Falls die Adresse einer bekannten Route ähnelt (Tippfehler, alte Sprache), Vorschlag „Meintest du …?“ mit Link (serverseitig, nur aus der eigenen Routenliste) |
| **403** | „Kein Zugriff“, bei abgelaufener Sitzung Link zur Anmeldung |
| **Formular abgelaufen** (CSRF-Token ungültig, Status 403) | „Das Formular ist abgelaufen. Lade die Seite neu und versuche es noch einmal.“ mit Link zurück |
| **429** | „Zu viele Anfragen“, Wartezeit in Minuten aus `Retry-After` |
| **500** | Motiv F2 (Figur vor einem qualmenden Block), „Da ist etwas schiefgegangen“, Referenz-ID mit Kopieren-Knopf, Link zum Kontakt mit vorausgefüllter Referenz (als Feld, nicht in der Adresse) |
| **503 Wartung** | Schalter `app.maintenance` in `config.local.php`, Text de/en, optional Ende-Zeit, Motiv F3; Kopfleiste ohne Konto, keine Formulare |

Fehlerseiten laden keine Daten aus der Datenbank (sie müssen auch bei Datenbankausfall funktionieren) und brauchen
keine Session.

---

## 18. Rechtliche Seiten

Hinweis wie im Skill: Das sind Hinweise, keine Rechtsberatung. Du schreibst **Entwürfe** auf Grundlage der
echten Datenverarbeitung dieser Website. David lässt sie prüfen und gibt sie frei. Vor der Freigabe geht die
Website nicht live (Checkliste, Abschnitt 27). Für jede Rechtsgrundlage, Frist, Behörde und jedes Gesetz prüfst du
den aktuellen Stand in einer offiziellen Quelle und notierst Quelle und Datum in `docs/legal/QUELLEN.md`.
Veraltete Pflichtangaben (Beispiel: Der Link zur EU-Plattform für Online-Streitbeilegung war früher Pflicht; prüfe,
ob die Plattform und die Pflicht noch bestehen) werden nicht aus Vorlagen übernommen.

### 18.0 Gemeinsame Vorlage für Rechtstexte

- Lesespalte 72ch, Inhaltsverzeichnis (7.19) aus den `h2`, Sprungmarken an jeder Überschrift (Link-Symbol beim
  Hovern bzw. Fokus, kopiert den Link mit Toast).
- Kopf: `h1`, darunter „Stand: {Datum}“ (Datum der Freigabe durch David, nicht das Datum des Uploads).
- Texte als Inhaltsdateien (Markdown mit Kopfdaten: Titel, Stand, Version), gleicher Markdown-Umfang wie in 14.4.
- Druckansicht: `@media print` blendet Kopfleiste, Footer, Inhaltsverzeichnis und Toasts aus, Schrift schwarz auf
  weiß, Links mit ausgeschriebener Adresse dahinter. Das gilt für alle Rechtstexte.
- Keine Füllabsätze ohne Rechtsfolge („Haftung für Links“ und Ähnliches nur, wenn David sie ausdrücklich will).
- Keine Gedankenstriche, auch nicht in Rechtstexten (Verbotsliste); stattdessen Punkt, Komma, Doppelpunkt oder Aufzählung.
- Englische Fassungen mit dem Übersetzungshinweis aus 9.1.

### 18.1 Impressum `/impressum`

Vorgegebene Daten (wörtlich von David):

```
Impressum
Clear-Media UG (haftungsbeschränkt)
Europaring 90
53757 Sankt Augustin

Email: contact@nyronclient.com
```

Umsetzung:

- Überschrift „Impressum“ (englisch „Imprint“, Seite `/en/imprint` mit Übersetzungshinweis).
- Anschrift als `<address>`. E-Mail als `mailto:`-Link mit Kopieren-Knopf. Im deutschen Text „E-Mail“ statt
  „Email“ schreiben (Rechtschreibung), sonst unverändert.
- Für eine UG (haftungsbeschränkt) fehlen nach § 5 DDG voraussichtlich noch Pflichtangaben. Diese sind
  **nicht** zu erfinden und **nicht** als Platzhalter zu zeigen. Du fragst David danach (Abschnitt 26) und trägst
  sie erst ein, wenn er sie liefert:
  - vertretungsberechtigte Person (Geschäftsführung) mit vollem Namen
  - Registergericht und Registernummer (HRB)
  - Umsatzsteuer-Identifikationsnummer, falls vorhanden
  - ein zweiter Weg zur schnellen Kontaktaufnahme neben der E-Mail (prüfen, ob dafür das Kontaktformular
    genügt, sobald es verschickt, oder ob eine Telefonnummer nötig ist; aktuellen Stand der Rechtsprechung
    nachlesen)
  - Angaben nach Medienstaatsvertrag (verantwortliche Person für redaktionelle Inhalte), nur falls die Website
    journalistisch-redaktionelle Inhalte bekommt; für Changelog und Hilfe klären
  - Hinweis zur Verbraucherstreitbeilegung, falls gesetzlich nötig (Voraussetzungen prüfen)
- Bis alles vollständig ist, steht das Impressum mit den vorhandenen Angaben in der Entwicklungsfassung; der
  Livegang ist gesperrt (Abschnitt 27).
- Das Impressum ist von jeder Seite mit einem Klick erreichbar (Footer), auch von Fehler- und Wartungsseiten.

### 18.2 Datenschutzerklärung `/datenschutz`

Gliederung des Entwurfs (jede Verarbeitung mit Zweck, Datenarten, Rechtsgrundlage, Empfängern, Speicherdauer):

1. **Verantwortlicher**: Firma, Anschrift, E-Mail aus dem Impressum; vertretungsberechtigte Person, sobald
   bekannt.
2. **Datenschutzbeauftragter**: nur falls benannt (ENTSCHEIDUNG DAVID; prüfen, ob eine Pflicht besteht).
3. **Hosting**: Keyweb AG als Anbieter des Webspaces (KeyHelp auf `vweb02.eu`), Auftragsverarbeitungsvertrag
   (David bestätigt, dass er abgeschlossen ist). Server-Logdateien: welche Felder Apache auf diesem Webspace
   protokolliert und wie lange (im KeyHelp-Panel nachsehen bzw. beim Hoster erfragen, nicht schätzen).
4. **Eigene Protokolle der Website**: Fehlerprotokoll mit Referenz-ID (Inhalt, Dauer), Rate-Limit-Zähler
   (Schlüssel als Hash, Dauer), Audit-Protokoll des Kontosystems (ab W2, Inhalt, Dauer).
5. **Cookies und Speicher im Browser**: nur notwendige: Sitzungscookie (ab dem ersten Formular bzw. der Anmeldung),
   Sprachcookie `lang` (nur nach ausdrücklicher Sprachwahl). Kein Tracking, keine Analyse, keine Einbettungen,
   keine Schriften oder Skripte von Dritten, deshalb kein Einwilligungsbanner. Rechtsgrundlage der notwendigen
   Speicherung nach TDDDG nennen. Tabelle: Name, Zweck, Dauer, Art.
6. **Kontaktformular**: Phase W1: Eingaben werden nur zur Prüfung verarbeitet und nicht gespeichert oder
   verschickt. Ab W3: Versand per E-Mail an contact@nyronclient.com über den Mailserver des Hosters, Speicherung
   im Postfach, Löschfrist (ENTSCHEIDUNG DAVID, Empfehlung: nach Abschluss der Anfrage, spätestens nach
   12 Monaten, gesetzliche Aufbewahrung vorbehalten).
7. **Konto auf der Website** (ab W2):
   - Ablauf der Anmeldung über Microsoft: Der Browser wird zu Microsoft geleitet; Microsoft verarbeitet dort die
     Anmeldung in eigener Verantwortung. Danach fragt der Server der Website bei Xbox Live und den
     Minecraft-Diensten (Mojang) das Minecraft-Profil ab.
   - Gespeichert: Profil-UUID, Spielername, Hash der Skin-Textur, daraus gerenderter Kopf, Zeitpunkt der
     Registrierung und letzten Anmeldung, Sitzungen (Zeitpunkte, grobe Gerätebeschreibung), akzeptierte Version
     der Nutzungsbedingungen. Nicht gespeichert: Passwort (sieht die Website nie), E-Mail-Adresse des
     Microsoft-Kontos, Tokens.
   - Empfänger und Drittlandübermittlung: Microsoft (Anmeldung, Xbox Live, Minecraft-Dienste); prüfen und angeben,
     auf welcher Grundlage Daten in die USA gehen können (aktueller Stand des EU-US-Datenschutzrahmens bzw. der
     Zertifizierung von Microsoft).
   - Abruf der Skin-Textur von `textures.minecraft.net` durch den Server (nicht durch den Browser).
   - Speicherdauer: bis zur Löschung des Kontos; Regel für inaktive Konten (ENTSCHEIDUNG DAVID, Empfehlung:
     automatische Löschung nach 24 Monaten ohne Anmeldung).
   - Rechte: Auskunft und Datenexport direkt auf der Kontoseite, Löschung direkt auf der Kontoseite.
8. **Ticket-System** (Abschnitt wird erst mit Phase W4 ergänzt; vorher fehlt er, kein Vorabtext).
9. **Datenschutz im Launcher** (eigener Hauptabschnitt, weil der Launcher keine eigene Erklärung hat und in
   „Einstellungen → Über“ später hierher verlinken kann). Quelle: Code und Doku des Launchers, Stand im Text:
   - Anmeldung: direkt bei Microsoft im Browser bzw. per Gerätecode; Tokens verschlüsselt mit Windows DPAPI auf dem
     Rechner, nie an Nyron-Server (es gibt keine).
   - Verbindungen des Launchers: Microsoft, Xbox Live und Minecraft-Dienste (Anmeldung, Profil, Skins, Capes),
     Mojang (Versionsliste, Spieldateien, Java-Laufzeiten), Modrinth und CurseForge (Suche, Downloads; dabei
     sendet der Launcher eine Kennung mit Kontaktangabe, wie es Modrinth verlangt), Anbieter der Mod-Loader
     (Fabric, Quilt, NeoForge, Forge) bei deren Installation. Liste vor Veröffentlichung gegen den
     Launcher-Code prüfen (`docs/integrations/*.md`).
   - Keine Telemetrie, keine Absturzberichte an Nyron, keine Werbung.
   - Lokale Daten: Ordner `%APPDATA%\NyronClient`, was dort liegt, wie man es löscht.
   - Spätere Funktionen (Auto-Updater, Nyron-Konten im Launcher) werden ergänzt, bevor sie erscheinen.
10. **Rechte der betroffenen Personen**: Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit,
    Widerspruch, Widerruf; Beschwerderecht bei der Aufsichtsbehörde. Zuständig für Sankt Augustin (NRW) ist
    voraussichtlich die Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen; Anschrift
    und Bezeichnung in offizieller Quelle prüfen.
11. **Sicherheit**: TLS, Datensparsamkeit, keine Weitergabe; keine Behauptungen, die nicht belegt sind.
12. **Änderungen** dieser Erklärung und Stand.

### 18.3 Nutzungsbedingungen `/nutzungsbedingungen`

Grundsatz: **Die Nutzungsbedingungen gelten für die Website und das Website-Konto, nicht für die Software.** Der
Launcher hat eigene Lizenzbedingungen (`LICENSE`). Die Nutzungsbedingungen wiederholen sie nicht, sondern verweisen
auf die Lizenzseite.

Gliederung des Entwurfs:

1. Geltungsbereich und Anbieter (Firma aus dem Impressum).
2. Begriffe: Website, Konto, Launcher, Minecraft-Konto.
3. Leistungen: Informationen, Downloads, Kontaktmöglichkeit, Konto (ab W2) für Support-Funktionen (ab W4). Alles
   kostenlos (nur wenn David das bestätigt), kein Anspruch auf ständige Verfügbarkeit.
4. Konto: Anmeldung nur mit einem eigenen Microsoft-Konto, das Minecraft: Java Edition besitzt; ein Konto je
   Minecraft-Profil; Mindestalter (ENTSCHEIDUNG DAVID, Empfehlung 16 Jahre oder Zustimmung der Eltern; mit Bezug
   darauf, dass Microsoft Kinderkonten eigene Regeln hat); Löschung jederzeit selbst möglich.
5. Pflichten der Nutzer: keine Angriffe, kein Missbrauch des Kontaktformulars, keine fremden Konten, keine
   rechtswidrigen Inhalte (wird mit Tickets wichtiger).
6. Sperrung und Kündigung durch uns: Gründe, Ablauf, Information des Nutzers.
7. Der Launcher: eigene Lizenzbedingungen mit Link zur Lizenzseite; Gewährleistung und Haftung für die Software
   nach den Lizenzbedingungen und dem zwingenden Recht; Minecraft und Microsoft-Dienste unterliegen deren eigenen Bedingungen (Link
   auf die EULA von Minecraft und die Microsoft-Dienstvertrag-Seite, beide Links prüfen).
8. Kein offizielles Minecraft-Produkt (Disclaimer).
9. Haftung für die Website: nach deutschem Recht formulieren lassen (unbeschränkt bei Vorsatz, grober
   Fahrlässigkeit, Verletzung von Leben, Körper, Gesundheit; sonst begrenzt). Entwurf deutlich als von David
   prüfen zu lassen markieren (im Bericht, nicht auf der Seite).
10. Änderungen der Bedingungen: angemeldete Nutzer sehen nach einer Änderung beim nächsten Besuch einen Hinweis
    mit Link (Abschnitt 19.10), die Kontoseite zeigt die akzeptierte Version.
11. Anwendbares Recht (deutsches Recht, zwingende Verbraucherschutzvorschriften des Wohnsitzlandes bleiben),
    Gerichtsstand nur für Kaufleute.
12. Stand und Versionen: frühere Fassungen bleiben unter `/nutzungsbedingungen/{yyyy-mm-dd}` abrufbar, verlinkt
    unten auf der Seite.

### 18.4 Lizenzen `/lizenzen`

Gliederung:

1. **Lizenz von Nyron Client**: eigene Freeware-Lizenz (Launcher-ADR 0012), kurze Erklärung in einfachen Worten
   (was erlaubt ist: kostenlos nutzen, unverändert und kostenlos weitergeben, zeigen; was verboten ist: verändern,
   zurückentwickeln, verkaufen, umbenennen, Teile übernehmen), Link auf den vollständigen Lizenztext als eigene,
   selbst gehostete Datei (`/lizenzen/lizenz.txt`, wörtlich die Datei `LICENSE` des Launchers, Kopie in
   `content/license.txt`).
2. **Quellcode**: entfällt, der Quellcode bleibt privat.
3. **Bestandteile von Dritten**: Ein Satz, dass Schriften, Icons und Bibliotheken anderer Urheber unter ihren
   eigenen Lizenzen stehen und `NOTICE.md` im Ordner `licenses` des Installers sie nennt.
4. **Schriften und Icons im Launcher und auf dieser Website**: Tabelle (7.14) mit Name, Urheber, Lizenz, Link:
   Silkscreen (Jason Kottke, SIL OFL 1.1), Monocraft (Idrees Hassan, SIL OFL 1.1), JetBrains Mono (JetBrains,
   SIL OFL 1.1), Solar Icons (480 Design, CC BY 4.0), Pixel Icons (HackerNoon, CC BY 4.0), SVG Spinners
   (Utkarsh Verma, MIT). Bei CC BY 4.0 die geforderten Angaben vollständig (Urheber, Lizenz mit Link, Hinweis auf
   Änderungen, zum Beispiel „Farbe und Größe angepasst“). Angaben gegen `NOTICE.md` des Launchers und die
   Paketdaten prüfen.
5. **Bibliotheken der Website**: alles aus `vendor/` und alle Dateien von Dritten im Projekt, Tabelle wie oben.
6. **Bibliotheken des Launchers**: Die vollständige, generierte Liste aller Abhängigkeiten des Launchers kommt mit
   Phase 9 des Launchers. Bis dahin steht hier ein Satz, dass die Lizenzangaben dem Installer beiliegen. Sobald es
   die Liste gibt: Tabelle aus einer Datei, die pro Version ins Website-Projekt kommt
   (`storage/licenses/launcher-{version}.json`, Felder Name, Version, Lizenz, Link), mit Suche und Filter nach
   Lizenz.
7. **Marken**: „Minecraft“ ist eine Marke von Mojang bzw. Microsoft; Hinweis nach den Usage Guidelines in der
   dort verlangten Form (Wortlaut prüfen). Disclaimer.
8. **Lizenz dieser Website**: ENTSCHEIDUNG DAVID (Empfehlung: Code der Website nicht veröffentlichen, Inhalte
   „Alle Rechte vorbehalten“, Pixel-Art und Logo „Alle Rechte vorbehalten“). Text erst nach Entscheidung.

---

## 19. Konto: Anmeldung mit dem Minecraft-Konto

### 19.1 Ziel und Grenzen

- Besucher melden sich mit ihrem **Minecraft: Java Edition-Konto** an, technisch über ein Microsoft-Konto. Damit
  ist belegt, dass die Person das Konto mit dieser Profil-UUID besitzt.
- Es gibt **kein** Passwort auf der Website, keine Registrierung mit E-Mail, keine anderen Anbieter in W2.
- Das Konto ist die Grundlage für spätere Funktionen (Ticket-System, Abschnitt 20). In W2 kann es nur: anmelden,
  Konto ansehen, Sitzungen verwalten, Daten exportieren, Konto löschen. Mehr zeigt die Kontoseite nicht.
- Die Regeln des Skills für OAuth, Sessions, Rate-Limits und Konten mit verknüpften Identitäten gelten. Hier nur,
  was für Microsoft und Minecraft besonders ist.

### 19.2 Bedrohungsmodell (Ergänzung zum Skill)

Werte: Kontrolle über ein Nyron-Konto (später: Tickets, Rollen), Zuordnung UUID zu Person. Angreifer: jemand, der
ein fremdes Minecraft-Profil übernehmen will, Bots, jemand mit gestohlenem Sitzungscookie. Einstiegspunkte:
Callback-Route, Start-Route, Kontoseite, Avatar-Route. Missbrauch: fremden Spielernamen eintippen (gibt es nicht,
die UUID kommt nur aus der Minecraft-API), Callback mit fremdem Code (PKCE und `state`), Skin-URL auf einen
internen Host umbiegen (Allowlist). Gegenmaßnahmen: Abschnitte 19.4 bis 19.8.

### 19.3 Azure-App (ENTSCHEIDUNG DAVID, Vorbereitung durch dich)

Der Launcher hat eine eigene Microsoft-Entra-App (öffentlicher Client, ohne Geheimnis), die Mojang am 17.12.2026
für die Minecraft-Dienste freigegeben hat. Für die Website gibt es zwei Wege:

| Weg | Beschreibung | Vorteil | Nachteil |
|---|---|---|---|
| **A: dieselbe App** | In der bestehenden App-Registrierung zusätzlich die Plattform „Web“ mit der Umleitungs-URI `https://nyronclient.com/auth/microsoft/callback` anlegen und ein Client-Geheimnis (oder Zertifikat) für den Server erzeugen | Mojang-Freigabe gilt für die App-ID bereits | Launcher und Website teilen eine App-ID; vor dem Einrichten prüfen, dass das Mischen von „Mobile und Desktop“ und „Web“ in einer Registrierung erlaubt ist und den Launcher nicht stört |
| **B: neue App** | Eigene Registrierung nur für die Website (Kontotyp „Nur persönliche Microsoft-Konten“, Plattform „Web“) | saubere Trennung | neue Mojang-Freigabe nötig (Formular, Wartezeit), bis dahin antwortet die Minecraft-API mit 403 |

Empfehlung: **Weg A**, nach einer kurzen Prüfung (19.11, Schritt 1). Prüfe vorher in der aktuellen Doku von
Microsoft Learn: Redirect-URI-Regeln für Web-Apps, Kombination von Plattformen in einer Registrierung,
Geheimnis gegen Zertifikat, maximale Laufzeit eines Geheimnisses. Prüfe außerdem, ob Mojangs Freigabe an
Bedingungen zur Art der Anwendung geknüpft ist (Freigabe-Mail bei David erfragen). Halte alles mit Datum in
`docs/integrations/microsoft-auth-web.md` fest.

Für David schreibst du eine Schritt-für-Schritt-Anleitung (Azure-Portal, genaue Menüpunkte, genaue Werte) in
`docs/USER_ACTIONS.md` des Website-Projekts. Das Geheimnis trägt David selbst in `config.local.php` ein; du
siehst es nie. Ablaufdatum des Geheimnisses kommt ins README, dazu ein Eintrag in der Setup-Prüfung, die 30 Tage
vor Ablauf warnt (nur im Log bzw. in der Setup-Prüfung, nicht für Besucher).

### 19.4 Ablauf der Anmeldung

Kette wie im Launcher (geprüft, `docs/integrations/microsoft-auth.md` im Launcher-Repo), aber als
**vertraulicher Web-Client** mit Server-seitigem Code-Tausch:

1. **Start** (POST auf `/konto/anmelden/microsoft`, mit CSRF wie im Skill): Server erzeugt `state` und
   PKCE-Paar wie im Skill beschrieben, merkt sich zusätzlich die Zielseite nach der Anmeldung (nur aus der Liste
   erlaubter interner Pfade) und die Sprache, antwortet mit 303 auf
   `https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize` mit `client_id`, `response_type=code`,
   `redirect_uri`, `response_mode=query`, `scope=XboxLive.signin`, `state`, `code_challenge`,
   `code_challenge_method=S256`, `prompt=select_account`.
   - **Kein** `offline_access`: Die Website braucht kein Refresh-Token.
2. **Rückkehr** (GET auf `/auth/microsoft/callback`): `state` prüfen (einmalig, Ablauf 10 Minuten), bei
   `error=access_denied` Ergebnis „abgebrochen“ (19.9), sonst Code gegen Token tauschen:
   `POST https://login.microsoftonline.com/consumers/oauth2/v2.0/token` mit `grant_type=authorization_code`,
   `client_id`, Client-Geheimnis bzw. Zertifikat, `code`, `redirect_uri`, `code_verifier`.
3. **Xbox Live**: `POST https://user.auth.xboxlive.com/user/authenticate`, JSON mit `AuthMethod: "RPS"`,
   `SiteName: "user.auth.xboxlive.com"`, `RpsTicket: "d=<Microsoft-Access-Token>"`,
   `RelyingParty: "http://auth.xboxlive.com"`, `TokenType: "JWT"`.
4. **XSTS**: `POST https://xsts.auth.xboxlive.com/xsts/authorize`, `SandboxId: "RETAIL"`,
   `RelyingParty: "rp://api.minecraftservices.com/"`. Fehler kommen als 401 mit `XErr` (Anhang C).
5. **Minecraft**: `POST https://api.minecraftservices.com/authentication/login_with_xbox` mit
   `identityToken: "XBL3.0 x=<uhs>;<xsts>"`. 403 heißt: App nicht freigegeben.
6. **Besitz**: `GET https://api.minecraftservices.com/entitlements/mcstore`. Leere Liste = nicht im Besitz.
7. **Profil**: `GET https://api.minecraftservices.com/minecraft/profile`. 404 = kein Java-Profil.
8. **Konto anlegen oder finden** über die Profil-UUID (eindeutig). Spielername und Skin-Hash aktualisieren.
9. **Alle Tokens verwerfen** (Variablen leeren, nichts davon in Session, Datenbank, Log).
10. **Session** wie im Skill (neue ID), Flash „Angemeldet“, 303 auf die gemerkte Zielseite oder `/konto`.

Für jeden Schritt: kurze Zeitgrenzen, TLS-Prüfung an, keine Weiterleitungen folgen, Antwortgröße begrenzen,
Antworten nur über ein Schema auslesen (wie im Skill für Abrufe von außen). Alle Hosts stehen fest im Code
(`login.microsoftonline.com`, `user.auth.xboxlive.com`, `xsts.auth.xboxlive.com`, `api.minecraftservices.com`,
`textures.minecraft.net`). Endpunkte und Felder vor dem Bau gegen aktuelle Quellen prüfen (Microsoft Learn,
minecraft.wiki); Abweichungen zur Launcher-Doku notierst du.

### 19.5 CSP für die Anmeldung

Projektspezifisch zur CSP des Skills: Auf der Route, deren Formular zu Microsoft weiterleitet
(`/konto/anmelden/microsoft` und überall, wo das Anmeldeformular steht, also auch im Dialog auf jeder Seite),
muss `form-action` die Microsoft-Anmeldehosts erlauben, über die die Weiterleitung läuft
(`https://login.microsoftonline.com` und, falls Microsoft für private Konten weiterleitet,
`https://login.live.com`). Welche genau, prüfst du im echten Browser durch Klicken (Lehre aus dem Skill). Andere
Routen behalten `form-action 'self'`. `img-src` bleibt `'self' data:`, weil Avatare über die eigene Route kommen.

### 19.6 Anmeldedialog

Gestaltet nach dem Willkommen-Bildschirm des Launchers, als Modal `lg` (880 px), zweigeteilt:

- **Links (Anmeldung, 55 %)**: Logo 48 px mit Glow, Titel „Bei Nyron anmelden“ (Silkscreen 700, 28 px, „Nyron“ in
  Akzent), ein Satz, was das Konto bringt (nur Echtes: „Mit deinem Konto kannst du ...“, in W2 nur
  Kontoverwaltung; ab W4 Tickets). Dann der Hauptknopf „MIT MICROSOFT ANMELDEN“: Höhe 58 px, volle Breite,
  Microsoft-Logo nur gemäß Microsofts Branding-Richtlinien (sonst ohne Logo), Hover hebt 2 px, Glow stärker,
  ein Glanzstreifen läuft einmal über den Knopf (650 ms, startet bei jedem Hover neu, aus bei reduzierter
  Bewegung). Darunter klein: Schloss-Icon und „Dein Passwort gibst du nur bei Microsoft ein. Nyron sieht es
  nie.“ Darunter Trennlinie und Disclaimer (4.3). Ganz unten: „Noch kein Launcher?“ mit Link auf `/download`.
- **Rechts (Bild, 45 %)**: Pixel-Art-Motiv L1 (Abschnitt 23.3), abgedunkelt, mit Akzentschein unten links
  (ein `radial-gradient` in Akzent, wie im Launcher). Ab unter 900 px entfällt das Bild.
- Der Knopf ist ein Formular (POST mit CSRF). Ohne JavaScript führt „Anmelden“ in der Kopfleiste auf
  `/konto/anmelden`, dieselbe Gestaltung als ganze Seite.
- Während der Weiterleitung: Knopf `aria-busy`, Text „WEITER ZU MICROSOFT ...“.

### 19.7 Kontoseite `/konto`

Aufbau als Textseite mit Abschnitten (kein Dashboard mit Kennzahl-Kacheln, Verbotsliste):

1. **Kopf**: Avatar 96 px, Spielername (Silkscreen 700, 32 px), darunter UUID in JetBrains Mono mit
   Kopieren-Knopf, darunter „Mitglied seit {Datum}“. Rechts ein `ghost`-Knopf „ABMELDEN“.
2. **Dein Minecraft-Konto**: Spielername, UUID, „Zuletzt aktualisiert {Datum}“ und Erklärung: Name und Skin werden
   bei jeder Anmeldung neu von Mojang übernommen. Link „Skin ändern“ führt nicht auf eine eigene Funktion, sondern
   zur Erklärung, dass das im Launcher bzw. auf minecraft.net geht (nur wenn der Launcher es kann, sonst nur
   minecraft.net).
3. **Sitzungen**: Liste aller aktiven Sitzungen (Gerätebeschreibung grob aus dem User-Agent, zum Beispiel
   „Firefox auf Windows“, Beginn, letzte Aktivität), aktuelle Sitzung mit Badge ANGEMELDET. Knopf „ÜBERALL
   ABMELDEN“ (beendet alle anderen Sitzungen). Keine IP-Adressen anzeigen oder speichern (nur der Hash für
   Rate-Limits nach Skill).
4. **Nutzungsbedingungen**: „Akzeptierte Fassung vom {Datum}“ mit Link.
5. **Deine Daten**: Knopf „DATEN EXPORTIEREN“ (lädt JSON mit allen gespeicherten Daten zum Konto: Kontodaten,
   Identität, Sitzungen ohne geheime Teile, Audit-Einträge zum Konto), Toast „Export bereit“.
6. **Konto löschen**: Hinweisbox `danger` mit Erklärung, was gelöscht wird (alles) und was bleibt (nichts außer
   anonymen Zählern), Knopf `danger` „KONTO LÖSCHEN“ öffnet ein Modal: Eingabe des eigenen Spielernamens zur
   Bestätigung, Knopf erst dann aktiv, Abbrechen als `ghost`. Nach dem Löschen: Abmeldung, Startseite, Toast
   „Konto gelöscht“. Das Löschen ist sofort und endgültig; im Modal steht genau das.

### 19.8 Kopf-Avatar rendern

- Skin-URL aus dem Profil (`skins[]` mit `state` = `ACTIVE`), Adresse von `http://` auf `https://` umschreiben,
  Host muss `textures.minecraft.net` sein, sonst abbrechen und Silhouette verwenden.
- Abruf nur serverseitig, mit Größengrenze (64 KiB) und Typprüfung (PNG, 64 × 64 oder altes Format 64 × 32).
- Rendern mit der Bildbibliothek GD (die Setup-Prüfung meldet, ob sie vorhanden ist): Gesicht
  (8, 8, 8 × 8) plus Hutebene (40, 8, 8 × 8) mit Transparenz darübergelegt, auf 8-fach (64 px) und 12-fach
  (96 px) ohne Glättung vergrößert, als PNG in `storage/avatars/{sha256 des Textur-Hashes}-{größe}.png`.
- Ausgeliefert über `/konto/avatar/{hash}.png` nur an angemeldete Nutzer, deren Konto diesen Hash hat, mit
  `Cache-Control: private, max-age=86400`.
- Fehlt GD oder schlägt der Abruf fehl: neutrale Silhouette (eigene Grafik), kein Fehler für den Nutzer.
- Alte Avatar-Dateien werden beim nächsten Rendern bzw. per Cron gelöscht, wenn kein Konto sie mehr nutzt.

### 19.9 Fehler bei der Anmeldung

- Jeder Fehler führt auf `/konto/anmelden/fehler` mit einem Code (nur aus der Liste in Anhang C, über die Session
  übergeben, nicht als freier Text in der Adresse).
- Die Seite zeigt: Titel, Erklärung, nächste Schritte, Knopf „Erneut versuchen“ (wieder POST), Link auf den
  passenden Hilfe-Artikel (15.4). Texte aus dem Launcher übernommen und für das Web ausformuliert.
- Bei `NotApproved` (403 der Minecraft-API): Für Besucher „Die Anmeldung ist gerade nicht verfügbar.“ ohne
  technische Details; im Log der Hinweis für David.
- Bei Netzwerk- oder 5xx-Fehlern der Microsoft-Dienste: „Microsoft oder Mojang ist gerade nicht erreichbar.“ mit
  Erneut-versuchen.
- Ein Schalter `auth.enabled` in `config` schaltet die Anmeldung komplett ab (Knopf in der Kopfleiste und Dialog
  verschwinden, Kontoseiten leiten auf die Startseite mit Info-Toast „Die Anmeldung ist gerade abgeschaltet.“).

### 19.10 Nutzungsbedingungen bei Anmeldung

- Bei der **ersten** Anmeldung (neues Konto) folgt nach der Rückkehr eine Seite „Willkommen bei Nyron“ mit dem
  Spielernamen, einem Satz und einem Kontrollkästchen „Ich akzeptiere die Nutzungsbedingungen“ (Link) plus Hinweis
  auf die Datenschutzerklärung. Erst danach wird das Konto gespeichert. Bricht man ab, wird nichts gespeichert.
- Ändert sich die Fassung, sehen angemeldete Nutzer beim nächsten Seitenaufruf eine Seite mit der Änderung
  (Zusammenfassung plus Link) und „Akzeptieren“ oder „Konto löschen“.
- Gespeichert wird die Fassung (Datum) und der Zeitpunkt der Zustimmung.

### 19.11 Reihenfolge der Umsetzung in W2

1. **Prüflauf**: Eine Entwicklungsroute (nur `app.env` = `dev`) durchläuft die ganze Kette mit Davids Konto und
   meldet nur Erfolg oder den Fehlercode, nichts weiter. Damit ist geklärt, ob Weg A funktioniert, bevor
   Oberflächen entstehen. Läuft lokal mit der portablen Laufzeit, die der Skill für lokale Tests vorsieht (nach Davids OK), gegen eine
   Umleitungs-URI für `localhost`, die David dafür in Azure einträgt und danach wieder entfernt, oder direkt auf
   dem Webspace hinter dem Schalter `auth.enabled` = `false` und einem einmaligen Entwicklerschlüssel.
2. Datenbanktabellen und Migration (Abschnitt 24.3).
3. Start, Callback, Session, Abmelden.
4. Avatar.
5. Kontoseite, Sitzungen, Export, Löschen.
6. Anmeldedialog und Kopfleisten-Knopf.
7. Fehlerseiten und Hilfe-Verknüpfung.
8. Tests (Abschnitt 24.6) und Prüfung im echten Browser (Firefox, Chrome, Edge, Safari auf iOS falls möglich).

### 19.12 Später: Anmeldung über den Launcher

Die Referenz bietet „Mit dem Launcher anmelden“ an. Für Nyron ist das eine spätere Erweiterung (Abschnitt 21,
U11): Die Website zeigt einen kurzen Code bzw. öffnet einen Deep-Link, der angemeldete Launcher bestätigt die
Anmeldung. Das braucht eine Gegenstelle im Launcher und eine sichere Gerätekopplung. **Nicht in W2 bauen**,
aber die Tabelle der Identitäten so anlegen, dass weitere Anmeldewege dazukommen können.

---

## 20. Ticket-System (spätere Phase W4, jetzt nur vorbereiten)

### 20.1 Was jetzt (W2) schon berücksichtigt wird

- Tabelle `users` mit Spalte `role` (`user`, `support`, `admin`) und Index; in W2 gibt es nur `user`.
- Kein Admin-Bereich in W2. Wenn er kommt, gelten die Regeln des Skills für Admins (zweiter Faktor, Rollen,
  Audit) ohne Abstriche.
- Audit-Protokoll von Anfang an (Anmeldung, Abmeldung, Export, Löschung).
- Keine Menüpunkte, Platzhalter oder Hinweise auf Tickets, bevor W4 freigegeben ist.

### 20.2 Grobentwurf für W4 (wird vor W4 mit David verfeinert)

**Support-Tickets (privat)**

- Nur für angemeldete Nutzer. Felder: Thema (wie Kontaktformular), Titel, Beschreibung, Launcher-Version,
  optional Anhänge (Logdateien als Text, Bildschirmfotos; Upload-Regeln des Skills vollständig, nur
  `.txt`, `.log`, `.png`, `.jpg`, Größengrenze, Prüfung des Inhalts, Ablage außerhalb von `public/`).
- Zustände: Offen, In Bearbeitung, Wartet auf dich, Gelöst, Geschlossen. Farben über Badges (Ton plus Wort, nie
  nur Farbe).
- Verlauf als Nachrichten (Nutzer und Support), Markdown-Umfang wie 14.4, Zitate.
- Benachrichtigung bei Antwort: Das Konto hat keine E-Mail-Adresse. Optionen: E-Mail-Adresse freiwillig im Konto
  hinterlegen (mit Bestätigung per Link) oder nur Anzeige auf der Website (Badge an „Mein Konto“). ENTSCHEIDUNG
  DAVID vor W4.
- Support-Ansicht für Rolle `support`: Liste mit Filtern, Zuweisung, interne Notizen, Textbausteine.
- Datenschutz: Abschnitt in der Erklärung, Löschfristen (Empfehlung: 12 Monate nach Schließen).

**Öffentliche Wünsche und Fehler (optional, ENTSCHEIDUNG DAVID)**

Die Referenz hat eine öffentliche Liste mit Abstimmung (Status-Leiste mit Anteilen je Zustand, Filter nach Art
und Plattform, Sortierung nach Stimmen, Listen- und Board-Ansicht, Tastenkürzel). Für Nyron denkbar, aber erst,
wenn es genug Nutzer gibt; leer sähe sie schlecht aus. Entwurf erst nach dem Start des Launchers.

**Launcher-Anbindung (später)**: „Problem melden“ im Launcher öffnet das Ticket-Formular mit vorausgefüllter
Version und (nach Zustimmung) angehängtem Log. Braucht Änderungen im Launcher, eigenes Thema.

---

## 21. Weitere Funktionen für ein besseres Nutzererlebnis

Ergebnis der Recherche (Referenzseite, Download-Seiten anderer Launcher und Open-Source-Projekte, Empfehlungen zu
Download-Seiten mit Prüfsummen und Versionshinweisen, Stand Dezember 2026). Jede Idee hat eine Phase. Ideen ohne
Phase W1 bis W3 werden nicht gebaut, bevor David sie freigibt.

### 21.1 Übersicht

| Nr. | Funktion | Nutzen | Phase |
|---|---|---|---|
| U1 | Betriebssystem-Erkennung am Download-Knopf | niemand lädt eine Datei, die nicht läuft | W1 |
| U2 | SHA-256 mit Kopieren-Knopf und PowerShell-Befehl | Echtheit prüfbar, Vertrauen ohne Werbesprache | W1 |
| U3 | Ehrlicher Hinweis zur SmartScreen-Warnung, solange unsigniert | weniger Abbrüche bei der Installation | W1 |
| U4 | Changelog mit Atom-Feed je Sprache | Updates verfolgen ohne Newsletter | W1 |
| U5 | Hilfe mit Suche, Sprungmarken, Kürzel `/` | Antworten schneller finden | W1 |
| U6 | Eigene Hilfeseite je Anmeldefehler | Ziel für Fehlermeldungen von Website und (später) Launcher | W1 |
| U7 | Sprachhinweis statt automatischer Weiterleitung | englischsprachige Besucher finden ihre Fassung, Suchmaschinen sehen beide | W1 |
| U8 | Keine Tracker, daher kein Einwilligungsbanner | nichts verdeckt die Seite beim ersten Besuch | W1 |
| U9 | Update-Datei für den Auto-Updater des Launchers ausliefern | eine Quelle für Download-Seite und Updater | nach Launcher-Phase 9 |
| U10 | „In Nyron öffnen“ per Deep-Link | Inhalte von der Website direkt im Launcher | später |
| U11 | Anmeldung auf der Website über den Launcher | kein zweites Microsoft-Login | später |
| U12 | Verweis auf offizielle Statusseiten bei Störungen | Nutzer erkennen, wann der Fehler nicht bei Nyron liegt | W2 |
| U13 | `security.txt` nach RFC 9116 | Sicherheitsforscher wissen, wohin | W1 |
| U14 | Vorschaubilder für geteilte Links (Open Graph) | Links in Discord und Messengern sehen nach Nyron aus | W1 |
| U15 | Favicons, Manifest, Theme-Farbe | sauberer Auftritt im Browser und auf dem Handy | W1 |
| U16 | Druckansicht für Rechtstexte | Impressum und Datenschutz lesbar ausdrucken | W1 |
| U17 | 404 mit Vorschlägen und Hilfe-Suche | weniger Sackgassen | W1 |
| U18 | Akzent-Vorschau mit den Farben des Launchers | zeigt echte Funktion statt Werbetext | W1, optional |
| U19 | Vollständige Tastaturbedienung, sichtbarer Fokus | Barrierefreiheit, schnelle Bedienung | W1 |
| U20 | Kein Newsletter | weniger Daten, kein Double-Opt-in nötig; Feed ersetzt ihn | Entscheidung |
| U21 | Presse- und Markenseite mit Logo-Paket | einheitliche Darstellung durch Dritte | später |
| U22 | Datenordner, Deinstallation, Systemanforderungen auf `/download` | ehrliche Antworten auf häufige Fragen | W1 |
| U23 | „Stand“-Datum auf Hilfe- und Rechtsseiten | Nutzer sehen, wie aktuell der Text ist | W1 |
| U24 | ~~Quellcode-Link je Version~~ | entfällt: eigene Lizenz, Quellcode bleibt privat (Launcher-ADR 0012) | – |
| U25 | Wartungsmodus mit eigener Seite | geplante Arbeiten ohne Fehlermeldungen | W1 |
| U26 | Hinweis für Handy-Besucher auf `/download` mit „Link kopieren“ | Nyron läuft auf dem PC; Link mitnehmen statt E-Mail | W1 |
| U27 | Link „Diese Frage verlinken“ in FAQ und Rechtstexten | Support kann genau auf Absätze verweisen | W1 |
| U28 | Erste-Schritte-Anleitung mit echten Bildschirmfotos | neue Nutzer kommen schneller zum ersten Start | W1, wenn Bilder da sind |
| U29 | Benachrichtigung über neue Versionen in einem Community-Kanal (zum Beispiel Discord-Webhook aus dem Release-Prozess) | Community erfährt von Updates | später, ENTSCHEIDUNG DAVID |
| U30 | Barrierefreiheitserklärung | Transparenz, auch ohne Pflicht | später, optional |

### 21.2 Erläuterungen zu einzelnen Punkten

**U1 Betriebssystem-Erkennung**
- Reihenfolge: `navigator.userAgentData.platform` (wo verfügbar), sonst User-Agent-Text. Nur „Windows“, „macOS“,
  „Linux“, „Android“, „iOS“, „unbekannt“. Architektur nicht raten (die Client Hints für Architektur nur nutzen,
  wenn verfügbar; sonst keine Aussage).
- Ergebnis ändert nur Beschriftung und Hinweis (7.3), nie den Link auf eine andere Datei.

**U9 Update-Datei für den Auto-Updater**
- Der Launcher bekommt in seiner Phase 9 einen signierten Auto-Updater (Tauri-Updater). Dessen Update-Datei
  (JSON mit Version, Hinweisen, Datum, Plattformen mit Download-Adresse und Signatur) kann die Website aus
  derselben Versionsquelle (13.2) erzeugen: Route `/updates/{target}/{arch}/{current_version}` bzw. eine statische
  `latest.json`, je nachdem, was die aktuelle Doku des Tauri-Updaters verlangt (vor dem Bau prüfen).
- Darum hat das Schema in 13.2 schon `updater_signature`. Nicht vor der Launcher-Phase 9 bauen.

**U10 Deep-Links**
- Der Launcher plant das Tauri-Plugin `deep-link` (PROJECT_BRIEF, Abschnitt 4.2 und „Später“). Dann können Knöpfe
  auf der Website „In Nyron öffnen“ anbieten. Bis dahin: keine solchen Knöpfe.

**U12 Statusseiten**
- Auf der Fehlerseite der Anmeldung bei Netzwerk- oder 5xx-Fehlern ein Link zur offiziellen Xbox-Statusseite
  (Adresse vorher prüfen). Keine eigene Überwachung fremder Dienste, keine eingebetteten Statuswidgets.

**U14 Vorschaubilder**
- Je Seitentyp ein Bild 1200 × 630 px (Pixel-Art plus Logo plus Seitenname in Pixelschrift, gerendert, nicht per
  Text im Browser): Startseite, Download, Changelog (allgemein), Hilfe, Kontakt, Rechtliches (ein gemeinsames).
  `og:title`, `og:description`, `og:image` mit `width`/`height`, `og:locale` und `og:locale:alternate`,
  `twitter:card` = `summary_large_image`. Farbe für Discord-Einbettungen über `theme-color` (`#C45FF0`).

**U18 Akzent-Vorschau** siehe 12.6.

**U20 Kein Newsletter**
- Ein Newsletter braucht Double-Opt-in, Abmeldelink, Nachweis der Einwilligung, Versandsystem und Pflege. Der
  Atom-Feed und (später) ein Community-Kanal decken den Bedarf. Wenn David trotzdem einen will: eigene Phase.

**U26 Handy-Hinweis**
- Auf Handys zeigt `/download` über dem Knopf: „Nyron Client läuft auf Windows-PCs. Öffne diese Seite später am
  PC.“ mit Knopf „Link kopieren“ (Toast). Kein QR-Code-Gimmick, kein Versand per E-Mail.

### 21.3 Bewusst nicht übernommen (mit Grund)

| Idee | Grund |
|---|---|
| Spielerzähler, Downloadzähler, „X Module“ | keine echten Daten (Regel 4.2) |
| Interaktiver Nachbau des Launchers mit Beispielprofilen | erfundene Daten; ersetzt durch echte Bildschirmfotos und U18 |
| Event-Leiste mit Countdown, Shop, Einladungslinks | gibt es bei Nyron nicht, wäre Druck ohne Inhalt |
| Blog | keine Ressourcen für regelmäßige Artikel; Changelog und Hilfe decken den Bedarf |
| Cookie-Banner | nicht nötig ohne Tracking |
| Chat-Widget, KI-Chatbot | Fremddienst, Datenschutz, keine Betreuung |
| Eingebettete Social-Feeds, Videos von Plattformen | Fremdanfragen vor Einwilligung; Links reichen |
| Animierte Wortmarke im Footer | Verbotsliste (Daueranimation ohne Zweck) |
| Abschnitte, die beim Scrollen einfliegen | Verbotsliste |
| Mobile App | gibt es nicht |

---

## 22. Texte, Tonfall und Übersetzungen

### 22.1 Tonfall

- Wie im Launcher: **du**, direkt, kurz, freundlich, sachlich. Kein Marketing-Deutsch, keine Anglizismen, wo es
  ein gutes deutsches Wort gibt (aber „Launcher“, „Mod“, „Skin“, „Changelog“, „Download“ bleiben, weil die
  Zielgruppe sie so nennt).
- Englisch: „you“, gleich kurz, kein Pathos.
- Überschriften sagen, was im Abschnitt steht. Keine Wortspiele, keine Dreier-Slogans.
- Zahlen nur mit Quelle. Jede Aussage über den Launcher steht in der Funktionsliste (22.4).
- Keine Gedankenstriche (Skill-Verbotsliste), keine Emojis.

### 22.2 Begriffe (einheitlich auf der ganzen Website)

| Begriff | Bedeutung | nicht verwenden |
|---|---|---|
| Nyron Client | das Produkt | „der Client“ allein (missverständlich, es gibt keine In-Game-Mod) |
| Launcher | die Windows-App | „Programm“, „Tool“ |
| Profil | eigene Spielinstanz mit eigenem Ordner | „Instanz“ (außer in Fachartikeln) |
| Inhalte | Mods, Modpacks, Ressourcenpakete, Shader, Datenpakete | „Addons“ |
| Mod-Loader | Fabric, Quilt, NeoForge, Forge | „Modloader“ (ohne Bindestrich) |
| Microsoft-Konto | Konto bei Microsoft | „Mojang-Konto“ (gibt es nicht mehr) |
| Minecraft-Konto / Spielername | Java-Profil mit UUID und Namen | „Account“ im deutschen Text |
| Nyron-Konto | Konto auf der Website | |
| Version | Version des Launchers | für Minecraft-Versionen immer „Minecraft-Version“ |

### 22.3 Übersetzungsdateien

- Alle sichtbaren Texte (außer langen Inhaltsdateien für Hilfe, Changelog, Recht) in Übersetzungsdateien je
  Sprache mit identischen Schlüsseln. Ein Test prüft gleiche Schlüssel in beiden Sprachen und dass kein Schlüssel
  unbenutzt ist.
- Platzhalter in Texten benannt (`{name}`, `{minutes}`), Escaping beim Einsetzen.
- Mehrzahl über eigene Schlüssel (`one`, `other`), nicht über String-Bastelei.
- Datum, Uhrzeit, Zahlen, Dateigrößen nach Sprache formatiert (Deutsch: „15. Januar 2027“, „12,4 MB“; Englisch:
  „January 15, 2027“, „12.4 MB“). Ob die Erweiterung `intl` auf dem Webspace vorhanden ist, prüft die
  Setup-Prüfung; ohne `intl` ein eigener kleiner Formatierer für genau diese Fälle.

### 22.4 Funktionsliste und Freigabe von Aussagen

- Datei `content/claims.php` (oder ähnlich) mit allen Aussagen, die die Website über Nyron trifft. Pro Eintrag:
  Schlüssel, Text de/en, Quelle (Datei oder Commit im Launcher-Repo), Status `draft` oder `approved`,
  Freigabedatum.
- Die Website zeigt nur Einträge mit `approved`. Ein Test prüft, dass keine sichtbare Vorlage eine Aussage ohne
  Eintrag enthält (Schlüsselverwendung statt Freitext).
- David gibt frei, indem er den Status setzt oder dir im Chat „freigegeben“ sagt (du trägst Datum und Quelle ein).
- Beispiele für Aussagen, die freigegeben werden müssen: „kostenlos“, „Open Source“, „ohne Administratorrechte“,
  „keine Telemetrie“, „mehrere Konten“, „Modrinth und CurseForge“, „Fabric, Quilt, NeoForge, Forge“, „Deutsch und
  Englisch“, unterstützte Minecraft-Versionen.

### 22.5 Freigabe aller Texte

`docs/TEXTE.md` listet jede Seite mit Status (Entwurf, von David freigegeben, Datum). Vor dem Livegang sind alle
freigegeben (Abschnitt 27).

---

## 23. Bilder, Pixel-Art, Logos und Icons

### 23.1 Logo und Favicons

- Quelle: `assets/brand/nyron-logo-light-lines.png` (1024 × 1024, transparent). Ins Website-Projekt nach
  `assets-src/brand/` kopieren (Quelle, nicht ausgeliefert), daraus erzeugen:
  - `logo-48.png`, `logo-96.png`, `logo-192.png`, `logo-512.png` (Kopfleiste, Footer, Dialog, Manifest)
  - `apple-touch-icon.png` (180 × 180, mit Hintergrund `--nyr-bg-0`, weil iOS Transparenz schwarz füllt)
  - `favicon.ico` (16, 32, 48) und `favicon.svg` **nur** falls es eine Vektorfassung gibt (es gibt keine; nicht
    nachzeichnen)
- Laut `assets/brand/README.md` verschwimmt das Logo bei 16 und 24 px durch den Glow. Das Logo wird **nicht** neu
  gezeichnet. Du zeigst David die erzeugten Größen nebeneinander und schlägst vor, eine vereinfachte
  Kleinformat-Variante zu beauftragen. Bis dahin werden die erzeugten Dateien benutzt.
- Logo nie auf hellem Grund, nie mit Effekten außer dem Glow, der im Bild schon steckt (in der Kopfleiste ohne
  zusätzlichen CSS-Glow; im Anmeldedialog darf ein CSS-Glow wie im Launcher dazukommen).

### 23.2 Vorhandene Pixel-Art aus dem Launcher

| Datei im Launcher | Verwendung auf der Website |
|---|---|
| `welcome-banner.png`, `welcome-wave.png` | Hero außerhalb der Feiertage (Motiv H1), Willkommensseite nach erster Anmeldung |
| `holiday-strip.png`, `winter-forest.png` | Hero vom 1.12. bis 6.1. |
| `founder-poses.png` | Fehlerseiten oder Anmeldedialog, falls passend |

Prüfe Größe und Seitenverhältnis. Passt ein Bild nicht in das Web-Layout (Hero ist breiter als die Karten im
Launcher), wird ein eigenes Motiv gerendert (23.3), nicht gestreckt.

### 23.3 Neue Motive

Mit dem Skill `byte-nyron-launcher-art` (deterministischer Renderer, Figuren im Gründer-Skin, Nyron-Palette, kein
Text im Bild). Vor dem Rendern die Liste David zeigen; er entscheidet über Motive.

| Kürzel | Wo | Format (Darstellung, Datei doppelt) | Idee (Vorschlag) |
|---|---|---|---|
| H1 | Hero Startseite | 1440 × 720 CSS-px, rechts betont, links ruhig für Text | Figur auf einem Felsvorsprung, Blick auf ein lila Nachtpanorama mit Gitterhorizont |
| H2 | Hero Feiertage | wie H1 | Winterwald, Figur winkt |
| L1 | Anmeldedialog rechts | 400 × 560 | Figur hält eine leuchtende Karte (ohne Schrift), dunkler Hintergrund |
| F1 | 404 | 480 × 320 | Figur dreht eine Karte, Fragezeichen nur als Pixelform, kein Text |
| F2 | 500 | 480 × 320 | Figur vor einem qualmenden Block |
| F3 | Wartung | 480 × 320 | Figur mit Spitzhacke an einem Block |
| W1 | Willkommen nach erster Anmeldung | 480 × 320 | Figur winkt (aus `welcome-wave.png`, falls passend) |
| O1 bis O6 | Vorschaubilder | 1200 × 630 | Szene plus Logo plus Seitenname (hier ist Schrift im Bild erlaubt, weil es kein Seitentext ist; Pixelschrift des Renderers) |

Regeln: wie 4.5 und 6.11. Alternativtexte beschreiben das Bild ohne Namen. Rein dekorative Bilder bekommen
`alt=""`.

### 23.4 Bildschirmfotos des Launchers

- Nur **echte** Bildschirmfotos aus einem Build, der der veröffentlichten Version entspricht. David liefert sie
  oder erlaubt dir, sie im Launcher-Repo mit dem Entwicklungsbuild aufzunehmen (dann mit dem
  Entwicklungsbuild nur Ansichten, die im Release genauso aussehen).
- Fenstergröße 1280 × 800 (Standardgröße des Launchers), Akzent Standard (`#C45FF0`), Rundung 0.
- Kein Kontoname im Bild: Aufnahmen im abgemeldeten Zustand oder mit einem Konto, dessen Name David freigibt.
  Der Gründer-Name gehört laut ADR 0011 nicht in Oberflächen; also kein Bildschirmfoto, auf dem „ByteDav1d“ im
  Kontoknopf oder Namensschild steht, außer David entscheidet ausdrücklich anders.
- Echte Inhalte im Bild (Mods aus der Modrinth-Suche, Minecraft-Versionen aus dem Manifest) sind erlaubt, weil sie
  echt sind. Keine Mojang-Grafiken im Bild (Spielszenen mit Minecraft-Logo, Standard-Skins).
- Anzeige im Launcherrahmen: 2 px Rahmen `--nyr-primary-a20`, `--nyr-frame-shadow`, vier Leuchtkanten in
  `--nyr-edge-glow` wie das Launcherfenster.
- Formate: WebP (verlustbehaftet, Qualität so, dass Pixelschrift scharf bleibt; prüfen) plus PNG-Rückfall nur,
  wenn nötig. `srcset` für 1x und 2x.
- Liste der benötigten Aufnahmen (Vorschlag, David bestätigt): Spielen-Seite abgemeldet; Spielen-Seite angemeldet
  (nur mit freigegebenem Konto); Profile mit echten Profilen; Inhalte-Suche; Profil-Assistent; Einstellungen →
  Darstellung; Anmeldedialog des Launchers.

### 23.5 Icons

- Solar (gefüllt, `solar:*-bold`) wie im Launcher, dazu Pixel Icons für Pixel-Elemente (Häkchen, Pfeile) und
  SVG Spinners. Kein anderes Icon-Set, keine Emojis.
- Auslieferung als ein SVG-Sprite (`public/assets/icons.svg`) mit `<symbol>`, Verwendung über `<use>`.
  Erzeugt einmalig auf Davids PC mit einem kleinen Skript `tools/build-icons.mjs` aus den Icon-Paketen, die im
  Launcher-Repo bereits als Entwicklungsabhängigkeiten liegen. Das Sprite wird eingecheckt; der Server braucht
  kein Node.
- Größen 16, 20, 24, 32, 48 px, Farbe `currentColor`.
- Marken-Icons Dritter (Microsoft, Discord, GitHub usw.) nur nach deren Richtlinien, als eigene SVG-Dateien mit
  Quelle in `docs/DESIGN.md`. Ohne Erlaubnis nur Text.
- Liste der benutzten Icons in `docs/DESIGN.md` (für die Lizenzseite und damit niemand ein zweites Set einführt).

---

## 24. Technische Festlegungen dieses Projekts

Nur was der Skill nicht schon festlegt.

### 24.1 Projekt und Repository

- Ordner: `C:\Users\david\Desktop\Projects\NyronClient\Website\` (Abschnitt 0.4).
- Gemeinsames Git-Repository mit dem Launcher (`Client/`), Remote auf GitHub wie beim Launcher.
- Struktur nach Skill. Zusätzliche Ordner dieses Projekts:

```text
assets-src/        Quellen, die nicht ausgeliefert werden (Logo-Original, Motiv-Quellen, Icon-Liste)
content/
  help/de/ help/en/          Hilfe-Artikel und FAQ (Markdown mit Kopfdaten)
  legal/de/ legal/en/        Rechtstexte (Markdown mit Kopfdaten, Archiv früherer Fassungen)
  claims.php                 freigegebene Aussagen (22.4)
lang/de.php lang/en.php      Übersetzungen der Oberfläche
public/
  assets/css/                tokens.css, base.css, components.css, pages/*.css
  assets/js/                 Module (24.5)
  assets/fonts/              woff2 + Lizenztexte
  assets/img/                Pixel-Art, Bildschirmfotos, Vorschaubilder
  assets/icons.svg           Sprite
  downloads/                 Installer (Weg B, 13.3)
storage/
  releases/releases.json     Versionsdatei (Weg B)
  avatars/                   gerenderte Köpfe (W2)
  licenses/                  Lizenzlisten des Launchers je Version (später)
tools/
  release-entry.mjs          erzeugt Einträge für releases.json (läuft lokal mit Node)
  build-icons.mjs            erzeugt das Icon-Sprite (läuft lokal mit Node)
docs/
  PROMPT.md                  dieser Prompt
  DESIGN.md                  Design-System, Markenausnahmen, Herkunft der Werte, Kontrasttabelle, Icons
  STATUS.md                  Stand und Session-Log (neueste oben)
  ROADMAP.md                 Phasen W0 bis W5 mit Checkboxen
  TEXTE.md                   Freigabestatus aller Texte
  USER_ACTIONS.md            was David tun muss (Azure, Panel, Mail, Inhalte)
  decisions/                 ADRs
  integrations/              microsoft-auth-web.md, github-releases.md, mojang-brand.md, tauri-updater.md (später)
  legal/QUELLEN.md           Quellen und Datum für jede Rechtsangabe
```

- CSS ohne Build-Schritt und ohne `@import` (verzögert das Laden): Jede Seite bindet `tokens.css`, `base.css`,
  `components.css` und genau eine Seiten-Datei ein, jeweils mit Version im Dateinamen (Caching nach Skill).
  Kein Tailwind, kein Präprozessor.

### 24.2 Konfiguration

Schlüssel in `config/config.php` (Standardwerte) und `config/config.local.php.example` (nur Platzhalter):

| Schlüssel | Standard | Bedeutung |
|---|---|---|
| `app.env` | `prod` | `dev` schaltet Galerie und Prüfroute frei |
| `app.url` | `https://nyronclient.com` | kanonische Adresse |
| `app.maintenance` | `false` | Wartungsseite (17) |
| `app.maintenance_until` | `null` | optionale Ende-Zeit |
| `announce.de`, `announce.en`, `announce.url`, `announce.until` | `null` | Ankündigungsleiste (10.4) |
| `links.github`, `links.discord`, `links.youtube`, `links.x`, `links.tiktok`, `links.instagram` | `null` | bestätigte Kanäle; nur gesetzte erscheinen |
| `releases.source` | `file` | `file` (Weg B) oder `github` (Weg A) |
| `releases.github_repo` | `null` | `owner/name` bei Weg A |
| `contact.delivery` | `off` | `off` (W1) oder `smtp` (W3) |
| `contact.to` | `contact@nyronclient.com` | Empfänger |
| `contact.from` | `null` | Absender bei SMTP |
| `mail.smtp.*` | `null` | Host, Port, Verschlüsselung, Benutzer, Passwort (nur in `config.local.php`) |
| `security.contact` | `null` | Adresse für `security.txt` |
| `auth.enabled` | `false` | Anmeldung an/aus (19.9) |
| `auth.msa.client_id` | `null` | App-ID |
| `auth.msa.client_secret` | `null` | nur in `config.local.php` |
| `auth.msa.secret_expires` | `null` | Datum, für die Warnung der Setup-Prüfung |
| `auth.msa.redirect_uri` | `https://nyronclient.com/auth/microsoft/callback` | muss exakt in Azure stehen |
| `features.accent_preview` | `false` | 12.6 |
| `legal.terms_version` | Datum der gültigen Fassung | 19.10 |

### 24.3 Datenbank (ab W2)

Tabellen für Rate-Limits, Sessions (falls in der Datenbank) und Ähnliches nach Skill. Dazu die Fachtabellen:

| Tabelle | Spalten (Auszug) | Regeln |
|---|---|---|
| `users` | `id`, `role` (`user`/`support`/`admin`), `status` (`active`/`blocked`), `locale`, `terms_version`, `terms_accepted_at`, `created_at`, `last_login_at` | Index auf `role`, `last_login_at` |
| `identities` | `id`, `user_id`, `provider` (`minecraft`), `subject` (UUID ohne Bindestriche, 32 Hex), `display_name`, `skin_texture_hash`, `avatar_file`, `linked_at`, `refreshed_at` | Unique (`provider`, `subject`), Fremdschlüssel mit Löschweitergabe |
| `user_sessions` | `id` (Hash der Session-ID), `user_id`, `created_at`, `last_seen_at`, `device_label` | für Sitzungsliste und „überall abmelden“; Aufräumen per Cron |
| `audit_log` | `id`, `user_id` (null nach Löschung), `action`, `created_at`, `request_id` | keine IP, keine Tokens; Aufbewahrung 90 Tage (in Datenschutz nennen) |
| `releases_cache` | nur bei Weg A | Version, Daten, ETag |

Migrationen nach Skill. Löschen eines Kontos entfernt `users`, `identities`, `user_sessions`, Avatar-Dateien und
setzt `audit_log.user_id` auf null (Eintrag „account_deleted“ bleibt ohne Personenbezug).

### 24.4 Seiten, die ohne Datenbank laufen

Startseite, Download, Changelog (Weg B), Hilfe, Kontakt (W1), Rechtliches und alle Fehlerseiten funktionieren
ohne Datenbankverbindung. Erst Konto und Rate-Limits brauchen sie. Fällt die Datenbank aus, bleiben die
öffentlichen Seiten erreichbar, die Anmeldung zeigt ihren Fehlerzustand, das Kontaktformular verweist auf die
E-Mail-Adresse. (Rate-Limit des Kontaktformulars ohne Datenbank: Formular nimmt dann nichts an.)

### 24.5 JavaScript-Module

Alles fortschreitende Verbesserung. Ohne JavaScript ist jede Seite benutzbar (Ausnahmen stehen bei den Komponenten).

| Modul | Aufgabe |
|---|---|
| `boot.js` | setzt Klasse `js` am `html`, lädt die anderen Module nur, wenn ihre Elemente auf der Seite sind |
| `toast.js` | Toasts (8), Flash-Übernahme, Stapelregel, Pausen |
| `nav.js` | Mobilmenü, Kopfleiste beim Scrollen, Dropdowns |
| `dialog.js` | Anmeldedialog, Löschbestätigung |
| `tabs.js` | Tabs (7.8), Schritte-Liste (12.4) |
| `copy.js` | Kopieren-Knöpfe, Link-kopieren |
| `download.js` | Betriebssystem-Erkennung (U1), Handy-Hinweis (U26) |
| `form.js` | abhängige Felder, Zeichenzähler, Fokus auf ersten Fehler (Prüfung bleibt serverseitig) |
| `toc.js` | aktives Inhaltsverzeichnis |
| `motion.js` | Pausieren des Gitters außerhalb des Bildschirms |
| `accent.js` | Akzent-Vorschau (nur wenn `features.accent_preview`) |
| `lang-hint.js` | nicht nötig, wenn der Server die Sprachleiste rendert; nur Schließen ohne Neuladen |

Kein Modul größer als nötig, keine Abhängigkeiten von Dritten.

### 24.6 Tests (projektspezifisch, zusätzlich zur Pipeline des Skills)

- Übersetzungen: gleiche Schlüssel, keine ungenutzten, keine leeren Werte.
- Routen: jede Route in beiden Sprachen erreichbar, Zuordnung de/en vollständig, Weiterleitungen 301 korrekt.
- Versionsdatei: gültige, ungültige, leere, fehlende Datei; Sortierung; Kanal; nicht erlaubter Host.
- Markdown-Umfang: nur erlaubte Elemente, Skripte und Ereignis-Attribute werden entfernt, nur `https`-Links.
- Kontaktformular: alle Feldregeln, abhängige Felder serverseitig, Versand aus und an (mit Test-Mailer).
- Toasts: Flash wird genau einmal angezeigt; Stapelregel (Unit-Test des Moduls im Browser oder per kleinem
  Testlauf im Galerie-Modus).
- Anmeldung: jede Fehlerantwort aus Anhang C mit gefälschten Antworten der Dienste (Mock des HTTP-Clients),
  `state` falsch, doppelt, abgelaufen; Code-Tausch schlägt fehl; Tokens tauchen in keinem Log und keiner Session
  auf (Test durchsucht beides nach den Mock-Token-Werten).
- Avatar: falscher Host, zu groß, kein PNG, falsche Maße, GD fehlt.
- Konto: Export enthält alles und nichts Geheimes; Löschen entfernt alles.
- Verbotene Begriffe: Test oder Skript im Projekt, das die Suche aus 4.1 ausführt, ohne die Begriffe in eine Datei
  zu schreiben (Begriffe als Argument übergeben).

### 24.7 Cron-Jobs

| Job | Takt | Aufgabe |
|---|---|---|
| Aufräumen | stündlich | abgelaufene Sessions, Rate-Limit-Einträge, `state`-Einträge |
| Releases | alle 15 Minuten | nur bei Weg A |
| Avatare | täglich | verwaiste Dateien löschen |
| Inaktive Konten | täglich | nach Entscheidung (18.2, Punkt 7) |
| Audit | täglich | Einträge älter als 90 Tage löschen |

### 24.8 Suchmaschinen und Metadaten

- `sitemap.xml` mit allen öffentlichen Seiten beider Sprachen und `hreflang`-Alternativen.
- `robots.txt`: alles erlaubt außer `/konto`, `/auth`, `/dev`; Verweis auf die Sitemap.
- Kanonische Adresse je Seite.
- Strukturierte Daten (JSON-LD, als Datenblock mit Nonce nach CSP des Skills): `Organization` (Name, Logo,
  Adresse aus dem Impressum, nur bestätigte Profile in `sameAs`) und `SoftwareApplication` für Nyron Client
  (Name, Betriebssystem Windows, Kategorie Spiel-Zubehör, Version und Download-Adresse nur, wenn es eine Version
  gibt, `offers` mit Preis 0 nur, wenn „kostenlos“ freigegeben ist). **Keine** Bewertungen (`aggregateRating`).
- Seitenbeschreibungen (`meta description`) je Seite und Sprache, aus der Übersetzungsdatei, freigegeben wie
  andere Texte.

### 24.9 Ergänzungen zur Setup-Prüfung

Zusätzlich zu dem, was der Skill verlangt, meldet die Setup-Prüfung dieses Projekts:

- GD vorhanden (für Avatare), `intl` vorhanden (sonst Hinweis, dass der eigene Formatierer läuft)
- `storage/releases/releases.json` gültig, Anzahl Versionen, neueste Version
- Schriften, Icon-Sprite und Vorschaubilder vorhanden
- Anmeldung: Client-ID gesetzt, Geheimnis gesetzt (nur ja/nein), Ablaufdatum und Warnung ab 30 Tagen
- Kontakt: Versand an/aus, SMTP erreichbar (nur, wenn an)
- Impressum vollständig (alle Pflichtfelder aus 18.1 gesetzt) und alle Rechtstexte freigegeben

### 24.10 Leistung (projektspezifisch)

- Erster Bildschirm der Startseite: Hero-Bild als größtes Element, nicht verzögert geladen,
  `fetchpriority="high"`, Größe so klein wie möglich (Pixel-Art komprimiert gut als PNG mit wenigen Farben).
- Höchstens zwei vorgeladene Schriftdateien (6.4).
- Bildschirmfotos verzögert laden, außer dem ersten sichtbaren.
- Kein JavaScript im kritischen Pfad außer `boot.js` (klein, `type="module"`).

---

## 25. Phasen und Abnahme

Jede Phase endet mit: Pipeline des Skills grün, Bericht nach Skill, Bildschirmfotos bei 375, 900 und 1440 px,
Suche nach verbotenen Begriffen ohne Treffer, `docs/STATUS.md` und `docs/ROADMAP.md` aktualisiert, Commit. Dann
**anhalten** und auf Davids Freigabe warten.

### Phase W0: Fundament und Design

- [ ] Projekt nach Skill angelegt, Repository, `docs/` mit allen Dateien aus 24.1
- [ ] Tokens (Anhang A), Schriften mit `size-adjust`, Icon-Sprite, Grundstile
- [ ] Alle Komponenten aus Abschnitt 7 und 8 mit allen Zuständen
- [ ] Komponenten-Galerie `/dev/komponenten`
- [ ] Kopfleiste und Footer (ohne Kontoteil), Sprachumschaltung mit Routen-Zuordnung
- [ ] `docs/DESIGN.md` mit Markenausnahmen, Herkunft der Werte, Kontrasttabelle, Schriftprüfung
- **Abnahme:** David sieht die Galerie (Bildschirmfotos oder lokal) und sagt, ob es nach Launcher aussieht.
  Besonders: Buttons, Toasts (vier schnell hintereinander auslösen), Felder, Kopfleiste, Footer.

### Phase W1: Öffentliche Seiten

- [ ] Startseite (12), Download (13) mit Versionsdatei und allen Zuständen, Changelog mit Feed (14)
- [ ] Hilfe mit FAQ, Suche, Artikeln, Anmeldefehler-Seiten (15)
- [ ] Kontakt mit Versand aus (16.4), Sicherheitskontakt
- [ ] Rechtliche Seiten als Entwürfe (18), Druckansicht
- [ ] Fehler- und Wartungsseiten (17)
- [ ] Vorschaubilder, Favicons, Sitemap, Robots, `security.txt`, strukturierte Daten
- [ ] Pixel-Art-Motive gerendert und freigegeben
- **Abnahme:** alle Seiten in beiden Sprachen, ohne Version und mit einer Testversion (nur lokal, Testdaten nur
  in Tests bzw. einer lokalen Testdatei, nie auf dem Server), alle Zustände des Download-Knopfs, Kontaktformular
  zeigt ehrlich „Noch nicht verschickt“, Footer mit allen Links, Toasts oben rechts mit höchstens drei. Erst danach
  der erste Upload auf den Webspace, zunächst mit Wartungsseite für Besucher, bis die Checkliste (27) erfüllt ist.

### Phase W2: Konto

- [ ] Prüflauf der Anmeldekette (19.11 Schritt 1) mit Ergebnis in `docs/integrations/microsoft-auth-web.md`
- [ ] Datenbank, Anmeldung, Callback, Session, Abmelden, Sitzungen, Avatar, Kontoseite, Export, Löschen
- [ ] Anmeldedialog, Kopfleiste mit Konto, Fehlerseiten der Anmeldung
- [ ] Nutzungsbedingungen bei erster Anmeldung, Datenschutzerklärung ergänzt
- **Abnahme:** David meldet sich mit seinem Konto an, sieht Name und Kopf, meldet sich ab, exportiert, löscht
  ein Testkonto (falls er ein zweites hat). Fehlerfälle per Mock nachgewiesen.

### Phase W3: Kontaktformular verschickt

- [ ] SMTP über das Postfach der Domain, SPF, DKIM, DMARC geprüft (passiv, wie im Skill)
- [ ] `contact.delivery` = `smtp`, Referenz-ID, Datenschutzerklärung angepasst
- **Abnahme:** Testnachricht kommt an, `Reply-To` stimmt, Rate-Limit greift.

### Phase W4: Ticket-System

- Vorher: Feinkonzept mit David (20.2), eigene Abnahmekriterien.

### Phase W5: Spätere Erweiterungen

- Update-Datei für den Auto-Updater (U9), Deep-Links (U10), Anmeldung über den Launcher (U11), Presse-Seite (U21),
  öffentliche Wunschliste (20.2), Benachrichtigung in Community-Kanälen (U29). Jede einzeln nach Freigabe.

---

## 26. Was David liefern oder entscheiden muss

Du fragst diese Punkte in der ersten Session gesammelt ab (kurz, als Liste) und trägst sie in
`docs/USER_ACTIONS.md` ein. Fehlende Antworten blockieren nur das, was davon abhängt.

| Nr. | Thema | Frage bzw. Lieferung | Empfehlung | blockiert |
|---|---|---|---|---|
| D1 | Impressum | Geschäftsführung, Registergericht, HRB-Nummer, USt-IdNr., zweiter Kontaktweg | | Livegang |
| D2 | Recht | Prüfung und Freigabe der Entwürfe für Datenschutz, Nutzungsbedingungen, Lizenzen | Prüfung durch Fachleute | Livegang |
| D3 | Preis | Ist Nyron kostenlos, und darf die Website das sagen? | ja, falls zutreffend | Aussage „kostenlos“ |
| D4 | Quellcode | entfällt: eigene Lizenz, Quellcode bleibt privat (Launcher-ADR 0012) | – | – |
| D5 | Versionen | Weg A oder B für die Versionsdaten | B jetzt, A später | Download |
| D6 | Kanäle | Welche Community-Kanäle gibt es (Adressen)? | nur aktive | Footer-Spalte Community |
| D7 | Azure | Weg A oder B für die App; Plattform „Web“ und Geheimnis anlegen (Anleitung von dir) | A | W2 |
| D8 | Mojang | Bedingungen der Freigabe vom 17.12.2026 (gilt sie für eine Website?) | nachsehen | W2 |
| D9 | KeyHelp | Domain `nyronclient.com` angelegt, SSL, Version laut Skill, Datenbank, FTP-Zugang | nach Skill | Upload |
| D10 | Mail | Postfach `contact@`, Absender `no-reply@`, Weiterleitung `security@` | so | W3, `security.txt` |
| D11 | Texte | Freigabe Hero-Überschrift (Anhang B), Funktionsliste (22.4), FAQ | | W1 |
| D12 | Bilder | Bildschirmfotos des Launchers (23.4), Freigabe der Pixel-Art-Motive (23.3) | | W1 |
| D13 | Logo | Kleinformat-Variante für Favicons beauftragen? | ja | nur Schärfe der Favicons |
| D14 | Akzent-Vorschau | einbauen? (12.6) | ja | nichts |
| D15 | Konten | Mindestalter, Löschung inaktiver Konten | 16, 24 Monate | W2 |
| D16 | Kontakt | Eingangsbestätigung per Mail? Löschfrist der Mails? | nein, 12 Monate | W3 |
| D17 | Lizenz Website | Lizenz des Website-Codes und der Inhalte | nicht veröffentlichen, alle Rechte vorbehalten | Lizenzseite Punkt 8 |
| D18 | Externe Links | Externe Links im selben Tab oder neuem Tab? | selber Tab | nichts |
| D19 | Repository | Remote für das Website-Repository? | privat auf GitHub | nichts |
| D20 | Ankündigung | Gibt es zum Start eine Ankündigung (10.4)? | keine | nichts |

---

## 27. Checkliste vor dem Livegang

Erst wenn alles abgehakt ist, wird die Wartungsseite für Besucher abgeschaltet.

- [ ] Impressum vollständig (D1), von jeder Seite erreichbar
- [ ] Datenschutz, Nutzungsbedingungen, Lizenzen von David freigegeben (D2), „Stand“-Datum gesetzt
- [ ] Mojang-Disclaimer auf jeder Seite und im Anmeldedialog, Wortlaut wie im Launcher
- [ ] Suche nach verbotenen Begriffen ohne Treffer (4.1)
- [ ] Keine unbestätigten Aussagen (22.4), alle Texte freigegeben (22.5)
- [ ] Download-Zustand korrekt (mit oder ohne Version); bei Version: Prüfsumme gegen die Datei auf dem Server
      geprüft, Datei lädt, `/lizenzen/lizenz.txt` entspricht `LICENSE` dieser Version
- [ ] Kontaktformular zeigt den richtigen Zustand (aus oder an)
- [ ] Anmeldung: nur wenn W2 abgenommen, sonst `auth.enabled` = `false` und nirgends ein Hinweis darauf
- [ ] Pipeline des Skills grün, passive Live-Prüfungen der eigenen Domain bestanden (Header, TLS, Weiterleitungen,
      gesperrte Ordner), Ergebnisse im Bericht
- [ ] Bildschirmfotos 375, 900, 1440 px aller Seitentypen in beiden Sprachen, KI-Merkmale-Abnahme des Skills
      durchgeführt, Treffer den Markenausnahmen (5) zugeordnet
- [ ] Tastaturtest: jede Seite nur mit Tastatur bedienbar, Fokus immer sichtbar, Toasts lesbar
- [ ] Reduzierte Bewegung getestet (Gitter steht, keine Eingangsanimation)
- [ ] Vorschaubild-Test (Link in einem Messenger oder einem Prüfwerkzeug für Open Graph, ohne private Daten)
- [ ] `security.txt` mit gültiger Adresse und Ablaufdatum
- [ ] 404, 500, Wartung geprüft
- [ ] Setup-Prüfung abgeschaltet (wie im Skill)

---

## 28. Anhang A: Design-Tokens zum Übernehmen

Werte aus `apps/launcher/src/styles/tokens.css` (Stand 17.12.2026), für die Website ergänzt um Abstände, Breiten
und Kopfleiste. Diese Datei wird `public/assets/css/tokens.css` des Website-Projekts. Die Akzentfarbe ist auf der
Website fest (keine Einstellung), bleibt aber der einzige Ausgangswert.

```css
:root {
  /* ---- Accent: the only source colour ---- */
  --nyr-primary: #c45ff0;
  --nyr-primary-light: color-mix(in srgb, var(--nyr-primary) 80%, white);
  --nyr-primary-dark: color-mix(in srgb, var(--nyr-primary) 80%, black);
  --nyr-on-primary: #14091f;

  --nyr-primary-a05: color-mix(in srgb, var(--nyr-primary) 5%, transparent);
  --nyr-primary-a10: color-mix(in srgb, var(--nyr-primary) 10%, transparent);
  --nyr-primary-a15: color-mix(in srgb, var(--nyr-primary) 15%, transparent);
  --nyr-primary-a20: color-mix(in srgb, var(--nyr-primary) 20%, transparent);
  --nyr-primary-a25: color-mix(in srgb, var(--nyr-primary) 25%, transparent);
  --nyr-primary-a30: color-mix(in srgb, var(--nyr-primary) 30%, transparent);
  --nyr-primary-a40: color-mix(in srgb, var(--nyr-primary) 40%, transparent);
  --nyr-primary-a50: color-mix(in srgb, var(--nyr-primary) 50%, transparent);
  --nyr-primary-a60: color-mix(in srgb, var(--nyr-primary) 60%, transparent);
  --nyr-primary-a70: color-mix(in srgb, var(--nyr-primary) 70%, transparent);
  --nyr-primary-a80: color-mix(in srgb, var(--nyr-primary) 80%, transparent);
  --nyr-primary-light-a25: color-mix(in srgb, var(--nyr-primary-light) 25%, transparent);
  --nyr-primary-glow: color-mix(in srgb, var(--nyr-primary) 45%, transparent);

  /* ---- Surfaces: near-black tinted by the accent ---- */
  --nyr-neutral: #07060a;
  --nyr-base: color-mix(in srgb, var(--nyr-primary) 10%, black);
  --nyr-bg-0: color-mix(in srgb, var(--nyr-primary) 3%, var(--nyr-neutral));
  --nyr-bg-1: color-mix(in srgb, var(--nyr-primary) 6%, var(--nyr-neutral));
  --nyr-bg-2: color-mix(in srgb, var(--nyr-primary) 10%, var(--nyr-neutral));
  --nyr-bg-3: color-mix(in srgb, var(--nyr-primary) 15%, var(--nyr-neutral));
  --nyr-chrome: color-mix(in srgb, var(--nyr-primary) 9%, var(--nyr-neutral));
  --nyr-overlay: rgb(0 0 0 / 0.7);
  --nyr-glass-solid: color-mix(in srgb, var(--nyr-primary) 14%, #0c0b10);
  --nyr-glass-tint: rgb(8 6 12 / 0.82);
  --nyr-surface: linear-gradient(to bottom right, var(--nyr-base), rgb(0 0 0 / 0.9));
  --nyr-hero-fade: color-mix(in srgb, var(--nyr-bg-0) 92%, transparent);
  --nyr-art-scrim: color-mix(in srgb, var(--nyr-neutral) 70%, transparent);

  /* ---- Borders ---- */
  --nyr-border: color-mix(in srgb, var(--nyr-primary) 22%, #100e16);
  --nyr-border-strong: color-mix(in srgb, var(--nyr-primary) 34%, #100e16);
  --nyr-hairline: rgb(255 255 255 / 0.1);
  --nyr-hairline-strong: rgb(255 255 255 / 0.2);

  /* ---- Text ---- */
  --nyr-text-1: #f4eefb;
  --nyr-text-2: #bbadcf;
  --nyr-text-3: #8e7fa6;

  /* ---- Status ---- */
  --nyr-success: #4ade80;
  --nyr-success-text: #dcfce7;
  --nyr-warning: #fbbf24;
  --nyr-warning-text: #fff7e0;
  --nyr-danger: #f26363;
  --nyr-danger-dark: #c93c3c;
  --nyr-danger-text: #ffe4e4;
  --nyr-gray: #6b7280;
  --nyr-gray-light: #9ca3af;
  --nyr-gray-dark: #4b5563;
  --nyr-gray-text: #f3f4f6;

  /* ---- Typography ---- */
  --nyr-font-display: "Nyron SmallCaps", "JetBrains Mono Variable", monospace;
  --nyr-font-body: "Nyron Minecraft", "JetBrains Mono Variable", monospace;
  --nyr-font-mono: "JetBrains Mono Variable", Consolas, monospace;
  --nyr-text-shadow: 0 2px 6px rgb(0 0 0 / 0.9), 0 0 3px rgb(0 0 0);
  --nyr-text-shadow-sm: 0 1px 3px rgb(0 0 0 / 0.9), 0 0 2px rgb(0 0 0);

  /* ---- Shape ---- */
  --nyr-radius: 0px;

  /* ---- 3D haptics ---- */
  --nyr-shadow-3d: 0 4px 0 rgb(0 0 0 / 0.3), 0 6px 10px rgb(0 0 0 / 0.35);
  --nyr-shadow-3d-hover: 0 6px 0 rgb(0 0 0 / 0.25), 0 8px 12px rgb(0 0 0 / 0.4);
  --nyr-shadow-3d-press: 0 2px 0 rgb(0 0 0 / 0.3), 0 3px 6px rgb(0 0 0 / 0.3);
  --nyr-shadow-3d-lg: 0 8px 0 rgb(0 0 0 / 0.3), 0 10px 15px rgb(0 0 0 / 0.35);
  --nyr-shadow-tile: 0 6px 0 rgb(0 0 0 / 0.25), 0 8px 15px rgb(0 0 0 / 0.3);
  --nyr-shadow-tile-hover: 0 8px 0 rgb(0 0 0 / 0.2), 0 10px 20px rgb(0 0 0 / 0.25);
  --nyr-shadow-tile-press: 0 3px 0 rgb(0 0 0 / 0.15), 0 4px 8px rgb(0 0 0 / 0.2);
  --nyr-inner-3d: inset 0 1px 0 var(--nyr-primary-light-a25), inset 0 0 0 1px var(--nyr-primary-a10);
  --nyr-sheen: radial-gradient(circle, rgb(255 255 255 / 0.3), transparent 70%);
  --nyr-shadow-panel: 0 12px 32px -12px rgb(0 0 0 / 0.7);

  /* ---- Glow and launcher frame ---- */
  --nyr-glow: 0 0 0 1px var(--nyr-primary), 0 0 18px var(--nyr-primary-glow);
  --nyr-frame-shadow: 0 0 15px var(--nyr-primary-a20), inset 0 0 10px var(--nyr-primary-a10);
  --nyr-edge-glow: var(--nyr-primary-a70);
  --nyr-blur: 16px;
  --nyr-blur-sm: 12px;
  --nyr-blur-toast: 8px;

  /* ---- Motion ---- */
  --nyr-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  --nyr-ease-out: cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --nyr-ease-out-strong: cubic-bezier(0.215, 0.61, 0.355, 1);
  --nyr-ease-rise: cubic-bezier(0.22, 1, 0.36, 1);
  --nyr-ease-toast-in: cubic-bezier(0.22, 1.2, 0.36, 1);
  --nyr-dur-hover: 120ms;
  --nyr-dur-fade: 180ms;
  --nyr-dur-press: 200ms;
  --nyr-dur-panel: 240ms;
  --nyr-dur-toast-out: 250ms;
  --nyr-dur-toast-in: 400ms;
  --nyr-dur-rise: 550ms;
  --nyr-dur-sweep: 650ms;
  --nyr-dur-grid: 10s;

  /* ---- Layers ---- */
  --nyr-z-header: 10;
  --nyr-z-dropdown: 50;
  --nyr-z-drawer: 60;
  --nyr-z-modal: 100;
  --nyr-z-toast: 200;
  --nyr-z-tooltip: 300;
  --nyr-z-skip: 400;

  /* ---- Website layout (new, not in the launcher) ---- */
  --nyr-header-height: 72px;
  --nyr-container: 1200px;
  --nyr-gutter: clamp(16px, 4vw, 32px);
  --nyr-space-1: 4px;
  --nyr-space-2: 8px;
  --nyr-space-3: 12px;
  --nyr-space-4: 16px;
  --nyr-space-5: 24px;
  --nyr-space-6: 32px;
  --nyr-space-7: 48px;
  --nyr-space-8: 64px;
  --nyr-space-9: 96px;
  --nyr-space-10: 128px;
  --nyr-measure: 68ch;
  --nyr-measure-legal: 72ch;
}

@media (max-width: 899px) {
  :root {
    --nyr-header-height: 64px;
  }
}
```

Hinweise:

- Die Kommentare in der Datei sind englisch (Code-Regel), die Herkunft steht in `docs/DESIGN.md`.
- Der Block `@supports not (color: color-mix(...))` mit festen Ersatzwerten (6.2) kommt ans Ende dieser Datei.
- Tokens, die der Launcher hat und die Website nicht braucht (Sidebar, Rail, Loader-Farben, Willkommen-Ebene),
  werden nicht übernommen.

---

## 29. Anhang B: Textentwürfe

Alle Texte sind **Entwürfe**. Aussagen in eckigen Klammern hängen von Freigaben ab (22.4, Abschnitt 26). Keine
Gedankenstriche. Englisch jeweils darunter.

### 29.1 Navigation und feste Beschriftungen

| Schlüssel | Deutsch | Englisch |
|---|---|---|
| `nav.download` | Download | Download |
| `nav.changelog` | Changelog | Changelog |
| `nav.help` | Hilfe | Help |
| `nav.contact` | Kontakt | Contact |
| `nav.sign_in` | Anmelden | Sign in |
| `nav.account` | Mein Konto | My account |
| `nav.sign_out` | Abmelden | Sign out |
| `nav.language` | Sprache | Language |
| `nav.menu` | Menü | Menu |
| `nav.skip` | Zum Inhalt springen | Skip to content |
| `nav.top` | Nach oben | Back to top |
| `footer.launcher` | Launcher | Launcher |
| `footer.help` | Hilfe | Help |
| `footer.community` | Community | Community |
| `footer.legal` | Rechtliches | Legal |
| `footer.imprint` | Impressum | Imprint |
| `footer.privacy` | Datenschutz | Privacy policy |
| `footer.terms` | Nutzungsbedingungen | Terms of service |
| `footer.licenses` | Lizenzen | Licenses |
| `footer.requirements` | Systemanforderungen | System requirements |
| `footer.checksum` | Prüfsumme | Checksum |
| `footer.sign_in_help` | Anmeldeprobleme | Sign-in problems |
| `footer.security` | Sicherheitslücke melden | Report a vulnerability |
| `common.external` | öffnet externe Seite | opens an external site |
| `common.copy` | Kopieren | Copy |
| `common.close` | Schließen | Close |
| `common.retry` | Erneut versuchen | Try again |
| `common.updated` | Stand: {date} | Last updated: {date} |
| `lang.hint` | This page is also available in English. | Diese Seite gibt es auch auf Deutsch. |
| `lang.switch` | Switch to English | Auf Deutsch wechseln |

### 29.2 Startseite

Hero-Überschrift, drei Vorschläge (David wählt einen oder schreibt einen eigenen):

| Vorschlag | Deutsch (Zeile 1 / Zeile 2 in Akzent) | Englisch |
|---|---|---|
| A | „Minecraft: Java Edition“ / „mit Nyron starten.“ | „Minecraft: Java Edition“ / „launched with Nyron.“ |
| B | „Jede Version“ / „in ihrem eigenen Profil.“ | „Every version“ / „in its own profile.“ |
| C | „Mods, Profile und Konten“ / „an einem Ort.“ | „Mods, profiles and accounts“ / „in one place.“ |

Unterzeile (hängt an Freigaben):

- DE: „Nyron Client ist ein Launcher für Minecraft: Java Edition auf Windows. Du meldest dich mit Microsoft an,
  legst Profile mit eigenen Ordnern an und installierst Mods von Modrinth und CurseForge direkt im Launcher.“
- EN: „Nyron Client is a launcher for Minecraft: Java Edition on Windows. Sign in with Microsoft, create profiles
  with their own folders and install mods from Modrinth and CurseForge right inside the launcher.“

Eckdaten unter dem Knopf:

- DE: „Windows 10 und 11 (64 Bit)“, „Ohne Administratorrechte“, „Anmeldung mit Microsoft“, [„Kostenlos“]
- EN: „Windows 10 and 11 (64-bit)“, „No admin rights needed“, „Sign in with Microsoft“, [„Free“]

Funktionen (Überschrift in zwei Zeilen):

- DE: „Was der Launcher“ / „für dich erledigt.“
- EN: „What the launcher“ / „takes care of.“

Tab-Texte (nur nach Freigabe der jeweiligen Funktion):

| Tab | Deutsch | Englisch |
|---|---|---|
| Konten | Melde dich mit mehreren Microsoft-Konten an und wechsle mit einem Klick. Deine Anmeldung bleibt verschlüsselt auf deinem PC. | Sign in with several Microsoft accounts and switch with one click. Your sign-in stays encrypted on your PC. |
| Profile | Jedes Profil hat seine Minecraft-Version, seinen Mod-Loader und einen eigenen Ordner für Mods, Einstellungen und Welten. | Every profile has its own Minecraft version, mod loader and folder for mods, settings and worlds. |
| Inhalte | Suche Mods, Ressourcenpakete, Shader und Datenpakete auf Modrinth und CurseForge. Abhängigkeiten installiert der Launcher mit. | Search mods, resource packs, shaders and data packs on Modrinth and CurseForge. The launcher installs dependencies for you. |
| Spielermodell | Dein Skin als 3D-Modell auf der Startseite des Launchers, mit Bewegungen, wenn du gerade nichts tust. | Your skin as a 3D model on the launcher's home screen, moving around while you wait. |
| Darstellung | Akzentfarbe, Ecken und Hintergrund stellst du selbst ein. | Pick your own accent colour, corners and background. |

Sicherheit (Überschrift und Punkte):

- DE Überschrift: „Deine Anmeldung bleibt bei dir.“; EN: „Your sign-in stays with you.“
- Punkte DE: „Anmeldung direkt bei Microsoft. Dein Passwort sieht Nyron nie.“ · „Anmeldedaten verschlüsselt mit
  Windows, nur für deinen Windows-Benutzer lesbar.“ · „Spieldateien kommen nur von Mojang.“ · „Keine Telemetrie,
  keine Werbung.“
- Punkte EN: „You sign in directly with Microsoft. Nyron never sees your password.“ · „Sign-in data is encrypted
  by Windows and readable only by your Windows user.“ · „Game files come from Mojang only.“ · „No telemetry,
  no ads.“

(Die Mittelpunkte trennen hier nur Einträge im Prompt; auf der Website ist es eine Liste.)

Abschluss:

- DE: „Bereit für“ / „deinen ersten Start?“ Satz: „Installieren, mit Microsoft anmelden, Profil anlegen.“
- EN: „Ready for“ / „your first launch?“ Sentence: „Install, sign in with Microsoft, create a profile.“

Footer-Satz:

- DE: „Nyron Client ist ein Launcher für Minecraft: Java Edition auf Windows.“
- EN: „Nyron Client is a launcher for Minecraft: Java Edition on Windows.“

### 29.3 Download

| Schlüssel | Deutsch | Englisch |
|---|---|---|
| `download.title` | Download | Download |
| `download.intro` | Lade Nyron Client für Windows herunter und prüfe die Datei, bevor du sie startest. | Download Nyron Client for Windows and check the file before you run it. |
| `download.button` | Download | Download |
| `download.button_sub` | Version {version} für Windows | Version {version} for Windows |
| `download.other_os` | Nyron Client gibt es derzeit nur für Windows 10 und 11. | Nyron Client is currently available for Windows 10 and 11 only. |
| `download.for_windows` | Für Windows laden | Download for Windows |
| `download.none_title` | Noch keine öffentliche Version | No public version yet |
| `download.none_text` | Nyron Client ist in Entwicklung. Sobald die erste Version erscheint, kannst du sie hier laden. | Nyron Client is in development. As soon as the first version is out, you can download it here. |
| `download.version` | Version | Version |
| `download.date` | Veröffentlicht | Released |
| `download.size` | Größe | Size |
| `download.system` | System | System |
| `download.system_value` | Windows 10 (22H2) und Windows 11, 64 Bit | Windows 10 (22H2) and Windows 11, 64-bit |
| `download.kind` | Art | Type |
| `download.kind_value` | Installer, Installation pro Benutzer | Installer, per-user installation |
| `download.checksum_title` | Prüfsumme | Checksum |
| `download.checksum_text` | Vergleiche diesen SHA-256-Wert mit dem Wert deiner Datei. Öffne dazu PowerShell im Download-Ordner und führe den Befehl aus. | Compare this SHA-256 value with the value of your file. Open PowerShell in your download folder and run the command. |
| `download.checksum_mismatch` | Stimmen die Werte nicht überein, starte die Datei nicht und schreib uns. | If the values do not match, do not run the file and contact us. |
| `download.smartscreen_title` | Windows warnt beim ersten Start | Windows shows a warning on first start |
| `download.smartscreen_text` | Der Installer ist noch nicht mit einem Code-Signatur-Zertifikat signiert. Deshalb kann Windows SmartScreen ihn als unbekannt melden. Wenn die Prüfsumme stimmt, klicke auf „Weitere Informationen“ und dann auf „Trotzdem ausführen“. | The installer is not signed with a code signing certificate yet, so Windows SmartScreen may report it as unknown. If the checksum matches, click "More info" and then "Run anyway". |
| `download.install_title` | Installation | Installation |
| `download.step1` | Starte den Installer. Administratorrechte brauchst du nicht. | Run the installer. You do not need admin rights. |
| `download.step2` | Fehlt die WebView2-Laufzeit, lädt der Installer sie selbst herunter. | If the WebView2 runtime is missing, the installer downloads it for you. |
| `download.step3` | Starte Nyron Client und melde dich mit Microsoft an. | Start Nyron Client and sign in with Microsoft. |
| `download.step4` | Lege ein Profil an und spiele. | Create a profile and play. |
| `download.requirements_title` | Systemanforderungen | System requirements |
| `download.data_title` | Wo Nyron Daten ablegt | Where Nyron stores data |
| `download.data_text` | Profile, Einstellungen und Logs liegen in deinem Benutzerordner. Anmeldedaten liegen dort nur verschlüsselt. | Profiles, settings and logs live in your user folder. Sign-in data is stored there only in encrypted form. |
| `download.uninstall_title` | Deinstallieren | Uninstall |
| `download.mobile_hint` | Nyron Client läuft auf Windows-PCs. Öffne diese Seite später am PC. | Nyron Client runs on Windows PCs. Open this page on your PC later. |
| `download.copy_link` | Link kopieren | Copy link |
| `download.prerelease_note` | Vorabversionen können Fehler enthalten. | Pre-releases may contain bugs. |

(Text zur Deinstallation erst, wenn David den echten Ablauf geprüft hat.)

### 29.4 Kontakt

| Schlüssel | Deutsch | Englisch |
|---|---|---|
| `contact.title` | Kontakt | Contact |
| `contact.intro` | Fragen zum Launcher, ein Fehler, ein Problem mit deinem Konto: Schreib uns. | Questions about the launcher, a bug, a problem with your account: write to us. |
| `contact.topic` | Thema | Topic |
| `contact.topic.launcher` | Frage zum Launcher | Question about the launcher |
| `contact.topic.bug` | Fehler melden | Report a bug |
| `contact.topic.account` | Konto und Anmeldung | Account and sign-in |
| `contact.topic.privacy` | Datenschutz | Privacy |
| `contact.topic.legal` | Rechtliches | Legal |
| `contact.topic.press` | Presse | Press |
| `contact.topic.other` | Sonstiges | Other |
| `contact.name` | Name | Name |
| `contact.email` | E-Mail-Adresse | Email address |
| `contact.email_hint` | Nur für die Antwort. | Only used to reply. |
| `contact.mc_name` | Minecraft-Name | Minecraft name |
| `contact.mc_name_hint` | Nur angeben, wenn es um dein Konto geht. | Only if it is about your account. |
| `contact.version` | Launcher-Version | Launcher version |
| `contact.version_hint` | Steht im Launcher unter Einstellungen → Über. | Shown in the launcher under Settings → About. |
| `contact.message` | Nachricht | Message |
| `contact.counter` | {count} von {max} Zeichen | {count} of {max} characters |
| `contact.optional` | optional | optional |
| `contact.required` | Pflichtfeld | Required |
| `contact.submit` | Nachricht senden | Send message |
| `contact.sending` | Wird gesendet | Sending |
| `contact.off_title` | Noch nicht verschickt | Not sent yet |
| `contact.off_text` | Der Versand über das Formular wird gerade eingerichtet. Deine Eingaben sind noch da. Schreib uns bis dahin an contact@nyronclient.com. | Sending through this form is being set up. Your input is still here. Until then, write to contact@nyronclient.com. |
| `contact.copy_message` | Nachricht kopieren | Copy message |
| `contact.open_mail` | E-Mail-Programm öffnen | Open email app |
| `contact.sent_title` | Nachricht verschickt | Message sent |
| `contact.sent_text` | Wir antworten an die angegebene Adresse. | We will reply to the address you entered. |
| `contact.reference` | Deine Referenz: {ref} | Your reference: {ref} |
| `contact.errors_title` | Bitte prüfe diese Felder | Please check these fields |
| `contact.security_title` | Sicherheitslücke gefunden? | Found a vulnerability? |
| `contact.security_text` | Bitte melde sie vertraulich an {email}. Details stehen in unserer security.txt. | Please report it confidentially to {email}. Details are in our security.txt. |
| `contact.rate_title` | Bitte kurz warten | Please wait a moment |
| `contact.rate_text` | Du kannst in {minutes} Minuten wieder eine Nachricht schicken. | You can send another message in {minutes} minutes. |

Feldfehler (Auswahl):

| Schlüssel | Deutsch | Englisch |
|---|---|---|
| `error.required` | Bitte fülle dieses Feld aus. | Please fill in this field. |
| `error.email` | Bitte gib eine gültige E-Mail-Adresse ein. | Please enter a valid email address. |
| `error.mc_name` | 3 bis 16 Zeichen: Buchstaben, Ziffern und Unterstrich. | 3 to 16 characters: letters, digits and underscore. |
| `error.version` | Bitte im Format 1.2.3 angeben. | Please use the format 1.2.3. |
| `error.too_short` | Bitte schreib mindestens {min} Zeichen. | Please write at least {min} characters. |
| `error.too_long` | Höchstens {max} Zeichen. | At most {max} characters. |
| `error.consent` | Bitte bestätige, dass du die Datenschutzhinweise gelesen hast. | Please confirm that you have read the privacy notice. |

### 29.5 Anmeldung und Konto

| Schlüssel | Deutsch | Englisch |
|---|---|---|
| `auth.dialog_title` | Bei Nyron anmelden | Sign in to Nyron |
| `auth.dialog_text` | Mit deinem Minecraft-Konto verwaltest du dein Nyron-Konto auf dieser Website. | Use your Minecraft account to manage your Nyron account on this website. |
| `auth.button` | Mit Microsoft anmelden | Sign in with Microsoft |
| `auth.redirecting` | Weiter zu Microsoft | Continuing to Microsoft |
| `auth.password_note` | Dein Passwort gibst du nur bei Microsoft ein. Nyron sieht es nie. | You only enter your password at Microsoft. Nyron never sees it. |
| `auth.no_launcher` | Noch kein Launcher? | No launcher yet? |
| `auth.welcome_title` | Willkommen bei Nyron, {name} | Welcome to Nyron, {name} |
| `auth.welcome_terms` | Ich akzeptiere die Nutzungsbedingungen. | I accept the terms of service. |
| `auth.welcome_privacy` | Wie wir deine Daten verarbeiten, steht in der Datenschutzerklärung. | How we process your data is described in the privacy policy. |
| `auth.welcome_continue` | Konto anlegen | Create account |
| `auth.welcome_cancel` | Abbrechen | Cancel |
| `account.title` | Mein Konto | My account |
| `account.member_since` | Mitglied seit {date} | Member since {date} |
| `account.minecraft` | Dein Minecraft-Konto | Your Minecraft account |
| `account.refresh_note` | Name und Skin übernehmen wir bei jeder Anmeldung neu von Mojang. | We refresh your name and skin from Mojang every time you sign in. |
| `account.sessions` | Sitzungen | Sessions |
| `account.session_current` | Diese Sitzung | This session |
| `account.sign_out_all` | Überall abmelden | Sign out everywhere |
| `account.terms` | Nutzungsbedingungen | Terms of service |
| `account.terms_accepted` | Akzeptierte Fassung vom {date} | Accepted version of {date} |
| `account.data` | Deine Daten | Your data |
| `account.export` | Daten exportieren | Export data |
| `account.delete` | Konto löschen | Delete account |
| `account.delete_text` | Wir löschen dein Nyron-Konto mit allen gespeicherten Daten sofort und endgültig. Dein Minecraft-Konto bleibt davon unberührt. | We delete your Nyron account and all stored data immediately and permanently. Your Minecraft account is not affected. |
| `account.delete_confirm` | Gib zur Bestätigung deinen Spielernamen ein: {name} | To confirm, type your player name: {name} |
| `account.delete_button` | Endgültig löschen | Delete permanently |

Toasts (Ergänzung zu 8.8, Englisch):

| Deutsch | Englisch |
|---|---|
| In die Zwischenablage kopiert | Copied to clipboard |
| Kopieren nicht möglich / Markiere den Text und kopiere ihn von Hand. | Could not copy / Select the text and copy it manually. |
| Link kopiert | Link copied |
| Angemeldet / Willkommen, {name}. | Signed in / Welcome, {name}. |
| Abgemeldet | Signed out |
| Überall abgemeldet / Alle anderen Sitzungen sind beendet. | Signed out everywhere / All other sessions have ended. |
| Sitzung abgelaufen / Melde dich erneut an, um weiterzumachen. | Session expired / Sign in again to continue. |
| Export bereit / Die Datei wird heruntergeladen. | Export ready / The file is downloading. |
| Konto gelöscht / Alle Daten zu deinem Konto sind entfernt. | Account deleted / All data for your account has been removed. |
| Die Anmeldung ist gerade abgeschaltet. | Sign-in is currently turned off. |

### 29.6 Fehlerseiten

| Seite | Deutsch (Titel / Satz) | Englisch |
|---|---|---|
| 404 | Seite nicht gefunden / Diese Adresse gibt es auf nyronclient.com nicht. | Page not found / This address does not exist on nyronclient.com. |
| 404 Vorschlag | Meintest du {link}? | Did you mean {link}? |
| 403 | Kein Zugriff / Für diese Seite fehlt dir die Berechtigung. | No access / You do not have permission for this page. |
| Formular abgelaufen | Das Formular ist abgelaufen / Lade die Seite neu und versuche es noch einmal. | The form has expired / Reload the page and try again. |
| 429 | Zu viele Anfragen / Bitte warte {minutes} Minuten. | Too many requests / Please wait {minutes} minutes. |
| 500 | Da ist etwas schiefgegangen / Wenn es wieder passiert, schreib uns und nenne diese Referenz: {ref} | Something went wrong / If it happens again, contact us and include this reference: {ref} |
| Wartung | Wartung / Wir arbeiten gerade an der Website. [Voraussichtlich bis {time}.] | Maintenance / We are working on the website. [Expected until {time}.] |

### 29.7 FAQ (Entwürfe)

Jede Antwort ist kurz; längere Anleitungen werden Hilfe-Artikel.

1. **Was ist Nyron Client?**
   DE: Ein Launcher für Minecraft: Java Edition auf Windows. Du verwaltest damit Konten, Profile und Mods und
   startest das Spiel.
   EN: A launcher for Minecraft: Java Edition on Windows. Use it to manage accounts, profiles and mods and to
   start the game.
2. **Auf welchen Systemen läuft Nyron?**
   DE: Auf Windows 10 (ab Version 22H2) und Windows 11, jeweils 64 Bit. Für andere Systeme gibt es Nyron derzeit
   nicht.
   EN: On Windows 10 (version 22H2 or later) and Windows 11, 64-bit. Nyron is currently not available for other
   systems.
3. **Brauche ich ein Minecraft-Konto?**
   DE: Ja. Du meldest dich mit einem Microsoft-Konto an, mit dem Minecraft: Java Edition gekauft wurde. Einen
   Offline-Modus gibt es nicht.
   EN: Yes. You sign in with a Microsoft account that owns Minecraft: Java Edition. There is no offline mode.
4. **Sieht Nyron mein Passwort?**
   DE: Nein. Du meldest dich im Browser direkt bei Microsoft an. Nyron bekommt nur die Freigabe für die
   Minecraft-Dienste.
   EN: No. You sign in directly with Microsoft in your browser. Nyron only receives access to the Minecraft
   services.
5. **Wo speichert Nyron meine Anmeldung?**
   DE: Auf deinem PC, verschlüsselt mit einer Funktion von Windows, die nur dein Windows-Benutzer entschlüsseln
   kann.
   EN: On your PC, encrypted with a Windows feature that only your Windows user can decrypt.
6. **Warum warnt Windows beim Installieren?**
   DE: Der Installer ist noch nicht signiert. Prüfe die Prüfsumme auf der Download-Seite und starte ihn dann über
   „Weitere Informationen“ und „Trotzdem ausführen“.
   EN: The installer is not signed yet. Check the checksum on the download page, then start it via "More info"
   and "Run anyway".
7. **Woher kommen die Spieldateien?**
   DE: Ausschließlich von den Servern von Mojang. Nyron stellt keine Spieldateien bereit.
   EN: Only from Mojang's servers. Nyron does not host any game files.
8. **Woher kommen die Mods?**
   DE: Von Modrinth und CurseForge. Wenn ein Autor Downloads durch andere Programme nicht erlaubt, lädt Nyron die
   Datei nicht herunter und zeigt dir den Weg über die Projektseite.
   EN: From Modrinth and CurseForge. If an author does not allow downloads through third-party apps, Nyron does
   not download the file and shows you the way via the project page.
9. **Sammelt Nyron Daten über mich?**
   DE: Der Launcher sendet keine Nutzungsdaten an uns. Welche Dienste er für Anmeldung, Spieldateien und Mods
   anspricht, steht in der Datenschutzerklärung.
   EN: The launcher does not send usage data to us. Which services it contacts for sign-in, game files and mods is
   listed in the privacy policy.
10. **[Ist Nyron kostenlos?]** nur nach D3.
11. ~~[Ist der Quellcode offen?]~~ entfällt (D4): Nyron ist nicht quelloffen.
12. **Wie deinstalliere ich Nyron?** Text nach Prüfung des echten Deinstallers.
13. **Wie melde ich einen Fehler?**
    DE: Über das Kontaktformular mit dem Thema „Fehler melden“. Nenne die Launcher-Version und was du gemacht hast.
    EN: Through the contact form with the topic "Report a bug". Include the launcher version and what you did.
14. **Brauche ich ein Konto auf dieser Website?** (ab W2)
    DE: Nein. Für den Launcher brauchst du es nicht. Das Website-Konto ist für Support-Funktionen gedacht.
    EN: No. You do not need it for the launcher. The website account is for support features.

### 29.8 Seitentitel und Beschreibungen

| Seite | Titel DE | Beschreibung DE | Titel EN | Beschreibung EN |
|---|---|---|---|---|
| Start | Nyron Client: Launcher für Minecraft: Java Edition | Launcher für Minecraft: Java Edition auf Windows mit Profilen, Mods von Modrinth und CurseForge und Microsoft-Anmeldung. | Nyron Client: launcher for Minecraft: Java Edition | Launcher for Minecraft: Java Edition on Windows with profiles, mods from Modrinth and CurseForge and Microsoft sign-in. |
| Download | Download \| Nyron Client | Nyron Client für Windows 10 und 11 herunterladen, Prüfsumme und Installation. | Download \| Nyron Client | Download Nyron Client for Windows 10 and 11, checksum and installation. |
| Changelog | Changelog \| Nyron Client | Alle Versionen von Nyron Client mit Änderungen. | Changelog \| Nyron Client | Every version of Nyron Client with its changes. |
| Hilfe | Hilfe \| Nyron Client | Antworten zu Installation, Anmeldung, Profilen und Mods. | Help \| Nyron Client | Answers about installation, sign-in, profiles and mods. |
| Kontakt | Kontakt \| Nyron Client | Schreib uns zu Launcher, Konto oder Datenschutz. | Contact \| Nyron Client | Contact us about the launcher, your account or privacy. |

---

## 30. Anhang C: Fehlercodes der Anmeldung

Quelle: `docs/integrations/microsoft-auth.md` und `apps/launcher/src/i18n/*/auth.json` im Launcher-Repo. Slug
für `/hilfe/anmeldung/{slug}`. Links vor Veröffentlichung prüfen.

| Slug | Auslöser | Titel (DE) | Was der Nutzer tun kann | Offizieller Link |
|---|---|---|---|---|
| `abgebrochen` / `cancelled` | `error=access_denied` von Microsoft | Anmeldung abgebrochen | Erneut versuchen, im Microsoft-Fenster zustimmen | |
| `abgelaufen` / `expired` | `state` unbekannt oder älter als 10 Minuten | Anmeldung abgelaufen | Erneut starten | |
| `fehlgeschlagen` / `failed` | anderer OAuth-Fehler, Code-Tausch abgelehnt, XErr 2148916262 nach einem Wiederholversuch | Anmeldung fehlgeschlagen | Erneut versuchen; bleibt es, Kontakt mit Referenz | |
| `nicht-freigeschaltet` / `not-available` | 403 bei `login_with_xbox` | Anmeldung gerade nicht verfügbar | Später erneut versuchen (Hinweis an David nur im Log) | |
| `nicht-gekauft` / `not-owned` | Entitlements leer | Minecraft: Java Edition nicht gekauft | Mit dem richtigen Konto anmelden oder das Spiel kaufen | `https://www.minecraft.net/` |
| `kein-java-profil` / `no-profile` | Profil 404 | Noch kein Java-Profil | Spielernamen auf minecraft.net festlegen oder einmal den offiziellen Launcher starten | `https://www.minecraft.net/msaprofile/mygames/editprofile` |
| `xbox-gesperrt` / `xbox-banned` | XErr 2148916227 | Konto von Xbox gesperrt | Kein Selbsthilfe-Weg; Xbox-Support | |
| `xbox-profil` / `xbox-no-profile` | XErr 2148916233 | Noch kein Xbox-Profil | Einmal auf der Xbox-Seite anmelden, um das Profil anzulegen | `https://account.xbox.com/` |
| `xbox-land` / `xbox-country` | XErr 2148916235 | Xbox Live im Land nicht verfügbar | Land des Microsoft-Kontos prüfen | |
| `altersbestaetigung` / `age-verification` | XErr 2148916236, 2148916237 | Altersbestätigung nötig | Auf der Xbox-Kontoseite bestätigen | `https://account.xbox.com/` |
| `kinderkonto` / `child-account` | XErr 2148916238 | Kinderkonto | Ein Erwachsener fügt das Konto einer Microsoft-Familie hinzu | `https://account.microsoft.com/family` |
| `zu-viele-versuche` / `rate-limited` | 429 von einem Dienst oder eigenes Rate-Limit | Zu viele Anmeldeversuche | Wartezeit abwarten | |
| `dienst-nicht-erreichbar` / `service-unavailable` | Netzwerkfehler, Zeitüberschreitung, 5xx | Microsoft oder Mojang nicht erreichbar | Später erneut versuchen, Statusseite (U12) | Xbox-Statusseite (prüfen) |

Texte für die Ergebnisseiten (DE, gekürzt aus dem Launcher; Englisch aus `apps/launcher/src/i18n/en/auth.json`):

- **Nicht gekauft:** „Mit diesem Microsoft-Konto ist Minecraft: Java Edition nicht gekauft. Melde dich mit dem
  Konto an, dem das Spiel gehört.“
- **Kein Java-Profil:** „Dieses Konto hat noch kein Java-Edition-Profil. Lege auf minecraft.net einen
  Spielernamen fest oder starte einmal den offiziellen Launcher, und versuche es dann erneut.“
- **Xbox gesperrt:** „Dieses Microsoft-Konto ist von Xbox gesperrt und kann Minecraft nicht nutzen.“
- **Kein Xbox-Profil:** „Dieses Microsoft-Konto hat noch kein Xbox-Profil. Melde dich einmal auf der Xbox-Seite
  an, um es anzulegen, und versuche es dann erneut.“
- **Land:** „Xbox Live ist in dem Land, das in deinem Microsoft-Konto steht, nicht verfügbar.“
- **Alter:** „Für dieses Konto ist eine Altersbestätigung nötig. Erledige sie auf der Xbox-Kontoseite und versuche
  es dann erneut.“
- **Kinderkonto:** „Das ist ein Kinderkonto. Ein Erwachsener muss es zuerst einer Microsoft-Familie hinzufügen.“
- **Zu viele Versuche:** „Zu viele Anmeldeversuche in kurzer Zeit. Bitte warte {minutes} Minuten.“

---

## 31. Anhang D: Beobachtungen auf der Referenzseite

Angesehen am 17.12.2026 im Browser (Desktop 1440 × 900). Nur Aufbau und Abläufe; Inhalte, Texte, Marke und
Farben werden nicht übernommen (Regel 4.1).

**Kopfleiste:** links Logo plus Wortmarke in Pixelschrift, daneben zwei Textlinks (Wünsche und Fehler, Blog);
rechts ein Shop-Knopf, „Anmelden“ und ein voller Download-Knopf. Darüber eine Event-Leiste mit Countdown
(entfällt bei Nyron).

**Hero:** links zweizeilige Überschrift in Pixelschrift, zweite Zeile in Akzentfarbe, darunter zwei Sätze, ein
großer Download-Knopf für Windows und ein Link „andere Versionen“. Rechts ein großes Bild der Client-Oberfläche in
einem Rahmen. Hintergrund: abgedunkelte Spielszene. Darunter eine Zahlenleiste mit Spielerzahlen (entfällt).

**Funktionen:** zweizeilige Überschrift, darunter eine Tab-Leiste mit sieben Funktionen, je Tab ein Satz und ein
großes Bild. (Übernommen als Muster 12.3, mit echten Bildschirmfotos.)

**Launcher-Vorstellung:** links eine Liste mit vier Punkten (aktiver Punkt mit Kante und Fläche), rechts ein
interaktiver Nachbau des Launchers mit Beispielprofilen, der zum aktiven Punkt wechselt, darunter ein Punkt zur
Akzentfarbe, bei dem sich der Nachbau umfärbt. (Übernommen als Muster 12.4 mit echten Bildschirmfotos; die
Umfärbe-Idee als 12.6 ohne Beispieldaten.)

**Blog:** zwei Karten mit Bild, Kategorie, Datum, Titel. (Entfällt; Changelog statt Blog.)

**FAQ:** Akkordeon mit sieben Fragen. (Übernommen als 12.8 und 15.)

**Community:** zwei Wege (Chat-Server, Wünsche und Fehler) mit je einem Knopf. (Übernommen als 12.9, nur echte
Kanäle.)

**Abschluss:** großer Bereich mit Hintergrundbild, Überschrift, Download-Knopf, Hinweise auf andere Systeme.
(Übernommen als 12.10 ohne andere Systeme.)

**Cookie-Banner:** erscheint beim ersten Besuch mit Zählung von Besuchen und Klicks. (Entfällt; keine Zählung.)

**Footer:** links ein Satz zum Produkt, rechts vier Spalten (Ressourcen, Community, Rechtliches, App-Stores),
darunter eine sehr große Wortmarke in Pixelschrift, die sich beim Hereinscrollen aufbaut, ganz unten Copyright
links und Hinweis „nicht mit Mojang oder Microsoft verbunden“ rechts. (Übernommen als Abschnitt 11, ohne
Animation, ohne App-Stores.)

**Wünsche und Fehler (öffentliche Liste):** Titel, Satz, Umschalter Liste und Board, Knopf „Neuer Eintrag“ mit
Tastenkürzel, eine Statusleiste mit farbigen Anteilen je Zustand und Zählern, Filter nach Art und Plattform,
Sortierung nach Stimmen, Suche mit Tastenkürzel, Zeilen mit Stimmenzahl, Titel, Tags, Kommentarzahl, Avatar und
Datum, Knopf „Mehr laden“. (Vorlage für die optionale öffentliche Liste in W4/W5, Abschnitt 20.2.)

**Anmeldedialog:** zweigeteilt, links Logo, Titel, ein Hauptknopf „mit dem Launcher anmelden“, darunter „oder“
und ein Knopf „mit Microsoft anmelden“, ein Satz, dass das Passwort bei Microsoft bleibt, unten ein Link zum
Download; rechts ein großes Bild mit einer Spielfigur in einem Standard-Skin. (Übernommen als 19.6, nur Microsoft
in W2, eigene Pixel-Art statt Standard-Skin.)

**Lizenzseite:** Titel, Datum der letzten Änderung, drei Sätze, Tabelle mit Name, Autor, Lizenz (Links).
(Übernommen als 18.4, erweitert um GPL-Quellcode und eigene Schriften und Icons.)

---

*Ende des Prompts. Bei Unklarheiten zuerst Abschnitt 0.2 (Vorrang), dann David fragen.*
