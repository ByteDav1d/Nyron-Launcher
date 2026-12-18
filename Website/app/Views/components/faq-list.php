<?php

declare(strict_types=1);

/**
 * FAQ accordion (PROMPT 7.9, 15.2): native <details>, every question has a fixed jump mark (its slug).
 * The same data feeds /hilfe and the home page.
 *
 * @var array{items: list<array{slug: string, q: string, a: string, draft: bool}>, open?: string, copy?: bool, heading?: int} $d
 * @var \Nyron\Core\View $h
 */

use Nyron\Content\Markdown;

$open = (string) ($d['open'] ?? '');
$copy = (bool) ($d['copy'] ?? true);
$tag = 'h' . (int) ($d['heading'] ?? 3);
?>
<div class="nyr-acc">
<?php foreach ($d['items'] as $item) : ?>
  <div class="nyr-acc__row">
    <details class="nyr-acc__item" id="<?= e($item['slug']) ?>"<?= $open === $item['slug'] ? ' open' : '' ?><?= $item['draft'] ? ' data-draft title="' . e($h->t('draft.marker')) . '"' : '' ?>>
      <summary class="nyr-acc__summary"><<?= $tag ?> class="nyr-acc__question"><?= e($item['q']) ?></<?= $tag ?>></summary>
      <div class="nyr-acc__answer nyr-md"><?= Markdown::render($item['a'])['html'] ?></div>
    </details>
    <?= $h->icon('chevron-down', 20, 'nyr-acc__chevron') ?>
<?php if ($copy) : ?>
    <button type="button" class="nyr-btn nyr-btn--icon nyr-acc__copy js-only" data-variant="ghost" data-size="xs" data-copy-link="#<?= e($item['slug']) ?>" aria-label="<?= e($h->t('common.copy_link')) ?>" data-tooltip="<?= e($h->t('common.copy_link')) ?>"><?= $h->icon('link', 20) ?></button>
<?php endif; ?>
  </div>
<?php endforeach; ?>
</div>
