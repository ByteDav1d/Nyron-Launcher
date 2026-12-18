<?php

declare(strict_types=1);

/*
 * Statements the website makes about Nyron Client (PROMPT 22.4).
 *
 * Every entry names its source in the launcher (../Client in the same repository, state of
 * 2026-12-18). Visitors only see entries with status "approved". David approves by setting the status and date
 * here or by writing "freigegeben" in the chat. Locally, content.show_drafts shows drafts with a dotted marker.
 *
 * Not listed on purpose until David decides: "kostenlos" (D3; never "Quellcode offen": Nyron is not open source). Not listed because the
 * launcher does not have it yet: Fabric and Quilt (launcher phase 3), modpacks. CurseForge is in the launcher
 * (phase 8 pulled forward), but whether its API key may ship in a public build is still open (launcher
 * USER_ACTIONS 5); approve the CurseForge wording only once that is settled.
 */
return [
    'hero_lead' => [
        'de' => 'Nyron Client ist ein Launcher für Minecraft: Java Edition auf Windows. Du meldest dich mit Microsoft an, legst Profile mit eigenen Ordnern an und installierst Mods von Modrinth und CurseForge direkt im Launcher.',
        'en' => 'Nyron Client is a launcher for Minecraft: Java Edition on Windows. Sign in with Microsoft, create profiles with their own folders and install mods from Modrinth and CurseForge right inside the launcher.',
        'source' => 'docs/ROADMAP.md: Phase 1 (Anmeldung), Phase 2 (Profile, Installation), Phase 4 (Modrinth), Phase 8 vorgezogen (CurseForge, Schlüssel-Freigabe offen)',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'platform' => [
        'de' => 'Windows 10 und 11 (64 Bit)',
        'en' => 'Windows 10 and 11 (64-bit)',
        'source' => 'AGENTS.md (Windows 10/11, x64); apps/launcher/src-tauri/tauri.conf.json',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'no_admin' => [
        'de' => 'Ohne Administratorrechte',
        'en' => 'No admin rights needed',
        'source' => 'apps/launcher/src-tauri/tauri.conf.json: nsis.installMode = currentUser',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'msa_signin' => [
        'de' => 'Anmeldung mit Microsoft',
        'en' => 'Sign in with Microsoft',
        'source' => 'crates/nyron-auth (Browser mit PKCE, Gerätecode)',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_accounts' => [
        'de' => 'Melde dich mit mehreren Microsoft-Konten an und wechsle mit einem Klick. Deine Anmeldung bleibt verschlüsselt auf deinem PC.',
        'en' => 'Sign in with several Microsoft accounts and switch with one click. Your sign-in stays encrypted on your PC.',
        'source' => 'docs/ROADMAP.md Phase 1: Mehrfachkonten, DPAPI-Speicherung (ADR 0010)',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_profiles' => [
        'de' => 'Jedes Profil hat seine Minecraft-Version und einen eigenen Ordner für Mods, Einstellungen und Welten. Dateien ziehst du einfach ins Profil.',
        'en' => 'Every profile has its own Minecraft version and folder for mods, settings and worlds. Just drag files into a profile.',
        'source' => 'docs/ROADMAP.md Phase 2 (Installation, Start) und Phase 1 Zusatz (Dateien ins Profil ziehen); Profil-CRUD laut Roadmap noch offen',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_content' => [
        'de' => 'Suche Mods, Ressourcenpakete, Shader und Datenpakete auf Modrinth und CurseForge. Abhängigkeiten installiert der Launcher mit.',
        'en' => 'Search mods, resource packs, shaders and data packs on Modrinth and CurseForge. The launcher installs dependencies for you.',
        'source' => 'docs/ROADMAP.md Phase 4 (Modrinth, Abhängigkeiten) und Phase 8 vorgezogen (CurseForge, Schlüssel-Freigabe offen)',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_java' => [
        'de' => 'Die passende Java-Laufzeit lädt der Launcher selbst von Mojang. Du musst Java nicht installieren.',
        'en' => 'The launcher downloads the matching Java runtime from Mojang itself. You do not need to install Java.',
        'source' => 'docs/ROADMAP.md Phase 2: Java-Runtimes von Mojang',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_model' => [
        'de' => 'Dein Skin als 3D-Modell auf der Startseite des Launchers, mit Bewegungen, wenn du gerade nichts tust.',
        'en' => "Your skin as a 3D model on the launcher's home screen, moving around while you wait.",
        'source' => 'docs/ROADMAP.md Phase 1 (3D-Skin und Cape) und Spielermodell-Animationen',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_look' => [
        'de' => 'Akzentfarbe, Ecken und Hintergrund stellst du selbst ein.',
        'en' => 'Pick your own accent colour, corners and background.',
        'source' => 'docs/ROADMAP.md UI-Refresh 1 und 4 (Akzent, Radius, eigenes Hintergrundbild)',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'feature_languages' => [
        'de' => 'Der Launcher spricht Deutsch und Englisch.',
        'en' => 'The launcher speaks German and English.',
        'source' => 'docs/ROADMAP.md Phase 0: i18n Deutsch/Englisch vollständig',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'safe_password' => [
        'de' => 'Anmeldung direkt bei Microsoft. Dein Passwort sieht Nyron nie.',
        'en' => 'You sign in directly with Microsoft. Nyron never sees your password.',
        'source' => 'crates/nyron-auth: Browser-Anmeldung mit PKCE und Gerätecode',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'safe_dpapi' => [
        'de' => 'Anmeldedaten verschlüsselt mit Windows, nur für deinen Windows-Benutzer lesbar.',
        'en' => 'Sign-in data is encrypted by Windows and readable only by your Windows user.',
        'source' => 'docs/decisions ADR 0010 (DPAPI); AGENTS.md Regel 5',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'safe_mojang' => [
        'de' => 'Spieldateien kommen nur von Mojang.',
        'en' => 'Game files come from Mojang only.',
        'source' => 'AGENTS.md Regel 6; PROJECT_BRIEF 3.6',
        'status' => 'draft',
        'approved_at' => null,
    ],
    'safe_telemetry' => [
        'de' => 'Keine Telemetrie: Der Launcher schickt keine Nutzungsdaten an uns.',
        'en' => 'No telemetry: the launcher does not send usage data to us.',
        'source' => 'PROJECT_BRIEF 11 Punkt 7 (keine Telemetrie ohne Opt-in)',
        'status' => 'draft',
        'approved_at' => null,
    ],
];
