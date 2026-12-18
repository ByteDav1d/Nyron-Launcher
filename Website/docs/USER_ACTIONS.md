# Was David liefern oder entscheiden muss

Stand 2026-12-18. Fehlende Antworten blockieren nur, was in der letzten Spalte steht.

| Nr. | Thema | Frage bzw. Lieferung | Empfehlung | blockiert | Status |
|---|---|---|---|---|---|
| D1 | Impressum | Geschäftsführung, Registergericht, HRB-Nummer, USt-IdNr. (falls vorhanden), zweiter schneller Kontaktweg (z. B. Telefon) | | Livegang | offen; Seite zeigt nur Firma, Anschrift, E-Mail |
| D2 | Recht | Prüfung und Freigabe von Datenschutz, Nutzungsbedingungen, Lizenzen (Entwürfe in `content/legal/`) | Prüfung durch Fachleute | Livegang | offen |
| D3 | Preis | Ist Nyron kostenlos, und darf die Website das sagen? | ja, falls zutreffend | Aussage „kostenlos“ | offen; die neue Lizenz sagt „kostenlos“ (nur auf der Lizenzseite), Werbeaussage bleibt bis zur Bestätigung aus |
| D4 | Quellcode | Wird das Launcher-Repository öffentlich? | | | **entfällt**: eigene Lizenz, Quellcode bleibt privat (W1-9) |
| D5 | Versionen | Weg A oder B | B jetzt, A später | | **entschieden: B** (ADR 0001) |
| D6 | Kanäle | Community-Kanäle mit Adressen | nur aktive | Footer-Spalte Community | offen |
| D7 | Azure | App für die Web-Anmeldung | A | W2 | offen |
| D8 | Mojang | Gilt die Freigabe vom 17.12.2026 auch für eine Website? | nachsehen | W2 | offen |
| D9 | KeyHelp | Domain, SSL, PHP-Version laut Skill, FTP-Zugang | nach Skill | Upload | offen |
| D10 | Mail | Postfach `contact@`, Absender `no-reply@`, `security@` | so | W3, `security.txt` | offen |
| D11 | Texte | Hero-Überschrift (A ist eingebaut, siehe `TEXTE.md`), Funktionsliste, FAQ, Hilfe-Artikel | | Anzeige live | offen, alles Entwurf |
| D12 | Bilder | Bildschirmfotos des Launchers, Freigabe Pixel-Art und Vorschaubilder | | Funktions-Tabs, Link-Vorschau | offen |
| D13 | Logo | Kleinformat für Favicons | ja | Schärfe der Favicons | offen |
| D14 | Akzent-Vorschau | einbauen? | ja | nichts | offen |
| D15 | Konten | Mindestalter, Löschung inaktiver Konten | 16, 24 Monate | W2 | offen |
| D16 | Kontakt | Eingangsbestätigung? Löschfrist der Mails? | nein, 12 Monate | W3 | offen |
| D17 | Lizenz Website | Lizenz des Website-Codes und der Inhalte | alle Rechte vorbehalten | Lizenzseite | offen, Abschnitt fehlt bewusst |
| D18 | Externe Links | selber Tab oder neuer Tab | selber Tab | nichts | umgesetzt wie empfohlen |
| D19 | Repository | Remote für das Website-Repository | privat auf GitHub | nichts | offen |
| D20 | Ankündigung | Ankündigung zum Start? | keine | nichts | offen |

## Zusätzlich aus Phase W1

| Nr. | Was | Warum |
|---|---|---|
| W1-1 | **Design-Richtung** wählen (Rückmeldung „zu viel Minecraft-Optik, Buttons seltsam“) | Seiten sind fertig gebaut, der Look wird zentral angepasst |
| W1-2 | Bei Keyweb erfragen: **Speicherdauer der Server-Logs** (IP-Adressen) und ob der **AV-Vertrag** (Art. 28 DSGVO) abgeschlossen ist | Datenschutzerklärung nennt den Vertrag, die Dauer fehlt noch |
| W1-3 | **CurseForge** in Texten freigeben, sobald geklärt ist, ob der API-Schlüssel im öffentlichen Build mitgeliefert werden darf (Launcher USER_ACTIONS 5) | Hero-Unterzeile, Funktion „Inhalte“ und FAQ nennen CurseForge (Entwurf); die Seitenbeschreibung der Startseite (`home.meta_description`) ebenfalls und ist nicht an eine Freigabe gebunden |
| W1-4 | **Deinstallation** im echten Uninstaller prüfen (was bleibt in `%APPDATA%\NyronClient`?) | Abschnitt auf der Download-Seite fehlt bewusst |
| W1-5 | **Sicherheitskontakt**: `security.contact` in `config.local.php` auf dem Server setzen | sonst liefert `/.well-known/security.txt` 404 |
| W1-6 | Hinweis „kein offizielles Minecraft-Produkt“ steht jetzt in Nutzungsbedingungen und Lizenzen (normaler Satzbau), nicht mehr im Footer | Davids Wunsch; Mojangs Richtlinien verlangen den Hinweis sichtbar, bitte bestätigen |
| W1-7 | **Skin der Figur** für die Website freigeben. Laut Launcher-ADR 0011 ist er für eigene Pixel-Art erlaubt; dort steht auch der Hinweis, dass das kleine Katzenmotiv auf der Hose an eine fremde Marke erinnern kann. Vor dem Livegang ansehen | Figur auf Startseite, 404, 503, Hilfe, Download, Changelog |
| W1-8 | **Animationen ansehen** und Auswahl bestätigen (Liste „Bewusst nicht verwendet“ in `integrations/animationen.md`) | Abnahme W1 |
| W1-9 | **Lizenz des Launchers**: Wunsch „frei herunterladbar, aber nicht verändern, verkaufen oder unter anderem Namen weitergeben“. Mit den aus einem GPL-3.0-Launcher übernommenen Teilen (46 Oberflächen-Dateien, Forge/NeoForge-Lader, siehe Launcher-`NOTICE.md`) nicht erlaubt. Weg A: GPL bleibt, dazu Schutz von Name, Logo und eigener Grafik. Weg B: übernommene Teile neu schreiben, danach eigene Lizenz. **Entschieden: Weg B, umgesetzt am 18.12.2026** (Launcher-ADR 0012). Offen: Lizenztext und Rechteinhaber (Clear-Media UG) vor dem Livegang anwaltlich prüfen lassen | Livegang |
| W1-10 | Beim Hochladen den neuen Ordner **`resources/`** mitnehmen | Bilder und Animationen |
