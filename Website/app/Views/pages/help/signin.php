<?php

declare(strict_types=1);

/**
 * Sign-in error page (PROMPT 15.4, appendix C): what happened, what to do, links, other problems.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

$entry = $d['entry'];
$contactUrl = $h->url('contact') . '?' . ($h->locale() === 'en' ? 'topic' : 'thema') . '=account';
?>
<div class="nyr-container hp-page hp-article">
  <p class="hp-back"><a class="nyr-link" href="<?= e($h->url('help', [], null, $h->anchor('sign-in'))) ?>"><?= e($h->t('help.signin_title')) ?></a></p>
  <article>
    <header class="nyr-pagehead">
      <p class="nyr-label nyr-meta"><?= e($h->t('help.signin_label')) ?></p>
      <h1><?= e($entry['title']) ?></h1>
      <p class="nyr-lead"><?= e($entry['text']) ?></p>
    </header>
    <section class="hp-steps" aria-labelledby="steps-h">
      <h2 class="nyr-h3" id="steps-h"><?= e($h->t('help.signin_steps')) ?></h2>
      <ol class="hp-steps__list">
<?php foreach ($entry['steps'] as $step) : ?>
        <li><?= e($step) ?></li>
<?php endforeach; ?>
      </ol>
<?php if ($entry['links'] !== []) : ?>
      <h2 class="nyr-label hp-sub" id="links-h"><?= e($h->t('help.signin_links')) ?></h2>
      <ul class="hp-links" role="list" aria-labelledby="links-h">
<?php foreach ($entry['links'] as $link) : ?>
        <li><a class="hp-link" href="<?= e($link['url']) ?>" rel="noopener noreferrer"><?= e($link['label']) ?><?= $h->icon('external', 16) ?><span class="nyr-sr-only"> (<?= e($h->t('common.external')) ?>)</span></a></li>
<?php endforeach; ?>
      </ul>
<?php endif; ?>
      <p class="hp-steps__contact"><a class="nyr-link" href="<?= e($contactUrl) ?>"><?= e($h->t('help.signin_contact')) ?></a></p>
    </section>
  </article>

  <section class="hp-related" aria-labelledby="others-h">
    <h2 class="nyr-label" id="others-h"><?= e($h->t('help.signin_others')) ?></h2>
    <ul class="hp-links hp-links--grid" role="list">
<?php foreach ($d['others'] as $code => $other) : ?>
<?php if ($code !== $entry['code']) : ?>
      <li><a class="hp-link" href="<?= e($h->url('help.signin', ['code' => $other['slug']])) ?>"><?= $h->icon('chevron-right', 16) ?><?= e($other['title']) ?></a></li>
<?php endif; ?>
<?php endforeach; ?>
    </ul>
  </section>
</div>
