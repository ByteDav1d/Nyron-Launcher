<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Static files for the PHP built-in test server (`php -S`), which ignores .htaccess.
 * Mirrors the rewrite in public/.htaccess that removes the version segment from asset addresses.
 * Never used on Apache.
 */
final class DevServer
{
    private const TYPES = [
        'css' => 'text/css; charset=utf-8',
        'js' => 'text/javascript; charset=utf-8',
        'svg' => 'image/svg+xml',
        'png' => 'image/png',
        'webp' => 'image/webp',
        'ico' => 'image/x-icon',
        'woff2' => 'font/woff2',
        'txt' => 'text/plain; charset=utf-8',
        'xml' => 'application/xml; charset=utf-8',
        'json' => 'application/json',
    ];

    public static function serve(string $publicDir, string $path): bool
    {
        if (preg_match('#^/assets/' . Assets::VERSION_PATTERN . '/(.+)$#D', $path, $m) === 1) {
            $relative = 'assets/' . $m[1];
        } elseif ($path !== '/') {
            $relative = ltrim($path, '/');
        } else {
            return false;
        }
        if (str_contains($relative, '..') || preg_match('#^[A-Za-z0-9/._-]+$#D', $relative) !== 1) {
            return false;
        }
        $extension = strtolower(pathinfo($relative, PATHINFO_EXTENSION));
        if (!isset(self::TYPES[$extension])) {
            return false;
        }
        $root = realpath($publicDir);
        $file = realpath($publicDir . '/' . $relative);
        if ($root === false || $file === false || !str_starts_with($file, $root . DIRECTORY_SEPARATOR) || !is_file($file)) {
            return false;
        }

        header('Content-Type: ' . self::TYPES[$extension]);
        header('X-Content-Type-Options: nosniff');
        header('Cache-Control: no-cache');
        readfile($file);

        return true;
    }
}
