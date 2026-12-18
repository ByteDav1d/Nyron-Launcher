<?php

declare(strict_types=1);

/**
 * Home page (PROMPT 12). Sections without approved content are left out, never filled with stand-ins.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

use Nyron\Core\Format;

/** @var \Nyron\Releases\Release|null $latest */
$latest = $d['latest'];
$art = $d['art'];
$draftAttr = static fn (bool $draft): string => $draft ? ' data-draft title="' . e($h->t('draft.marker')) . '"' : '';
$community = $h->communityLinks();
$hasScreens = array_filter($d['features'], static fn (array $f): bool => $f['screenshot'] !== null) !== [];
/** Animated model per feature (resources/media/anim/<name>.glb.bin, docs/integrations/animationen.md). */
$icons = ['accounts' => 'key', 'profiles' => 'book', 'content' => 'chest', 'java' => 'gears', 'model' => 'model', 'look' => 'palette'];
?>
<section class="h-hero" aria-labelledby="hero-title">
  <div class="nyr-retro-grid h-hero__grid" data-retro-grid aria-hidden="true">
    <div class="nyr-retro-grid__stage">
      <div class="nyr-retro-grid__plane" data-side="bottom"></div>
    </div>
  </div>
  <div class="nyr-container h-hero__inner">
    <div class="h-hero__text">
      <h1 class="nyr-display h-hero__title" id="hero-title">
        <span class="h-line"><?= e($h->t('home.hero_1')) ?></span>
        <span class="h-line h-accent"><?= e($h->t('home.hero_2')) ?></span>
      </h1>
<?php foreach ($d['lead'] as $lead) : ?>
      <p class="h-hero__lead"<?= $draftAttr($lead['draft']) ?>><?= e($lead['text']) ?></p>
<?php endforeach; ?>
      <div class="h-hero__cta">
        <?= $h->partial('components/download-area', ['release' => $latest, 'id' => 'hero-download', 'glow' => true]) ?>
        <a class="h-hero__more" href="<?= e($h->url('download', [], null, $h->anchor('requirements'))) ?>"><?= e($h->t('home.hero_requirements')) ?><?= $h->icon('chevron-right', 16) ?></a>
      </div>
<?php if ($d['facts'] !== []) : ?>
      <ul class="h-facts" role="list" aria-label="<?= e($h->t('home.facts_label')) ?>">
<?php foreach ($d['facts'] as $fact) : ?>
        <li<?= $draftAttr($fact['draft']) ?>><?= $h->icon('check', 16) ?><?= e($fact['text']) ?></li>
<?php endforeach; ?>
      </ul>
<?php endif; ?>
    </div>
    <figure class="h-hero__art nyr-stage" data-anim-stage="hero" data-season="<?= e($art['season']) ?>">
      <img src="<?= e($h->media($art['file'])) ?>" width="<?= (int) $art['width'] ?>" height="<?= (int) $art['height'] ?>" alt="<?= e($h->t('home.art_alt.' . $art['season'])) ?>" fetchpriority="high">
      <canvas class="nyr-stage__canvas" role="img" aria-label="<?= e($h->t('anim.hero_label.' . $art['season'])) ?>"></canvas>
    </figure>
  </div>
</section>

<?php if ($d['features'] !== []) : ?>
<section class="h-section" aria-labelledby="features-title">
  <div class="nyr-container">
    <h2 class="nyr-h1 h-heading" id="features-title">
      <span class="h-line"><?= e($h->t('home.features_1')) ?></span>
      <span class="h-line h-accent"><?= e($h->t('home.features_2')) ?></span>
    </h2>
<?php if ($hasScreens) : ?>
    <div class="nyr-tabs h-tabs" data-tabs>
      <div class="nyr-tabs__list" data-tabs-list aria-label="<?= e($h->t('home.features_label')) ?>">
<?php foreach ($d['features'] as $feature) : ?>
        <a class="nyr-tab" href="#funktion-<?= e($feature['key']) ?>" data-tab><?= e($h->t('home.feature.' . $feature['key'])) ?></a>
<?php endforeach; ?>
      </div>
<?php foreach ($d['features'] as $i => $feature) : ?>
      <div class="nyr-tabs__panel h-tabs__panel" id="funktion-<?= e($feature['key']) ?>" data-tab-panel>
        <p class="h-tabs__text"<?= $draftAttr($feature['draft']) ?>><?= e($feature['text']) ?></p>
<?php if ($feature['screenshot'] !== null) : ?>
        <img class="h-shot" src="<?= e($h->media($feature['screenshot']['file'])) ?>" width="<?= (int) $feature['screenshot']['width'] ?>" height="<?= (int) $feature['screenshot']['height'] ?>" alt="<?= e($h->t('home.screenshot_alt', ['feature' => $h->t('home.feature.' . $feature['key'])])) ?>"<?= $i > 0 ? ' loading="lazy"' : '' ?>>
<?php endif; ?>
      </div>
<?php endforeach; ?>
    </div>
<?php else : ?>
    <ul class="h-features" role="list">
<?php foreach ($d['features'] as $feature) : ?>
      <li class="h-feature" data-anim-hover<?= $draftAttr($feature['draft']) ?>>
<?php if (isset($icons[$feature['key']])) : ?>
        <canvas class="h-feature__icon" data-anim-icon="<?= e($icons[$feature['key']]) ?>" width="72" height="72" aria-hidden="true"></canvas>
<?php endif; ?>
        <h3 class="h-feature__title"><?= e($h->t('home.feature.' . $feature['key'])) ?></h3>
        <p class="h-feature__text"><?= e($feature['text']) ?></p>
      </li>
<?php endforeach; ?>
    </ul>
