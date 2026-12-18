<?php

declare(strict_types=1);

use Nyron\Core\Route;
use Nyron\Http\Controllers\ChangelogController;
use Nyron\Http\Controllers\ContactController;
use Nyron\Http\Controllers\DownloadController;
use Nyron\Http\Controllers\GalleryController;
use Nyron\Http\Controllers\HelpController;
use Nyron\Http\Controllers\HomeController;
use Nyron\Http\Controllers\LegalController;
use Nyron\Http\Controllers\MetaController;

/*
 * Routes of phases W0 and W1. Every route states its methods; development routes exist only when app.env is
 * "dev". No route needs a sign-in yet (accounts come with phase W2).
 */
$read = ['GET', 'HEAD'];

return [
    new Route('home', $read, [HomeController::class, 'show']),
    new Route('download', $read, [DownloadController::class, 'show']),
    new Route('changelog', $read, [ChangelogController::class, 'index']),
    new Route('changelog.feed', $read, [ChangelogController::class, 'feed']),
    new Route('changelog.entry', $read, [ChangelogController::class, 'show']),
    new Route('help', $read, [HelpController::class, 'index']),
    new Route('help.signin', $read, [HelpController::class, 'signin']),
    new Route('help.article', $read, [HelpController::class, 'article']),
    // The form starts a session for its CSRF token; these answers are never cached.
    new Route('contact', $read, [ContactController::class, 'show'], false, ['private' => true]),
    new Route('contact.send', ['POST'], [ContactController::class, 'submit'], false, ['private' => true]),
    new Route('imprint', $read, [LegalController::class, 'imprint']),
    new Route('privacy', $read, [LegalController::class, 'privacy']),
    new Route('terms', $read, [LegalController::class, 'terms']),
    new Route('terms.archive', $read, [LegalController::class, 'termsArchive']),
    new Route('licenses', $read, [LegalController::class, 'licenses']),
    new Route('licenses.text', $read, [LegalController::class, 'licenseText']),
    new Route('robots', $read, [MetaController::class, 'robots']),
    new Route('sitemap', $read, [MetaController::class, 'sitemap']),
    new Route('security.txt', $read, [MetaController::class, 'securityTxt']),

    new Route('dev.components', $read, [GalleryController::class, 'show'], true, [
        'noindex' => true,
        'private' => true,
    ]),
    new Route('dev.flash', ['POST'], [GalleryController::class, 'flash'], true, [
        'noindex' => true,
        'private' => true,
    ]),
];
