---
title: Datenschutzerklärung
updated: 2026-12-18
version: 0.1
status: draft
approved:
---
Diese Erklärung beschreibt, welche personenbezogenen Daten beim Besuch von nyronclient.com verarbeitet werden und wie der Launcher Nyron Client mit Daten umgeht.

## Verantwortlicher {#verantwortlicher}

Clear-Media UG (haftungsbeschränkt)\
Europaring 90\
53757 Sankt Augustin\
E-Mail: [contact@nyronclient.com](mailto:contact@nyronclient.com)

Weitere Angaben stehen im [Impressum](/impressum).

## Hosting {#hosting}

Die Website liegt auf einem Webspace der Keyweb AG, Neuwerkstraße 45/46, 99084 Erfurt. Keyweb verarbeitet die Daten, die beim Aufruf der Website anfallen, in unserem Auftrag auf Grundlage eines Vertrags zur Auftragsverarbeitung nach Art. 28 DSGVO. Die Server stehen in Deutschland.

## Aufruf der Website {#server}

Bei jedem Aufruf verarbeitet der Webserver technisch notwendige Angaben: die IP-Adresse deines Geräts, Datum und Uhrzeit, die aufgerufene Adresse, den Statuscode der Antwort, die übertragene Datenmenge, die zuvor besuchte Seite, soweit dein Browser sie mitschickt, und die Kennung deines Browsers.

- **Zweck:** Auslieferung der Website, Erkennen und Abwehren von Angriffen, Fehlersuche.
- **Rechtsgrundlage:** Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist ein sicherer und funktionierender Betrieb der Website.

## Protokolle der Website {#protokolle}

Die Website selbst schreibt zwei Arten von Protokollen:

- **Fehlerprotokoll:** Tritt ein Fehler auf, speichern wir Zeitpunkt, eine zufällige Referenz-ID, die aufgerufene Adresse und eine technische Beschreibung des Fehlers. Die Referenz-ID zeigt dir die Fehlerseite an, damit du sie uns nennen kannst.
- **Sicherheitsprotokoll:** Abgelehnte Formularanfragen und auffällige Formulareingaben vermerken wir mit Zeitpunkt, Referenz-ID und Art des Ereignisses.

Beide Protokolle enthalten keine IP-Adressen und keine Formularinhalte. Wir löschen sie nach 14 Tagen.

Um das Kontaktformular vor massenhaften Anfragen zu schützen, zählen wir für jede IP-Adresse die Absendungen der letzten 15 Minuten. Gespeichert wird dabei nur ein verschlüsselter Prüfwert (Hash) der IP-Adresse, aus dem sich die Adresse nicht zurückrechnen lässt, zusammen mit den Zeitpunkten. Diese Einträge löschen wir spätestens nach 24 Stunden.

**Rechtsgrundlage:** Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist der Schutz der Website und das Beheben von Fehlern.

## Cookies und Speicher im Browser {#cookies}

Wir verwenden keine Cookies zur Analyse oder Werbung, binden keine Inhalte, Schriften oder Skripte von Dritten ein und setzen kein Tracking ein. Deshalb gibt es auch kein Einwilligungsbanner.

- **Cookie „__Host-sid“:** Sitzungscookie, das erst gesetzt wird, wenn du das Kontaktformular öffnest. Es schützt das Formular vor gefälschten Anfragen und erlaubt Meldungen nach dem Absenden. Es wird gelöscht, wenn du den Browser schließt. Die Sitzung endet auf dem Server spätestens nach 30 Minuten ohne Aktivität.
- **Sitzungsspeicher „nyr-lang-hint“:** Merkt sich im Browser, dass du den Hinweis auf die englische Fassung geschlossen hast. Er wird nicht an uns übertragen und beim Schließen des Tabs gelöscht.

**Rechtsgrundlage:** § 25 Abs. 2 Nr. 2 TDDDG, weil die Speicherung für den von dir gewünschten Dienst unbedingt erforderlich ist, und Art. 6 Abs. 1 lit. f DSGVO.

## Kontaktformular {#kontaktformular}

Der Versand über das Kontaktformular ist noch nicht eingerichtet. Deine Eingaben werden beim Absenden nur geprüft und dir wieder angezeigt. Wir speichern sie nicht, verschicken sie nicht und schreiben sie in kein Protokoll. Gezählt wird nur die Absendung, wie im Abschnitt „Protokolle der Website“ beschrieben.

