<?php

declare(strict_types=1);

/**
 * Download page (PROMPT 13.4, 13.5).
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

/** @var \Nyron\Releases\Release|null $release */
$release = $d['release'];
/** @var \Nyron\Releases\ReleaseFile|null $installer */
$installer = $d['installer'];
/** @var list<\Nyron\Releases\Release> $prereleases */
$prereleases = $d['prereleases'];
/** The figure in the head cheers when the installer download starts, so it only appears with a button. */
$canCheer = $release !== null && $installer !== null;
$checksumId = $h->anchor('checksum');
$requirementsId = $h->anchor('requirements');
$systemValue = $h->t('download.system_value');
if ($release?->minWindows !== null) {
    $systemValue .= ', ' . $h->t('download.req.os_build', ['build' => $release->minWindows]);
}
$requirements = [
    ['download.req.os', $systemValue],
    ['download.req.account', $h->t('download.req.account_value')],
    ['download.req.internet', $h->t('download.req.internet_value')],
];
?>
<div class="nyr-container d-page">
  <header class="nyr-pagehead<?= $canCheer ? ' nyr-pagehead--figure' : '' ?>">
    <h1><?= e($h->t('download.title')) ?></h1>
    <p class="nyr-lead"><?= e($h->t('download.intro')) ?></p>
<?php if ($canCheer) : ?>
    <?= $h->partial('components/figure-stage', ['scene' => 'cheer']) ?>
<?php endif; ?>
  </header>

<?php if ($release !== null && $installer !== null) : ?>
  <section class="d-get" aria-label="<?= e($h->t('download.title')) ?>">
    <div class="d-get__action">
      <div class="nyr-download">
        <a class="nyr-btn nyr-download__main" data-variant="3d" data-size="xl" data-glow href="<?= e($installer->url) ?>" download>
          <span class="nyr-btn__content">
            <?= $h->icon('download', 32) ?>
            <span class="nyr-download__lines">
              <span class="nyr-download__title"><?= e($h->t('download.button')) ?></span>
              <span class="nyr-download__sub"><?= e($h->t('download.button_sub', ['version' => $release->version])) ?></span>
            </span>
          </span>
        </a>
      </div>
      <p class="d-mobile-hint"><?= e($h->t('download.mobile_hint')) ?></p>
      <a class="nyr-link" href="<?= e($h->url('changelog.entry', ['version' => $release->version])) ?>"><?= e($h->t('download.whats_new', ['version' => $release->version])) ?></a>
    </div>
    <dl class="d-facts" aria-label="<?= e($h->t('download.details_label')) ?>">
      <div><dt><?= e($h->t('download.version')) ?></dt><dd><?= e($release->version) ?></dd></div>
      <div><dt><?= e($h->t('download.date')) ?></dt><dd><time datetime="<?= e($release->publishedAt->format(DATE_ATOM)) ?>"><?= e((string) $d['date']) ?></time></dd></div>
      <div><dt><?= e($h->t('download.size')) ?></dt><dd><?= e((string) $d['size']) ?></dd></div>
      <div><dt><?= e($h->t('download.system')) ?></dt><dd><?= e($h->t('download.system_value')) ?></dd></div>
      <div><dt><?= e($h->t('download.kind')) ?></dt><dd><?= e($h->t('download.kind_value')) ?></dd></div>
      <div><dt><?= e($h->t('download.signature')) ?></dt><dd><?= e($release->signed && $release->signer !== null ? $h->t('download.signed_yes', ['signer' => $release->signer]) : $h->t('download.signed_no')) ?></dd></div>
      <div class="d-facts__wide"><dt><?= e($h->t('download.file')) ?></dt><dd class="nyr-mono"><?= e($installer->fileName) ?></dd></div>
    </dl>
  </section>

  <section class="d-section" id="<?= e($checksumId) ?>" aria-labelledby="<?= e($checksumId) ?>-h">
    <h2 class="nyr-h2" id="<?= e($checksumId) ?>-h"><?= e($h->t('download.checksum_title')) ?></h2>
    <p class="nyr-prose"><?= e($h->t('download.checksum_text')) ?></p>
    <div class="d-codes">
      <div class="nyr-code" data-wrap>
        <p class="nyr-label nyr-code__label"><?= e($h->t('download.checksum_value')) ?></p>
        <pre data-copy-source><?= e($installer->sha256) ?></pre>
        <button type="button" class="nyr-btn nyr-btn--icon nyr-code__copy js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
      </div>
      <div class="nyr-code">
        <p class="nyr-label nyr-code__label"><?= e($h->t('download.checksum_command')) ?></p>
        <pre data-copy-source>Get-FileHash .\<?= e($installer->fileName) ?> -Algorithm SHA256</pre>
        <button type="button" class="nyr-btn nyr-btn--icon nyr-code__copy js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
      </div>
    </div>
    <p class="d-note"><?= e($h->t('download.checksum_mismatch')) ?> <a class="nyr-link" href="<?= e($h->url('help.article', ['slug' => $h->locale() === 'en' ? 'check-the-checksum' : 'pruefsumme-pruefen'])) ?>"><?= e($h->t('download.checksum_guide')) ?></a></p>
