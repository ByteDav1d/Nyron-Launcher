<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * One registered route: which methods it accepts and which controller action answers.
 */
final class Route
{
    /**
     * @param list<string>              $methods
     * @param array{0: class-string, 1: string} $handler
     * @param array<string, mixed>      $options  noindex, private, form_action, section
     */
    public function __construct(
        public readonly string $name,
        public readonly array $methods,
        public readonly array $handler,
        public readonly bool $devOnly = false,
        public readonly array $options = [],
    ) {
    }

    public function allows(string $method): bool
    {
        return in_array($method, $this->methods, true);
    }

    public function option(string $key, mixed $default = null): mixed
    {
        return $this->options[$key] ?? $default;
    }
}
