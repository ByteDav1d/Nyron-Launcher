<?php

declare(strict_types=1);

/*
 * FAQ of /hilfe and the home page (PROMPT 15.2, drafts from appendix B 29.7). Slugs are fixed jump marks per
 * language and must not change when a question is reworded. Answers are Markdown (PROMPT 14.4 subset).
 * "home" marks the questions shown on the home page. Status "approved" only after David's release.
 *
 * Not included until David decides: "Ist Nyron kostenlos?" (D3),
 * "Wie deinstalliere ich Nyron?" (needs a check of the real uninstaller).
 */
return [
    [
        'topic' => 'installation',
        'slug' => ['de' => 'was-ist-nyron', 'en' => 'what-is-nyron'],
        'q' => ['de' => 'Was ist Nyron Client?', 'en' => 'What is Nyron Client?'],
        'a' => [
            'de' => 'Ein Launcher für Minecraft: Java Edition auf Windows. Du verwaltest damit Konten, Profile und Mods und startest das Spiel.',
            'en' => 'A launcher for Minecraft: Java Edition on Windows. Use it to manage accounts, profiles and mods and to start the game.',
        ],
        'home' => true,
        'status' => 'draft',
    ],
    [
        'topic' => 'installation',
        'slug' => ['de' => 'systeme', 'en' => 'systems'],
        'q' => ['de' => 'Auf welchen Systemen läuft Nyron?', 'en' => 'Which systems does Nyron run on?'],
        'a' => [
            'de' => 'Auf Windows 10 (ab Version 22H2) und Windows 11, jeweils 64 Bit. Für andere Systeme gibt es Nyron derzeit nicht.',
            'en' => 'On Windows 10 (version 22H2 or later) and Windows 11, 64-bit. Nyron is currently not available for other systems.',
        ],
        'home' => true,
        'status' => 'draft',
    ],
    [
        'topic' => 'installation',
        'slug' => ['de' => 'windows-warnung', 'en' => 'windows-warning'],
        'q' => ['de' => 'Warum warnt Windows beim Installieren?', 'en' => 'Why does Windows show a warning during installation?'],
        'a' => [
            'de' => 'Der Installer ist noch nicht signiert. Prüfe die [Prüfsumme auf der Download-Seite](/download#pruefsumme) und starte ihn dann über „Weitere Informationen“ und „Trotzdem ausführen“.',
            'en' => 'The installer is not signed yet. Check the [checksum on the download page](/en/download#checksum), then start it via "More info" and "Run anyway".',
        ],
        'home' => true,
        'status' => 'draft',
    ],
    [
        'topic' => 'installation',
        'slug' => ['de' => 'datei-pruefen', 'en' => 'check-the-file'],
        'q' => ['de' => 'Wie prüfe ich, ob die Datei echt ist?', 'en' => 'How do I check that the file is genuine?'],
        'a' => [
            'de' => 'Vergleiche die SHA-256-Prüfsumme deiner Datei mit dem Wert auf der Download-Seite. Wie das geht, steht im Artikel [Prüfsumme prüfen](/hilfe/pruefsumme-pruefen).',
            'en' => 'Compare the SHA-256 checksum of your file with the value on the download page. The article [Check the checksum](/en/help/check-the-checksum) shows how.',
        ],
        'home' => false,
        'status' => 'draft',
    ],
    [
        'topic' => 'signin',
        'slug' => ['de' => 'minecraft-konto', 'en' => 'minecraft-account'],
        'q' => ['de' => 'Brauche ich ein Minecraft-Konto?', 'en' => 'Do I need a Minecraft account?'],
        'a' => [
            'de' => 'Ja. Du meldest dich mit einem Microsoft-Konto an, mit dem Minecraft: Java Edition gekauft wurde. Einen Offline-Modus gibt es nicht.',
            'en' => 'Yes. You sign in with a Microsoft account that owns Minecraft: Java Edition. There is no offline mode.',
        ],
        'home' => true,
        'status' => 'draft',
    ],
    [
        'topic' => 'signin',
        'slug' => ['de' => 'passwort', 'en' => 'password'],
        'q' => ['de' => 'Sieht Nyron mein Passwort?', 'en' => 'Does Nyron see my password?'],
        'a' => [
            'de' => 'Nein. Du meldest dich im Browser direkt bei Microsoft an. Nyron bekommt nur die Freigabe für die Minecraft-Dienste.',
            'en' => 'No. You sign in directly with Microsoft in your browser. Nyron only receives access to the Minecraft services.',
        ],
        'home' => true,
        'status' => 'draft',
    ],
    [
        'topic' => 'signin',
        'slug' => ['de' => 'anmeldung-gespeichert', 'en' => 'sign-in-storage'],
        'q' => ['de' => 'Wo speichert Nyron meine Anmeldung?', 'en' => 'Where does Nyron store my sign-in?'],
        'a' => [
            'de' => 'Auf deinem PC, verschlüsselt mit einer Funktion von Windows, die nur dein Windows-Benutzer entschlüsseln kann.',
            'en' => 'On your PC, encrypted with a Windows feature that only your Windows user can decrypt.',
        ],
        'home' => false,
        'status' => 'draft',
    ],
    [
        'topic' => 'signin',
        'slug' => ['de' => 'anmeldefehler', 'en' => 'sign-in-errors'],
        'q' => ['de' => 'Die Anmeldung klappt nicht. Was kann ich tun?', 'en' => 'Sign-in does not work. What can I do?'],
        'a' => [
            'de' => 'Der Launcher nennt dir den Grund, zum Beispiel ein fehlendes Xbox-Profil oder ein Kinderkonto. Zu jedem Grund gibt es unten unter „Anmeldeprobleme“ eine eigene Seite mit den Schritten zur Lösung.',
            'en' => 'The launcher tells you the reason, for example a missing Xbox profile or a child account. Each reason has its own page with the steps to fix it under "Sign-in problems" below.',
        ],
        'home' => false,
        'status' => 'draft',
    ],
    [
        'topic' => 'profiles',
        'slug' => ['de' => 'spieldateien', 'en' => 'game-files'],
        'q' => ['de' => 'Woher kommen die Spieldateien?', 'en' => 'Where do the game files come from?'],
        'a' => [
            'de' => 'Ausschließlich von den Servern von Mojang. Nyron stellt keine Spieldateien bereit.',
            'en' => "Only from Mojang's servers. Nyron does not host any game files.",
        ],
        'home' => false,
        'status' => 'draft',
    ],
    [
        'topic' => 'profiles',
        'slug' => ['de' => 'java', 'en' => 'java'],
        'q' => ['de' => 'Muss ich Java installieren?', 'en' => 'Do I need to install Java?'],
        'a' => [
            'de' => 'Nein. Der Launcher lädt die passende Java-Laufzeit selbst von Mojang.',
            'en' => 'No. The launcher downloads the matching Java runtime from Mojang itself.',
        ],
        'home' => false,
        'status' => 'draft',
    ],
    [
        'topic' => 'content',
        'slug' => ['de' => 'mods-herkunft', 'en' => 'where-mods-come-from'],
        'q' => ['de' => 'Woher kommen die Mods?', 'en' => 'Where do the mods come from?'],
        'a' => [
            'de' => 'Von Modrinth und CurseForge. Abhängigkeiten installiert der Launcher mit. Wenn ein Autor Downloads durch andere Programme nicht erlaubt, lädt Nyron die Datei nicht herunter und zeigt dir den Weg über die Projektseite.',
            'en' => 'From Modrinth and CurseForge. The launcher installs dependencies for you. If an author does not allow downloads through third-party apps, Nyron does not download the file and shows you the way via the project page.',
        ],
        'home' => false,
        'status' => 'draft',
    ],
    [
        'topic' => 'privacy',
        'slug' => ['de' => 'daten', 'en' => 'data'],
        'q' => ['de' => 'Sammelt Nyron Daten über mich?', 'en' => 'Does Nyron collect data about me?'],
        'a' => [
            'de' => 'Der Launcher sendet keine Nutzungsdaten an uns. Welche Dienste er für Anmeldung, Spieldateien und Mods anspricht, steht in der [Datenschutzerklärung](/datenschutz#launcher).',
            'en' => 'The launcher does not send usage data to us. Which services it contacts for sign-in, game files and mods is listed in the [privacy policy](/en/privacy#launcher).',
        ],
        'home' => true,
        'status' => 'draft',
    ],
    [
        'topic' => 'privacy',
        'slug' => ['de' => 'fehler-melden', 'en' => 'report-a-bug'],
        'q' => ['de' => 'Wie melde ich einen Fehler?', 'en' => 'How do I report a bug?'],
        'a' => [
            'de' => 'Über das [Kontaktformular](/kontakt) mit dem Thema „Fehler melden“. Nenne die Launcher-Version und was du gemacht hast.',
            'en' => 'Through the [contact form](/en/contact) with the topic "Report a bug". Include the launcher version and what you did.',
        ],
        'home' => false,
        'status' => 'draft',
    ],
];