<?php if (!$release->signed) : ?>
    <div class="nyr-hint d-smartscreen" data-tone="accent">
      <?= $h->icon('warning', 20) ?>
      <p class="nyr-hint__title"><?= e($h->t('download.smartscreen_title')) ?></p>
      <p class="nyr-hint__text"><?= e($h->t('download.smartscreen_text')) ?></p>
    </div>
<?php endif; ?>
  </section>

  <section class="d-section" id="installation" aria-labelledby="installation-h">
    <h2 class="nyr-h2" id="installation-h"><?= e($h->t('download.install_title')) ?></h2>
    <ol class="d-steps">
<?php foreach (['step1', 'step2', 'step3'] as $step) : ?>
      <li><?= e($h->t('download.' . $step)) ?></li>
<?php endforeach; ?>
    </ol>
  </section>
<?php else : ?>
  <section class="d-get d-get--empty" aria-labelledby="none-title">
    <div class="nyr-empty">
      <?= $h->icon('box', 48) ?>
      <h2 class="nyr-empty__title nyr-h3" id="none-title"><?= e($h->t('download.none_title')) ?></h2>
      <p class="nyr-empty__text"><?= e($h->t('download.none_text')) ?></p>
    </div>
  </section>
<?php endif; ?>

  <section class="d-section" id="<?= e($requirementsId) ?>" aria-labelledby="<?= e($requirementsId) ?>-h">
    <h2 class="nyr-h2" id="<?= e($requirementsId) ?>-h"><?= e($h->t('download.requirements_title')) ?></h2>
    <ul class="d-req" role="list">
<?php foreach ($requirements as [$label, $value]) : ?>
      <li class="d-req__item">
        <h3 class="d-req__label"><?= $h->icon('check', 16) ?><?= e($h->t($label)) ?></h3>
        <p class="d-req__value"><?= e($value) ?></p>
      </li>
<?php endforeach; ?>
    </ul>
  </section>

<?php if ($release !== null) : ?>
  <section class="d-section" id="datenordner" aria-labelledby="data-h">
    <h2 class="nyr-h2" id="data-h"><?= e($h->t('download.data_title')) ?></h2>
    <p class="nyr-prose"><?= e($h->t('download.data_text')) ?></p>
    <div class="nyr-code d-folder">
      <p class="nyr-label nyr-code__label"><?= e($h->t('download.data_open')) ?></p>
      <pre data-copy-source>explorer %APPDATA%\NyronClient</pre>
      <button type="button" class="nyr-btn nyr-btn--icon nyr-code__copy js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
    </div>
    <p><a class="nyr-link" href="<?= e($h->url('help.article', ['slug' => $h->locale() === 'en' ? 'data-folder' : 'datenordner'])) ?>"><?= e($h->t('download.data_more')) ?></a></p>
  </section>
<?php endif; ?>

<?php if ($prereleases !== []) : ?>
  <section class="d-section" aria-labelledby="pre-h">
    <h2 class="nyr-h2" id="pre-h"><?= e($h->t('download.prerelease_title')) ?></h2>
    <p class="nyr-muted"><?= e($h->t('download.prerelease_note')) ?></p>
    <ul class="d-pre" role="list">
<?php foreach ($prereleases as $pre) : ?>
      <li><span class="nyr-badge" data-tone="neutral"><?= e($h->t('badge.prerelease')) ?></span> <a class="nyr-link" href="<?= e($h->url('changelog.entry', ['version' => $pre->version])) ?>"><?= e($h->t('download.prerelease_link', ['version' => $pre->version])) ?></a></li>
<?php endforeach; ?>
    </ul>
  </section>
<?php endif; ?>

  <section class="d-section d-split" aria-label="<?= e($h->t('download.other_title')) ?>">
    <div>
      <h2 class="nyr-h3"><?= e($h->t('download.other_title')) ?></h2>
      <p class="nyr-muted"><?= e($h->t('download.other_os')) ?></p>
    </div>
    <div>
      <h2 class="nyr-h3"><?= e($h->t('download.help_title')) ?></h2>
      <p class="nyr-muted"><?= e($h->t('download.help_text')) ?></p>
      <p class="d-split__links">
        <a class="nyr-link" href="<?= e($h->url('help')) ?>"><?= e($h->t('nav.help')) ?></a>
        <a class="nyr-link" href="<?= e($h->url('help', [], null, $h->anchor('sign-in'))) ?>"><?= e($h->t('footer.sign_in_help')) ?></a>
        <a class="nyr-link" href="<?= e($h->url('contact')) ?>"><?= e($h->t('nav.contact')) ?></a>
      </p>
    </div>
  </section>
</div>
