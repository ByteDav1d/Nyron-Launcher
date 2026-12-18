<?php

declare(strict_types=1);

/*
 * Address scheme of the whole website (PROMPT 9.2): one entry per page, one path per language.
 * Links are always built from this table. A page answers only once its route is registered in
 * app/Http/routes.php (phase by phase).
 */
return [
    'home' => ['de' => '/', 'en' => '/en'],
    'download' => ['de' => '/download', 'en' => '/en/download'],
    'changelog' => ['de' => '/changelog', 'en' => '/en/changelog'],
    'changelog.entry' => ['de' => '/changelog/{version}', 'en' => '/en/changelog/{version}'],
    'changelog.feed' => ['de' => '/changelog.atom', 'en' => '/en/changelog.atom'],
    'help' => ['de' => '/hilfe', 'en' => '/en/help'],
    'help.article' => ['de' => '/hilfe/{slug}', 'en' => '/en/help/{slug}'],
    'help.signin' => ['de' => '/hilfe/anmeldung/{code}', 'en' => '/en/help/sign-in/{code}'],
    'contact' => ['de' => '/kontakt', 'en' => '/en/contact'],
    // Same address, form submission (POST).
    'contact.send' => ['de' => '/kontakt', 'en' => '/en/contact'],
    'imprint' => ['de' => '/impressum', 'en' => '/en/imprint'],
    'privacy' => ['de' => '/datenschutz', 'en' => '/en/privacy'],
    'terms' => ['de' => '/nutzungsbedingungen', 'en' => '/en/terms'],
    'terms.archive' => ['de' => '/nutzungsbedingungen/{date}', 'en' => '/en/terms/{date}'],
    'licenses' => ['de' => '/lizenzen', 'en' => '/en/licenses'],
    // Files without a language: the same path in both languages.
    'licenses.text' => ['de' => '/lizenzen/lizenz.txt', 'en' => '/lizenzen/lizenz.txt'],
    'robots' => ['de' => '/robots.txt', 'en' => '/robots.txt'],
    'sitemap' => ['de' => '/sitemap.xml', 'en' => '/sitemap.xml'],
    'security.txt' => ['de' => '/.well-known/security.txt', 'en' => '/.well-known/security.txt'],
    'dev.components' => ['de' => '/dev/komponenten', 'en' => '/en/dev/components'],
    'dev.flash' => ['de' => '/dev/komponenten/meldung', 'en' => '/en/dev/components/notice'],
];