Sobald der Versand eingerichtet ist, ergänzen wir diesen Abschnitt, bevor das Formular Nachrichten verschickt.

## Kontakt per E-Mail {#e-mail}

Schreibst du uns eine E-Mail, verarbeiten wir deine Adresse und den Inhalt, um deine Anfrage zu beantworten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn es um einen Vertrag oder eine Anfrage dazu geht, sonst Art. 6 Abs. 1 lit. f DSGVO. Wir löschen die Nachrichten, wenn die Anfrage erledigt ist und keine gesetzlichen Aufbewahrungspflichten bestehen.

## Datenschutz im Launcher {#launcher}

Nyron Client läuft auf deinem PC. Es gibt keine Server von Nyron, mit denen der Launcher spricht. Er schickt keine Nutzungsdaten, keine Absturzberichte und keine Telemetrie an uns und zeigt keine Werbung.

### Anmeldung

Du meldest dich im Browser direkt bei Microsoft an oder mit einem Code, den du bei Microsoft eingibst. Dein Passwort gibst du nur bei Microsoft ein. Danach holt der Launcher bei Xbox Live und den Minecraft-Diensten dein Minecraft-Profil. Die Anmeldedaten (Tokens) speichert der Launcher auf deinem PC, verschlüsselt mit der Windows-Funktion DPAPI, sodass nur dein Windows-Benutzer sie lesen kann.

### Verbindungen des Launchers

Für seine Funktionen verbindet sich der Launcher direkt von deinem PC aus mit diesen Diensten. Sie erhalten dabei wie bei jedem Abruf im Internet deine IP-Adresse und technische Angaben zur Anfrage und verarbeiten sie in eigener Verantwortung:

- **Microsoft und Xbox Live:** Anmeldung mit deinem Microsoft-Konto.
- **Minecraft-Dienste von Mojang und Microsoft:** Besitz des Spiels, Profil, Skins und Capes.
- **Mojang:** Versionsliste, Spieldateien und Java-Laufzeiten.
- **Modrinth:** Suche und Download von Mods, Ressourcenpaketen, Shadern und Datenpaketen. Der Launcher schickt dabei eine Kennung mit seiner Version und einer Kontaktadresse von Nyron mit, wie es Modrinth verlangt.
- **CurseForge:** Suche und Download von Inhalten, in Versionen mit CurseForge-Anbindung.
- **Anbieter der Mod-Loader** (NeoForge, Forge, Fabric, Quilt): nur wenn du einen dieser Loader installierst.

### Daten auf deinem PC

Profile, Einstellungen, zwischengespeicherte Daten und Protokolle liegen im Ordner `%APPDATA%\NyronClient`. Was dort liegt, steht im Hilfe-Artikel [Wo Nyron Daten ablegt](/hilfe/datenordner). Entfernst du ein Konto im Launcher, löscht er die gespeicherten Anmeldedaten dieses Kontos. Löschst du den Ordner, sind alle Daten des Launchers entfernt.

Neue Funktionen, die Daten anders verarbeiten, zum Beispiel automatische Updates, beschreiben wir hier, bevor sie erscheinen.

## Deine Rechte {#rechte}

Du hast das Recht auf Auskunft (Art. 15 DSGVO), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Art. 21). Eine erteilte Einwilligung kannst du jederzeit für die Zukunft widerrufen (Art. 7 Abs. 3). Schreib uns dazu an [contact@nyronclient.com](mailto:contact@nyronclient.com).

Du kannst dich außerdem bei einer Datenschutzaufsichtsbehörde beschweren (Art. 77 DSGVO). Für uns zuständig ist die Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen, Kavalleriestraße 2-4, 40213 Düsseldorf.

## Sicherheit {#sicherheit}

Die Website ist nur verschlüsselt über HTTPS erreichbar. Wir erheben nur die Daten, die für den jeweiligen Zweck nötig sind, und geben sie nicht an Dritte weiter, außer an den Hoster als Auftragsverarbeiter.

## Änderungen {#aenderungen}

Wir passen diese Erklärung an, wenn sich die Website, der Launcher oder die Rechtslage ändert. Es gilt die Fassung, die hier zum Zeitpunkt deines Besuchs steht.
