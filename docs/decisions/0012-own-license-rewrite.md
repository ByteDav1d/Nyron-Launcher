# ADR 0012 – Eigene Lizenz: übernommene GPL-Teile neu schreiben

**Status:** umgesetzt (18.12.2026). Alle übernommenen Teile sind neu geschrieben, die Lizenz ist umgestellt
(Abschnitt „Lizenzwechsel“ am Ende). Offen: Prüfung durch einen Anwalt vor dem ersten öffentlichen Release.

## Kontext
Der Nutzer möchte, dass Nyron Client für alle frei herunterladbar ist, aber niemand es verändern, verkaufen
oder unter anderem Namen neu herausbringen darf. Das widerspricht der GPL-3.0: Sie erlaubt genau das, und
Nyron steht unter GPL-3.0-only, weil Teile aus einem GPL-3.0-Launcher übernommen wurden (ADR 0005: Forge- und
NeoForge-Lader, ADR 0009: Oberfläche 1:1 nach der Referenz). Eine eigene Lizenz ist erst möglich, wenn kein
übernommener Code mehr in Nyron steckt. Eine Version wurde noch nicht veröffentlicht, also wurde der Code
bisher an niemanden unter der GPL weitergegeben.

## Entscheidung (Nutzer, 18.12.2026)
- **Weg B:** Alle übernommenen Teile werden neu geschrieben, danach bekommt Nyron eine eigene Lizenz
  (kostenlos nutzbar und weitergebbar nur unverändert, kein Verändern, kein Verkauf, kein Umbenennen).
- **Das Aussehen bleibt** wie heute (ausdrücklicher Wunsch des Nutzers). Hinweis an den Nutzer gegeben: Auch die
  Gestaltung einer Oberfläche kann urheberrechtlich geschützt sein; ein Nachbau mit neuem Code senkt das Risiko,
  beseitigt es aber nicht. Vor dem ersten öffentlichen Release prüft ein Anwalt.

## Vorgehen
1. **Funktion beschreiben, nicht Code lesen:** Für jeden Teil wird zuerst festgehalten, was er tun muss
   (Verhalten, Eingaben, Zustände, sichtbare Maße und Zeiten). Grundlage für Formate sind die öffentlichen
   Formate selbst (z. B. das Installer-Format von Forge/NeoForge), für die Oberfläche das heutige Verhalten von
   Nyron (Bildschirm, Tests), nicht der übernommene Quelltext.
2. **Neu schreiben:** neue Struktur, eigene Namen, eigene Kommentare; nichts wird aus der alten Datei oder der
   Referenz kopiert. Maße, Farben und Zeiten bleiben gleich, damit das Aussehen bleibt.
3. **Gleiches Verhalten belegen:** bestehende Tests laufen weiter, neue Tests für jeden neuen Teil, Bildschirm
   vorher und nachher vergleichen.
4. **Herkunftshinweis entfernen,** sobald eine Datei neu ist, und hier abhaken.
5. **Am Ende:** Referenz-Quelltext (`docs/design-kit/reference-source/`) löschen, Lizenz umstellen (`LICENSE`,
   `NOTICE.md`, Lizenzfelder in `Cargo.toml`, `deny.toml`, Installer, `AGENTS.md` Regel 8,
   `PROJECT_BRIEF` 1.8 und 3.3), ADR 0005 und 0009 als abgelöst markieren, Lizenzseite der Website anpassen.

Ehrliche Grenze: Neu geschrieben wird von derselben KI, die den alten Code kennt. Ein echter Reinraum (ein
Team beschreibt, ein anderes schreibt ohne Kenntnis des Originals) ist das nicht. Die neue Struktur und das
Arbeiten nach Funktionsbeschreibung sind der bestmögliche Ersatz; die Bewertung bleibt beim Anwalt.

Die Git-Historie enthält den übernommenen Code weiter. Solange das Repository privat bleibt, wird damit nichts
weitergegeben; vor einer Veröffentlichung des Quelltexts müsste die Historie bereinigt werden.

## Was neu geschrieben wird

Stufe 1 – Forge/NeoForge-Lader (`crates/nyron-loaders/src/forge/`):

| Datei | Aufgabe | Stand |
|---|---|---|
| `forge/mod.rs` | Installer finden, Installer lesen, Versions-JSON speichern | neu (18.12.2026): aufgeteilt in `mod.rs`, `coordinate.rs`, `installer.rs`, `version_json.rs` |
| `forge/processors.rs` | Prozessor-Schritte des Installers ausführen | neu (18.12.2026): `processors.rs`, `template.rs` |

Geprüft: 23 neue Tests; echte Installationen in einem Testordner (NeoForge 21.11.48 und Forge 61.2.5 für 1.21.11
mit Prozessoren, Forge 14.23.5.2859 für 1.12.2, altes Forge 10.13.4.1614 für 1.7.10 mit `versionInfo` und
Universal-JAR), Reparatur überspringt fertige Prozessoren, Startbefehl für 1.7.10 vollständig (Trockenlauf).

