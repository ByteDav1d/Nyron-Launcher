<?php

declare(strict_types=1);

/**
 * An animated figure beside a page's text (docs/integrations/animationen.md). Decorative: hidden without
 * script, removed again when WebGL or a file is missing. The scenes live in public/assets/js/anim/scenes.js.
 *
 * @var array{scene: string, class?: string} $d
 * @var \Nyron\Core\View $h
 */

if (!in_array($d['scene'], ['lost', 'repair', 'search', 'cheer', 'unbox'], true)) {
    throw new InvalidArgumentException('Unknown figure scene: ' . $d['scene']);
}
$class = trim('nyr-stage nyr-figure ' . ($d['class'] ?? ''));
?>
<div class="<?= e($class) ?>" data-anim-stage="<?= e($d['scene']) ?>">
  <canvas class="nyr-stage__canvas" aria-hidden="true"></canvas>
</div>
