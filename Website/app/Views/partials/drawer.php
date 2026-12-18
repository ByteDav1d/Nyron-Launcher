<?php

declare(strict_types=1);

/**
 * Mobile menu (PROMPT 10.3): a modal panel from the right under the header. Only used with JavaScript;
 * without it the menu button links to the footer navigation, where every link is listed.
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
<div class="nyr-drawer-backdrop" data-drawer-backdrop hidden></div>
<div class="nyr-drawer" id="nyr-drawer" role="dialog" aria-modal="true" aria-label="<?= e($h->t('nav.menu')) ?>" data-drawer hidden>
  <nav aria-label="<?= e($h->t('nav.main')) ?>">
    <ul class="nyr-drawer__list" role="list">
<?php foreach ($nav as $route => $label) : ?>
<?php $active = $current === $route || str_starts_with($current, $route . '.'); ?>
      <li><a class="nyr-navtile" href="<?= e($h->url($route)) ?>"<?= $active ? ' aria-current="page"' : '' ?>><?= e($h->t($label)) ?></a></li>
<?php endforeach; ?>
    </ul>
  </nav>
  <nav class="nyr-segment" aria-label="<?= e($h->t('nav.language')) ?>">
    <div class="nyr-segment__rail">
<?php foreach (\Nyron\Core\Router::LOCALES as $code) : ?>
      <a href="<?= e($h->alternatePath($code)) ?>" lang="<?= e($code) ?>" hreflang="<?= e($code) ?>"<?= $code === $locale ? ' aria-current="true"' : '' ?>><?= e($h->t('lang.name.' . $code)) ?></a>
<?php endforeach; ?>
    </div>
  </nav>
  <button type="button" class="nyr-btn" data-variant="ghost" data-size="sm" data-drawer-close>
    <span class="nyr-btn__content"><?= $h->icon('close', 20) ?><?= e($h->t('nav.close_menu')) ?></span>
  </button>
</div>
