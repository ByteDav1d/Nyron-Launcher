# Design-Spezifikation – abgeleitet aus dem NoRisk-Launcher-Quellcode (v0.6.32)

Alle Werte stammen aus dem echten Quellcode (`reference-source/`, am 18.12.2026 gelöscht, ADR 0012), nicht aus
Schätzungen. Dateiangaben beziehen sich auf diesen Ordner. Abschnitt 14 listet, was **nicht** übernommen werden
darf. Code der Referenz wird nicht übernommen; Nyron ist proprietäre Freeware.

---

## 1. Grundidee in einem Absatz
Ein dunkler, „gläserner“ Gaming-Launcher: ein rahmenloses Fenster (eigene Titelleiste), links eine schmale
Icon-Navigation, oben eine Kopfleiste mit Konto/Benachrichtigungen/Fensterknöpfen, in der Mitte die Seite,
rechts eine feste Seitenleiste („Rail“). Alles ist **vom Akzentfarbton abgeleitet**: Rahmen, Flächen, Glow,
Scrollbars, Buttons – jeweils mit unterschiedlicher Alpha (Hex-Suffix wie `${accent}30`). Buttons und
Karten haben einen **„3D“-Look**: dicker unterer Rand + harter Schatten, der beim Drücken einfährt. Die
Startseite zeigt ein **3D-Spielermodell** vor einem **perspektivischen Gitter** mit einem breiten
Split-Button „Launch“ unter den Füßen.

## 2. Fenster & Rahmen (`AppLayout.tsx`)
- Wurzel: `h-screen w-full bg-black/50 backdrop-blur-lg border-2 overflow-hidden flex`.
- `borderColor: ${accent}30`, `boxShadow: 0 0 15px ${accent}30, inset 0 0 10px ${accent}20`.
- **Vier Leucht-Kanten** (2 px) an allen Seiten: `linear-gradient(to right|bottom, transparent, ${accent}70, transparent)`
  (`BorderGlowEffects`).
- Hintergrundfarbe der Fläche (`LauncherBackdrop.tsx`, `launcherBaseColor`): jeder RGB-Kanal der Akzentfarbe
  × 0,1, maximal 30 → fast schwarzer, leicht getönter Grundton; dazu
  `linear-gradient(to bottom right, base, rgba(0,0,0,0.9))`.
- **Start-Animation:** GSAP `from { opacity:0, scale:0.95 }`, 0,8 s, `power3.out`.
- Titelleiste ist eine Tauri-Drag-Region (`data-tauri-drag-region`), Cursor `move`.
  Tauri-Fenster: `decorations: false`, `transparent: true`, Startgröße **1280 × 800**, Minimum **1080 × 690**,
  Fensterknöpfe selbst gezeichnet.

## 3. Aufbau (Geometrie)
```
┌──────┬────────────────────────────────────────────────────────┐
│ 96px │ Kopfleiste 80px                                         │
│ Nav  ├──────────────────────────────────────┬─────────────────┤
│      │ Seite (scrollt, z-10)                │ Rail 328px      │
│      │                                      │ (rechts fix)    │
└──────┴──────────────────────────────────────┴─────────────────┘
        Backdrop-Effekte liegen unter der Seite (z-0)
```
- **Sidebar:** `w-24` (96 px), `py-6`, `backdrop-blur-lg`, Hintergrund `accent @ 40 %`, links+rechts je
  `2px solid ${accent}60`, innerer Schatten `0 0 10px ${accent}30 inset`.
- **Kopfleiste:** `h-20` (80 px), `border-b-2 ${accent}40`, Hintergrund `accent @ 1 %`, `backdrop-blur-lg`, `px-8`.
- **Rail rechts** (`ads/AdRail.tsx`, bei uns **ohne Werbung** nachbauen): Breite 300 + 2×12 Padding + 2×2 Rand
  = 328 px, plus 12 px Abstand; die Seite bekommt `padding-right: var(--ad-rail-width)`.
  Rail-Kasten: `rounded-lg`, `2px solid ${accent}40`, Hintergrund
  `linear-gradient(180deg, ${accent}1f, ${accent}0a), rgba(0,0,0,.3)`, `backdrop-blur-lg`.
  Oben scrollender Bereich (`p-2.5`, `gap-2`), unten fester Bereich (`p-3 pt-0`).
  Seiten dürfen per Portal (`RailPanel`) eigene Inhalte in die Rail legen (Profile: Gruppen, Mods: Filter,
  Skins: 3D-Vorschau, Play: News/Schnellbeitritt).

