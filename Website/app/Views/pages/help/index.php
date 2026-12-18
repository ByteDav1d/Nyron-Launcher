<?php

declare(strict_types=1);

/**
 * Help overview (PROMPT 15.1): search, topic bar, FAQ per topic, guides, sign-in problems, contact.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

use Nyron\Content\Help;

$ids = $h->locale() === 'en'
    ? ['installation' => 'installation', 'signin' => $h->anchor('sign-in'), 'profiles' => 'profiles', 'content' => 'content', 'privacy' => 'privacy']
    : ['installation' => 'installation', 'signin' => $h->anchor('sign-in'), 'profiles' => 'profile', 'content' => 'mods', 'privacy' => 'daten'];
$query = (string) $d['query'];
/** @var list<array{kind: string, title: string, snippet: string, slug: string}>|null $results */
$results = $d['results'];
$openParam = $h->locale() === 'en' ? 'question' : 'frage';
?>
<div class="nyr-container hp-page">
  <header class="nyr-pagehead nyr-pagehead--figure hp-head">
    <h1><?= e($h->t('help.title')) ?></h1>
    <p class="nyr-lead"><?= e($h->t('help.intro')) ?></p>
    <form class="hp-search" method="get" action="<?= e($h->url('help')) ?>" role="search">
      <label class="nyr-field__label" for="help-q"><?= e($h->t('help.search_label')) ?></label>
      <div class="hp-search__row">
        <input class="nyr-input" id="help-q" name="q" type="search" value="<?= e($query) ?>" maxlength="80" autocomplete="off" data-search-input aria-describedby="help-q-key">
        <button type="submit" class="nyr-btn" data-variant="3d" data-size="md"><span class="nyr-btn__content"><?= e($h->t('help.search_button')) ?></span></button>
      </div>
      <p class="nyr-field__hint js-only" id="help-q-key"><?= e($h->t('help.search_key')) ?></p>
    </form>
    <?= $h->partial('components/figure-stage', ['scene' => 'search']) ?>
  </header>

<?php if ($results !== null) : ?>
  <section class="hp-results" aria-labelledby="results-h" tabindex="-1" data-results>
    <h2 class="nyr-h3" id="results-h">
<?php if ($results === []) : ?>
      <?= e($h->t('help.results_none', ['query' => $query])) ?>
<?php elseif (count($results) === 1) : ?>
      <?= e($h->t('help.results_one', ['query' => $query])) ?>
<?php else : ?>
      <?= e($h->t('help.results_title', ['count' => count($results), 'query' => $query])) ?>
<?php endif; ?>
    </h2>
<?php if ($results === []) : ?>
    <p class="nyr-muted"><?= e($h->t('help.results_none_text')) ?> <a class="nyr-link" href="<?= e($h->url('contact')) ?>"><?= e($h->t('nav.contact')) ?></a></p>
<?php else : ?>
    <ol class="hp-results__list" role="list">
<?php foreach ($results as $hit) : ?>
<?php $href = $hit['kind'] === 'faq' ? $h->url('help') . '?' . $openParam . '=' . rawurlencode($hit['slug']) . '#' . $hit['slug'] : $h->url('help.article', ['slug' => $hit['slug']]); ?>
      <li>
        <span class="nyr-badge" data-size="sm" data-variant="outline"><?= e($h->t('help.kind.' . $hit['kind'])) ?></span>
        <a class="hp-results__title" href="<?= e($href) ?>"><?= Help::highlight($hit['title'], $query) ?></a>
        <p class="nyr-muted hp-results__snippet"><?= Help::highlight($hit['snippet'], $query) ?></p>
      </li>
<?php endforeach; ?>
    </ol>
<?php endif; ?>
    <p><a class="nyr-link" href="<?= e($h->url('help')) ?>"><?= e($h->t('help.results_reset')) ?></a></p>
  </section>
<?php endif; ?>

  <nav class="hp-topics" aria-label="<?= e($h->t('help.topics')) ?>">
    <ul class="hp-topics__list" role="list">
<?php foreach (array_keys($d['topics']) as $topic) : ?>
      <li><a class="nyr-navtile" href="#<?= e($ids[$topic]) ?>"><?= e($h->t('help.topic.' . $topic)) ?></a></li>
<?php endforeach; ?>
    </ul>
  </nav>

<?php foreach ($d['topics'] as $topic => $content) : ?>
  <section class="hp-topic" id="<?= e($ids[$topic]) ?>" aria-labelledby="<?= e($ids[$topic]) ?>-h">
    <h2 class="nyr-h2" id="<?= e($ids[$topic]) ?>-h"><?= e($h->t('help.topic.' . $topic)) ?></h2>
<?php if ($content['faq'] !== []) : ?>
    <?= $h->partial('components/faq-list', ['items' => $content['faq'], 'open' => (string) $d['open']]) ?>
<?php endif; ?>
<?php if ($content['articles'] !== []) : ?>
    <h3 class="nyr-label hp-sub"><?= e($h->t('help.articles')) ?></h3>
    <ul class="hp-links" role="list">
<?php foreach ($content['articles'] as $doc) : ?>
      <li<?= $doc->isApproved() ? '' : ' data-draft title="' . e($h->t('draft.marker')) . '"' ?>><a class="hp-link" href="<?= e($h->url('help.article', ['slug' => $doc->slug])) ?>"><?= $h->icon('chevron-right', 16) ?><?= e($doc->get('title')) ?></a></li>
<?php endforeach; ?>
    </ul>
<?php endif; ?>
<?php if ($topic === 'signin') : ?>
    <h3 class="nyr-label hp-sub"><?= e($h->t('help.signin_title')) ?></h3>
    <p class="nyr-muted hp-sub__text"><?= e($h->t('help.signin_text')) ?></p>
    <ul class="hp-links hp-links--grid" role="list">
<?php foreach ($d['signin'] as $code) : ?>
      <li><a class="hp-link" href="<?= e($h->url('help.signin', ['code' => $code['slug']])) ?>"><?= $h->icon('chevron-right', 16) ?><?= e($code['title']) ?></a></li>
<?php endforeach; ?>
    </ul>
<?php endif; ?>
  </section>
<?php endforeach; ?>

  <section class="hp-more" aria-labelledby="more-h">
    <div>
      <h2 class="nyr-h3" id="more-h"><?= e($h->t('help.not_found_title')) ?></h2>
      <p class="nyr-muted"><?= e($h->t('help.not_found_text')) ?></p>
    </div>
    <a class="nyr-btn" data-variant="default" data-size="sm" href="<?= e($h->url('contact')) ?>"><span class="nyr-btn__content"><?= e($h->t('nav.contact')) ?></span></a>
  </section>
</div>
