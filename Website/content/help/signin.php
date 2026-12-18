<?php

declare(strict_types=1);

/*
 * Sign-in error help (PROMPT 15.4, appendix C). One page per code at /hilfe/anmeldung/{slug}. Texts follow the
 * launcher (apps/launcher/src/i18n/*\/auth.json, errors.*), written out in more detail for the web.
 * Every external link must be checked by hand before going live (docs/TEXTE.md).
 */
return [
    'cancelled' => [
        'slug' => ['de' => 'abgebrochen', 'en' => 'cancelled'],
        'title' => ['de' => 'Anmeldung abgebrochen', 'en' => 'Sign-in cancelled'],
        'text' => [
            'de' => 'Die Anmeldung wurde bei Microsoft abgelehnt oder abgebrochen. Das passiert, wenn das Microsoft-Fenster geschlossen oder die Freigabe nicht bestätigt wurde.',
            'en' => 'The sign-in was declined or cancelled at Microsoft. This happens when the Microsoft window was closed or the permission was not confirmed.',
        ],
        'steps' => [
            'de' => ['Starte die Anmeldung erneut.', 'Melde dich im Microsoft-Fenster an und bestätige die Freigabe für Nyron.'],
            'en' => ['Start the sign-in again.', 'Sign in in the Microsoft window and confirm the permission for Nyron.'],
        ],
        'links' => [],
    ],
    'expired' => [
        'slug' => ['de' => 'abgelaufen', 'en' => 'expired'],
        'title' => ['de' => 'Anmeldung abgelaufen', 'en' => 'Sign-in expired'],
        'text' => [
            'de' => 'Die Anmeldung hat zu lange gedauert. Ein Anmeldecode oder eine angefangene Anmeldung gilt nur wenige Minuten.',
            'en' => 'The sign-in took too long. A sign-in code or a started sign-in is only valid for a few minutes.',
        ],
        'steps' => [
            'de' => ['Starte die Anmeldung neu.', 'Schließe sie zügig im Browser ab.'],
            'en' => ['Start the sign-in again.', 'Finish it promptly in the browser.'],
        ],
        'links' => [],
    ],
    'failed' => [
        'slug' => ['de' => 'fehlgeschlagen', 'en' => 'failed'],
        'title' => ['de' => 'Anmeldung fehlgeschlagen', 'en' => 'Sign-in failed'],
        'text' => [
            'de' => 'Microsoft, Xbox oder Minecraft hat die Anmeldung abgelehnt, ohne einen genaueren Grund zu nennen.',
            'en' => 'Microsoft, Xbox or Minecraft refused the sign-in without giving a more specific reason.',
        ],
        'steps' => [
            'de' => ['Versuche es erneut.', 'Hilft das nicht, öffne im Launcher die Logs unter Einstellungen → Erweitert.', 'Schreib uns über das Kontaktformular mit dem Thema „Konto und Anmeldung“.'],
            'en' => ['Try again.', 'If that does not help, open the launcher logs under Settings → Advanced.', 'Contact us through the contact form with the topic "Account and sign-in".'],
        ],
        'links' => [],
    ],
    'not-available' => [
        'slug' => ['de' => 'nicht-freigeschaltet', 'en' => 'not-available'],
        'title' => ['de' => 'Anmeldung gerade nicht verfügbar', 'en' => 'Sign-in currently not available'],
        'text' => [
            'de' => 'Die Anmeldung ist für diese Nyron-Version gerade nicht freigeschaltet. Daran kannst du selbst nichts ändern.',
            'en' => 'Signing in is currently not enabled for this Nyron version. There is nothing you can change about it yourself.',
        ],
        'steps' => [
            'de' => ['Versuche es später erneut.', 'Prüfe, ob es eine neuere Version auf der Download-Seite gibt.'],
            'en' => ['Try again later.', 'Check whether there is a newer version on the download page.'],
        ],
        'links' => [],
    ],
    'not-owned' => [
        'slug' => ['de' => 'nicht-gekauft', 'en' => 'not-owned'],
        'title' => ['de' => 'Minecraft: Java Edition nicht gekauft', 'en' => 'Minecraft: Java Edition not owned'],
        'text' => [
            'de' => 'Mit diesem Microsoft-Konto ist Minecraft: Java Edition nicht gekauft. Nyron Client funktioniert nur mit einem Konto, dem das Spiel gehört.',
            'en' => 'This Microsoft account does not own Minecraft: Java Edition. Nyron Client only works with an account that owns the game.',
        ],
        'steps' => [
            'de' => ['Prüfe, ob du mit dem richtigen Microsoft-Konto angemeldet bist.', 'Melde dich mit dem Konto an, dem das Spiel gehört, oder kaufe das Spiel auf minecraft.net.'],
            'en' => ['Check that you are signed in with the right Microsoft account.', 'Sign in with the account that owns the game, or buy the game on minecraft.net.'],
        ],
        'links' => [['de' => 'minecraft.net', 'en' => 'minecraft.net', 'url' => 'https://www.minecraft.net/']],
    ],
    'no-profile' => [
        'slug' => ['de' => 'kein-java-profil', 'en' => 'no-profile'],
        'title' => ['de' => 'Noch kein Java-Profil', 'en' => 'No Java profile yet'],
        'text' => [
            'de' => 'Dieses Konto hat noch kein Java-Edition-Profil. Das ist bei frisch gekauften Konten oft der Fall.',
            'en' => 'This account has no Java Edition profile yet. This is often the case with freshly bought accounts.',
        ],
        'steps' => [
            'de' => ['Lege auf minecraft.net einen Spielernamen fest oder starte einmal den offiziellen Launcher.', 'Versuche es dann erneut.'],
            'en' => ['Choose a player name on minecraft.net or start the official launcher once.', 'Then try again.'],
        ],
        'links' => [['de' => 'Spielernamen festlegen', 'en' => 'Choose a player name', 'url' => 'https://www.minecraft.net/msaprofile/mygames/editprofile']],
    ],
    'xbox-banned' => [
        'slug' => ['de' => 'xbox-gesperrt', 'en' => 'xbox-banned'],
        'title' => ['de' => 'Konto von Xbox gesperrt', 'en' => 'Account banned by Xbox'],
        'text' => [
            'de' => 'Dieses Microsoft-Konto ist von Xbox gesperrt und kann Minecraft nicht nutzen. Nyron kann diese Sperre nicht aufheben.',
            'en' => 'This Microsoft account is banned from Xbox and cannot use Minecraft. Nyron cannot lift this ban.',
        ],
        'steps' => [
            'de' => ['Wende dich an den Xbox-Support.'],
            'en' => ['Contact Xbox Support.'],
        ],
        'links' => [['de' => 'Xbox-Support', 'en' => 'Xbox Support', 'url' => 'https://support.xbox.com/']],
    ],
    'xbox-no-profile' => [
        'slug' => ['de' => 'xbox-profil', 'en' => 'xbox-no-profile'],
        'title' => ['de' => 'Noch kein Xbox-Profil', 'en' => 'No Xbox profile yet'],
        'text' => [
            'de' => 'Dieses Microsoft-Konto hat noch kein Xbox-Profil. Minecraft braucht eines, auch wenn du nie auf einer Xbox spielst.',
            'en' => 'This Microsoft account has no Xbox profile yet. Minecraft needs one, even if you never play on an Xbox.',
        ],
        'steps' => [
            'de' => ['Melde dich einmal auf der Xbox-Seite an. Dabei wird das Profil angelegt.', 'Versuche es dann erneut.'],
            'en' => ['Sign in once on the Xbox website. This creates the profile.', 'Then try again.'],
        ],
        'links' => [['de' => 'Xbox-Konto', 'en' => 'Xbox account', 'url' => 'https://account.xbox.com/']],
    ],
    'xbox-country' => [
        'slug' => ['de' => 'xbox-land', 'en' => 'xbox-country'],
        'title' => ['de' => 'Xbox Live im Land nicht verfügbar', 'en' => 'Xbox Live not available in your country'],
        'text' => [
            'de' => 'Xbox Live ist in dem Land, das in deinem Microsoft-Konto steht, nicht verfügbar.',
            'en' => 'Xbox Live is not available in the country of your Microsoft account.',
        ],
        'steps' => [
            'de' => ['Prüfe das Land in deinem Microsoft-Konto.'],
            'en' => ['Check the country set in your Microsoft account.'],
        ],
        'links' => [['de' => 'Microsoft-Konto', 'en' => 'Microsoft account', 'url' => 'https://account.microsoft.com/']],
    ],
    'age-verification' => [
        'slug' => ['de' => 'altersbestaetigung', 'en' => 'age-verification'],
        'title' => ['de' => 'Altersbestätigung nötig', 'en' => 'Age verification needed'],
        'text' => [
            'de' => 'Für dieses Konto ist eine Altersbestätigung nötig, zum Beispiel bei Konten aus Südkorea.',
            'en' => 'This account needs age verification, for example for accounts from South Korea.',
        ],
        'steps' => [
            'de' => ['Erledige die Altersbestätigung auf der Xbox-Kontoseite.', 'Versuche es dann erneut.'],
            'en' => ['Complete the age verification on the Xbox account page.', 'Then try again.'],
        ],
        'links' => [['de' => 'Xbox-Konto', 'en' => 'Xbox account', 'url' => 'https://account.xbox.com/']],
    ],
    'child-account' => [
        'slug' => ['de' => 'kinderkonto', 'en' => 'child-account'],
        'title' => ['de' => 'Kinderkonto', 'en' => 'Child account'],
        'text' => [
            'de' => 'Das ist ein Kinderkonto. Ein Erwachsener muss es zuerst einer Microsoft-Familie hinzufügen.',
            'en' => 'This is a child account. An adult has to add it to a Microsoft family first.',
        ],
        'steps' => [
            'de' => ['Ein Erwachsener fügt das Konto in der Microsoft-Familie hinzu.', 'Versuche es dann erneut.'],
            'en' => ['An adult adds the account to their Microsoft family.', 'Then try again.'],
        ],
        'links' => [['de' => 'Microsoft-Familie', 'en' => 'Microsoft family', 'url' => 'https://account.microsoft.com/family']],
    ],
    'rate-limited' => [
        'slug' => ['de' => 'zu-viele-versuche', 'en' => 'rate-limited'],
        'title' => ['de' => 'Zu viele Anmeldeversuche', 'en' => 'Too many sign-in attempts'],
        'text' => [
            'de' => 'Es gab zu viele Anmeldeversuche in kurzer Zeit. Microsoft oder Mojang lassen dann für eine Weile keine weiteren zu.',
            'en' => 'There were too many sign-in attempts in a short time. Microsoft or Mojang then block further attempts for a while.',
        ],
        'steps' => [
            'de' => ['Warte einige Minuten.', 'Versuche es dann erneut.'],
            'en' => ['Wait a few minutes.', 'Then try again.'],
        ],
        'links' => [],
    ],
    'service-unavailable' => [
        'slug' => ['de' => 'dienst-nicht-erreichbar', 'en' => 'service-unavailable'],
        'title' => ['de' => 'Microsoft oder Mojang nicht erreichbar', 'en' => 'Microsoft or Mojang not reachable'],
        'text' => [
            'de' => 'Es kam keine Verbindung zu Microsoft oder Mojang zustande, oder der Dienst hat nicht geantwortet.',
            'en' => 'No connection to Microsoft or Mojang could be made, or the service did not answer.',
        ],
        'steps' => [
            'de' => ['Prüfe deine Internetverbindung.', 'Versuche es später erneut.'],
            'en' => ['Check your internet connection.', 'Try again later.'],
        ],
        'links' => [],
    ],
];
