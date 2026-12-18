<?php

declare(strict_types=1);

/**
 * Contact page (PROMPT 16.2 to 16.4, 16.6). Two columns: mail and security contact on the left, the form on the
 * right (no frame around it); the postal address with the imprint link closes the page below both. While sending is off, a valid message comes back with the input kept and a box above
 * the button that offers the mail address, "copy message" and a mailto link.
 *
 * @var array<string, mixed> $d
 * @var \Nyron\Core\View     $h
 */

use Nyron\Http\Controllers\ContactController;

/** @var array<string, string> $input */
$input = $d['input'];
/** @var array<string, string> $errors */
$errors = $d['errors'];
$limits = $d['limits'];
$to = (string) $d['to'];
$imprint = require dirname(__DIR__, 3) . '/content/legal/imprint.php';
$security = is_string($d['security_contact']) && $d['security_contact'] !== '' ? $d['security_contact'] : $to;
$labels = ['topic' => 'contact.topic', 'name' => 'contact.name', 'email' => 'contact.email', 'mc_name' => 'contact.mc_name', 'version' => 'contact.version', 'message' => 'contact.message'];
$invalid = static fn (string $field): string => isset($errors[$field]) ? ' aria-invalid="true"' : '';
$describe = static function (string $field, string ...$ids) use ($errors): string {
    if (isset($errors[$field])) {
        $ids[] = 'c-' . $field . '-error';
    }

    return $ids === [] ? '' : ' aria-describedby="' . e(implode(' ', $ids)) . '"';
};
$error = static fn (string $field): string => isset($errors[$field])
    ? '<p class="nyr-field__error" id="c-' . e($field) . '-error">' . $h->icon('warning', 16) . e($errors[$field]) . '</p>'
    : '';
$linkInto = static fn (string $text, string $html): string => str_replace('{link}', $html, $text);
?>
<div class="nyr-container ct-page">
  <div class="ct-info">
    <header class="nyr-pagehead">
      <h1><?= e($h->t('contact.title')) ?></h1>
      <p class="nyr-lead"><?= e($h->t('contact.intro')) ?></p>
    </header>

    <div class="ct-block">
      <h2 class="nyr-label"><?= e($h->t('contact.mail_title')) ?></h2>
      <div class="ct-mail">
        <a class="nyr-link ct-mail__link" href="mailto:<?= e($to) ?>" data-copy-source><?= e($to) ?></a>
        <button type="button" class="nyr-btn nyr-btn--icon js-only" data-variant="ghost" data-size="xs" data-copy aria-label="<?= e($h->t('contact.copy_address')) ?>" data-tooltip="<?= e($h->t('contact.copy_address')) ?>"><?= $h->icon('copy', 20) ?></button>
      </div>
    </div>

    <section class="ct-block ct-security" id="<?= e($h->anchor('security')) ?>" aria-labelledby="security-h">
      <h2 class="nyr-h3" id="security-h"><?= e($h->t('contact.security_title')) ?></h2>
<?php if (is_string($d['security_contact']) && $d['security_contact'] !== '') : ?>
      <p class="nyr-muted"><?= $linkInto(e($h->t('contact.security_text', ['email' => '{link}'])), '<a class="nyr-link" href="mailto:' . e($security) . '">' . e($security) . '</a>') ?></p>
      <p><a class="nyr-link" href="/.well-known/security.txt">security.txt</a></p>
<?php else : ?>
      <p class="nyr-muted"><?= $linkInto(e($h->t('contact.security_text_plain', ['email' => '{link}'])), '<a class="nyr-link" href="mailto:' . e($security) . '">' . e($security) . '</a>') ?></p>
<?php endif; ?>
    </section>
  </div>

  <form class="ct-form" method="post" action="<?= e($h->url('contact.send')) ?>" aria-label="<?= e($h->t('contact.form_label')) ?>" novalidate data-contact-form>
    <?= $h->csrfField() ?>
<?php if ($errors !== []) : ?>
    <div class="nyr-hint" data-tone="danger" tabindex="-1" data-error-summary="focus">
      <?= $h->icon('warning', 20) ?>
      <p class="nyr-hint__title"><?= e($h->t('contact.errors_title')) ?></p>
      <ul class="nyr-hint__list">
<?php foreach ($errors as $field => $message) : ?>
        <li><a href="#c-<?= e($field) ?>"><?= e($h->t($labels[$field])) ?>: <?= e($message) ?></a></li>
<?php endforeach; ?>
      </ul>
    </div>
