# Design-Referenzen (Entwürfe, kein Produkt-Code)

Diese Ordner enthalten **nur Referenz-Entwürfe** zur Abstimmung mit dem Nutzer. Alle Namen, Zahlen und
Server darin sind Beispiel-Beschriftungen und gelangen **nie** in den Launcher (Regel 3.1). Jede Seite
trägt unten links das Schild „REFERENZ – KEIN FINALES DESIGN“.

| Datei | Inhalt |
|---|---|
| `renders/A1-spielen.png`, `A2-profile.png` | Variante A „Arcade-Rahmen“: Sidebar mit Beschriftung, gerahmte Buttons mit Glow, Raum-Gitter, Seitenleiste mit News/Modrinth/Schnellbeitritt |
| `renders/B1-start.png` | Variante B „Clean Modern“: schmale Icon-Sidebar, Suche oben, „Zuletzt gespielt“-Hero, Profilkarten, feste Freundesliste rechts |
| `renders/C1-showcase.png` | Variante C „Showcase“: Vollbild-Szene, Tabs oben, Konto + Profilwahl + großer Spielen-Button unten |
| `renders/E1-elemente.png` | Einzelbausteine: Freundesliste-Popover, Konto-Menü, Namensschild, 3 Sidebar-Stile, 3 Spielen-Buttons, Schnellbeitritt-Zeile |

Quellen der Entwürfe: `mockups/*.html` (lokal gerendert, nutzt die Schriften aus `apps/launcher`).

## Recherche: Open-Source-Launcher als Orientierung (nur Ideen, kein Code)

| Launcher | Lizenz | Was man lernen kann | Code übernehmbar? |
|---|---|---|---|
| X Minecraft Launcher (XMCL) | MIT | Kartenbasierte Instanzen, ruhige Seitenleiste, Fortschritt im Button | ja (permissiv), mit Hinweis |
| Helios Launcher | MIT | Vollbild-Hintergrund mit Spielen-Leiste unten (Idee von Variante C) | ja (permissiv), mit Hinweis |
| Modrinth App | GPL-3.0 | Startseite „Zuletzt gespielt“ + Entdecken-Raster (Idee von Variante B) | **nein** (GPL, Regel 3.8) |
| GDLauncher Carbon | BSL 1.1 | Profilliste mit großen Aktionen | **nein** (nicht Open Source) |
| Prism Launcher | GPL-3.0 | Funktionsumfang, Themes | **nein** (GPL) |

## Galerie echter Launcher (`gallery.html`)

`gallery.html` lädt Original-Screenshots von 11 öffentlichen Launchern live von deren GitHub-READMEs bzw.
Hersteller-Seiten (nichts davon liegt im Repo). Mit `gallery.html?only=1,3` lassen sich einzelne Launcher
zeigen. Die Bilder in `gallery-renders/` enthalten fremde Screenshots und sind per `.gitignore` vom Commit
ausgeschlossen. Nur GPL-freie, permissive Projekte (MIT) dürften überhaupt Code liefern – geplant ist aber
ausschließlich eigene Umsetzung.

## Galerie 2 (`gallery-2.html`)

Zweite Runde: große Clients (Dawn, Laby) und kuratierte Dribbble-Konzepte (8 Einträge). Aussortiert wurden
reine Login-Masken, generische Entwürfe und ein Cheat-Client-Konzept.

## Redesign-Entwurf R (`mockups/R1-spielen.html`, `R2-profile.html`, `R3-elemente.html`)

Kompletter Neuentwurf auf Basis unserer bestehenden Struktur (Sidebar links, Topbar mit Konto und
Freunde-Button, Seitenleiste rechts). Neu: Buttons mit eigener Pixel-Struktur und 3D-Kante (Idee aus
Dawn, eigene Umsetzung per Canvas-Rauschen in `texture.js`), Panels mit Tiefe/Eckmarken, Status-Farben
nach Bedeutung (Lila = Aktion, Grün = Spielen/Beitreten, Rot = Stopp, Dunkel = Neben-Aktion).
Alle Namen/Zahlen in den Entwürfen sind Beispieldaten und kommen nicht in die App.
