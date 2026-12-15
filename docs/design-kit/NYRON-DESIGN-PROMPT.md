# Prompt: Nyron-Client-Oberfläche im Stil des Referenz-Launchers umbauen

> Kopiere alles ab der Linie in eine **neue Session** im Ordner `C:\Users\david\Desktop\Projects\NyronClient`.
> Lege vorher den Ordner `design-kit` (aus dem Norisk-Launcher-Ordner) neben dein Projekt oder nach
> `NyronClient\docs\design-kit\` – und passe in Abschnitt 2 den Pfad an, falls nötig.

---

## 1. Auftrag
Du arbeitest am Nyron Client (Tauri 2 + React + TypeScript, Rust-Backend, siehe `AGENTS.md`). Baue die
**gesamte Oberfläche** so um, dass sie in **Aufbau, Optik, Animationen und Interaktion** dem Referenz-Launcher
entspricht, der im Design-Kit dokumentiert ist – aber mit **Nyron-Identität** (Lila `#C45FF0`, eigener Name, eigene
Inhalte). Das Ziel ist ein Launcher, bei dem man den gleichen „Wow“-Eindruck hat, ohne dass er wie eine Kopie
mit anderer Farbe wirkt: gleiche Struktur und Qualität, eigene Marke.

## 2. Pflichtlektüre (in dieser Reihenfolge, vor der ersten Zeile Code)
1. `AGENTS.md`, `docs/STATUS.md`, `docs/ROADMAP.md`, `docs/PROJECT_BRIEF.md` (Abschnitte 3 und 8),
   `docs/DESIGN_SYSTEM.md`, `docs/CONVENTIONS.md`, `docs/decisions/0005-gpl-and-adopted-loader-code.md`.
2. **`design-kit/DESIGN-SPEC.md`** – verbindliche Beschreibung: Fenster, Geometrie, Navigation, Kopfleiste, Rail,
   Hintergrund-Effekte, Play-Seite, Willkommen/Ausgeloggt, alle Seiten, Komponenten mit exakten Werten,
   Typografie, Bewegung, Datenvertrag, Nicht-übernehmen-Liste.
3. **`design-kit/reference-source/`** – echter Quellcode des Referenz-Launchers, **nur zum Lesen**. Er ist nicht
   lauffähig (Stores/Services fehlen). Nimm daraus exakte Werte, Zustände und Animationsabläufe.
4. Die Screenshots in `docs/reference/screenshots/` (Play, Profiles, Mods, Skins) – so sieht das Ziel aus.
   Starte die App nach jedem Schritt und vergleiche mit diesen Bildern (Screenshot erstellen, nebeneinanderlegen).

Fasse mir nach der Lektüre in 5–8 Zeilen zusammen, was du verstanden hast und in welchen Schritten du vorgehst.

## 3. Harte Regeln (haben Vorrang vor allem hier Beschriebenen)
- Alle Regeln aus `AGENTS.md` bleiben: **keine Platzhalter/Fake-Daten** (ehrliche Leerzustände, Skeletons,
  Feature-Flags), **Erster Start = ausgeloggt**, Farben **nur als Tokens** (`apps/launcher/src/styles/tokens.css`,
  `--nyr-*`), Geheimnisse bleiben im Rust-Prozess, Qualitäts-Gates (`pnpm check`) vor jedem Commit,
  kein `any`, kein `unwrap` außerhalb von Tests, Sprache: Doku Deutsch, Code/Commits Englisch.
- **Keine Fremdmarke:** nichts aus der „Nicht übernehmen“-Liste (DESIGN-SPEC Abschnitt 14): keine Namen, Logos,
  Texte, Server, Banner, Schriften, Steve/Alex, keine Werbe-Rail, keine fremden Dienste/Registries.
  Vor jedem Commit die Volltextsuche aus `AGENTS.md` laufen lassen.
- **Lizenz:** Code, den du aus `reference-source/` sinngemäß oder wörtlich übernimmst, kommt aus einem
  GPL-3.0-Projekt. Nyron ist GPL-3.0-only (ADR 0005) → pro übernommenem Modul ein Herkunftskommentar im Dateikopf
  und ein Eintrag in `NOTICE.md`. Bevorzuge **Neuschreiben nach Spezifikation** gegenüber Kopieren.