<?php endif; ?>
  </div>
</section>
<?php endif; ?>

<?php if ($d['safety'] !== []) : ?>
<section class="h-section h-safety" aria-labelledby="safety-title">
  <div class="nyr-container h-safety__inner">
    <div class="h-safety__head">
      <h2 class="nyr-h2" id="safety-title"><?= e($h->t('home.safety_title')) ?></h2>
      <a class="nyr-link h-safety__more" href="<?= e($h->url('privacy', [], null, 'launcher')) ?>"><?= e($h->t('home.safety_more')) ?></a>
    </div>
    <ul class="h-safety__list" role="list">
<?php foreach ($d['safety'] as $point) : ?>
      <li<?= $draftAttr($point['draft']) ?>><?= $h->icon('shield-check', 20) ?><span><?= e($point['text']) ?></span></li>
<?php endforeach; ?>
    </ul>
  </div>
</section>
<?php endif; ?>

<?php if ($latest !== null) : ?>
<section class="h-section" aria-labelledby="latest-title">
  <div class="nyr-container">
    <h2 class="nyr-h2" id="latest-title"><?= e($h->t('home.latest_title')) ?></h2>
    <article class="nyr-card h-latest" data-variant="flat">
      <div class="h-latest__version">
        <p class="nyr-h1 h-latest__number"><?= e($latest->version) ?></p>
        <p class="nyr-meta"><time datetime="<?= e($latest->publishedAt->format(DATE_ATOM)) ?>"><?= e(Format::date($latest->publishedAt, $h->locale())) ?></time></p>
        <span class="nyr-badge" data-tone="success"><?= e($h->t('badge.current')) ?></span>
      </div>
      <div class="h-latest__notes">
<?php if ($d['latest_items'] !== []) : ?>
        <ul class="h-latest__items">
<?php foreach ($d['latest_items'] as $item) : ?>
          <li><?= e($item) ?></li>
<?php endforeach; ?>
        </ul>
<?php endif; ?>
        <p class="h-latest__links">
          <a class="nyr-link" href="<?= e($h->url('changelog.entry', ['version' => $latest->version])) ?>"><?= e($h->t('home.latest_all')) ?></a>
          <a class="nyr-link" href="<?= e($h->url('changelog')) ?>"><?= e($h->t('nav.changelog')) ?></a>
        </p>
      </div>
    </article>
  </div>
</section>
<?php endif; ?>

<?php if ($d['faq'] !== []) : ?>
<section class="h-section" aria-labelledby="faq-title">
  <div class="nyr-container h-faq">
    <div class="h-faq__head">
      <h2 class="nyr-h2" id="faq-title"><?= e($h->t('home.faq_title')) ?></h2>
      <p class="nyr-muted"><?= e($h->t('home.faq_text')) ?></p>
      <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($h->url('help')) ?>"><span class="nyr-btn__content"><?= e($h->t('home.faq_link')) ?><?= $h->icon('chevron-right', 16) ?></span></a>
    </div>
    <?= $h->partial('components/faq-list', ['items' => $d['faq'], 'copy' => false]) ?>
  </div>
</section>
<?php endif; ?>

<section class="h-section" aria-labelledby="support-title">
  <div class="nyr-container h-ways">
    <div class="h-way">
      <div>
        <h2 class="nyr-h3" id="support-title"><?= e($h->t('home.support_title')) ?></h2>
        <p class="nyr-muted"><?= e($h->t('home.support_text')) ?></p>
      </div>
      <div class="h-way__actions">
        <a class="nyr-btn" data-variant="default" data-size="sm" href="<?= e($h->url('help')) ?>"><span class="nyr-btn__content"><?= e($h->t('nav.help')) ?></span></a>
        <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($h->url('contact')) ?>"><span class="nyr-btn__content"><?= e($h->t('nav.contact')) ?></span></a>
      </div>
    </div>
<?php if ($community !== []) : ?>
    <div class="h-way">
      <div>
        <h2 class="nyr-h3"><?= e($h->t('home.community_title')) ?></h2>
        <p class="nyr-muted"><?= e($h->t('home.community_text')) ?></p>
      </div>
      <div class="h-way__actions">
<?php foreach ($community as $link) : ?>
        <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($link['url']) ?>" rel="noopener noreferrer"><span class="nyr-btn__content"><?= e($h->t('footer.link.' . $link['key'])) ?><?= $h->icon('external', 16) ?></span><span class="nyr-sr-only"> (<?= e($h->t('common.external')) ?>)</span></a>
<?php endforeach; ?>
      </div>
    </div>
<?php endif; ?>
  </div>
</section>

<section class="h-final" aria-labelledby="final-title">
  <div class="nyr-retro-grid h-final__grid" data-retro-grid aria-hidden="true">
    <div class="nyr-retro-grid__stage">
      <div class="nyr-retro-grid__plane" data-side="top"></div>
      <div class="nyr-retro-grid__plane" data-side="bottom"></div>
    </div>
  </div>
  <div class="nyr-container h-final__inner">
    <h2 class="nyr-h1 h-heading" id="final-title">
      <span class="h-line"><?= e($h->t('home.final_1')) ?></span>
      <span class="h-line h-accent"><?= e($h->t('home.final_2')) ?></span>
    </h2>
    <p class="nyr-lead"><?= e($h->t('home.final_text')) ?></p>
    <?= $h->partial('components/download-area', ['release' => $latest, 'id' => 'final-download', 'glow' => true, 'center' => true]) ?>
    <a class="nyr-link" href="<?= e($h->url('download', [], null, $h->anchor('requirements'))) ?>"><?= e($h->t('download.requirements_title')) ?></a>
  </div>
</section>
