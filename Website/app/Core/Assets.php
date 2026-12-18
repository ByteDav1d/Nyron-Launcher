<?php

declare(strict_types=1);

namespace Nyron\Core;

use FilesystemIterator;
use InvalidArgumentException;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;

/**
 * Versioned asset addresses: /assets/<version>/<path>. The version is a hash over names, sizes and
 * modification times of all files under public/assets, so every upload changes it and caches can keep
 * files for a year (.htaccess strips the segment again).
 */
final class Assets
{
    public const VERSION_PATTERN = '[0-9a-f]{12}';

    private ?string $version = null;

    public function __construct(private readonly string $publicDir)
    {
    }

    public function url(string $path): string
    {
        if (preg_match('#^[a-z0-9][a-z0-9/._-]*$#D', $path) !== 1 || str_contains($path, '..')) {
            throw new InvalidArgumentException('Invalid asset path: ' . $path);
        }

        return '/assets/' . $this->version() . '/' . $path;
    }

    public function exists(string $path): bool
    {
        return preg_match('#^[a-z0-9][a-z0-9/._-]*$#D', $path) === 1
            && !str_contains($path, '..')
            && is_file($this->publicDir . '/assets/' . $path);
    }

    public function version(): string
    {
        if ($this->version !== null) {
            return $this->version;
        }
        $base = $this->publicDir . '/assets';
        $entries = [];
        if (is_dir($base)) {
            $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS));
            foreach ($iterator as $file) {
                if ($file instanceof \SplFileInfo && $file->isFile()) {
                    $entries[] = substr($file->getPathname(), strlen($base)) . ':' . $file->getSize() . ':' . $file->getMTime();
                }
            }
        }
        sort($entries);

        return $this->version = substr(hash('xxh3', implode("\n", $entries)), 0, 12);
    }
}
