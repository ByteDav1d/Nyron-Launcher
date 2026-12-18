<?php

declare(strict_types=1);

/**
 * Download split button (PROMPT 7.3), the counterpart of the launcher's launch button.
 * With a version: two lines "DOWNLOAD" and "Version x for Windows". Without one (source unreachable):
 * only "DOWNLOAD", leading to the download page, which explains the state.
 *
 * @var array{version: ?string, href: string, menu: list<array{0: string, 1: string}>, id: string, glow?: bool} $d
 * @var \Nyron\Core\View $h
 */

$version = $d['version'];
$menuId = $d['id'] . '-menu';
?>
<div class="nyr-download">
  <div class="nyr-split">
    <a class="nyr-btn nyr-download__main" data-variant="3d" data-size="xl"<?= !empty($d['glow']) ? ' data-glow' : '' ?> href="<?= e($d['href']) ?>">
      <span class="nyr-btn__content">
        <?= $h->icon('download', 32) ?>
        <span class="nyr-download__lines">
          <span class="nyr-download__title"><?= e($h->t('download.button')) ?></span>
<?php if ($version !== null) : ?>
          <span class="nyr-download__sub"><?= e($h->t('download.button_sub', ['version' => $version])) ?></span>
<?php endif; ?>
        </span>
      </span>
    </a>
    <details class="nyr-menu" data-menu>
      <summary class="nyr-btn nyr-btn--icon nyr-split__toggle" data-variant="3d" data-size="xl" aria-label="<?= e($h->t('download.more')) ?>">
        <?= $h->icon('chevron-down', 20, 'nyr-menu__chevron') ?>
      </summary>
      <div class="nyr-menu__panel" id="<?= e($menuId) ?>" data-menu-panel>
<?php foreach ($d['menu'] as [$label, $href]) : ?>
        <a class="nyr-menu__item" href="<?= e($href) ?>"><?= $h->icon('chevron-right', 16) ?><?= e($label) ?></a>
<?php endforeach; ?>
      </div>
    </details>
  </div>
</div>
