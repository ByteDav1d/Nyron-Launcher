<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use Nyron\Content\Claims;
use Nyron\Content\Help;
use Nyron\Core\Context;
use Nyron\Core\ErrorPage;
use Nyron\Core\Response;
use Nyron\Core\View;
use Nyron\Releases\FileReleaseSource;
use Nyron\Releases\ReleaseCatalog;

/**
 * Shared helpers of the page controllers: rendering, content sources and error pages.
 */
abstract class Controller
{
    /** Where installer files may be hosted (PROMPT 13.2). */
    private const DOWNLOAD_PREFIX = 'https://nyronclient.com/downloads/';

    protected readonly View $view;

    private ?ReleaseCatalog $catalog = null;
    private ?Help $help = null;
    private ?Claims $claims = null;

    public function __construct(protected readonly Context $ctx)
    {
        $this->view = $ctx->view;
    }

    /**
     * @param array<string, mixed> $data
     */
    protected function render(string $template, array $data, int $status = 200): Response
    {
        return Response::html($this->view->page($template, $data + ['show_drafts' => $this->showDrafts()]), $status);
    }

    protected function locale(): string
    {
        return $this->ctx->locale();
    }

    /** Texts without David's approval are only ever shown in local development (PROMPT 22.5). */
    protected function showDrafts(): bool
    {
        return $this->ctx->config->isDev() && $this->ctx->config->bool('content.show_drafts');
    }

    protected function catalog(): ReleaseCatalog
    {
        if ($this->catalog === null) {
            $config = $this->ctx->config;
            $file = $config->get('releases.file');
            $file = is_string($file) && $file !== '' ? $config->root() . '/' . ltrim($file, '/') : $config->storagePath() . '/releases/releases.json';
            $prefixes = [self::DOWNLOAD_PREFIX];
            $repo = $config->get('releases.github_repo');
            if (is_string($repo) && preg_match('#^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$#D', $repo) === 1) {
                $prefixes[] = 'https://github.com/' . $repo . '/releases/download/';
            }
            $this->catalog = new ReleaseCatalog(new FileReleaseSource($file, $prefixes));
            $problem = $this->catalog->problem();
            if ($problem !== null) {
                $this->ctx->logger->warning('Release data rejected', ['problem' => $problem]);
            }
        }

        return $this->catalog;
    }

    protected function help(): Help
    {
        return $this->help ??= new Help($this->ctx->config->root(), $this->showDrafts());
    }

    protected function claims(): Claims
    {
        return $this->claims ??= Claims::load($this->ctx->config->root(), $this->showDrafts());
    }

    protected function notFound(): Response
    {
        return ErrorPage::render($this->ctx->config, $this->ctx->logger, $this->ctx->request, 404);
    }

    /** A permanent redirect to a path built from the route table (never from request data). */
    protected function moved(string $path): Response
    {
        return Response::redirect($path, 301);
    }
}
