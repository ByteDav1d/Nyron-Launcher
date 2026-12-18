<?php

declare(strict_types=1);

/**
 * The download call to action used on the home page (hero and closing section): the split button when a
 * stable version exists, otherwise the honest "no public version yet" note (PROMPT 7.3 state 3).
 *
 * @var array{release: ?\Nyron\Releases\Release, id: string, glow?: bool, center?: bool} $d
 * @var \Nyron\Core\View $h
 */

$release = $d['release'];
$menu = [
    [$h->t('download.all_versions'), $h->url('changelog')],
    [$h->t('download.show_checksum'), $h->url('download', [], null, $h->anchor('checksum'))],
    [$h->t('download.requirements_title'), $h->url('download', [], null, $h->anchor('requirements'))],
];
?>
<?php if ($release !== null) : ?>
<?= $h->partial('components/download-button', [
    'version' => $release->version,
    'href' => $h->url('download'),
    'menu' => $menu,
    'id' => $d['id'],
    'glow' => !empty($d['glow']),
]) ?>
<?php else : ?>
<div class="nyr-hint nyr-soon" data-tone="accent"<?= !empty($d['center']) ? ' data-center' : '' ?>>
  <?= $h->icon('info', 20) ?>
  <p class="nyr-hint__title"><?= e($h->t('download.none_title')) ?></p>
  <p class="nyr-hint__text"><?= e($h->t('download.none_text')) ?></p>
</div>
<?php endif; ?>