## 4. Navigation (`VerticalNavbar.tsx`, `NavButton.tsx`, `NavTooltip.tsx`)
- Reihenfolge oben→unten: Logo (klickbar → Credits-Dialog), dann **Play, Profiles, Mods, Skins, Capes**
  (optional Clips), unten getrennt **Settings** (öffnet Modal, ist keine Route → `isAction`).
- Icons: Iconify **Solar Bold** 32 px (`play-bold`, `user-id-bold`, `widget-bold`,
  `emoji-funny-circle-bold`, `shop-bold`, `settings-bold`). Darunter optional Beschriftung (Einstellung
  `showNavLabels`, Standard an), `font-smallcaps text-xs`.
- **NavButton:** `w-16`, ohne Label `h-16`, mit Label `py-2`; `border-2 border-b-4`.
  - Aktiv: Hintergrund `main @ 25 %`, Rand `main @ 56 %`, **oberer Rand = helle Variante, unterer = dunkle**,
    Schatten `0 6px 0 rgba(0,0,0,.25), 0 8px 15px rgba(0,0,0,.3), inset 0 1px 0 light@25%, inset 0 0 0 1px main@12%`,
    weißer radialer Glanz (30 % Deckkraft).
  - Inaktiv: Text 56 % Weiß, kein Rand; Hover `translateY(-2px)` + `brightness(1.1)`; Klick `translateY(1px)`.
  - Aktiv-Hover `-2px`, Aktiv-Klick `+2px` mit kürzerem Schatten.
- **Eintritt:** GSAP, alle `.nav-item` von `opacity 0, x -20` → `1, 0`, `stagger .05`, `.4 s`, `power2.out`.
- **Tooltip:** per Portal an `body`, rechts vom Button (+12 px), vertikal mittig, Fade+Slide `x -10 → 0`, .3 s.

## 5. Kopfleiste (`AppLayout.tsx` → `HeaderBar`, `UserProfileBar.tsx`)
Links: Zurück/Vor-Pfeile (Navigations-Verlauf), darunter/daneben **Wortmarke** (`font-smallcaps text-2xl
tracking-wider font-bold text-shadow`), ggf. Update-Download-Icon (pulsiert beim Laden), darunter eine winzige
Info-Zeile (8 px, Weiß 70 %), die alle 8 s zwischen **App-Version** und einer **Server-Statistik** (Spieler in 24 h,
mit grünem Punkt) wechselt und beim Hover stehen bleibt (`HeaderInfoCarousel`). Für Nyron nur die Version zeigen,
solange es keine echte Statistik gibt.
Rechts (gap-2, Eintritt GSAP `y -10 → 0`, .5 s): Screenshot/Kamera-Button · Glocke mit **rotem Zählbadge** ·
„Keine Instanzen“-/Laufende-Instanzen-Anzeige · **Konto-Knopf** (Kopf-Avatar + Name + Pfeil, öffnet Dropdown 300 px
mit Kontoverwaltung) · Freunde-Button mit Badge · Link-Button (Socials) · Fensterknöpfe
(`pixel:minus-solid`, `pixel:expand-solid`, `pixel:window-close-solid`, `gap-3`, Weiß 60 %, Schließen-Hover rot).
Alle Kopfleisten-Knöpfe sind `flat`-Buttons, 40 px hoch.

## 6. Hintergrund-Effekte (`effects/*`)
Standard ist der **Retro-Grid-Effekt** (`RetroGridEffect.tsx`, nur auf der Play-Seite sichtbar via `PlayRetroGrid`):
- Container `perspective: 150px`. Zwei Ebenen: unten `rotateX(140deg)`, oben `rotateX(-140deg)`; je
  `width 150 %`, `height 60 %`, `left -25 %`.
- Gitter: zwei `linear-gradient`s, 1-px-Linien in `${accent}80`, `backgroundSize: 40px 20px`.
- Ausblenden per `mask-image: linear-gradient(to top|bottom, #000 10%, transparent 60%)`.
- Animation `moveGrid 10s linear infinite` (`background-position-y: 0 → -200px`), Gegenrichtung oben.
  **Pausiert**, wenn das Fenster den Fokus verliert oder Hintergrundanimation aus ist.
