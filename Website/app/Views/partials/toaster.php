<?php

declare(strict_types=1);

/**
 * Toast region (PROMPT 8): always in the DOM, top right. Flash messages from the session are rendered
 * here by the server, so they also work without JavaScript: each sits in a <details open> shell and its
 * <summary> is the close button (closing hides the shell, see components.css). toast.js takes them over.
 *
 * @var \Nyron\Core\View $h
 */

$icons = ['success' => 'success', 'info' => 'info', 'warning' => 'warning', 'error' => 'close'];
$tones = ['success' => 'success', 'info' => 'accent', 'warning' => 'warning', 'error' => 'danger'];
?>
<section class="nyr-toaster" aria-label="<?= e($h->t('toast.region')) ?>" data-toaster>
<?php foreach ($h->flashes() as $flash) : ?>
<?php $kind = $flash['kind']; ?>
  <details class="nyr-toast-shell" open data-flash data-kind="<?= e($kind) ?>">
    <summary class="nyr-toast__close" aria-label="<?= e($h->t('toast.close')) ?>" title="<?= e($h->t('toast.close')) ?>"><?= $h->icon('close', 16) ?></summary>
    <div class="nyr-toast" data-tone="<?= e($tones[$kind]) ?>" role="<?= $kind === 'error' ? 'alert' : 'status' ?>" aria-atomic="true">
      <?= $h->icon($icons[$kind], 20, 'nyr-toast__icon') ?>
      <div class="nyr-toast__body">
        <p class="nyr-toast__title"><?= e($h->t($flash['title'], $flash['params'])) ?></p>
<?php if ($flash['text'] !== null) : ?>
        <p class="nyr-toast__text"><?= e($h->t($flash['text'], $flash['params'])) ?></p>
<?php endif; ?>
      </div>
    </div>
  </details>
<?php endforeach; ?>
  <template data-toast-template>
    <div class="nyr-toast" aria-atomic="true">
      <svg class="nyr-icon nyr-toast__icon" width="20" height="20" aria-hidden="true" focusable="false"><use data-toast-icon href="<?= e($h->asset('icons.svg')) ?>#info"></use></svg>
      <div class="nyr-toast__body">
        <p class="nyr-toast__title" data-toast-title></p>
        <p class="nyr-toast__text" data-toast-text></p>
        <button type="button" class="nyr-btn nyr-toast__action" data-size="xs" data-toast-action hidden><span class="nyr-btn__content" data-toast-action-label></span></button>
      </div>
      <button type="button" class="nyr-toast__close" data-toast-close aria-label="<?= e($h->t('toast.close')) ?>"><?= $h->icon('close', 16) ?></button>
      <span class="nyr-toast__timer" aria-hidden="true"></span>
    </div>
  </template>
</section>
