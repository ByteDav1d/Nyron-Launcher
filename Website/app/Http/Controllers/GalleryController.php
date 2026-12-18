<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use Nyron\Core\Context;
use Nyron\Core\Request;
use Nyron\Core\Response;

/**
 * Component gallery (PROMPT 7.21). Registered only when app.env is "dev".
 */
final class GalleryController
{
    /** Demo flash messages: real texts of the site (PROMPT 8.8), translation keys only. */
    private const FLASH_DEMOS = [
        'success' => ['success', 'toast.link_copied', null, []],
        'info' => ['info', 'contact.off_title', 'contact.off_text', []],
        'warning' => ['warning', 'contact.rate_title', 'contact.rate_text', ['minutes' => 10]],
        'error' => ['error', 'toast.copy_failed_title', 'toast.copy_failed_text', []],
    ];

    public function __construct(private readonly Context $context)
    {
    }

    public function show(Request $request): Response
    {
        $view = $this->context->view;
        $root = $this->context->config->root();
        $fontFile = $root . '/public/assets/fonts/silkscreen-latin-700-normal.woff2';

        $html = $view->page('pages/dev/components', [
            'page_title' => 'Komponenten',
            'noindex' => true,
            'page_css' => 'gallery',
            'icons' => $this->spriteIds($root . '/public/assets/icons.svg'),
            'font_file' => basename($fontFile),
            'font_hash' => is_file($fontFile) ? (string) hash_file('sha256', $fontFile) : '',
            'font_size' => is_file($fontFile) ? (int) filesize($fontFile) : 0,
            'flash_kinds' => array_keys(self::FLASH_DEMOS),
        ]);

        return Response::html($html);
    }

    public function flash(Request $request): Response
    {
        $kind = $request->postString('kind');
        $kinds = $kind === 'four' ? ['success', 'info', 'warning', 'error'] : [$kind];
        foreach ($kinds as $item) {
            $demo = self::FLASH_DEMOS[$item] ?? null;
            if ($demo === null) {
                continue;
            }
            [$flashKind, $title, $text, $params] = $demo;
            $this->context->flash->add($flashKind, $title, $text, $params);
        }

        $target = $this->context->router->path('dev.components', $this->context->locale()) . '#toasts';

        return Response::redirect($target, 303);
    }

    /**
     * @return list<string>
     */
    private function spriteIds(string $file): array
    {
        if (!is_file($file)) {
            return [];
        }
        preg_match_all('/<symbol id="([a-z0-9-]+)"/', (string) file_get_contents($file), $m);

        return $m[1];
    }
}
