<?php

declare(strict_types=1);

/**
 * Page frame: head, skip link, bars, header, mobile menu, toasts, main, footer.
 *
 * @var array<string, mixed> $d  page_title, title_is_full, description, noindex, page_css, og, feed, json_ld, content
 * @var \Nyron\Core\View     $h
 */

$locale = $h->locale();
$pageCss = is_string($d['page_css'] ?? null) ? $d['page_css'] : null;
$noindex = (bool) ($d['noindex'] ?? false);
$description = is_string($d['description'] ?? null) && $d['description'] !== '' ? $d['description'] : null;
$title = (string) ($d['page_title'] ?? $h->t('brand.name'));
if (empty($d['title_is_full'])) {
    $title .= ' | ' . $h->t('brand.name');
}
$feed = is_string($d['feed'] ?? null) ? $d['feed'] : null;
// Link previews (U14): one rendered image per page type in img/og/, used only once the file exists.
$ogKind = is_string($d['og'] ?? null) ? $d['og'] : ($pageCss ?? 'home');
$ogImage = $h->assetExists('img/og/' . $ogKind . '-' . $locale . '.png') ? 'img/og/' . $ogKind . '-' . $locale . '.png' : null;
$jsonLd = is_array($d['json_ld'] ?? null) ? $d['json_ld'] : null;
$strings = [
    'toastClose' => $h->t('toast.close'),
    'copied' => $h->t('toast.copied'),
    'copyFailedTitle' => $h->t('toast.copy_failed_title'),
    'copyFailedText' => $h->t('toast.copy_failed_text'),
    'linkCopied' => $h->t('toast.link_copied'),
];
?><!DOCTYPE html>
<html lang="<?= e($locale) ?>" class="no-js" data-media="<?= e($h->mediaBase()) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title) ?></title>
<?php if ($description !== null) : ?>
<meta name="description" content="<?= e($description) ?>">
<?php endif; ?>
<?php if ($noindex) : ?>
<meta name="robots" content="noindex, nofollow">
<?php elseif ($h->hasRoute()) : ?>
<link rel="canonical" href="<?= e($h->absolute($h->alternatePath($locale))) ?>">
<link rel="alternate" hreflang="de" href="<?= e($h->absolute($h->alternatePath('de'))) ?>">
<link rel="alternate" hreflang="en" href="<?= e($h->absolute($h->alternatePath('en'))) ?>">
<link rel="alternate" hreflang="x-default" href="<?= e($h->absolute($h->alternatePath('de'))) ?>">
<?php endif; ?>
<?php if ($feed !== null) : ?>
<link rel="alternate" type="application/atom+xml" title="<?= e($h->t('changelog.feed_title')) ?>" href="<?= e($feed) ?>">
<?php endif; ?>
<?php if (!$noindex && $h->hasRoute()) : ?>
<meta property="og:type" content="website">
<meta property="og:site_name" content="<?= e($h->t('brand.name')) ?>">
<meta property="og:title" content="<?= e($title) ?>">
<?php if ($description !== null) : ?>
<meta property="og:description" content="<?= e($description) ?>">
<?php endif; ?>
<meta property="og:url" content="<?= e($h->absolute($h->alternatePath($locale))) ?>">
<meta property="og:locale" content="<?= $locale === 'en' ? 'en_US' : 'de_DE' ?>">
<meta property="og:locale:alternate" content="<?= $locale === 'en' ? 'de_DE' : 'en_US' ?>">
<?php if ($ogImage !== null) : ?>
<meta property="og:image" content="<?= e($h->absolute($h->asset($ogImage))) ?>">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<?php else : ?>
<meta name="twitter:card" content="summary">
<?php endif; ?>
<?php endif; ?>
<meta name="theme-color" content="#C45FF0">
<meta name="color-scheme" content="dark">
<link rel="icon" type="image/png" sizes="48x48" href="<?= e($h->asset('img/logo-48.png')) ?>">
<link rel="icon" type="image/png" sizes="192x192" href="<?= e($h->asset('img/logo-192.png')) ?>">
<link rel="preload" href="<?= e($h->asset('fonts/silkscreen-latin-700-normal.woff2')) ?>" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="<?= e($h->asset('fonts/monocraft-latin-400-normal.woff2')) ?>" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="<?= e($h->asset('css/tokens.css')) ?>">
<link rel="stylesheet" href="<?= e($h->asset('css/base.css')) ?>">
<link rel="stylesheet" href="<?= e($h->asset('css/components.css')) ?>">
<?php if ($pageCss !== null) : ?>
<link rel="stylesheet" href="<?= e($h->asset('css/pages/' . $pageCss . '.css')) ?>">
<?php endif; ?>
<script nonce="<?= e($h->nonce()) ?>">document.documentElement.classList.replace('no-js', 'js');</script>
<script type="module" src="<?= e($h->asset('js/boot.js')) ?>" nonce="<?= e($h->nonce()) ?>"></script>
<?php if ($jsonLd !== null) : ?>
<script type="application/ld+json" nonce="<?= e($h->nonce()) ?>"><?= json_encode($jsonLd, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR) ?></script>
<?php endif; ?>
</head>
<body>
<a class="nyr-skip" href="#main"><?= e($h->t('nav.skip')) ?></a>
<?= $h->partial('partials/announce') ?>
<div class="nyr-header-sentinel" data-header-sentinel aria-hidden="true"></div>
<?= $h->partial('partials/header') ?>
<?= $h->partial('partials/lang-hint') ?>
<?= $h->partial('partials/toaster') ?>
<main id="main" class="nyr-main" tabindex="-1">
<?= $d['content'] ?>
</main>
<?= $h->partial('partials/footer') ?>
<?= $h->partial('partials/drawer') ?>
<a class="nyr-btn nyr-btn--icon nyr-totop js-only" data-variant="3d" data-size="xs" href="#top" data-totop aria-label="<?= e($h->t('nav.top')) ?>" data-tooltip="<?= e($h->t('nav.top')) ?>"><?= $h->icon('arrow-up', 20) ?></a>
<script type="application/json" id="nyr-strings"><?= json_encode($strings, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) ?></script>
</body>
</html>
