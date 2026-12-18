<?php

declare(strict_types=1);

namespace Nyron\Core;

use RuntimeException;

/**
 * Read-only configuration: config/config.php merged with config/config.local.php.
 */
final class Config
{
    /**
     * @param array<string, mixed> $values
     */
    private function __construct(
        private readonly array $values,
        private readonly bool $hasLocalFile,
        private readonly string $root,
    ) {
    }

    public static function load(string $root): self
    {
        $defaults = self::readFile($root . '/config/config.php');
        $localFile = $root . '/config/config.local.php';
        $hasLocal = is_file($localFile);
        $local = $hasLocal ? self::readFile($localFile) : [];

        return new self(array_replace_recursive($defaults, $local), $hasLocal, $root);
    }

    /**
     * @param array<string, mixed> $values
     */
    public static function fromArray(array $values, string $root, bool $hasLocalFile = true): self
    {
        return new self($values, $hasLocalFile, $root);
    }

    public function get(string $key, mixed $default = null): mixed
    {
        $node = $this->values;
        foreach (explode('.', $key) as $part) {
            if (!is_array($node) || !array_key_exists($part, $node)) {
                return $default;
            }
            $node = $node[$part];
        }

        return $node;
    }

    public function string(string $key, string $default = ''): string
    {
        $value = $this->get($key, $default);

        return is_string($value) ? $value : $default;
    }

    public function bool(string $key, bool $default = false): bool
    {
        $value = $this->get($key, $default);

        return is_bool($value) ? $value : $default;
    }

    public function hasLocalFile(): bool
    {
        return $this->hasLocalFile;
    }

    public function isDev(): bool
    {
        return $this->string('app.env') === 'dev';
    }

    public function root(): string
    {
        return $this->root;
    }

    public function storagePath(): string
    {
        $configured = $this->get('paths.storage');

        return is_string($configured) && $configured !== '' ? rtrim($configured, '/\\') : $this->root . '/storage';
    }

    public function publicPath(): string
    {
        return $this->root . '/public';
    }

    /**
     * Canonical origin, e.g. https://nyronclient.com (no trailing slash).
     */
    public function origin(): string
    {
        return rtrim($this->string('app.url', 'https://nyronclient.com'), '/');
    }

    /**
     * @return array<string, mixed>
     */
    private static function readFile(string $file): array
    {
        // Fixed paths inside the project; no request data reaches this include.
        $data = require $file;
        if (!is_array($data)) {
            throw new RuntimeException('Configuration file does not return an array: ' . basename($file));
        }

        return $data;
    }
}