- Weitere wählbare Effekte (Einstellungen): Matrix-Rain, Enchantment-Partikel, Nebula Waves/Particles/Grid/Voxels/
  Lightning/Liquid-Chrome, Plain, keiner. Qualitätsstufen `low|medium|high` steuern Partikelzahl (30/50/80),
  Deckkraft (.2/.3/.4) und Tempo (.5/1/1.5).
- Optional: **Schneefall** (saisonal, Überlagerung), eigener Hintergrund (Bild/Video mit Deckkraft, Blur, Qualität,
  „nur auf Play“, „Effekte ausblenden“).
- `html.no-backdrop-blur`: Fallback-Klasse ohne `backdrop-filter` (Performance), Glas-Flächen werden deckend.

## 7. Seite „Play“ (`PlayTab.tsx`, `PlayerRig.tsx`, `PlayerActionsDisplay.tsx`, `MainLaunchButton.tsx`)
- Layout: `flex h-full`, Mitte `flex-col items-center justify-center p-8`, rechts Rail (News + Schnellbeitritt).
- **3D-Spielermodell** (`PlayerRig`): Container 225×450 px; WebGL-Canvas 1040×860 (skaliert, mittig, ragt über den
  Container). `drop-shadow(5px 10px 5px rgba(0,0,0,.75))`. Nur Drehen um die Y-Achse per Ziehen
  (`dragAxis="yaw"`), **Idle-Emotes** (zufällige Wartebewegungen), Outline-Postprocessing
  (`strength 4, thickness 3, sensitivity 0.1`), Ladezustand mit Skelett in Akzentfarbe (mind. 450 ms),
  60 fps, `maxDpr 1.5`, **pausiert bei Fensterunfokus**. Fallback ohne WebGL: gerendertes Standbild (PNG).
- **Namensschild** über dem Kopf, im Canvas gerendert: Pixelschrift, halbtransparente schwarze Platte, optional
  kleines Icon links vom Namen (Beispiel im Screenshot: Blitz). Ausgeloggt: neutrales Modell + Text „kein Konto“.
- **Launch-Split-Button** (absolut unter den Füßen, überlappt das Modell leicht):
  Haupt-Button `variant="3d"`, `size xl`, `w-80 h-20`; Inhalt zweizeilig: **„Launch“** (`text-3xl`) und darunter
  die gewählte Version (`text-xs`, Minecraft-/Body-Font, nicht versal). Rechts angedockt ein Icon-Button
  (`solar:alt-arrow-down-bold`, gleiche Höhe) → Profilwahl. Der Doppel-Button teilt sich einen Rand
  (`.launch-split`: innere Ecken eckig, `border-left: 1px solid rgba(255,255,255,.12)`).
  Zustände: bereit → „Launch“ · startet → Variante `destructive`, Text „Stop“, Unterzeile = Status
  („Downloading…“, „Starting…“) · kurz grün „Starting“ (3 s) · Fehler rot „Failed“ (Tooltip mit Detail).
  Kleines Rollout-Abzeichen links oben am Button.
- Hintergrund der Seite: Retro-Grid (Abschnitt 6). Oben links optional kleines Banner (Empfehlung/Referral).

## 8. Willkommens-/Ausgeloggt-Zustand (`WelcomeScreen.tsx`, `SignedOutState.tsx`)
Erststart ohne Konto → **Vollbild-Overlay** (`z-[900]`, `#08060d`) über der bereits laufenden App
(Anzeige nur wenn Konten geladen **und** kein aktives Konto **und** nicht übersprungen). Eigene Drag-Leiste
(40 px) mit Fensterknöpfen, weil die Titelleiste verdeckt ist. Zweigeteilt:
- **Links (Held, ab `md` sichtbar):** Kunstbild stark abgedunkelt (55 %, Sättigung .9), **Parallax** (folgt dem
  Mauszeiger ±20/±15 px, `transition 140ms`, über CSS-Variablen `--px/--py`, kein React-State) plus langsame
  „Atmung“ (`welcome-drift` 18 s, Scale 1,04↔1,08). Akzent-Bloom unten links
  (`radial-gradient(85% 65% at 14% 86%, ${accent}5c, transparent 62%)`), fixe Vignette für Kontrast.
  Wortmarke oben links, große Headline (`clamp(2.5rem,4.4vw,4.25rem)`, zwei Zeilen, **zweite Zeile in Akzent**),
  darunter **4 Highlight-Pillen** (Icon-Kachel mit `accent @ 15 %`, Text 75 % Weiß): Mods · Capes · FPS · Versionen.
