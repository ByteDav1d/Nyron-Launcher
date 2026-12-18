<?php

declare(strict_types=1);

namespace Nyron\Core;

use DateTimeImmutable;
use DateTimeZone;
use InvalidArgumentException;
use RuntimeException;
use Throwable;

/**
 * Renders templates from app/Views. Templates receive $d (their data) and $h (this object).
 *
 * Output rule for templates: text always goes through e(). Methods of $h that return markup
 * (icon, partial, csrfField) build it from fixed values and escape everything they insert.
 */
final class View
{
    private const ICON_SIZES = [12, 14, 16, 20, 24, 32, 48];

    /** @var list<array{kind: string, title: string, text: ?string, params: array<string, string|int>}>|null */
    private ?array $flashes = null;

    /** @var array<string, array<string, string>>|null */
    private ?array $anchors = null;

    /** @var array<string, string> locale => path of the same page in that language, when it differs from the route */
    private array $alternates = [];

    private ?Media $media = null;

    /**
     * @param array<string, string> $routeParams
     */
    public function __construct(
        private readonly string $viewsDir,
        private readonly Config $config,
        private readonly Translator $translator,
        private readonly Router $router,
        private readonly Assets $assets,
        private readonly Csp $csp,
        private readonly ?Csrf $csrf,
        private readonly ?Flash $flash,
        private readonly ?string $routeName,
        private readonly array $routeParams,
    ) {
    }

    /**
     * Renders a page template inside a layout.
     *
     * @param array<string, mixed> $data
     */
    public function page(string $template, array $data = [], string $layout = 'layouts/base'): string
    {
        $content = $this->capture($this->file($template), $data);

        return $this->capture($this->file($layout), $data + ['content' => $content]);
    }

    /**
     * @param array<string, mixed> $data
     */
    public function partial(string $template, array $data = []): string
    {
        return $this->capture($this->file($template), $data);
    }

    /**
     * @param array<string, string|int> $params
     */
    public function t(string $key, array $params = []): string
    {
        return $this->translator->get($key, $params);
    }

    public function locale(): string
    {
        return $this->translator->locale;
    }

    public function otherLocale(): string
    {
        return $this->locale() === 'de' ? 'en' : 'de';
    }

    /**
     * Path of a named page, in the current language unless another is given.
     *
     * @param array<string, string> $params
     */
    public function url(string $name, array $params = [], ?string $locale = null, string $fragment = ''): string
    {
        $path = $this->router->path($name, $locale ?? $this->locale(), $params);
        if ($fragment !== '') {
            if (preg_match('/^[a-z0-9-]+$/D', $fragment) !== 1) {
                throw new InvalidArgumentException('Invalid fragment: ' . $fragment);
            }
            $path .= '#' . $fragment;
        }

        return $path;
    }

    /**
     * The current page in another language; the start page of that language if there is no current page.
     */
    /**
     * Sets the address of this page in each language when the route parameters differ per language
     * (help articles with their own slug per language, a page that has no translation).
     *
     * @param array<string, string> $paths
     */
    public function setAlternates(array $paths): void
    {
        $this->alternates = $paths;
    }

    public function alternatePath(string $locale): string
    {
        if (isset($this->alternates[$locale])) {
            return $this->alternates[$locale];
        }
        if ($this->routeName !== null && $this->router->hasPath($this->routeName)) {
            return $this->router->path($this->routeName, $locale, $this->routeParams);
        }

        return $this->router->path('home', $locale);
    }

    /**
     * Id of a jump mark on another page, in the current language (app/Http/anchors.php).
     */
    public function anchor(string $name): string
    {
        if ($this->anchors === null) {
            $anchors = require dirname($this->viewsDir) . '/Http/anchors.php';
            $this->anchors = is_array($anchors) ? $anchors : [];
        }
        $id = $this->anchors[$name][$this->locale()] ?? null;
        if (!is_string($id)) {
            throw new InvalidArgumentException('Unknown anchor: ' . $name);
        }

        return $id;
    }

    public function absolute(string $path): string
    {
        return $this->config->origin() . $path;
    }

    public function hasRoute(): bool
    {
        return $this->routeName !== null;
    }

