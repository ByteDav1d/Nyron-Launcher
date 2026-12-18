<?php

declare(strict_types=1);

/**
 * Legal text template (PROMPT 18.0): 72ch column, table of contents from the h2, copy-link buttons at every
 * heading, "Stand" date, translation note on English pages, print styles in legal.css.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

$parts = $d['parts'];
$assets = $d['assets'] ?? null;
$archive = $d['archive'] ?? [];
$routeName = (string) $h->routeName();
?>
<div class="nyr-container lg-layout">
<?php if ($d['toc'] !== []) : ?>
  <aside class="lg-aside">
    <details class="nyr-toc__toggle" data-toc-toggle open>
      <summary class="nyr-label nyr-toc__title"><?= e($h->t('legal.toc')) ?></summary>
      <nav class="nyr-toc" aria-label="<?= e($h->t('legal.toc')) ?>" data-toc>
        <ol class="nyr-toc__list" role="list">
<?php foreach ($d['toc'] as $item) : ?>
          <li><a class="nyr-toc__link" href="#<?= e($item['id']) ?>"><?= e($item['text']) ?></a></li>
<?php endforeach; ?>
        </ol>
      </nav>
    </details>
  </aside>
<?php endif; ?>

  <article class="lg-doc"<?= $d['draft'] && !empty($d['show_drafts']) ? ' data-draft' : '' ?>>
    <header class="nyr-pagehead lg-head">
      <h1><?= e((string) $d['page_title']) ?></h1>
<?php if ($d['stand'] !== null) : ?>
      <p class="nyr-meta"><?= e($h->t('legal.stand', ['date' => (string) $d['stand']])) ?></p>
<?php elseif (!empty($d['show_drafts'])) : ?>
      <p class="nyr-meta lg-draft"><?= e($h->t('legal.draft', ['date' => (string) $d['updated']])) ?></p>
<?php endif; ?>
<?php if ($h->locale() === 'en') : ?>
      <p class="lg-translation"><?= e($h->t('legal.translation_note')) ?> <a class="nyr-link" href="<?= e($h->alternatePath('de')) ?>" hreflang="de" lang="de"><?= e($h->t('legal.translation_link')) ?></a></p>
<?php endif; ?>
<?php if (!empty($d['archived'])) : ?>
      <div class="nyr-hint" data-tone="accent">
        <?= $h->icon('warning', 20) ?>
        <p class="nyr-hint__title"><?= e($h->t('legal.terms_archived_note')) ?></p>
        <p class="nyr-hint__text"><a class="nyr-link" href="<?= e($h->url('terms')) ?>"><?= e($h->t('legal.terms_current')) ?></a></p>
      </div>
<?php endif; ?>
    </header>

    <div class="nyr-md lg-body">
      <?= $parts[0] ?? '' ?>
<?php if (is_array($assets) && $assets !== [] && count($parts) > 1) : ?>
      <div class="nyr-table-wrap lg-table">
        <table class="nyr-table" data-stack>
          <caption><?= e($h->t('legal.assets_caption')) ?></caption>
          <thead>
            <tr>
              <th scope="col"><?= e($h->t('legal.assets_name')) ?></th>
              <th scope="col"><?= e($h->t('legal.assets_use')) ?></th>
              <th scope="col"><?= e($h->t('legal.assets_author')) ?></th>
              <th scope="col"><?= e($h->t('legal.assets_license')) ?></th>
              <th scope="col"><?= e($h->t('legal.assets_changes')) ?></th>
            </tr>
          </thead>
          <tbody>
<?php foreach ($assets as $asset) : ?>
            <tr>
              <th scope="row" data-label="<?= e($h->t('legal.assets_name')) ?>"><a class="nyr-link" href="<?= e($asset['source_url']) ?>" rel="noopener noreferrer"><?= e($asset['name']) ?></a></th>
              <td data-label="<?= e($h->t('legal.assets_use')) ?>"><?= e($asset['use'][$h->locale()]) ?></td>
              <td data-label="<?= e($h->t('legal.assets_author')) ?>"><?= e($asset['author']) ?></td>
              <td data-label="<?= e($h->t('legal.assets_license')) ?>"><a class="nyr-link nyr-nowrap" href="<?= e($asset['license_url']) ?>" rel="noopener noreferrer"><?= e($asset['license']) ?></a></td>
              <td data-label="<?= e($h->t('legal.assets_changes')) ?>"><?= e($asset['changes'][$h->locale()] ?? $h->t('legal.assets_none')) ?></td>
            </tr>
<?php endforeach; ?>
          </tbody>
        </table>
      </div>
<?php endif; ?>
<?php foreach (array_slice($parts, 1) as $part) : ?>
      <?= $part ?>
<?php endforeach; ?>
    </div>

<?php if ($routeName === 'terms' && $archive !== []) : ?>
    <section class="lg-archive" aria-labelledby="archive-h">
      <h2 class="nyr-label" id="archive-h"><?= e($h->t('legal.terms_archive_title')) ?></h2>
      <ul role="list">
<?php foreach ($archive as $date => $label) : ?>
        <li><a class="nyr-link" href="<?= e($h->url('terms.archive', ['date' => $date])) ?>"><?= e($h->t('legal.terms_archived', ['date' => $label])) ?></a></li>
<?php endforeach; ?>
      </ul>
    </section>
<?php endif; ?>
  </article>
</div>