- **Rechts (Anmeldung):** Breite `clamp(24rem, 34%, 30rem)`, `#0b0812`, linker Rand `white/7`, Schlagschatten,
  schwacher Akzent-Schimmer oben. Logo 64 px mit Glow, Titel `text-4xl`, Untertitel, **Sign-in-Button**
  (Höhe 58 px, Microsoft-Icon): Hover hebt −2 px, stärkerer Glow, **Glanzstreifen läuft einmal über den Button**
  (`welcome-sweep` 650 ms, wird bei jedem Hover neu gestartet); Klick +1 px. Darunter „Überspringen“ (Ghost-Text),
  Trennlinie, Fußnote/Disclaimer.
- **Eingangs-Animation:** jedes Element `welcome-rise` (550 ms, `cubic-bezier(.22,1,.36,1)`, `backwards`),
  gestaffelt (Wortmarke 60 ms, Headline 140 ms, Pillen 240 ms + 70 ms·i, Panel 80–380 ms). Bewusst als
  CSS-Keyframe über sichtbarem Grundzustand – fällt die Animation aus, bleibt alles sichtbar.
  `prefers-reduced-motion` schaltet das Driften ab.
- **Ausgeloggt in anderen Seiten:** Skins/Capes zeigen `SignedOutState` = `EmptyState` (Icon, Titel, eine Zeile
  „was Anmelden freischaltet“, Microsoft-Sign-in-Button). Play zeigt neutrales Modell; Kopf-Konto-Knopf wird
  zu „Konto hinzufügen“. Nichts wird mit Fake-Daten gefüllt.
- **Eingeloggt:** Welcome verschwindet, Konto-Knopf zeigt Kopf-Avatar + Name, Play zeigt das echte Skin mit
  Namensschild, Skins/Capes laden die Konto-Daten.

## 9. Weitere Seiten
**Profiles** (`ProfilesTabV2.tsx`, `ProfileCardV2.tsx`): Werkzeugleiste oben: Suchfeld (Lupe), Sortier-Icons
(zuletzt gespielt / Version), Layout-Umschalter (Liste, Raster 2 Spalten, kompakt 5 Spalten), Button **CREATE**.
Darunter virtuelle Liste (react-virtuoso). Karte: quadratisches Profil-Icon (links, mit Rand), Name, darunter
Meta-Zeile (MC-Version mit Grasblock-Icon · Loader-Version · „vor 21 h“), rechts Buttons **PLAY**, **MODS**,
Zahnrad. Angeheftete zuerst; Gruppen-Köpfe nach Version bei aktivem Filter. Rail: **GROUPS** (ALL/…/mit Zähler),
unten Schnellbeitritt. Leerzustand: `EmptyState` + Button „Profil erstellen“. Profil-Detail (`/profilesv2/:id`) mit
Tabs (Mods, Welten, Einstellungen …), Profil-Einstellungen und Wizard als Modal.
**Mods** (`ModrinthTabV2.tsx`): Reiter-Leiste **MODPACKS · MODS · RESOURCEPACKS · SHADERS · DATAPACKS**
(aktiver Reiter hell umrandet), darunter Suchfeld + Filterknopf + Anbieter-Umschalter (**MODRINTH** grün /
**CURSEFORGE**), Ergebnisliste: Icon 64 px, Titel „by Autor“, 2-Zeilen-Beschreibung, Tag-Chips, rechts
Downloadzahl und Split-Button **INSTALL ▾**. Rail: einklappbare Filtergruppen (Game Versions, Categories,
Mod Loaders, Environment). Detailseite `/mods/:source/:projectId`.
**Skins** (`SkinsTab.tsx`): Suchfeld + **ADD SKIN**; Raster aus Skin-Karten (Vorschau-Render + Name);
erste Kachel „Add New Skin“ gestrichelt mit rundem Plus; Rail: große 3D-Vorschau des gewählten Skins +
Statusknopf **APPLIED**/„Anwenden“. Skin-Hinzufügen-Modal (Datei, Name, Variante classic/slim, Beschreibung).
**Capes** (`StoreTab` → `CapeBrowser`): Kachelraster mit Cape-Vorschau, Filter, Upload-Dialog, Richtlinien-Dialog.
**Settings:** kein Route, sondern **Modal** mit `SettingsShell` (linke Tab-Leiste mit Icons, rechts Inhalt,
Suchfeld über alle Einstellungen, `SettingsSection`/`SettingRow`). Tabs (jeweils mit Solar-Icon):
**General** (Sprache, Verhalten, Oberfläche) · **Appearance** (Akzentfarbe: 17 Voreinstellungen + eigene Farbe,
Theme, Schrift, Hintergrund-Effekt, Qualität, eigener Hintergrund, Eckenradius 0–32 px, Nav-Beschriftung,
Animationen) · Clips · Ads · **Advanced** (Login-Cache, Spielverzeichnis, Hooks) · **Legal** · Debug.
Für Nyron relevant: General, Appearance, Advanced, Legal (+ Java/Speicher aus deinem Brief).

