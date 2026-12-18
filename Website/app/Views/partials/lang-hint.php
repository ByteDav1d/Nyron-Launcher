<?php

declare(strict_types=1);

/**
 * "Also available in the other language" bar (PROMPT 9.1). Rendered hidden; lang-hint.js shows it when
 * the browser prefers the other language, at most once per browser session. No redirect, no cookie.
 *
 * @var \Nyron\Core\View $h
 */

$other = $h->otherLocale();
?>
<div class="nyr-bar" data-lang-hint data-lang-target="<?= e($other) ?>" lang="<?= e($other) ?>" hidden>
  <div class="nyr-container nyr-bar__inner">
    <p class="nyr-bar__text"><?= e($h->t('lang.hint')) ?> <a class="nyr-link" href="<?= e($h->alternatePath($other)) ?>" hreflang="<?= e($other) ?>" data-lang-switch><?= e($h->t('lang.switch')) ?></a></p>
    <button type="button" class="nyr-btn nyr-btn--icon" data-variant="ghost" data-size="xs" data-dismiss aria-label="<?= e($h->t('common.close')) ?>" lang="<?= e($h->locale()) ?>" data-tooltip="<?= e($h->t('common.close')) ?>"><?= $h->icon('close', 16) ?></button>
  </div>
</div>
