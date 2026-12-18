<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Protected media (docs/integrations/medien.md): pictures, the logo and the animation files live in
 * resources/media, outside the web root, and are only handed out through /m/<version>/<path> to pages of this
 * site. Direct calls (address bar, "open image in new tab"), other sites and most tools get a 404.
 *
 * This only makes copying harder: whatever a browser shows has been downloaded to it. The animation files are
 * additionally scrambled (tools/anim-assets.mjs), so a saved file cannot be opened as a model or picture.
 */
final class Media
{
    public const PREFIX = '/m/';

    private const TYPES = [
        'png' => 'image/png',
        'webp' => 'image/webp',
        'bin' => 'application/octet-stream',
    ];

    /** Request destinations a page of this site uses: <img> and fetch(). Navigations never qualify. */
    private const DESTINATIONS = [
        'png' => ['image'],
        'webp' => ['image'],
        'bin' => ['empty'],
    ];

    private ?string $version = null;

    public function __construct(private readonly string $dir)
    {
    }

    public static function forConfig(Config $config): self
    {
        return new self($config->root() . '/resources/media');
    }

    public static function isMediaPath(string $path): bool
    {
        return str_starts_with($path, self::PREFIX);
    }

    public function url(string $path): string
    {
        if (!self::validPath($path)) {
            throw new \InvalidArgumentException('Invalid media path: ' . $path);
        }

        return $this->base() . $path;
    }

    /** Address prefix of all media of this version, for scripts that build addresses themselves. */
    public function base(): string
    {
        return self::PREFIX . $this->version() . '/';
    }

    public function exists(string $path): bool
    {
        return $this->file($path) !== null;
    }

    /** Absolute file path of a media file, or null. */
    public function file(string $path): ?string
    {
        if (!self::validPath($path)) {
            return null;
        }
        $root = realpath($this->dir);
        $file = realpath($this->dir . '/' . $path);
        if ($root === false || $file === false || !str_starts_with($file, $root . DIRECTORY_SEPARATOR) || !is_file($file)) {
            return null;
        }

        return $file;
    }

    /** Hash over names, sizes and change times of all media files: every upload gives new addresses. */
    public function version(): string
    {
        if ($this->version !== null) {
            return $this->version;
        }
        $entries = [];
        if (is_dir($this->dir)) {
            $iterator = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($this->dir, \FilesystemIterator::SKIP_DOTS));
            foreach ($iterator as $file) {
                if ($file instanceof \SplFileInfo && $file->isFile()) {
                    $entries[] = substr($file->getPathname(), strlen($this->dir)) . ':' . $file->getSize() . ':' . $file->getMTime();
                }
            }
        }
        sort($entries);

        return $this->version = substr(hash('xxh3', implode("\n", $entries)), 0, 12);
    }

    /**
     * Answers /m/<version>/<path>. Anything that is not a same-origin image or fetch request of a page of this
     * site gets a plain 404, so the address reveals nothing.
     */
    public function serve(Request $request, Config $config): Response
    {
        if ($request->method !== 'GET' && $request->method !== 'HEAD') {
            return self::notFound();
        }
        if (preg_match('#^/m/' . Assets::VERSION_PATTERN . '/(.+)$#D', $request->path, $m) !== 1) {
            return self::notFound();
        }
        $extension = strtolower(pathinfo($m[1], PATHINFO_EXTENSION));
        $file = isset(self::TYPES[$extension]) ? $this->file($m[1]) : null;
        if ($file === null || !self::fromOwnPage($request, $config, self::DESTINATIONS[$extension])) {
            return self::notFound();
        }
        $body = file_get_contents($file);
        if ($body === false) {
            return self::notFound();
        }

        return (new Response($body))
            ->withHeader('Content-Type', self::TYPES[$extension])
            ->withHeader('X-Content-Type-Options', 'nosniff')
            // Other sites may not embed the files; browsers enforce this even for <img>.
            ->withHeader('Cross-Origin-Resource-Policy', 'same-origin')
            ->withHeader('Content-Security-Policy', "default-src 'none'; sandbox")
            // The address changes with every upload; only the visitor's own browser keeps a copy.
            ->withHeader('Cache-Control', 'private, max-age=31536000, immutable')
            ->withHeader('Vary', 'Sec-Fetch-Site, Sec-Fetch-Dest, Referer')
            ->withHeader('X-Robots-Tag', 'noindex, noimageindex, nofollow')
            ->withHeader('Content-Disposition', 'inline')
            ->withHeader('Referrer-Policy', 'same-origin');
    }

    /**
     * Fetch metadata (all current browsers): same origin and the expected destination. Without it (old
     * browsers) a same-origin Referer is required. Tools can fake both; this keeps casual copying out.
     *
     * @param list<string> $destinations
     */
    private static function fromOwnPage(Request $request, Config $config, array $destinations): bool
    {
        $site = $request->header('sec-fetch-site');
        if ($site !== null) {
            return $site === 'same-origin'
                && $request->header('sec-fetch-mode') !== 'navigate'
                && in_array($request->header('sec-fetch-dest'), $destinations, true);
        }
        $referer = $request->header('referer');
        if ($referer === null) {
            return false;
        }
        $parts = parse_url($referer);
        if (!is_array($parts) || !isset($parts['scheme'], $parts['host'])) {
            return false;
        }
        $origin = strtolower($parts['scheme'] . '://' . $parts['host'] . (isset($parts['port']) ? ':' . $parts['port'] : ''));

        return $origin === strtolower($config->origin());
    }

    private static function validPath(string $path): bool
    {
        return preg_match('#^[a-z0-9][a-z0-9/._-]*$#D', $path) === 1 && !str_contains($path, '..') && !str_contains($path, '//');
    }

    private static function notFound(): Response
    {
        return Response::text("Not found\n", 404)
            ->withHeader('X-Content-Type-Options', 'nosniff')
            ->withHeader('Cache-Control', 'no-store')
            ->withHeader('X-Robots-Tag', 'noindex, nofollow');
    }
}
