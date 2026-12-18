<?php

declare(strict_types=1);

/**
 * Error page body (PROMPT 17). Needs no database and no session. Page not found and maintenance show an
 * animated figure beside the text (lost with a map, hammering at the workbench).
 *
 * @var array<string, mixed> $d status, title, text, reference, suggestion, until
 * @var \Nyron\Core\View     $h
 */

$reference = is_string($d['reference'] ?? null) ? $d['reference'] : null;
$suggestion = is_string($d['suggestion'] ?? null) ? $d['suggestion'] : null;
$until = is_string($d['until'] ?? null) ? $d['until'] : null;
$scene = [404 => 'lost', 503 => 'repair'][(int) $d['status']] ?? null;
?>
<div class="nyr-container nyr-error<?= $scene !== null ? ' nyr-error--figure' : '' ?>">
  <div class="nyr-error__body">
    <p class="nyr-label nyr-meta"><?= e($h->t('error.code', ['status' => (int) $d['status']])) ?></p>
    <h1 class="nyr-error__title"><?= e($d['title']) ?></h1>
    <p class="nyr-lead"><?= e($d['text']) ?></p>
<?php if ($until !== null) : ?>
    <p><?= e($h->t('error.503.until', ['time' => $until])) ?></p>
<?php endif; ?>
<?php if ($suggestion !== null) : ?>
    <p class="nyr-error__suggest"><?= str_replace('{link}', '<a class="nyr-link" href="' . e($suggestion) . '">' . e($suggestion) . '</a>', e($h->t('error.404.suggest', ['link' => '{link}']))) ?></p>
<?php endif; ?>
<?php if ($reference !== null) : ?>
    <div class="nyr-code nyr-error__ref">
      <p class="nyr-label nyr-code__label"><?= e($h->t('error.reference')) ?></p>
      <pre data-copy-source><?= e($reference) ?></pre>
      <button type="button" class="nyr-btn nyr-btn--icon nyr-code__copy js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
    </div>
<?php endif; ?>
    <p class="nyr-error__actions">
      <a class="nyr-btn" data-variant="default" data-size="sm" href="<?= e($h->url('home')) ?>"><span class="nyr-btn__content"><?= e($h->t('error.home')) ?></span></a>
      <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($h->url('help')) ?>"><span class="nyr-btn__content"><?= e($h->t('nav.help')) ?></span></a>
    </p>
  </div>
<?php if ($scene !== null) : ?>
  <?= $h->partial('components/figure-stage', ['scene' => $scene, 'class' => 'nyr-error__figure']) ?>
<?php endif; ?>
</div>
