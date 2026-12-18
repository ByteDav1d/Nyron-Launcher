<?php

declare(strict_types=1);

/*
 * Jump marks that other pages link to (footer, download button menu). The target pages of phase W1
 * must use exactly these ids. One id per language, written like the page's language.
 */
return [
    'requirements' => ['de' => 'systemanforderungen', 'en' => 'system-requirements'],
    'checksum' => ['de' => 'pruefsumme', 'en' => 'checksum'],
    'sign-in' => ['de' => 'anmeldung', 'en' => 'sign-in'],
    'security' => ['de' => 'sicherheit', 'en' => 'security'],
];