- **Technik von Nyron bleibt** (Tailwind 4 über `@theme inline`, Radix-Primitive, TanStack Query, i18n DE/EN,
  Pixelify Sans/Inter/JetBrains Mono, Tokens). Übersetze die Muster des Referenzprojekts (dort Tailwind 3 + GSAP +
  Inline-Hex-Alphas) in dein System, statt dein System zu ersetzen. GSAP ist optional; CSS-Keyframes/Transitions
  reichen, wo sie dasselbe leisten.
- Komponenten, die die Spec beschreibt, die du aber nicht sinnvoll ohne echte Daten bauen kannst
  (Schnellbeitritt, News, Benachrichtigungen, Freunde, Clips), erscheinen **ehrlich leer oder per Feature-Flag
  deaktiviert** – nie mit erfundenen Einträgen.

## 4. Gestaltungsprinzipien, die du aus der Spec verinnerlichen musst
1. **Alles leitet sich von einem Akzent ab.** Rahmen, Flächen, Glow, Scrollbar, Buttons: Alpha-Stufen eines
   Tokens. Baue dafür Hilfs-Tokens (`--nyr-primary-a10 … a90` oder `color-mix`) statt Hex-Suffixe im JSX.
   Basisfläche = fast schwarz, leicht in Akzent getönt (RGB × 0,1, max. 30).
2. **3D-Haptik:** dicker unterer Rand, harter Schatten darunter, Hover hebt, Klick drückt. Aktiv-Zustand: oben
   hell, unten dunkel, innerer Glanz. Das ist das Wiedererkennungsmerkmal.
3. **Glas:** `backdrop-blur`, halbtransparente Akzentflächen, 1–2-px-Ränder; Fallback-Klasse ohne Blur.
4. **Dichte & Ruhe:** Seitenränder `p-8`, kleine Pixel-Schrift, viel Raum um das 3D-Modell; Rail rechts hält
   Kontextinhalte.
5. **Bewegung ist Eintritt und Rückmeldung**, nie Selbstzweck: gestaffelte Eintritte, Hover-Lift, Launch-Zustände.
   Dauerhaftes (Gitter) pausiert bei Fensterunfokus und ist abschaltbar. Sichtbarkeit nie an Animationsende koppeln.
6. **Ehrliche Zustände** für jede Seite: laden (Skeleton), leer (EmptyState mit einer Aktion), Fehler
   (QueryErrorState), ausgeloggt (SignedOutState), nicht verfügbar (Gated).

## 5. Vorgehen in Schritten (jeder Schritt endet mit Gates + Screenshot-Vergleich + meiner Freigabe)
Arbeite auf einem Branch `phase/ui-refresh`. Pro Schritt ein Commit (Conventional Commits).
1. **Fundament:** Tokens erweitern (Alpha-Stufen, Hell/Dunkel-Varianten des Akzents, Schatten-Tokens für 3D,
   Bewegung), Basis-Styles (Scrollbar, Text-Shadow, Glas, Fallback ohne Blur), **Akzent konfigurierbar** (Standard
   `#C45FF0`, 12–17 Voreinstellungen + eigene Farbe, per CSS-Variablen zur Laufzeit), Eckenradius-Regler
   (Nyron-Standard 2 px). Fenster: rahmenlos, transparent, 1280×800, min. 1080×690.
2. **Shell:** `AppShell` mit Rahmen + 4 Leuchtkanten, Sidebar (96 px) mit `NavButton` (alle Zustände),
   gestaffeltem Eintritt und Tooltips, Kopfleiste (80 px) mit Drag-Region, Verlauf-Pfeilen, Wortmarke, Platz für
   Konto/Glocke/Fensterknöpfe, **Rail** rechts (328 px) mit Portal-API (`RailPanel`), Router mit lazy Routen.
3. **UI-Kit:** `Button` (alle Varianten/Größen/3D), `IconButton`, `SplitButton`, `Card`, `Modal` (Glas), `Toast`,
   `Tooltip`, `SearchInput`, `Tabs`, `SegmentedControl`, `Toggle`, `Input`, `Badge/TagBadge`, `EmptyState`,
   `Skeleton`. Eine **Komponenten-Galerie-Seite (nur Dev)** zeigt alle Zustände – dein Prüfstand.
