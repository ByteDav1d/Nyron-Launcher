<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Result of routing: the route, the language of the matched address and its parameters.
 */
final class RouteMatch
{
    /**
     * @param array<string, string> $params
     */
    public function __construct(
        public readonly Route $route,
        public readonly string $locale,
        public readonly array $params,
    ) {
    }
}