    public function routeName(): ?string
    {
        return $this->routeName;
    }

    public function asset(string $path): string
    {
        return $this->assets->url($path);
    }

    /** Whether a file exists under public/assets (optional images such as link previews). */
    public function assetExists(string $path): bool
    {
        return $this->assets->exists($path);
    }

    /** Address of a protected picture or animation file under resources/media (Media). */
    public function media(string $path): string
    {
        return $this->mediaStore()->url($path);
    }

    /** Address prefix of all protected media, for the animation scripts. */
    public function mediaBase(): string
    {
        return $this->mediaStore()->base();
    }

    private function mediaStore(): Media
    {
        return $this->media ??= Media::forConfig($this->config);
    }

    public function icon(string $name, int $size = 20, string $class = ''): string
    {
        if (preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $name) !== 1 || !in_array($size, self::ICON_SIZES, true)) {
            throw new InvalidArgumentException('Invalid icon: ' . $name . ' ' . $size);
        }
        $classes = trim('nyr-icon ' . $class);

        return '<svg class="' . e($classes) . '" width="' . $size . '" height="' . $size . '" aria-hidden="true" focusable="false">'
            . '<use href="' . e($this->assets->url('icons.svg')) . '#' . $name . '"></use></svg>';
    }

    public function nonce(): string
    {
        return $this->csp->nonce();
    }

    public function csrfField(): string
    {
        if ($this->csrf === null) {
            throw new RuntimeException('This page cannot render forms (no session context).');
        }

        return '<input type="hidden" name="' . Csrf::FIELD . '" value="' . e($this->csrf->token()) . '">';
    }

    public function config(string $key, mixed $default = null): mixed
    {
        return $this->config->get($key, $default);
    }

    public function isDev(): bool
    {
        return $this->config->isDev();
    }

    /**
     * Current year in the site's time zone (footer copyright).
     */
    public function year(): string
    {
        $zone = new DateTimeZone($this->config->string('app.timezone', 'Europe/Berlin'));

        return (new DateTimeImmutable('now', $zone))->format('Y');
    }

    /**
     * Pending flash messages for this page, pulled once.
     *
     * @return list<array{kind: string, title: string, text: ?string, params: array<string, string|int>}>
     */
    public function flashes(): array
    {
        if ($this->flashes === null) {
            $this->flashes = $this->flash?->pull() ?? [];
        }

        return $this->flashes;
    }

    /**
     * A toast for this response only, for pages that answer a form without a redirect (contact form, PROMPT 16.4).
     *
     * @param array<string, string|int> $params
     */
    public function addToast(string $kind, string $titleKey, ?string $textKey = null, array $params = []): void
    {
        $this->flashes();
        $this->flashes[] = ['kind' => $kind, 'title' => $titleKey, 'text' => $textKey, 'params' => $params];
    }

    /**
     * Confirmed community channels from the configuration, in a fixed order.
     *
     * @return list<array{key: string, url: string}>
     */
    public function communityLinks(): array
    {
        $links = [];
        foreach (['github', 'discord', 'youtube', 'x', 'tiktok', 'instagram'] as $key) {
            $url = $this->config->get('links.' . $key);
            if (is_string($url) && preg_match('#^https://[^\s"<>]+$#D', $url) === 1) {
                $links[] = ['key' => $key, 'url' => $url];
            }
        }

        return $links;
    }

    private function file(string $template): string
    {
        if (preg_match('#^[a-z0-9]+(?:[/_-][a-z0-9]+)*$#D', $template) !== 1) {
            throw new InvalidArgumentException('Invalid template name: ' . $template);
        }
        $file = $this->viewsDir . '/' . $template . '.php';
        if (!is_file($file)) {
            throw new RuntimeException('Template not found: ' . $template);
        }

        return $file;
    }

    /**
     * @param array<string, mixed> $d
     */
    private function capture(string $file, array $d): string
    {
        ob_start();
        try {
            // $file comes from file(): a validated name inside app/Views, never request data.
            (static function (string $__file, array $d, View $h): void {
                require $__file;
            })($file, $d, $this);

            return (string) ob_get_clean();
        } catch (Throwable $e) {
            ob_end_clean();
            throw $e;
        }
    }
}
