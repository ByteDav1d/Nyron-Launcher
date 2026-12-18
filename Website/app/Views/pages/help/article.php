<?php

declare(strict_types=1);

/**
 * Help article (PROMPT 15.5): Markdown body, "Stand" date, related guides, contact.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

/** @var \Nyron\Content\Document $doc */
$doc = $d['doc'];
?>
<div class="nyr-container hp-page hp-article">
  <p class="hp-back"><a class="nyr-link" href="<?= e($h->url('help')) ?>"><?= e($h->t('help.back')) ?></a></p>
  <article<?= $doc->isApproved() ? '' : ' data-draft title="' . e($h->t('draft.marker')) . '"' ?>>
    <header class="nyr-pagehead">
      <h1><?= e($doc->get('title')) ?></h1>
<?php if ($d['updated'] !== null) : ?>
      <p class="nyr-meta"><?= e($h->t('help.updated', ['date' => (string) $d['updated']])) ?></p>
<?php endif; ?>
    </header>
    <div class="nyr-md nyr-prose"><?= $d['html'] ?></div>
  </article>

<?php if ($d['related'] !== []) : ?>
  <section class="hp-related" aria-labelledby="related-h">
    <h2 class="nyr-label" id="related-h"><?= e($h->t('help.related')) ?></h2>
    <ul class="hp-links" role="list">
<?php foreach ($d['related'] as $other) : ?>
      <li><a class="hp-link" href="<?= e($h->url('help.article', ['slug' => $other->slug])) ?>"><?= $h->icon('chevron-right', 16) ?><?= e($other->get('title')) ?></a></li>
<?php endforeach; ?>
    </ul>
  </section>
<?php endif; ?>

  <section class="hp-more" aria-labelledby="more-h">
    <div>
      <h2 class="nyr-h3" id="more-h"><?= e($h->t('help.not_found_title')) ?></h2>
      <p class="nyr-muted"><?= e($h->t('help.not_found_text')) ?></p>
    </div>
    <a class="nyr-btn" data-variant="default" data-size="sm" href="<?= e($h->url('contact')) ?>"><span class="nyr-btn__content"><?= e($h->t('nav.contact')) ?></span></a>
  </section>
</div>
