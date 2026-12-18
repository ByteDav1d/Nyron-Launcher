<?php

declare(strict_types=1);

/**
 * One version in the changelog (PROMPT 14.2): version, date, badges, section counts and the notes.
 *
 * @var array{entry: array{release: \Nyron\Releases\Release, date: string, iso: string, html: string, counts: array<string, int>, current: bool}, link: bool, heading: int} $d
 * @var \Nyron\Core\View $h
 */

$entry = $d['entry'];
$release = $entry['release'];
$tag = 'h' . (int) $d['heading'];
$tones = ['new' => 'accent', 'changed' => 'neutral', 'fixed' => 'success', 'removed' => 'neutral', 'security' => 'danger'];
?>
<article class="c-entry" id="v<?= e(str_replace('.', '-', $release->version)) ?>" aria-labelledby="v<?= e(str_replace('.', '-', $release->version)) ?>-h">
  <header class="c-entry__head">
    <<?= $tag ?> class="nyr-h2 c-entry__version" id="v<?= e(str_replace('.', '-', $release->version)) ?>-h">
<?php if ($d['link']) : ?>
      <a href="<?= e($h->url('changelog.entry', ['version' => $release->version])) ?>"><?= e($release->version) ?></a>
<?php else : ?>
      <?= e($release->version) ?>
<?php endif; ?>
    </<?= $tag ?>>
    <p class="nyr-meta c-entry__date"><time datetime="<?= e($entry['iso']) ?>"><?= e($entry['date']) ?></time></p>
    <p class="c-entry__badges">
<?php if ($entry['current']) : ?>
      <span class="nyr-badge" data-tone="success"><?= e($h->t('badge.current')) ?></span>
<?php endif; ?>
<?php if ($release->isPrerelease()) : ?>
      <span class="nyr-badge" data-tone="neutral"><?= e($h->t('badge.prerelease')) ?></span>
<?php endif; ?>
<?php foreach ($entry['counts'] as $section => $count) : ?>
      <span class="nyr-badge" data-variant="outline" data-tone="<?= e($tones[$section] ?? 'neutral') ?>"><?= e($h->t('badge.' . $section)) ?> <?= (int) $count ?></span>
<?php endforeach; ?>
    </p>
  </header>
  <div class="c-entry__notes nyr-md"><?= $entry['html'] ?></div>
</article>