## 10. Komponenten-Bibliothek (Kurzreferenz)
| Komponente | Wichtige Werte |
|---|---|
| `Button` | Varianten `default` (Akzent 19 %→31 % bei Hover, Rand 50 %→hell, unten `border-b-2` dunkel), `3d` (`border-2 border-b-4` + `0 4px 0 rgba(0,0,0,.3), 0 6px 10px rgba(0,0,0,.35)`, Hover-Schatten 6/8 px per GSAP .2 s), `flat`, `secondary` (Grau), `ghost`, `warning` (#f59e0b), `destructive` (#ef4444), `info` (#3b82f6), `success` (#10b981). Größen 36/42/50/58/66 px. Font small-caps, `backdrop-blur-md`. Hover: Inhalt `scale(1.05)`, `brightness(1.1)`; gedrückt `translateY(1px)`; deaktiviert 50 %. |
| `IconButton` | wie Button, quadratisch, Pflicht-`aria-label`. |
| `Card` | Varianten `default`/`flat` (`border border-b-2`), `3d`/`elevated`/`secondary` (`border-2 border-b-4` + harter Schatten), Hintergrund `main @ 19 %`. |
| `Modal` | Overlay `fixed inset-0 z-[1000] bg-black/70 backdrop-blur-md`; Panel `glass-panel`, Rand 1 px + unten 2 px in `accent80/accent`, Hintergrund `accent @ 12 %`, Kopf `px-6 py-4 border-b-2 ${accent}60` auf `accent @ 19 %`, Titel `text-lg` Pixelschrift, Schließen-Icon `solar:close-circle-bold`; Breiten sm/md/lg/xl/full (`max-w-lg … 5xl`, 95 vw); Esc & Klick daneben schließen (Klick zählt nur, wenn auch `mousedown` aufs Overlay ging). |
| `Toast` | `react-hot-toast`, Glas: Rand 1 px + unten 2 px, `blur(8px)`, min. 300 px, Varianten default (Akzent), success (grün), error (rot); Slide-in von rechts (`translateX(100% + 32px)`). |
| `Tooltip`, `EmptyState`, `LoadingState`, `ToggleSwitch`, `SearchInput`, `SegmentedControl`, `Input`, `TagBadge` | siehe Dateien; alle akzentgetönt, gleiche Rand-/Schatten-Logik. |
| Scrollbar | 8 px, Daumen `accent @ 40 %` (Hover 60, Active 80), Spur transparent; Variante „nur bei Hover sichtbar“. |

## 11. Typografie
- Anzeige-/Label-Schrift: **„SmallCaps“** (Pixel-Kapitälchen), `letter-spacing .05em`, Überschriften `tracking-wider`,
  `text-shadow: 0 2px 6px rgba(0,0,0,.9), 0 0 3px #000` auf Wortmarke/Navigation. Alles in der UI wirkt versal.
- Fließtext/Beschreibungen: **„MinecraftTen“** (`.font-minecraft`, `letter-spacing .03em`), normale Schreibweise.
- **Für Nyron stattdessen:** Pixelify Sans (Anzeige), Inter (Fließtext), JetBrains Mono (Zahlen) – so steht es
  bereits in `docs/DESIGN_SYSTEM.md`. Keine Mojang-/Minecraft-Schrift.

## 12. Bewegung
- Fenster-Eintritt 0,8 s `power3.out`; Nav-Stagger .4 s; Kopf-Eintritt .5 s; Hover/Klick-Transitions 150–300 ms;
  Welcome 550 ms; Toast .2–.4 s; Gitter 10 s linear; Blink/Puls für Update-Icon und Skeletons
  (`skeleton-pulse` 2 s, `skeleton-shimmer`).
- Regeln: Animationen **pausieren bei Fensterunfokus**; globaler Schalter „Hintergrundanimation“ und
  „statischer Hintergrund“; `prefers-reduced-motion` respektieren; GSAP nur für Eintritte/Schatten, CSS-Keyframes
  für Dauerhaftes; nie Sichtbarkeit an das Ende einer Animation koppeln.

## 13. Zustand & Datenvertrag (damit **dein eigenes** Backend andocken kann)
UI-Zustand (Zustand, persistiert in `localStorage`): Theme (Akzent, Radius, Nav-Labels, Animationen,
Profile-Filter/Sortierung/Layout, Sprache), Hintergrund-Effekt, Qualität, Willkommen-übersprungen, Modal-Stores.
Alles, was Daten braucht, geht über eine **dünne Service-Schicht** (`services/*.ts` → Tauri-`invoke`). Das ist die Naht
zum Backend. Minimaler Vertrag für den ersten Ausbau:
| Bereich | Befehle (Namen aus dem Referenz-Launcher, bei dir frei umbenennbar) |
|---|---|
| Konten | `get_accounts`, `get_active_account`, `set_active_account`, `remove_account`, `begin_login`, `cancel_login` |
| Profile | `get_all_profiles_and_last_played`, `get_profile`, `create_profile`, `patch_profile`, `copy_profile`, `delete_profile`, `search_profiles`, `export_profile`/`import_profile`, `open_profile_folder`, `repair_profile` |
| Start | Profil starten/stoppen + Statusereignisse (`state_event`: Fortschritt, `MinecraftProcessExited` mit Exit-Code → Absturz-Dialog, `MinecraftSkinChanged`, `OfflineMode`) |
| Skins | `get_all_skins`, `add_skin_locally`, `update_skin_properties`, `remove_skin`, `apply_skin_from_base64`, `get_active_skin`, `get_face_avatar` |
| Einstellungen | `get_launcher_config`, `set_launcher_config`, `get_app_version` |
| Inhalte | Modrinth/CurseForge-Suche, Installation in Profil |
Kein Befehl darf Tokens an die UI geben (bei dir: DPAPI/Rust-only, siehe AGENTS.md Regel 5).

## 14. Nicht übernehmen
- **Marke & Inhalte:** „NoRisk“/„NRC“-Namen, Logos (`logo.png`, `norisk_logo_color.png`), Texte, Werbe-Rail,
  Server „HugoSMP“, Schnellbeitritt-Servernamen, News/Events/Banner, Twitch/Referral/Clips/McReal/Voice-Funktionen,
  Analytics, Registry `nexus.norisk.gg`, Client-IDs.
- **Schriften** `smallcaps.ttf`, `minecraft.woff2` (Lizenz unklar, Minecraft-Bezug) und **Steve-Skin**
  (`/skins/steve.png`, Mojang-Asset) – eigene neutrale Silhouette verwenden (siehe AGENTS.md Regel 3.6).
- **Skin-Renderer** `@noriskclient/nrc-skin-renderer`: Lizenz nicht geprüft – für Nyron eigene three.js-Szene
  oder ein permissiv lizenziertes Paket (z. B. skinview3d, MIT) nutzen.
- Blau als Markenfarbe: Nyron bleibt bei `#C45FF0`. Die Akzent-Mechanik (Alpha-Suffixe) bleibt gleich.
- Code der Referenz ist GPL-3.0 und wird nicht übernommen (Nyron ist proprietäre Freeware, ADR 0012).
