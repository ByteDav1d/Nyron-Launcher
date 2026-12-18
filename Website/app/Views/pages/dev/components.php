<?php

declare(strict_types=1);

/**
 * Component gallery (PROMPT 7.21), development only. Component texts come from the language files;
 * the German notes that explain the gallery itself are developer text and never appear on public pages.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

$tones = ['accent' => 'Akzent', 'neutral' => 'Neutral', 'success' => 'Erfolg', 'warning' => 'Warnung', 'danger' => 'Fehler'];
$variants = ['default', 'flat', '3d', 'ghost'];
$sizes = ['xs' => '36 px', 'sm' => '42 px', 'md' => '50 px', 'lg' => '58 px', 'xl' => '66 px'];
$sections = [
    'einleitung' => 'Einleitung',
    'farben' => 'Farben',
    'schrift' => 'Schrift',
    'icons' => 'Icons',
    'buttons' => 'Buttons',
    'icon-buttons' => 'Icon-Buttons',
    'download' => 'Download-Knopf',
    'navigation' => 'Navigation',
    'karten' => 'Karten',
    'felder' => 'Formularfelder',
    'badges' => 'Badges',
    'tabs' => 'Tabs',
    'akkordeon' => 'Akkordeon',
    'modal' => 'Modal',
    'menue' => 'Dropdown-Menü',
    'tooltip' => 'Tooltip',
    'code' => 'Code und Prüfsumme',
    'tabelle' => 'Tabelle',
    'leerzustand' => 'Leerzustand',
    'laden' => 'Skeleton und Spinner',
    'hinweise' => 'Hinweisboxen',
    'avatar' => 'Kopf-Avatar',
    'toasts' => 'Toasts',
    'gitter' => 'Retro-Gitter',
];
$swatches = [
    'primary', 'primary-light', 'primary-dark', 'on-primary', 'base', 'bg-0', 'bg-1', 'bg-2', 'bg-3', 'chrome',
    'glass-solid', 'border', 'border-strong', 'text-1', 'text-2', 'text-3', 'success', 'warning', 'danger',
    'danger-dark', 'gray', 'silhouette',
];
$badges = [
    ['badge.current', 'success'], ['badge.prerelease', 'neutral'], ['badge.new', 'accent'], ['badge.changed', 'neutral'],
    ['badge.fixed', 'success'], ['badge.removed', 'neutral'], ['badge.security', 'danger'], ['badge.signed_in', 'success'],
];
$downloadMenu = [
    [$h->t('download.all_versions'), $h->url('changelog')],
    [$h->t('download.show_checksum'), $h->url('download', [], null, $h->anchor('checksum'))],
    [$h->t('download.requirements_title'), $h->url('download', [], null, $h->anchor('requirements'))],
];
$flashLabels = ['success' => 'Erfolg', 'info' => 'Info', 'warning' => 'Warnung', 'error' => 'Fehler'];
$fontHash = (string) $d['font_hash'];
$fontFile = (string) $d['font_file'];
?>
<div class="nyr-container g-layout">
  <aside class="g-aside">
    <details class="nyr-toc__toggle" data-toc-toggle open>
      <summary class="nyr-label nyr-toc__title">Inhalt</summary>
      <nav class="nyr-toc" aria-label="Inhalt der Galerie" data-toc>
        <ol class="nyr-toc__list" role="list">
<?php foreach ($sections as $id => $label) : ?>
          <li><a class="nyr-toc__link" href="#<?= e($id) ?>"><?= e($label) ?></a></li>
<?php endforeach; ?>
        </ol>
      </nav>
    </details>
  </aside>

  <div class="g-content">
    <header class="nyr-pagehead" id="einleitung">
      <h1>Komponenten</h1>
      <p class="nyr-lead">Alle Bausteine der Website in allen Tönen, Varianten, Größen und Zuständen. Diese Seite gibt es nur mit <code>app.env = dev</code>. Mit ihr nimmst du das Design in Phase W0 ab.</p>
      <p class="g-note">Zustände wie Hover, gedrückt und Fokus sind hier fest eingeschaltet, damit sie nebeneinander stehen. Die echten Zustände siehst du mit Maus und Tastatur an den Beispielen daneben.</p>
    </header>

    <section class="g-section" id="farben" aria-labelledby="farben-h">
      <h2 id="farben-h">Farben</h2>
      <p class="g-note">Alle farbigen Werte leiten sich aus <code>--nyr-primary</code> ab. Herkunft und Kontraste stehen in <code>docs/DESIGN.md</code>.</p>
      <ul class="g-swatches" role="list">
<?php foreach ($swatches as $token) : ?>
        <li class="g-swatch">
          <span class="g-swatch__chip" data-token="<?= e($token) ?>" aria-hidden="true"></span>
          <code>--nyr-<?= e($token) ?></code>
          <span class="g-swatch__value nyr-meta" data-computed="<?= e($token) ?>"></span>
        </li>
<?php endforeach; ?>
      </ul>
    </section>

    <section class="g-section" id="schrift" aria-labelledby="schrift-h">
      <h2 id="schrift-h">Schrift</h2>
      <div class="g-stack">
        <p class="nyr-display">Display</p>
        <p class="nyr-h1">Überschrift 1</p>
        <p class="nyr-h2">Überschrift 2</p>
        <p class="nyr-h3">Überschrift 3</p>
        <p class="nyr-label">Label für Felder und Tabellenköpfe</p>
        <p class="nyr-navtile g-static">Navigation</p>
        <p class="nyr-lead">Einleitung unter einer Seitenüberschrift in Monocraft, 18 px.</p>
        <p>Fließtext in Monocraft, 16 px, Zeilenhöhe 1,75. Ligaturen sind aus, damit -&gt; und == so bleiben, wie sie getippt wurden.</p>
        <p class="nyr-small">Kleiner Text für Metazeilen, Hinweise unter Feldern und den Footer.</p>
        <p><code>JetBrains Mono für Prüfsummen und Befehle</code></p>
      </div>
      <h3 class="g-sub">Zeichenprüfung</h3>
      <dl class="g-charcheck">
        <dt class="nyr-label">Silkscreen</dt>
        <dd class="g-charcheck__display">Ä Ö Ü ä ö ü ß § € „ “ ‚ ‘ … × ©</dd>
        <dt class="nyr-label">Monocraft</dt>
        <dd>Ä Ö Ü ä ö ü ß § € „ “ ‚ ‘ … × ©</dd>
        <dt class="nyr-label">JetBrains Mono</dt>
        <dd><code>Ä Ö Ü ä ö ü ß § € „ “ ‚ ‘ … × ©</code></dd>
      </dl>
    </section>

    <section class="g-section" id="icons" aria-labelledby="icons-h">
      <h2 id="icons-h">Icons</h2>
      <p class="g-note">Ein Sprite aus Solar (bold), Pixel Icon und SVG Spinners, erzeugt mit <code>tools/build-icons.mjs</code>.</p>
      <ul class="g-icons" role="list">
<?php foreach ($d['icons'] as $icon) : ?>
        <li class="g-icon"><?= $h->icon($icon, 24) ?><code><?= e($icon) ?></code></li>
<?php endforeach; ?>
      </ul>
    </section>

    <section class="g-section" id="buttons" aria-labelledby="buttons-h">
      <h2 id="buttons-h">Buttons</h2>
<?php foreach ($variants as $variant) : ?>
      <h3 class="g-sub">Variante <?= e($variant) ?></h3>
      <div class="g-row">
<?php foreach ($tones as $tone => $toneLabel) : ?>
        <button type="button" class="nyr-btn" data-variant="<?= e($variant) ?>" data-tone="<?= e($tone) ?>" data-size="sm"><span class="nyr-btn__content"><?= e($toneLabel) ?></span></button>
<?php endforeach; ?>
      </div>
<?php endforeach; ?>

      <h3 class="g-sub">Größen</h3>
<?php foreach (['default', '3d'] as $variant) : ?>
      <div class="g-row g-row--end">
<?php foreach ($sizes as $size => $height) : ?>
        <button type="button" class="nyr-btn" data-variant="<?= e($variant) ?>" data-size="<?= e($size) ?>"><span class="nyr-btn__content"><?= $h->icon('download', 20) ?><?= e($size) ?> <?= e($height) ?></span></button>
<?php endforeach; ?>
      </div>
<?php endforeach; ?>

      <h3 class="g-sub">Zustände</h3>
<?php foreach (['default', '3d', 'ghost'] as $variant) : ?>
      <div class="g-row">
        <figure class="g-state"><button type="button" class="nyr-btn" data-variant="<?= e($variant) ?>" data-size="sm"><span class="nyr-btn__content">Normal</span></button><figcaption>normal</figcaption></figure>
        <figure class="g-state"><button type="button" class="nyr-btn is-hover" data-variant="<?= e($variant) ?>" data-size="sm" tabindex="-1"><span class="nyr-btn__content">Hover</span></button><figcaption>Hover</figcaption></figure>
        <figure class="g-state"><button type="button" class="nyr-btn is-active is-hover" data-variant="<?= e($variant) ?>" data-size="sm" tabindex="-1"><span class="nyr-btn__content">Gedrückt</span></button><figcaption>gedrückt</figcaption></figure>
        <figure class="g-state"><button type="button" class="nyr-btn is-focus" data-variant="<?= e($variant) ?>" data-size="sm" tabindex="-1"><span class="nyr-btn__content">Fokus</span></button><figcaption>:focus-visible</figcaption></figure>
        <figure class="g-state"><button type="button" class="nyr-btn" data-variant="<?= e($variant) ?>" data-size="sm" disabled><span class="nyr-btn__content">Deaktiviert</span></button><figcaption>deaktiviert</figcaption></figure>
        <figure class="g-state"><button type="button" class="nyr-btn" data-variant="<?= e($variant) ?>" data-size="sm" aria-busy="true" disabled><span class="nyr-btn__content"><?= $h->icon('spinner', 20, 'nyr-spinner') ?>Beschäftigt</span></button><figcaption>beschäftigt</figcaption></figure>
      </div>
<?php endforeach; ?>

      <h3 class="g-sub">Mit Icon, als Link, mit Glow</h3>
      <div class="g-row">
        <button type="button" class="nyr-btn" data-size="sm"><span class="nyr-btn__content"><?= $h->icon('copy', 20) ?>Icon links</span></button>
        <button type="button" class="nyr-btn" data-size="sm"><span class="nyr-btn__content">Icon rechts<?= $h->icon('chevron-right', 20) ?></span></button>
        <a class="nyr-btn" data-variant="ghost" data-size="sm" href="#karten"><span class="nyr-btn__content">Link mit Button-Optik</span></a>
        <a class="nyr-btn" data-variant="ghost" data-size="sm" href="https://github.com/IdreesInc/Monocraft" rel="noopener noreferrer"><span class="nyr-btn__content">Monocraft auf GitHub<?= $h->icon('external', 16) ?></span><span class="nyr-sr-only"> (<?= e($h->t('common.external')) ?>)</span></a>
      </div>
      <div class="g-row g-row--glow">
        <a class="nyr-btn" data-variant="3d" data-size="lg" data-glow href="<?= e($h->url('download')) ?>"><span class="nyr-btn__content"><?= $h->icon('download', 20) ?><?= e($h->t('download.button')) ?></span></a>
        <span class="g-note">Glow nur am Hauptknopf im Hero und im Download-Bereich.</span>
      </div>
    </section>

    <section class="g-section" id="icon-buttons" aria-labelledby="icon-buttons-h">
      <h2 id="icon-buttons-h">Icon-Buttons</h2>
      <p class="g-note">Jeder Icon-Button hat <code>aria-label</code> und denselben Text als Tooltip. Auf Touch-Geräten ist <code>xs</code> 44 px groß.</p>
      <div class="g-row">
<?php foreach (['ghost', 'default', 'flat', '3d'] as $variant) : ?>
<?php foreach (['xs', 'sm', 'md'] as $size) : ?>
        <button type="button" class="nyr-btn nyr-btn--icon" data-variant="<?= e($variant) ?>" data-size="<?= e($size) ?>" aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
<?php endforeach; ?>
<?php endforeach; ?>
        <button type="button" class="nyr-btn nyr-btn--icon" data-variant="ghost" data-size="xs" aria-label="<?= e($h->t('common.close')) ?>" data-tooltip="<?= e($h->t('common.close')) ?>" disabled><?= $h->icon('close', 20) ?></button>
      </div>
    </section>

    <section class="g-section" id="download" aria-labelledby="download-h">
      <h2 id="download-h">Download-Knopf</h2>
      <p class="g-note">Die vier Zustände aus Abschnitt 7.3. Die Versionsnummer 0.0.0 ist ein Beispielwert nur für diese Galerie.</p>

      <h3 class="g-sub">1. Version vorhanden, Windows erkannt</h3>
      <?= $h->partial('components/download-button', ['version' => '0.0.0', 'href' => $h->url('download'), 'menu' => $downloadMenu, 'id' => 'g-dl-1']) ?>

      <h3 class="g-sub">2. Version vorhanden, anderes System erkannt</h3>
      <div class="nyr-download">
        <a class="nyr-btn" data-variant="default" data-size="md" href="<?= e($h->url('download')) ?>"><span class="nyr-btn__content"><?= $h->icon('download', 20) ?><?= e($h->t('download.for_windows')) ?></span></a>
        <p class="nyr-download__hint"><?= e($h->t('download.other_os')) ?></p>
      </div>

      <h3 class="g-sub">3. Keine Version veröffentlicht</h3>
      <div class="nyr-empty" data-compact>
        <?= $h->icon('box', 32) ?>
        <p class="nyr-empty__title nyr-h3"><?= e($h->t('download.none_title')) ?></p>
        <p class="nyr-empty__text"><?= e($h->t('download.none_text')) ?></p>
      </div>

      <h3 class="g-sub">4. Datenquelle nicht erreichbar</h3>
      <?= $h->partial('components/download-button', ['version' => null, 'href' => $h->url('download'), 'menu' => $downloadMenu, 'id' => 'g-dl-4']) ?>
    </section>

    <section class="g-section" id="navigation" aria-labelledby="navigation-h">
      <h2 id="navigation-h">Navigation</h2>
      <div class="g-row g-row--nav">
        <figure class="g-state"><span class="nyr-navtile"><?= e($h->t('nav.download')) ?></span><figcaption>inaktiv</figcaption></figure>
        <figure class="g-state"><span class="nyr-navtile is-hover"><?= e($h->t('nav.changelog')) ?></span><figcaption>Hover</figcaption></figure>
        <figure class="g-state"><span class="nyr-navtile is-current"><?= e($h->t('nav.help')) ?></span><figcaption>aktuelle Seite</figcaption></figure>
      </div>
    </section>

    <section class="g-section" id="karten" aria-labelledby="karten-h">
      <h2 id="karten-h">Karten</h2>
      <p class="g-note">Nur für abgeschlossene Einheiten. Keine Karte um jedes Element, keine Karte in einer Karte.</p>
      <div class="g-grid">
        <article class="nyr-card"><h3 class="nyr-card__title">default</h3><p class="nyr-card__text">Rahmen 1 px Ton 50 %, Unterkante 2 px, Füllung 19 %.</p></article>
        <article class="nyr-card" data-variant="flat"><h3 class="nyr-card__title">flat</h3><p class="nyr-card__text">Wie default, Füllung 12 %.</p></article>
        <article class="nyr-card" data-variant="3d"><h3 class="nyr-card__title">3d</h3><p class="nyr-card__text">Rahmen 2 px, Unterkante 4 px, Lichtlinie oben.</p></article>
        <article class="nyr-card" data-link><h3 class="nyr-card__title"><a href="#felder">Klickbar</a></h3><p class="nyr-card__text">Die ganze Karte führt zu den Formularfeldern. Hover hellt nur die Unterkante auf.</p></article>
      </div>
    </section>

    <section class="g-section" id="felder" aria-labelledby="felder-h">
      <h2 id="felder-h">Formularfelder</h2>
      <p class="g-note">Kein Formular, nur die Felder. Fehler stehen am Feld und in der Zusammenfassung darüber, nie als Toast.</p>
      <div class="g-form">
        <div class="nyr-hint" data-tone="danger" tabindex="-1" data-error-summary>
          <?= $h->icon('warning', 20) ?>
          <p class="nyr-hint__title"><?= e($h->t('contact.errors_title')) ?></p>
          <ul class="nyr-hint__list">
            <li><a href="#g-email"><?= e($h->t('contact.email')) ?>: <?= e($h->t('error.email')) ?></a></li>
            <li><a href="#g-mc"><?= e($h->t('contact.mc_name')) ?>: <?= e($h->t('error.mc_name')) ?></a></li>
          </ul>
        </div>

        <div class="nyr-field">
          <label class="nyr-field__label" for="g-name"><?= e($h->t('contact.name')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.optional')) ?></span></label>
          <input class="nyr-input" id="g-name" type="text" autocomplete="name">
        </div>

        <div class="nyr-field" data-tone="danger">
          <label class="nyr-field__label" for="g-email"><?= e($h->t('contact.email')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.required')) ?></span></label>
          <input class="nyr-input" id="g-email" type="email" autocomplete="email" aria-invalid="true" aria-describedby="g-email-hint g-email-error" required>
          <p class="nyr-field__hint" id="g-email-hint"><?= e($h->t('contact.email_hint')) ?></p>
          <p class="nyr-field__error" id="g-email-error"><?= $h->icon('warning', 16) ?><?= e($h->t('error.email')) ?></p>
        </div>

        <div class="nyr-field" data-tone="danger">
          <label class="nyr-field__label" for="g-mc"><?= e($h->t('contact.mc_name')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.optional')) ?></span></label>
          <input class="nyr-input" id="g-mc" type="text" autocomplete="off" aria-invalid="true" aria-describedby="g-mc-hint g-mc-error">
          <p class="nyr-field__hint" id="g-mc-hint"><?= e($h->t('contact.mc_name_hint')) ?></p>
          <p class="nyr-field__error" id="g-mc-error"><?= $h->icon('warning', 16) ?><?= e($h->t('error.mc_name')) ?></p>
        </div>

        <div class="nyr-field">
          <label class="nyr-field__label" for="g-topic"><?= e($h->t('contact.topic')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.required')) ?></span></label>
          <div class="nyr-select">
            <select class="nyr-input" id="g-topic">
<?php foreach (['launcher', 'bug', 'account', 'privacy', 'legal', 'press', 'other'] as $topic) : ?>
              <option value="<?= e($topic) ?>"><?= e($h->t('contact.topic.' . $topic)) ?></option>
<?php endforeach; ?>
            </select>
            <?= $h->icon('chevron-down', 20, 'nyr-select__icon') ?>
          </div>
        </div>

        <fieldset class="nyr-segment">
          <legend class="nyr-field__label g-legend"><?= e($h->t('contact.topic')) ?></legend>
          <div class="nyr-segment__rail">
<?php foreach (['launcher', 'bug', 'account', 'other'] as $i => $topic) : ?>
            <span class="nyr-segment__option">
              <input class="nyr-segment__input" type="radio" name="g-topic-seg" id="g-seg-<?= e($topic) ?>" value="<?= e($topic) ?>"<?= $i === 0 ? ' checked' : '' ?>>
              <label class="nyr-segment__label" for="g-seg-<?= e($topic) ?>"><?= e($h->t('contact.topic.' . $topic)) ?></label>
            </span>
<?php endforeach; ?>
          </div>
        </fieldset>

        <div class="nyr-field">
          <label class="nyr-field__label" for="g-version"><?= e($h->t('contact.version')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.optional')) ?></span></label>
          <input class="nyr-input" id="g-version" type="text" inputmode="decimal" autocomplete="off" aria-describedby="g-version-hint">
          <p class="nyr-field__hint" id="g-version-hint"><?= e($h->t('contact.version_hint')) ?></p>
        </div>

        <div class="nyr-field">
          <label class="nyr-field__label" for="g-message"><?= e($h->t('contact.message')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.required')) ?></span></label>
          <textarea class="nyr-input" id="g-message" rows="8" maxlength="5000" aria-describedby="g-message-counter" data-counter></textarea>
          <p class="nyr-field__counter js-only" id="g-message-counter" aria-live="polite" data-counter-output data-counter-template="<?= e($h->t('contact.counter')) ?>" data-counter-always hidden></p>
        </div>

        <label class="nyr-check">
          <input class="nyr-check__input" type="checkbox">
          <span class="nyr-check__box" aria-hidden="true"><?= $h->icon('check', 16) ?></span>
          <span class="nyr-check__label">Kontrollkästchen mit klickbarer Beschriftung</span>
        </label>
        <label class="nyr-check">
          <input class="nyr-check__input" type="checkbox" checked disabled>
          <span class="nyr-check__box" aria-hidden="true"><?= $h->icon('check', 16) ?></span>
          <span class="nyr-check__label">Ausgewählt und deaktiviert</span>
        </label>

        <h3 class="g-sub">Größen und Zustände</h3>
        <div class="g-fieldsizes">
<?php foreach (['xs' => '36 px', 'sm' => '42 px', 'md' => '50 px', 'lg' => '58 px'] as $size => $height) : ?>
          <div class="nyr-field">
            <label class="nyr-field__label" for="g-size-<?= e($size) ?>"><?= e($size) ?> <?= e($height) ?></label>
            <input class="nyr-input" id="g-size-<?= e($size) ?>" type="text" data-size="<?= e($size) ?>">
          </div>
<?php endforeach; ?>
          <div class="nyr-field">
            <label class="nyr-field__label" for="g-hover">Hover</label>
            <input class="nyr-input is-hover" id="g-hover" type="text">
          </div>
          <div class="nyr-field">
            <label class="nyr-field__label" for="g-disabled">Deaktiviert</label>
            <input class="nyr-input" id="g-disabled" type="text" disabled>
          </div>
        </div>
      </div>
    </section>

    <section class="g-section" id="badges" aria-labelledby="badges-h">
      <h2 id="badges-h">Badges</h2>
<?php foreach (['soft', 'outline'] as $variant) : ?>
      <h3 class="g-sub">Variante <?= e($variant) ?></h3>
<?php foreach (['sm' => '20 px', 'md' => '24 px', 'lg' => '28 px'] as $size => $height) : ?>
      <div class="g-row">
<?php foreach ($tones as $tone => $toneLabel) : ?>
        <span class="nyr-badge" data-variant="<?= e($variant) ?>" data-tone="<?= e($tone) ?>" data-size="<?= e($size) ?>"><?= e($toneLabel) ?></span>
<?php endforeach; ?>
        <span class="nyr-meta nyr-small"><?= e($size) ?> <?= e($height) ?></span>
      </div>
<?php endforeach; ?>
<?php endforeach; ?>
      <h3 class="g-sub">Feste Badges der Website</h3>
      <div class="g-row">
<?php foreach ($badges as [$key, $tone]) : ?>
        <span class="nyr-badge" data-tone="<?= e($tone) ?>"><?= e($h->t($key)) ?></span>
<?php endforeach; ?>
      </div>
    </section>

    <section class="g-section" id="tabs" aria-labelledby="tabs-h">
      <h2 id="tabs-h">Tabs</h2>
      <p class="g-note">Pfeiltasten wechseln, Pos1 und Ende springen. Ohne JavaScript stehen alle Inhalte untereinander.</p>
      <div class="nyr-tabs" data-tabs>
        <div class="nyr-tabs__list" data-tabs-list aria-label="Töne">
<?php foreach ($tones as $tone => $toneLabel) : ?>
          <a class="nyr-tab" href="#g-tab-<?= e($tone) ?>" data-tab><?= e($toneLabel) ?></a>
<?php endforeach; ?>
        </div>
<?php foreach ($tones as $tone => $toneLabel) : ?>
        <div class="nyr-tabs__panel" id="g-tab-<?= e($tone) ?>" data-tab-panel data-tone="<?= e($tone) ?>">
          <h3 class="nyr-tabs__panel-title g-sub"><?= e($toneLabel) ?></h3>
          <div class="g-row">
            <button type="button" class="nyr-btn" data-tone="<?= e($tone) ?>" data-variant="3d" data-size="sm"><span class="nyr-btn__content"><?= e($toneLabel) ?></span></button>
            <span class="nyr-badge" data-tone="<?= e($tone) ?>" data-variant="outline"><?= e($toneLabel) ?></span>
            <code><?= e($tone === 'accent' ? '--nyr-primary' : ($tone === 'neutral' ? '--nyr-gray' : '--nyr-' . $tone)) ?></code>
          </div>
        </div>
<?php endforeach; ?>
      </div>
    </section>

    <section class="g-section" id="akkordeon" aria-labelledby="akkordeon-h">
      <h2 id="akkordeon-h">Akkordeon</h2>
      <div class="nyr-acc">
<?php
$faq = [
    'g-rundung' => ['Warum hat nichts runde Ecken?', 'Der Launcher nutzt Rundung 0. Die Website übernimmt den Wert (--nyr-radius: 0px), auch für Avatare und Statuspunkte.'],
    'g-glow' => ['Wo darf es leuchten?', 'Nur am Hauptknopf im Hero, am Hauptknopf im Download-Bereich und an der aktiven Navigationskachel.'],
    'g-toasts' => ['Warum stehen Meldungen oben rechts?', 'Rückmeldungen sind keine Pop-ups. Höchstens drei stehen gleichzeitig oben rechts, eine vierte schiebt die älteste hinaus.'],
];
?>
<?php foreach ($faq as $id => [$question, $answer]) : ?>
        <div class="nyr-acc__row">
          <details class="nyr-acc__item" id="<?= e($id) ?>">
            <summary class="nyr-acc__summary"><h3 class="nyr-acc__question"><?= e($question) ?></h3></summary>
            <div class="nyr-acc__answer"><p><?= e($answer) ?></p></div>
          </details>
          <?= $h->icon('chevron-down', 20, 'nyr-acc__chevron') ?>
          <button type="button" class="nyr-btn nyr-btn--icon nyr-acc__copy js-only" data-variant="ghost" data-size="xs" data-copy-link="#<?= e($id) ?>" aria-label="<?= e($h->t('common.copy_link')) ?>" data-tooltip="<?= e($h->t('common.copy_link')) ?>"><?= $h->icon('link', 20) ?></button>
        </div>
<?php endforeach; ?>
      </div>
    </section>

    <section class="g-section" id="modal" aria-labelledby="modal-h">
      <h2 id="modal-h">Modal</h2>
      <p class="g-note">Nur für Anmeldedialog und Löschbestätigung. Esc schließt, ein Klick daneben auch, der Fokus kehrt zurück.</p>
      <div class="g-row">
        <button type="button" class="nyr-btn js-only" data-size="sm" data-dialog-open="g-dialog-sm"><span class="nyr-btn__content">Modal sm öffnen</span></button>
        <button type="button" class="nyr-btn js-only" data-size="sm" data-dialog-open="g-dialog-lg"><span class="nyr-btn__content">Modal lg öffnen</span></button>
        <p class="no-js-only g-note">Ohne JavaScript führt der Auslöser auf eine eigene Seite (ab Phase W2).</p>
      </div>
      <dialog class="nyr-dialog" id="g-dialog-sm" data-size="sm" aria-labelledby="g-dialog-sm-title" data-dialog>
        <div class="nyr-dialog__head">
          <div class="nyr-dialog__titles">
            <h2 class="nyr-dialog__title" id="g-dialog-sm-title">Löschen bestätigen</h2>
            <p class="nyr-dialog__subtitle">Beispiel für eine Bestätigung mit Eingabe</p>
          </div>
          <button type="button" class="nyr-btn nyr-btn--icon" data-variant="ghost" data-size="xs" data-dialog-close aria-label="<?= e($h->t('common.close')) ?>" data-tooltip="<?= e($h->t('common.close')) ?>"><?= $h->icon('close', 20) ?></button>
        </div>
        <div class="nyr-dialog__body">
          <p>Gib zur Bestätigung „bestätigen“ ein. Erst dann wird der Knopf aktiv.</p>
          <div class="nyr-field" data-tone="danger">
            <label class="nyr-field__label" for="g-confirm">Bestätigung</label>
            <input class="nyr-input" id="g-confirm" type="text" autocomplete="off" data-confirm-input="bestätigen" data-confirm-target="g-confirm-btn" autofocus>
          </div>
        </div>
        <div class="nyr-dialog__foot">
          <button type="button" class="nyr-btn" data-variant="ghost" data-size="sm" data-dialog-close><span class="nyr-btn__content"><?= e($h->t('common.close')) ?></span></button>
          <button type="button" class="nyr-btn" data-variant="3d" data-tone="danger" data-size="sm" id="g-confirm-btn" data-dialog-close disabled><span class="nyr-btn__content">Endgültig löschen</span></button>
        </div>
      </dialog>
      <dialog class="nyr-dialog" id="g-dialog-lg" data-size="lg" aria-labelledby="g-dialog-lg-title" data-dialog>
        <div class="nyr-dialog__head">
          <div class="nyr-dialog__titles">
            <h2 class="nyr-dialog__title" id="g-dialog-lg-title">Breite lg</h2>
            <p class="nyr-dialog__subtitle">880 px, auf dem Handy volle Breite und unten angedockt</p>
          </div>
          <button type="button" class="nyr-btn nyr-btn--icon" data-variant="ghost" data-size="xs" data-dialog-close aria-label="<?= e($h->t('common.close')) ?>" data-tooltip="<?= e($h->t('common.close')) ?>"><?= $h->icon('close', 20) ?></button>
        </div>
        <div class="nyr-dialog__body">
          <p class="nyr-muted">Der Hintergrund ist abgedunkelt und leicht unscharf, die Seite dahinter scrollt nicht.</p>
        </div>
      </dialog>
    </section>

    <section class="g-section" id="menue" aria-labelledby="menue-h">
      <h2 id="menue-h">Dropdown-Menü</h2>
      <p class="g-note">Muster „Menu Button“: Pfeiltasten, Esc schließt und gibt den Fokus zurück, Klick daneben schließt. Ohne JavaScript klappt die Liste über &lt;details&gt; auf.</p>
      <div class="g-row">
        <?= $h->partial('components/lang-menu') ?>
        <details class="nyr-menu" data-menu data-align="start">
          <summary class="nyr-btn" data-size="sm"><span class="nyr-btn__content">Abschnitte<?= $h->icon('chevron-down', 16, 'nyr-menu__chevron') ?></span></summary>
          <div class="nyr-menu__panel" data-menu-panel>
            <a class="nyr-menu__item" href="#buttons"><?= $h->icon('chevron-right', 16) ?>Buttons</a>
            <a class="nyr-menu__item" href="#felder"><?= $h->icon('chevron-right', 16) ?>Formularfelder</a>
            <hr class="nyr-menu__sep">
            <a class="nyr-menu__item" href="#toasts"><?= $h->icon('chevron-right', 16) ?>Toasts</a>
          </div>
        </details>
      </div>
    </section>

    <section class="g-section" id="tooltip" aria-labelledby="tooltip-h">
      <h2 id="tooltip-h">Tooltip</h2>
      <p class="g-note">Nur für Icon-Buttons und abgeschnittene Texte. 400 ms Verzögerung, auch bei Tastaturfokus, Esc blendet aus.</p>
      <div class="g-row">
        <button type="button" class="nyr-btn nyr-btn--icon" data-variant="ghost" data-size="sm" aria-label="<?= e($h->t('nav.top')) ?>" data-tooltip="<?= e($h->t('nav.top')) ?>"><?= $h->icon('arrow-up', 20) ?></button>
        <p class="g-truncate" tabindex="0" data-tooltip="<?= e($h->t('download.smartscreen_text')) ?>"><?= e($h->t('download.smartscreen_text')) ?></p>
      </div>
    </section>

    <section class="g-section" id="code" aria-labelledby="code-h">
      <h2 id="code-h">Code und Prüfsumme</h2>
      <p class="g-note">Echter Wert: SHA-256 der Schriftdatei <code><?= e($fontFile) ?></code> (<?= e((string) $d['font_size']) ?> Byte) in <code>public/assets/fonts</code>.</p>
      <div class="g-stack">
        <div class="nyr-code">
          <p class="nyr-label nyr-code__label">PowerShell</p>
          <pre data-copy-source>Get-FileHash -Algorithm SHA256 .\<?= e($fontFile) ?></pre>
          <button type="button" class="nyr-btn nyr-btn--icon nyr-code__copy js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
        </div>
        <div class="nyr-code" data-wrap>
          <p class="nyr-label nyr-code__label"><?= e($h->t('download.checksum_title')) ?> (SHA-256)</p>
          <pre data-copy-source><?= e($fontHash) ?></pre>
          <button type="button" class="nyr-btn nyr-btn--icon nyr-code__copy js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('common.copy')) ?>" data-tooltip="<?= e($h->t('common.copy')) ?>"><?= $h->icon('copy', 20) ?></button>
        </div>
      </div>
    </section>

    <section class="g-section" id="tabelle" aria-labelledby="tabelle-h">
      <h2 id="tabelle-h">Tabelle</h2>
      <div class="nyr-table-wrap">
        <table class="nyr-table" data-stack>
          <caption>Schriften und Icons dieser Website (Stand der Pakete im Launcher-Repository)</caption>
          <thead>
            <tr><th scope="col">Name</th><th scope="col">Einsatz</th><th scope="col">Urheber</th><th scope="col">Lizenz</th><th scope="col">Paket</th></tr>
          </thead>
          <tbody>
            <tr><td data-label="Name">Silkscreen</td><td data-label="Einsatz">Überschriften, Labels</td><td data-label="Urheber">The Silkscreen Project Authors</td><td data-label="Lizenz"><span class="nyr-nowrap">SIL OFL 1.1</span></td><td data-label="Paket"><span class="nyr-mono">@fontsource/silkscreen 5.3.1</span></td></tr>
            <tr><td data-label="Name">Monocraft</td><td data-label="Einsatz">Fließtext</td><td data-label="Urheber">Idrees Hassan</td><td data-label="Lizenz"><span class="nyr-nowrap">SIL OFL 1.1</span></td><td data-label="Paket"><span class="nyr-mono">@fontsource/monocraft 5.2.2</span></td></tr>
            <tr><td data-label="Name">JetBrains Mono</td><td data-label="Einsatz">Prüfsummen, Befehle</td><td data-label="Urheber">The JetBrains Mono Project Authors</td><td data-label="Lizenz"><span class="nyr-nowrap">SIL OFL 1.1</span></td><td data-label="Paket"><span class="nyr-mono">@fontsource-variable/jetbrains-mono 5.3.1</span></td></tr>
            <tr><td data-label="Name">Solar</td><td data-label="Einsatz">Icons</td><td data-label="Urheber">480 Design</td><td data-label="Lizenz"><span class="nyr-nowrap">CC BY 4.0</span></td><td data-label="Paket"><span class="nyr-mono">@iconify-json/solar 1.2.18</span></td></tr>
            <tr><td data-label="Name">Pixel Icon</td><td data-label="Einsatz">Häkchen</td><td data-label="Urheber">HackerNoon</td><td data-label="Lizenz"><span class="nyr-nowrap">CC BY 4.0</span></td><td data-label="Paket"><span class="nyr-mono">@iconify-json/pixel 1.2.2</span></td></tr>
            <tr><td data-label="Name">SVG Spinners</td><td data-label="Einsatz">Ladeanzeige</td><td data-label="Urheber">Utkarsh Verma</td><td data-label="Lizenz">MIT</td><td data-label="Paket"><span class="nyr-mono">@iconify-json/svg-spinners 1.2.4</span></td></tr>
          </tbody>
        </table>
      </div>
      <div class="nyr-table-wrap g-table-gap">
        <table class="nyr-table">
          <caption><?= e($h->t('download.requirements_title')) ?></caption>
          <thead>
            <tr><th scope="col"><?= e($h->t('download.system')) ?></th><th scope="col"><?= e($h->t('download.kind')) ?></th></tr>
          </thead>
          <tbody>
            <tr><td><?= e($h->t('download.system_value')) ?></td><td><?= e($h->t('download.kind_value')) ?></td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="g-section" id="leerzustand" aria-labelledby="leerzustand-h">
      <h2 id="leerzustand-h">Leerzustand</h2>
      <div class="nyr-empty">
        <?= $h->icon('box', 48) ?>
        <p class="nyr-empty__title nyr-h3"><?= e($h->t('download.none_title')) ?></p>
        <p class="nyr-empty__text"><?= e($h->t('download.none_text')) ?></p>
      </div>
    </section>

    <section class="g-section" id="laden" aria-labelledby="laden-h">
      <h2 id="laden-h">Skeleton und Spinner</h2>
      <div class="g-skeleton" aria-hidden="true">
        <span class="nyr-skeleton g-skeleton__title"></span>
        <span class="nyr-skeleton g-skeleton__line"></span>
        <span class="nyr-skeleton g-skeleton__line g-skeleton__line--short"></span>
      </div>
      <div class="g-row">
        <?= $h->icon('spinner', 20, 'nyr-spinner') ?>
        <button type="button" class="nyr-btn" data-variant="3d" data-size="md" aria-busy="true" disabled><span class="nyr-btn__content"><?= $h->icon('spinner', 20, 'nyr-spinner') ?><?= e($h->t('download.button')) ?></span></button>
      </div>
    </section>

    <section class="g-section" id="hinweise" aria-labelledby="hinweise-h">
      <h2 id="hinweise-h">Hinweisboxen</h2>
      <p class="g-note">Auf echten Seiten höchstens eine pro Bildschirmhöhe.</p>
      <div class="g-stack">
        <div class="nyr-hint" data-tone="accent"><?= $h->icon('info', 20) ?><p class="nyr-hint__title"><?= e($h->t('download.system')) ?></p><p class="nyr-hint__text"><?= e($h->t('download.other_os')) ?></p></div>
        <div class="nyr-hint" data-tone="warning"><?= $h->icon('warning', 20) ?><p class="nyr-hint__title"><?= e($h->t('download.smartscreen_title')) ?></p><p class="nyr-hint__text"><?= e($h->t('download.smartscreen_text')) ?></p></div>
        <div class="nyr-hint" data-tone="danger"><?= $h->icon('shield-check', 20) ?><p class="nyr-hint__title"><?= e($h->t('download.checksum_title')) ?></p><p class="nyr-hint__text"><?= e($h->t('download.checksum_mismatch')) ?></p></div>
      </div>
    </section>

    <section class="g-section" id="avatar" aria-labelledby="avatar-h">
      <h2 id="avatar-h">Kopf-Avatar</h2>
      <p class="g-note">Ohne Skin die neutrale Silhouette des Launchers (flache Vorderseite in <code>--nyr-silhouette</code>), nie ein Standard-Skin.</p>
      <div class="g-row g-row--end">
        <span class="nyr-avatar" data-size="32" role="img" aria-label="Kein Skin"></span>
        <span class="nyr-avatar" data-size="96" role="img" aria-label="Kein Skin"></span>
      </div>
    </section>

    <section class="g-section" id="toasts" aria-labelledby="toasts-h">
      <h2 id="toasts-h">Toasts</h2>
      <p class="g-note">Oben rechts, höchstens drei. Eine vierte schiebt die älteste hinaus. Hover, Fokus und ein unsichtbarer Tab halten die Zeit an. Gleiche Meldung innerhalb von 3 s startet nur die Zeit neu.</p>
      <h3 class="g-sub">Im Browser ausgelöst</h3>
      <div class="g-row js-only" data-toast-demos>
        <button type="button" class="nyr-btn" data-tone="success" data-size="sm" data-toast-demo="success"><span class="nyr-btn__content"><?= $h->icon('success', 20) ?>Erfolg</span></button>
        <button type="button" class="nyr-btn" data-size="sm" data-toast-demo="info"><span class="nyr-btn__content"><?= $h->icon('info', 20) ?>Info</span></button>
        <button type="button" class="nyr-btn" data-tone="warning" data-size="sm" data-toast-demo="warning"><span class="nyr-btn__content"><?= $h->icon('warning', 20) ?>Warnung</span></button>
        <button type="button" class="nyr-btn" data-tone="danger" data-size="sm" data-toast-demo="error"><span class="nyr-btn__content"><?= $h->icon('close', 20) ?>Fehler</span></button>
        <button type="button" class="nyr-btn" data-variant="3d" data-size="sm" data-toast-demo="four"><span class="nyr-btn__content">Vier schnell hintereinander</span></button>
        <button type="button" class="nyr-btn" data-variant="ghost" data-size="sm" data-toast-demo="duplicate"><span class="nyr-btn__content">Gleiche Meldung zweimal</span></button>
        <button type="button" class="nyr-btn" data-variant="ghost" data-size="sm" data-toast-demo="action"><span class="nyr-btn__content">Mit Aktion</span></button>
      </div>
      <script type="application/json" id="g-toast-texts"><?= json_encode([
          'success' => [$h->t('toast.link_copied'), ''],
          'info' => [$h->t('contact.off_title'), $h->t('contact.off_text')],
          'warning' => [$h->t('contact.rate_title'), $h->t('contact.rate_text', ['minutes' => 10])],
          'error' => [$h->t('toast.copy_failed_title'), $h->t('toast.copy_failed_text')],
          'retry' => $h->t('common.retry'),
      ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) ?></script>

      <h3 class="g-sub">Vom Server nach einer Weiterleitung</h3>
      <p class="g-note">Funktioniert auch ohne JavaScript: die Meldungen stehen dann fest oben rechts und lassen sich schließen.</p>
      <form class="g-row" method="post" action="<?= e($h->url('dev.flash')) ?>">
        <?= $h->csrfField() ?>
<?php foreach ($d['flash_kinds'] as $kind) : ?>
        <button type="submit" class="nyr-btn" data-variant="flat" data-size="sm" name="kind" value="<?= e($kind) ?>"><span class="nyr-btn__content"><?= e($flashLabels[$kind] ?? $kind) ?></span></button>
<?php endforeach; ?>
        <button type="submit" class="nyr-btn" data-variant="3d" data-size="sm" name="kind" value="four"><span class="nyr-btn__content">Vier auf einmal</span></button>
      </form>
    </section>

    <section class="g-section" id="gitter" aria-labelledby="gitter-h">
      <h2 id="gitter-h">Retro-Gitter</h2>
      <p class="g-note">Nur im Hero der Startseite und im letzten Download-Abschnitt. Hält an, wenn es nicht sichtbar ist, und steht bei reduzierter Bewegung.</p>
      <div class="g-gridband">
        <div class="nyr-retro-grid" data-retro-grid aria-hidden="true">
          <div class="nyr-retro-grid__stage">
            <div class="nyr-retro-grid__plane" data-side="top"></div>
            <div class="nyr-retro-grid__plane" data-side="bottom"></div>
          </div>
        </div>
        <p class="g-gridband__text nyr-h2">Retro-Gitter</p>
      </div>
    </section>
  </div>
</div>