4. **Hintergrund:** Retro-Gitter-Effekt exakt nach Spec (Perspektive, Maske, Loop), Fokus-Pause, Qualitätsstufen,
   Einstellung „Effekt“ (mind. Gitter, Partikel, schlicht, aus) + optional eigener Hintergrund.
5. **Play-Seite:** 3D-Spielermodell (eigene three.js-Szene oder skinview3d), Drehen per Ziehen, Idle-Animation,
   Outline, Namensschild, Ladezustand, WebGL-Fallback (Standbild); **Launch-Split-Button** mit allen
   Zuständen (bereit/lädt/läuft/Fehler); Platz für Rail-Inhalt. Neutrale Silhouette ohne Konto.
6. **Willkommen & Ausgeloggt:** Zweigeteilter Vollbild-Screen exakt nach Spec (Parallax, Drift, Eintritts-
   Staffelung, Sign-in-Button mit Glanzlauf, Überspringen, Disclaimer), `SignedOutState` für Skins/Capes,
   Konto-Knopf + Dropdown in der Kopfleiste. (Echte Anmeldung folgt mit Phase 1 – bis dahin deaktiviert mit
   Tooltip „Noch nicht verfügbar“.)
7. **Profile:** Werkzeugleiste, Liste/Raster/kompakt (virtualisiert), Profilkarte mit Aktionen, Gruppen-Rail,
   Erstellen-Dialog, Leerzustand.
8. **Inhalte (Mods):** Reiter, Suche, Anbieter-Umschalter, Ergebnisliste mit Install-Split-Button, Filter-Rail.
9. **Skins & Capes:** Skin-Raster mit „Neu hinzufügen“-Kachel, 3D-Vorschau in der Rail, Hinzufügen-Dialog;
   Cape-Raster (ohne Konto: SignedOutState).
10. **Einstellungen:** Modal mit `SettingsShell` (Tab-Leiste, Suche, Abschnitte/Zeilen), Aussehen (Akzent, Radius,
    Effekt, Qualität, Animationen, Nav-Beschriftung), Allgemein, Erweitert, Rechtliches.
11. **Politur:** Fokus-Ringe, Tastatur, `prefers-reduced-motion`, 150 % Skalierung, Mindestgröße, Performance
    (Fokus-Pause, `no-backdrop-blur`), Barrierefreiheit (Labels, Kontrast), DE/EN-Texte.

## 6. Backend-Naht (für dein späteres eigenes Backend)
- Die UI spricht **ausschließlich** über die typisierte IPC-Schicht (`lib/ipc`, ts-rs-Bindings). Keine
  `invoke`-Aufrufe in Komponenten. Definiere pro Bereich (Konten, Profile, Start, Skins, Inhalte, Einstellungen)
  ein Interface nach `DESIGN-SPEC.md` Abschnitt 13 und liefere es zunächst über echte vorhandene Befehle oder
  über **Feature-Flags/„Noch nicht verfügbar“** – nie über Fake-Daten.
- Ereignisse (Start-Fortschritt, Prozessende, Skin geändert) als typisierte Events definieren; die UI abonniert
  sie in einem Store, Komponenten lesen nur den Store.
- Plane eigene Server-Funktionen (Freunde, News, Cosmetics, Kontostatus) als **optionale Module**: Jede hat einen
  Flag, einen Leerzustand und eine klar benannte Schnittstelle, damit dein Backend sie später einfach befüllt.

## 7. Abnahme je Schritt
- `pnpm check` grün, Volltextsuche nach verbotenen Begriffen ohne Treffer.
- Screenshot der App im Fenster (1280×800 und 1100×700) und Vergleich mit dem passenden Referenzbild; nenne
  bewusst abweichende Punkte.
- Kurzer Bericht: Was fertig, wie ich es teste, was als Nächstes, was ich selbst tun muss. `docs/STATUS.md` und
  `docs/ROADMAP.md` aktualisieren.
- **Stoppe nach jedem Schritt und warte auf meine Freigabe.**

## 8. Unklarheiten
Wenn die Spec etwas offenlässt, entscheide im Sinne von „gleiche Qualität, eigene Marke“ und notiere die
Entscheidung als kurze ADR (`docs/decisions/`). Frage nur, wenn eine Entscheidung nicht rückholbar ist.
