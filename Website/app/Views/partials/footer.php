<?php

declare(strict_types=1);

/**
 * Footer (PROMPT 11): every link of the site, external ones included. The community column appears only
 * with confirmed channels from the configuration. Same footer on every page, error pages included.
 *
 * @var \Nyron\Core\View $h
 */

$community = $h->communityLinks();
$columns = [
    'footer.launcher' => [
        ['nav.download', $h->url('download')],
        ['nav.changelog', $h->url('changelog')],
        ['footer.requirements', $h->url('download', [], null, $h->anchor('requirements'))],
        ['footer.checksum', $h->url('download', [], null, $h->anchor('checksum'))],
    ],
    'footer.help' => [
        ['footer.help_faq', $h->url('help')],
        ['footer.sign_in_help', $h->url('help', [], null, $h->anchor('sign-in'))],
        ['nav.contact', $h->url('contact')],
        ['footer.security', $h->url('contact', [], null, $h->anchor('security'))],
    ],
];
$legal = [
    ['footer.imprint', $h->url('imprint')],
    ['footer.privacy', $h->url('privacy')],
    ['footer.terms', $h->url('terms')],
    ['footer.licenses', $h->url('licenses')],
];
$columnCount = count($columns) + 1 + ($community === [] ? 0 : 1);
$locale = $h->locale();
?>
<footer class="nyr-footer">
  <div class="nyr-container">
    <div class="nyr-footer__top">
      <div class="nyr-footer__brand">
        <a class="nyr-brand" href="<?= e($h->url('home')) ?>">
          <img class="nyr-brand__logo" src="<?= e($h->media('img/logo-96.png')) ?>" width="48" height="48" alt="">
          <span class="nyr-brand__word"><?= e($h->t('brand.short')) ?><span class="nyr-brand__client"> <?= e($h->t('brand.suffix')) ?></span></span>
        </a>
        <p class="nyr-footer__about"><?= e($h->t('footer.about')) ?></p>
        <nav class="nyr-segment" aria-label="<?= e($h->t('nav.language')) ?>">
          <div class="nyr-segment__rail">
<?php foreach (\Nyron\Core\Router::LOCALES as $code) : ?>
            <a href="<?= e($h->alternatePath($code)) ?>" lang="<?= e($code) ?>" hreflang="<?= e($code) ?>"<?= $code === $locale ? ' aria-current="true"' : '' ?>><?= e($h->t('lang.name.' . $code)) ?></a>
<?php endforeach; ?>
          </div>
        </nav>
      </div>

      <nav class="nyr-footer__nav" id="navigation" aria-label="<?= e($h->t('footer.nav_label')) ?>" data-cols="<?= (int) $columnCount ?>">
<?php foreach ($columns as $title => $links) : ?>
        <div>
          <h2 class="nyr-footer__title"><?= e($h->t($title)) ?></h2>
          <ul class="nyr-footer__links" role="list">
<?php foreach ($links as [$label, $href]) : ?>
            <li><a class="nyr-footer__link" href="<?= e($href) ?>"><?= e($h->t($label)) ?></a></li>
<?php endforeach; ?>
          </ul>
        </div>
<?php endforeach; ?>
<?php if ($community !== []) : ?>
        <div>
          <h2 class="nyr-footer__title"><?= e($h->t('footer.community')) ?></h2>
          <ul class="nyr-footer__links" role="list">
<?php foreach ($community as $link) : ?>
            <li><a class="nyr-footer__link" href="<?= e($link['url']) ?>" rel="noopener noreferrer"><?= e($h->t('footer.link.' . $link['key'])) ?><?= $h->icon('external', 14) ?><span class="nyr-sr-only"> (<?= e($h->t('common.external')) ?>)</span></a></li>
<?php endforeach; ?>
          </ul>
        </div>
<?php endif; ?>
        <div>
          <h2 class="nyr-footer__title"><?= e($h->t('footer.legal')) ?></h2>
          <ul class="nyr-footer__links" role="list">
<?php foreach ($legal as [$label, $href]) : ?>
            <li><a class="nyr-footer__link" href="<?= e($href) ?>"><?= e($h->t($label)) ?></a></li>
<?php endforeach; ?>
          </ul>
        </div>
      </nav>
    </div>

    <div class="nyr-footer__wordmark" aria-hidden="true"><?= e($h->t('brand.short')) ?></div>

    <div class="nyr-footer__base">
      <p class="nyr-footer__copy"><?= e($h->t('footer.copyright', ['year' => $h->year()])) ?></p>
      <a class="nyr-footer__link" href="#top"><?= $h->icon('arrow-up', 16) ?><?= e($h->t('nav.top')) ?></a>
    </div>
  </div>
</footer>
