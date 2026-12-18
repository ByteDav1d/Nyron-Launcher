<?php

declare(strict_types=1);

/**
 * Language choice in the header (PROMPT 10.1 item 4): ghost button with globe and short code, a menu with
 * both languages written in their own language. Links lead to the same page in the other language.
 * Without JavaScript the <details> element opens and closes the list; menu.js adds the menu button pattern.
 *
 * @var \Nyron\Core\View $h
 */

$locale = $h->locale();
?>
<details class="nyr-menu" data-menu>
  <summary class="nyr-btn" data-variant="ghost" data-size="xs" aria-label="<?= e($h->t('nav.language')) ?>: <?= e($h->t('lang.name.' . $locale)) ?>">
    <span class="nyr-btn__content"><?= $h->icon('globe', 20) ?><?= e($h->t('lang.short.' . $locale)) ?><?= $h->icon('chevron-down', 16, 'nyr-menu__chevron') ?></span>
  </summary>
  <div class="nyr-menu__panel" data-menu-panel>
<?php foreach (\Nyron\Core\Router::LOCALES as $code) : ?>
    <a class="nyr-menu__item" href="<?= e($h->alternatePath($code)) ?>" lang="<?= e($code) ?>" hreflang="<?= e($code) ?>"<?= $code === $locale ? ' aria-current="true"' : '' ?>>
      <?= e($h->t('lang.name.' . $code)) ?>
<?php if ($code === $locale) : ?>
      <?= $h->icon('check', 16, 'nyr-menu__check') ?>
<?php endif; ?>
    </a>
<?php endforeach; ?>
  </div>
</details>
