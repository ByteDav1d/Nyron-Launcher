<?php

declare(strict_types=1);

/**
 * One version (PROMPT 14.3): notes, download of this version, a hint when a newer one exists, neighbours.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

$entry = $d['entry'];
/** @var \Nyron\Releases\Release $release */
$release = $entry['release'];
/** @var \Nyron\Releases\ReleaseFile|null $installer */
$installer = $d['installer'];
/** @var \Nyron\Releases\Release|null $newer */
$newer = $d['newer'];
/** @var \Nyron\Releases\Release|null $older */
$older = $d['older'];
?>
<div class="nyr-container c-page c-page--entry">
  <p class="c-back"><a class="nyr-link" href="<?= e($h->url('changelog')) ?>"><?= e($h->t('changelog.back')) ?></a></p>

<?php if ($d['newer_exists'] && $d['latest'] !== null) : ?>
  <div class="nyr-hint c-newer" data-tone="accent">
    <?= $h->icon('info', 20) ?>
    <p class="nyr-hint__title"><?= e($h->t('changelog.newer_exists', ['version' => $d['latest']->version])) ?></p>
    <p class="nyr-hint__text"><a class="nyr-link" href="<?= e($h->url('changelog.entry', ['version' => $d['latest']->version])) ?>"><?= e($h->t('changelog.go_latest')) ?></a></p>
  </div>
<?php endif; ?>

  <div class="c-detail">
    <?= $h->partial('components/release-entry', ['entry' => $entry, 'link' => false, 'heading' => 1]) ?>

    <aside class="c-aside">
<?php if ($installer !== null) : ?>
      <a class="nyr-btn" data-variant="3d" data-size="md" href="<?= e($installer->url) ?>" download><span class="nyr-btn__content"><?= $h->icon('download', 20) ?><?= e($h->t('changelog.download_version', ['version' => $release->version])) ?></span></a>
      <dl class="c-aside__facts">
        <div><dt><?= e($h->t('download.size')) ?></dt><dd><?= e((string) $d['size']) ?></dd></div>
        <div><dt><?= e($h->t('download.checksum_value')) ?></dt><dd class="nyr-mono c-hash"><?= e($installer->sha256) ?></dd></div>
      </dl>
      <a class="nyr-link" href="<?= e($h->url('download', [], null, $h->anchor('checksum'))) ?>"><?= e($h->t('download.checksum_guide')) ?></a>
<?php else : ?>
      <p class="nyr-muted"><?= e($h->t('changelog.no_file')) ?></p>
<?php endif; ?>
    </aside>
  </div>

<?php if ($newer !== null || $older !== null) : ?>
  <nav class="c-pager c-pager--versions" aria-label="<?= e($h->t('changelog.versions_nav')) ?>">
<?php if ($older !== null) : ?>
    <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($h->url('changelog.entry', ['version' => $older->version])) ?>" rel="prev"><span class="nyr-btn__content"><?= e($h->t('changelog.prev_version')) ?>: <?= e($older->version) ?></span></a>
<?php endif; ?>
<?php if ($newer !== null) : ?>
    <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($h->url('changelog.entry', ['version' => $newer->version])) ?>" rel="next"><span class="nyr-btn__content"><?= e($h->t('changelog.next_version')) ?>: <?= e($newer->version) ?></span></a>
<?php endif; ?>
  </nav>
<?php endif; ?>
</div>
