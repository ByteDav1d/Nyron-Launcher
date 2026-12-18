<?php

declare(strict_types=1);

/**
 * Imprint (PROMPT 18.1). Shows exactly the data David supplied (content/legal/imprint.php), nothing invented,
 * no placeholders for missing fields.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

$imprint = $d['imprint'];
$email = (string) ($imprint['email'] ?? '');
?>
<div class="nyr-container lg-layout lg-layout--single">
  <article class="lg-doc"<?= $d['draft'] && !empty($d['show_drafts']) ? ' data-draft' : '' ?>>
    <header class="nyr-pagehead lg-head">
      <h1><?= e($h->t('legal.imprint')) ?></h1>
<?php if ($d['stand'] !== null) : ?>
      <p class="nyr-meta"><?= e($h->t('legal.stand', ['date' => (string) $d['stand']])) ?></p>
<?php endif; ?>
<?php if ($h->locale() === 'en') : ?>
      <p class="lg-translation"><?= e($h->t('legal.translation_note')) ?> <a class="nyr-link" href="<?= e($h->url('imprint', [], 'de')) ?>" hreflang="de" lang="de"><?= e($h->t('legal.translation_link')) ?></a></p>
<?php endif; ?>
    </header>

    <div class="lg-body lg-imprint">
      <section aria-labelledby="provider-h">
        <h2 class="nyr-label" id="provider-h"><?= e($h->t('legal.imprint_provider')) ?></h2>
        <address class="lg-address">
          <?= e((string) ($imprint['company'] ?? '')) ?><br>
          <?= e((string) ($imprint['street'] ?? '')) ?><br>
          <?= e((string) ($imprint['city'] ?? '')) ?><br>
          <?= e((string) ($imprint['country'][$h->locale()] ?? '')) ?>
        </address>
      </section>

      <section aria-labelledby="contact-h">
        <h2 class="nyr-label" id="contact-h"><?= e($h->t('legal.imprint_contact')) ?></h2>
        <p class="lg-mail">
          <span><?= e($h->t('legal.imprint_email')) ?>:</span>
          <a class="nyr-link" href="mailto:<?= e($email) ?>" data-copy-source><?= e($email) ?></a>
          <button type="button" class="nyr-btn nyr-btn--icon js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('legal.copy_email')) ?>" data-tooltip="<?= e($h->t('legal.copy_email')) ?>"><?= $h->icon('copy', 20) ?></button>
        </p>
      </section>

<?php if (!empty($imprint['extra']) && is_array($imprint['extra'])) : ?>
      <dl class="lg-extra">
<?php foreach ($imprint['extra'] as $label => $value) : ?>
        <div><dt><?= e((string) $label) ?></dt><dd><?= e((string) $value) ?></dd></div>
<?php endforeach; ?>
      </dl>
<?php endif; ?>
    </div>
  </article>
</div>