Stufe 2 – UI-Kit (`apps/launcher/src/components/ui/`, dazu `lib/color.ts`, `features/theme/theme-store.ts`):
- neu (18.12.2026): Farbrechnung `features/theme/palette.ts` und Theme `features/theme/theme.ts` (ersetzen
  `color.ts` und `theme-store.ts`), Optik von Schaltflächen und Karten als eigenes Stylesheet
  `styles/controls.css` (ersetzt `design-system.ts`), `Button`, `IconButton`, `Card`, `control-sizes.ts`,
  `ActionButton`, `Collapsible`, `DropdownMenu`, `EmptyState`, `Modal`, `SearchWithFilters`,
  `SegmentedControl`, `Slider`, `Switch`, `Tabs`, `Toaster`, `Tooltip`. Akzentfarben kommen dort, wo sie
  fest sind, aus den Theme-Variablen (`--accent-aXX`) statt aus Komponenten-Zustand. Stufe 2 ist fertig.

Prüfung des Aussehens: Vor dem Neuschreiben wird der alte Stand in einem eigenen Arbeitsordner gestartet und
für jede Ansicht (Willkommen, Spielen, Profile, Mods, Skins, Capes, Screenshots, acht Einstellungs-Reiter,
UI-Kit-Galerie, 1280 × 800) jedes sichtbare Element mit Lage, Größe, Farben, Rahmen, Schatten und Schrift
erfasst. Der neue Stand muss in allen Ansichten gleich sein. Dazu kommen Bedienzustände (Dialog normal und erhöht,
alle drei Hinweisarten, Tooltips, geöffnetes und markiertes Menü, Schalter an, Segment und Reiter gewechselt,
Sortiermenü offen) und Hover-Zustände mit echter Maus (Regler, Schalter, Segment, Reiter, Tooltip,
Sortierknopf, Ordner-Knopf im Einstellungsdialog). Ergebnis Stufe 2: alles gleich.

Stufe 3 – Rahmen und Navigation (`components/layout/`, `components/background/RetroGrid.tsx`):
`AppShell`, `NavButton`, `NavTooltip`, `Rail`, `RailWidgets`, `Sidebar`, `TitleBar`, `WindowControls`,
`RetroGrid` – neu (18.12.2026), Stufe 3 ist fertig.

Für Teile, die Daten brauchen (Profilliste, Profilseite, Mod-Karten, Profil-Assistent), läuft die
Prüfung zusätzlich mit einer nur lokal genutzten Testseite, die die Anfragen der App mit festen Testdaten
beantwortet (drei Profile, drei Mods, vier Versionen; nicht eingecheckt). Rundgang: Spielen mit
Profilauswahl, Anmeldedialog, Instanzen, Benachrichtigungen, Konto, Profile als Liste und Gitter mit Menü,
Profil-Assistent (Start, eigenes Profil, Fabric, Snapshots, nächster Schritt), Profilseite mit Menü und allen
sieben Bereichen, Mods, Suche in den Einstellungen; dazu Hover auf Navigation, Verlauf, Titelleiste,
Fensterknöpfe, Profilzeile, Spielknopf, Mod-Karte, Bereichsliste und Loader-Kachel. Ergebnis Stufe 3: alles
gleich.

Stufe 4 – Seiten und Dialoge:
`features/accounts/SignedOutState`, `features/launch/PlayButton`, `features/profiles/LoaderTile`,
`features/profiles/MinecraftVersionPicker`, `features/profiles/create/StartStep`,
`features/welcome/WelcomeScreen`, `pages/content/ContentCard`, `pages/content/ContentPage`,
`pages/play/PlayPage`, `pages/profiles/ProfileDetailPage`, `pages/profiles/ProfileRow`,
`pages/profiles/ProfilesPage`, `pages/settings/AppearanceTab`, `pages/settings/GeneralTab`,
`pages/settings/SettingRow`, `pages/settings/SettingsModal`, `pages/settings/settings-search.ts` – neu
(18.12.2026), Stufe 4 ist fertig. Geprüft und unverändert gelassen, weil nur Nyrons eigener Inhalt auf den neuen
Bausteinen: `pages/settings/tabs.ts`, `AboutTab`, `AdvancedTab`, `StorageTab`;
`features/settings/settings-modal-store.ts` nur im Kommentar angepasst. Akzentwerte, die die Seiten bisher
aus dem Theme-Zustand berechnet haben, kommen jetzt aus den Theme-Variablen; Hover-Effekte, die über
React-Zustand liefen (Anmeldeknopf der Willkommensseite, „Eigenes Profil“, Import-Zeilen), sind CSS.
Nebenbei behoben: Die Suche in den Einstellungen findet jetzt auch die Zeile „Eckenrundung“.

Prüfung Stufe 4: alle 16 Ansichten, der Rundgang mit der Testseite (26 Schritte) und die 13 Hover-Punkte
gleich; die drei neuen CSS-Hover-Effekte zusätzlich gegen die Werte des alten Codes nachgemessen.