<?php endif; ?>

    <div class="nyr-field">
      <label class="nyr-field__label" for="c-topic"><?= e($h->t('contact.topic')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.required')) ?></span></label>
      <div class="nyr-select">
        <select class="nyr-input" id="c-topic" name="topic" data-topic-select>
<?php foreach (ContactController::TOPICS as $topic) : ?>
          <option value="<?= e($topic) ?>"<?= $input['topic'] === $topic ? ' selected' : '' ?>><?= e($h->t('contact.topic.' . $topic)) ?></option>
<?php endforeach; ?>
        </select>
        <?= $h->icon('chevron-down', 20, 'nyr-select__icon') ?>
      </div>
    </div>

    <div class="ct-row">
      <div class="nyr-field"<?= isset($errors['name']) ? ' data-tone="danger"' : '' ?>>
        <label class="nyr-field__label" for="c-name"><?= e($h->t('contact.name')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.optional')) ?></span></label>
        <input class="nyr-input" id="c-name" name="name" type="text" value="<?= e($input['name']) ?>" maxlength="<?= (int) $limits['name'] ?>" autocomplete="name"<?= $invalid('name') ?><?= $describe('name') ?>>
        <?= $error('name') ?>
      </div>
      <div class="nyr-field"<?= isset($errors['email']) ? ' data-tone="danger"' : '' ?>>
        <label class="nyr-field__label" for="c-email"><?= e($h->t('contact.email')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.required')) ?></span></label>
        <input class="nyr-input" id="c-email" name="email" type="email" value="<?= e($input['email']) ?>" maxlength="<?= (int) $limits['email'] ?>" autocomplete="email" required<?= $invalid('email') ?><?= $describe('email') ?>>
        <?= $error('email') ?>
      </div>
    </div>

    <div class="ct-row">
      <div class="nyr-field" data-show-for="bug account"<?= isset($errors['mc_name']) ? ' data-tone="danger"' : '' ?>>
        <label class="nyr-field__label" for="c-mc_name"><?= e($h->t('contact.mc_name')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.optional')) ?></span></label>
        <input class="nyr-input" id="c-mc_name" name="mc_name" type="text" value="<?= e($input['mc_name']) ?>" maxlength="16" autocomplete="off" spellcheck="false"<?= $invalid('mc_name') ?><?= $describe('mc_name', 'c-mc_name-hint') ?>>
        <p class="nyr-field__hint" id="c-mc_name-hint"><?= e($h->t('contact.mc_name_hint')) ?></p>
        <?= $error('mc_name') ?>
      </div>
      <div class="nyr-field" data-show-for="bug"<?= isset($errors['version']) ? ' data-tone="danger"' : '' ?>>
        <label class="nyr-field__label" for="c-version"><?= e($h->t('contact.version')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.optional')) ?></span></label>
        <input class="nyr-input" id="c-version" name="version" type="text" value="<?= e($input['version']) ?>" maxlength="30" inputmode="decimal" autocomplete="off" spellcheck="false"<?= $invalid('version') ?><?= $describe('version', 'c-version-hint') ?>>
        <p class="nyr-field__hint" id="c-version-hint"><?= e($h->t('contact.version_hint')) ?></p>
        <?= $error('version') ?>
      </div>
    </div>

    <div class="nyr-field"<?= isset($errors['message']) ? ' data-tone="danger"' : '' ?>>
      <label class="nyr-field__label" for="c-message"><?= e($h->t('contact.message')) ?> <span class="nyr-field__flag"><?= e($h->t('contact.required')) ?></span></label>
      <textarea class="nyr-input" id="c-message" name="message" rows="9" maxlength="<?= (int) $limits['message_max'] ?>" required data-counter<?= $invalid('message') ?><?= $describe('message', 'c-message-counter') ?>><?= e($input['message']) ?></textarea>
      <p class="nyr-field__counter js-only" id="c-message-counter" aria-live="polite" data-counter-output data-counter-template="<?= e($h->t('contact.counter')) ?>" hidden></p>
      <?= $error('message') ?>
    </div>

    <div class="ct-hp" aria-hidden="true">
      <label for="c-website"><?= e($h->t('contact.honeypot')) ?></label>
      <input id="c-website" name="website" type="text" value="" tabindex="-1" autocomplete="off">
    </div>

    <p class="nyr-small nyr-muted ct-note"><?= $linkInto(e($h->t('contact.privacy_note', ['link' => '{link}'])), '<a class="nyr-link" href="' . e($h->url('privacy', [], null, $h->locale() === 'en' ? 'contact-form' : 'kontaktformular')) . '">' . e($h->t('contact.privacy_link')) . '</a>') ?></p>

<?php if ($d['not_sent']) : ?>
    <div class="nyr-hint ct-off" data-tone="accent" id="nicht-verschickt">
      <?= $h->icon('info', 20) ?>
      <p class="nyr-hint__title"><?= e($h->t('contact.off_box_title')) ?></p>
      <p class="nyr-hint__text"><?= $linkInto(e($h->t('contact.off_box_text', ['email' => '{link}'])), '<a class="nyr-link" href="mailto:' . e($to) . '">' . e($to) . '</a>') ?></p>
      <div class="ct-off__actions">
        <pre class="ct-off__copy" data-copy-source hidden><?= e((string) $d['copy_text']) ?></pre>
        <button type="button" class="nyr-btn js-only" data-variant="default" data-size="sm" data-copy><span class="nyr-btn__content"><?= $h->icon('copy', 20) ?><?= e($h->t('contact.copy_message')) ?></span></button>
        <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e((string) $d['mailto']) ?>"><span class="nyr-btn__content"><?= e($h->t('contact.open_mail')) ?></span></a>
      </div>
    </div>
<?php endif; ?>

    <div class="ct-submit">
      <button type="submit" class="nyr-btn" data-variant="3d" data-size="md" data-busy-label="<?= e($h->t('contact.sending')) ?>"><span class="nyr-btn__content"><?= e($h->t('contact.submit')) ?></span></button>
    </div>
  </form>

<?php if (is_array($imprint)) : ?>
  <section class="ct-company" aria-labelledby="company-h">
    <div class="ct-block">
      <h2 class="nyr-label" id="company-h"><?= e($h->t('contact.address_title')) ?></h2>
      <address class="ct-address">
        <?= e((string) $imprint['company']) ?><br>
        <?= e((string) $imprint['street']) ?><br>
        <?= e((string) $imprint['city']) ?><br>
        <?= e((string) ($imprint['country'][$h->locale()] ?? '')) ?>
      </address>
    </div>
    <a class="nyr-btn" data-variant="ghost" data-size="sm" href="<?= e($h->url('imprint')) ?>"><span class="nyr-btn__content"><?= e($h->t('footer.imprint')) ?><?= $h->icon('chevron-right', 16) ?></span></a>
  </section>
<?php endif; ?>
</div>
