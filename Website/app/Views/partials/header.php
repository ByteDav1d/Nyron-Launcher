<?php

declare(strict_types=1);

/**
 * Header (PROMPT 10). Without the account part until phase W2.
 * Rendered in the scrolled (glass) state; nav.js switches to the transparent state at the top.
 *
 * @var \Nyron\Core\View $h
 */

$nav = [
    'download' => 'nav.download',
    'changelog' => 'nav.changelog',
    'help' => 'nav.help',
    'contact' => 'nav.contact',
];
$current = (string) $h->routeName();
$locale = $h->locale();
?>
<header class="nyr-header is-scrolled" data-header>
  <div class="nyr-container nyr-header__inner">
    <a class="nyr-brand" href="<?= e($h->url('home')) ?>" aria-label="<?= e($h->t('brand.name')) ?>">
      <img class="nyr-brand__logo" src="<?= e($h->media('img/logo-96.png')) ?>" width="36" height="36" alt="">
      <span class="nyr-brand__word"><?= e($h->t('brand.short')) ?><span class="nyr-brand__client"> <?= e($h->t('brand.suffix')) ?></span></span>
    </a>

    <nav class="nyr-header__nav" aria-label="<?= e($h->t('nav.main')) ?>">
      <ul class="nyr-nav__list" role="list">
<?php foreach ($nav as $route => $label) : ?>
<?php $active = $current === $route || str_starts_with($current, $route . '.'); ?>
        <li><a class="nyr-navtile" href="<?= e($h->url($route)) ?>"<?= $active ? ' aria-current="page"' : '' ?>><?= e($h->t($label)) ?></a></li>
<?php endforeach; ?>
      </ul>
    </nav>

    <div class="nyr-header__spacer"></div>

    <div class="nyr-header__actions">
      <?= $h->partial('components/lang-menu') ?>
      <a class="nyr-btn" data-variant="3d" data-size="sm" href="<?= e($h->url('download')) ?>">
        <span class="nyr-btn__content"><?= $h->icon('download', 20) ?><?= e($h->t('nav.download')) ?></span>
      </a>
    </div>

    <div class="nyr-header__mobile">
      <a class="nyr-btn nyr-btn--icon" data-variant="3d" data-size="xs" href="<?= e($h->url('download')) ?>" aria-label="<?= e($h->t('nav.download')) ?>" data-tooltip="<?= e($h->t('nav.download')) ?>"><?= $h->icon('download', 20) ?></a>
      <a class="nyr-btn nyr-btn--icon no-js-only" data-variant="ghost" data-size="xs" href="#navigation" aria-label="<?= e($h->t('nav.menu')) ?>"><?= $h->icon('menu', 20) ?></a>
      <button type="button" class="nyr-btn nyr-btn--icon js-only" data-variant="ghost" data-size="xs" data-drawer-open aria-controls="nyr-drawer" aria-expanded="false" aria-label="<?= e($h->t('nav.menu')) ?>" data-tooltip="<?= e($h->t('nav.menu')) ?>"><?= $h->icon('menu', 20) ?></button>
    </div>
  </div>
</header>