Stufe 5 – Stylesheets und Texte: `styles/reference.css`, der übernommene Teil von `styles/globals.css`,
Oberflächentexte in `i18n/*/*.json`, soweit sie aus der Referenz stammen; Kommentare, die die Referenz
nennen (`lib/motion.ts`, `components/ui/Panel.tsx`, `panel-context.ts`, `SearchInput.tsx`,
`features/appearance/accent.ts`, `features/profiles/loaders.ts`, `ProfileSwitcher.tsx`,
`create/VersionStep.tsx`, `pages/content/ContentAside.tsx`, `pages/profiles/ProfilesAside.tsx`,
`pages/library/SkinsPage.tsx`, `CapesPage.tsx`) – neu (18.12.2026), Stufe 5 ist fertig:
- `styles/reference.css` ist gelöscht. Ersatz `styles/foundation.css` enthält nur, was die App wirklich
  benutzt, eigen gegliedert und kommentiert. Entfallen sind ungenutzte Regeln (Animationen ohne Verwender,
  Kopf-Bild-Klasse, Abzeichen- und Hover-Scrollleisten-Klasse), die `::-webkit-scrollbar`-Regeln (WebView2
  ignoriert sie, weil `scrollbar-color` gesetzt ist; gemessen: Leiste 10 px vorher wie nachher) und der
  Glas-Ersatz, den `globals.css` ohnehin überschreibt. Die Toast-Animation nutzt Nyrons
  `nyr-toast-in/-out`, der kurze Fade `nyr-fade-in`.
- `globals.css`: der übernommene Teil war nur der Import von `reference.css`; Kommentare umformuliert.
- Kommentare in den genannten Dateien nennen die Referenz nicht mehr.
- Oberflächentexte geprüft (alles, was die Klon-Commits `29c3d8d` und `2ddb6d3` hinzugefügt haben): kurze
  Bedienbegriffe („Mods durchsuchen…“, „Zur Gitteransicht wechseln“) oder Nyrons eigene Formulierungen
  (Willkommen, Anmeldung mit Microsoft). Nichts Eigentümliches übrig, keine Änderung nötig; „Open Source
  (GPL-3.0)“ ändert sich mit dem Lizenzwechsel.

Prüfung Stufe 5: 16 Ansichten, Bedienzustände des UI-Kits und Rundgang mit der Testseite gleich.

## Lizenzwechsel (18.12.2026)
- `LICENSE`: eigene Lizenzbedingungen (deutsch verbindlich, englische Übersetzung). Rechteinhaber: Clear-Media UG
  (haftungsbeschränkt), wie im Impressum der Website. Erlaubt: kostenlos herunterladen, installieren, spielen,
  unverändert und kostenlos weitergeben, in Screenshots und Videos zeigen. Verboten ohne schriftliche Erlaubnis:
  verändern, zurückentwickeln (außer § 69e UrhG), verkaufen oder gegen Entgelt anbieten, unter anderem Namen
  veröffentlichen, Hinweise entfernen, Teile in andere Produkte übernehmen. Haftung nur für Vorsatz und grobe
  Fahrlässigkeit, deutsches Recht.
- `NOTICE.md`: nur noch Schriften, Icons und Bibliotheken Dritter; der Abschnitt über den übernommenen Code entfällt.
- `Cargo.toml`: `license = "LicenseRef-Nyron-Freeware"` (eigene Crates sind nicht veröffentlicht, `cargo deny`
  ignoriert sie weiter über `[licenses.private]`). Kommentare in `deny.toml` angepasst.
- Installer: Copyright „Clear-Media UG (haftungsbeschränkt)“; die Seite zum Zustimmen (`installer/disclaimer.txt`)
  fasst die Lizenz zusammen und verweist auf den vollen Text (`licenses/LICENSE.txt`, nyronclient.com/lizenzen).
- Willkommensseite: Hinweis „Open Source (GPL-3.0)“ ersetzt durch „Kostenlos nutzbar“.
- `docs/design-kit/reference-source/` gelöscht; Design-Kit, `AGENTS.md` Regel 8 (auch die Begriffs-Suche, jetzt
  mit `-I` ohne Binärdateien), `PROJECT_BRIEF` 1.8, `README.md` und `USER_ACTIONS` (Begründungstext für den
  Mojang-Antrag) angepasst; ADR 0005 und 0009 als abgelöst markiert.

Offen:
- **Anwalt:** Lizenztext, Rechteinhaber und das Risiko des beibehaltenen Aussehens prüfen lassen.
- **Lizenztexte der Bibliotheken:** MIT, Apache-2.0 und Co. verlangen, dass ihr Copyright- und Lizenztext mit
  dem Programm ausgeliefert wird. Der Installer liefert bisher nur `LICENSE`, `NOTICE.md` und die Schrift-Lizenzen
  mit. Vor dem ersten Release muss eine vollständige Liste (Rust- und npm-Abhängigkeiten) erzeugt und in
  `licenses/` mitgeliefert werden.
- **Git-Historie:** enthält den alten Code weiter; vor einer Veröffentlichung des Quelltexts bereinigen.
