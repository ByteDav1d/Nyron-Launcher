<?php

declare(strict_types=1);

/**
 * Changelog overview (PROMPT 14.2): newest first, 20 per page, "Newer" and "Older" links.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

$page = (int) $d['page'];
$pages = (int) $d['pages'];
$param = (string) $d['page_param'];
$pageUrl = static fn (int $n): string => $h->url('changelog') . ($n > 1 ? '?' . $param . '=' . $n : '');
?>
<div class="nyr-container c-page">
  <header class="nyr-pagehead c-head<?= $d['fresh'] ? ' nyr-pagehead--figure' : '' ?>">
    <div>
      <h1><?= e($h->t('changelog.title')) ?></h1>
      <p class="nyr-lead"><?= e($h->t('changelog.intro')) ?></p>
    </div>
<?php if ($d['entries'] !== []) : ?>
    <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e((string) $d['feed']) ?>"><span class="nyr-btn__content"><?= e($h->t('changelog.feed')) ?></span></a>
<?php endif; ?>
<?php if ($d['fresh']) : ?>
    <?= $h->partial('components/figure-stage', ['scene' => 'unbox']) ?>
<?php endif; ?>
  </header>

<?php if ($d['entries'] === []) : ?>
  <div class="nyr-empty">
    <?= $h->icon('box', 48) ?>
    <h2 class="nyr-empty__title nyr-h3"><?= e($h->t('changelog.empty_title')) ?></h2>
    <p class="nyr-empty__text"><?= e($h->t('changelog.empty_text')) ?></p>
  </div>
<?php else : ?>
  <div class="c-list">
<?php foreach ($d['entries'] as $entry) : ?>
    <?= $h->partial('components/release-entry', ['entry' => $entry, 'link' => true, 'heading' => 2]) ?>
<?php endforeach; ?>
  </div>
<?php if ($pages > 1) : ?>
  <nav class="c-pager" aria-label="<?= e($h->t('changelog.pagination')) ?>">
<?php if ($page > 1) : ?>
    <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($pageUrl($page - 1)) ?>" rel="prev"><span class="nyr-btn__content"><?= e($h->t('changelog.newer')) ?></span></a>
<?php endif; ?>
    <p class="nyr-meta"><?= e($h->t('changelog.page_of', ['page' => $page, 'pages' => $pages])) ?></p>
<?php if ($page < $pages) : ?>
    <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($pageUrl($page + 1)) ?>" rel="next"><span class="nyr-btn__content"><?= e($h->t('changelog.older')) ?></span></a>
<?php endif; ?>
  </nav>
<?php endif; ?>
<?php endif; ?>
</div>
