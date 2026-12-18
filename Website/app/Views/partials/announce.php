<?php

declare(strict_types=1);

/**
 * Optional announcement bar above the header (PROMPT 10.4). Exists only when David sets a text in
 * config.local.php ('announce' => ['de' => ..., 'en' => ..., 'url' => ..., 'until' => 'YYYY-MM-DD HH:MM']).
 *
 * @var \Nyron\Core\View $h
 */

$text = $h->config('announce.' . $h->locale());
if (!is_string($text) || trim($text) === '') {
    return;
}
$until = $h->config('announce.until');
if (is_string($until) && $until !== '') {
    $end = strtotime($until . ' Europe/Berlin');
    if ($end !== false && $end < time()) {
        return;
    }
}
$url = $h->config('announce.url');
$url = is_string($url) && (preg_match('#^https://[^\s"<>]+$#D', $url) === 1 || preg_match('#^/[a-z0-9/._-]*$#D', $url) === 1) ? $url : null;
?>
<div class="nyr-bar" data-dismissible="announce" data-dismiss-key="<?= e(substr(hash('sha256', $text), 0, 12)) ?>">
  <div class="nyr-container nyr-bar__inner">
    <p class="nyr-bar__text"><?php if ($url !== null) : ?><a class="nyr-link" href="<?= e($url) ?>"><?= e($text) ?></a><?php else : ?><?= e($text) ?><?php endif; ?></p>
    <button type="button" class="nyr-btn nyr-btn--icon js-only" data-variant="ghost" data-size="xs" data-dismiss aria-label="<?= e($h->t('common.close')) ?>" data-tooltip="<?= e($h->t('common.close')) ?>"><?= $h->icon('close', 16) ?></button>
  </div>
</div>
