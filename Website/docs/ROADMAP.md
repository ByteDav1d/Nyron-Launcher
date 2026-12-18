# Roadmap Website nyronclient.com

Jede Phase endet mit Prüfungen, Bericht, Bildschirmfotos (375, 900, 1440 px) und Davids Abnahme
(PROMPT Abschnitt 25).

## W0: Fundament und Design (gebaut, Abnahme offen)

- [x] Projekt nach Skill, Tokens, Schriften, Icon-Sprite, Grundstile
- [x] Komponenten und Galerie `/dev/komponenten`
- [x] Kopfleiste, Footer, Sprachumschaltung
- [ ] Design-Richtung: Davids Rückmeldung „zu viel Minecraft-Optik, Buttons seltsam“ ist offen. Varianten
      zeigen, dann zentral in `components.css`/`base.css` umsetzen (alle Seiten nutzen dieselben Bausteine).
- [ ] `docs/DESIGN.md` mit Kontrasttabelle, `tools/contrast.mjs`

## W1: Öffentliche Seiten (gebaut, Abnahme offen)

- [x] Startseite mit Hero, Funktionen, Sicherheit, aktueller Version, FAQ-Auswahl, Hilfe, Schluss-Download
- [x] Download mit allen Zuständen (Version, keine Version, Vorabversionen), Prüfsumme, Installation,
      Systemanforderungen, Datenordner
- [x] Changelog mit Seiten, Einzelseiten, Atom-Feed
- [x] Hilfe mit Suche, Themen, FAQ, Artikeln, 13 Seiten zu Anmeldefehlern
- [x] Kontakt mit Formular (Prüfung, Spam-Schutz, Rate-Limit, ehrlich „Noch nicht verschickt“), Sicherheitskontakt
- [x] Impressum, Datenschutz, Nutzungsbedingungen (mit Archiv), Lizenzen (mit Lizenztext des Launchers) als Entwürfe, Druckansicht
- [x] Fehlerseiten mit Vorschlag bei Tippfehlern, Sitemap, Robots, `security.txt` (sobald Adresse gesetzt),
      strukturierte Daten, Open-Graph-Angaben
- [x] Animationen: Figur und Insel im Hero, Funktions-Icons, Figuren auf 404, 503, Hilfe, Download, Changelog
- [ ] Papierflieger nach dem Absenden einbauen, sobald das Kontaktformular verschickt (W3)
- [ ] Vorschaubilder 1200 × 630 (`public/assets/img/og/<typ>-<de|en>.png`) rendern und freigeben
- [ ] Bildschirmfotos des Launchers (D12) für die Funktionsliste
- [ ] Freigaben: Texte (D11), Rechtstexte (D2), Impressum (D1)
- [ ] Deinstallations-Abschnitt nach Prüfung des echten Uninstallers

## W2: Konto (Anmeldung mit Microsoft)

Offen, siehe PROMPT 19 und D7, D8, D15.

## W3: Kontaktformular verschickt

Offen: SMTP, `contact.delivery = smtp`, Datenschutzerklärung ergänzen (D10, D16). Danach Papierflieger-Animation
nach dem Absenden (liegt schon im Launcher-Repository, `we-animations/Website/Figur`).

## W4: Ticket-System

Feinkonzept mit David zuerst.

## W5: Spätere Erweiterungen

- Update-Datei für den Auto-Updater (U9), Deep-Links (U10), Anmeldung über den Launcher (U11), Presse-Seite (U21),
  Wunschliste, Benachrichtigung in Community-Kanälen (U29).

## Zukunft: gemeinsames Backend für Launcher und Website (Davids Wunsch vom 2026-12-18)

Kommt ausdrücklich erst später. Vorbereitet durch ADR 0001.

- **Administrationsseite** auf nyronclient.com: neue Versionen hochladen und veröffentlichen, Release-Notes
  schreiben, Neuigkeiten verfassen. Zugang nur für David (eigene Anmeldung mit zweitem Faktor, eigene Phase mit
  Sicherheitskonzept nach Skill).
- **Neuigkeiten** an einer Stelle schreiben, angezeigt im Launcher und auf der Website.
- **Automatische Updates**: Der Launcher prüft beim Start kurz, ob eine neue Version da ist, lädt sie und
  installiert sie (Tauri-Updater mit signierten Paketen). Die Website liefert dafür eine nur lesende Update-API
  aus derselben Versionsquelle. Signiert wird beim Bauen, der private Schlüssel liegt nie auf dem Server.
- Technisch: `DatabaseReleaseSource` hinter der vorhandenen Schnittstelle `ReleaseSource`, Seiten bleiben gleich.
- Datenschutzerklärung vor dem Start um die Update-Prüfung ergänzen (der Launcher fragt dann einen Nyron-Server).
