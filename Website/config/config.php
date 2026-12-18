<?php

declare(strict_types=1);

/*
 * Default configuration (checked in). Secrets and server specific values belong in
 * config/config.local.php on the server only; see config.local.php.example.
 */
return [
    'app' => [
        // 'dev' enables the component gallery and other development routes.
        'env' => 'prod',
        // Canonical origin without trailing slash. Also the origin that CSRF checks compare against.
        'url' => 'https://nyronclient.com',
        'timezone' => 'Europe/Berlin',
        'maintenance' => false,
        'maintenance_until' => null,
    ],
    'setup' => [
        // The setup check answers every request while this is true or config.local.php is missing.
        'enabled' => true,
    ],
    'paths' => [
        // Absolute path to the private storage folder; null means <project>/storage.
        'storage' => null,
    ],
    'security' => [
        // Address for /.well-known/security.txt (phase W1).
        'contact' => null,
        // Proxy IPs whose forwarding headers may be trusted. Empty: only REMOTE_ADDR counts.
        'trusted_proxies' => [],
        // The KeyHelp server may already send HSTS; see README before changing.
        'hsts' => true,
    ],
    'announce' => [
        'de' => null,
        'en' => null,
        'url' => null,
        'until' => null,
    ],
    'links' => [
        // Only confirmed community channels. Each set value appears in the footer.
        'github' => null,
        'discord' => null,
        'youtube' => null,
        'x' => null,
        'tiktok' => null,
        'instagram' => null,
    ],
    'releases' => [
        // 'file': storage/releases/releases.json (PROMPT 13.2 way B). Later: the admin backend.
        'source' => 'file',
        // Other location of the release file, for local tests only (tests/fixtures/releases.json).
        'file' => null,
        // "owner/name": installer files may then also live under github.com/<repo>/releases/download/.
        'github_repo' => null,
    ],
    'content' => [
        // Shows texts that David has not approved yet, with a dotted marker. Local development only.
        'show_drafts' => false,
    ],
    'contact' => [
        'delivery' => 'off',
        'to' => 'contact@nyronclient.com',
        'from' => null,
    ],
    'auth' => [
        'enabled' => false,
        'msa' => [
            'client_id' => null,
            'client_secret' => null,
            'secret_expires' => null,
            'redirect_uri' => 'https://nyronclient.com/auth/microsoft/callback',
        ],
    ],
    'features' => [
        'accent_preview' => false,
    ],
    'legal' => [
        'terms_version' => null,
    ],
];
