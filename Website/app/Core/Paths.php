<?php

declare(strict_types=1);

namespace Nyron\Core;

use RuntimeException;

/**
 * Loads the address table (app/Http/paths.php) and the routes of the current phase (app/Http/routes.php).
 */
final class Paths
{
    /**
     * @return array<string, array<string, string>>
     */
    public static function load(string $root): array
    {
        $paths = require $root . '/app/Http/paths.php';
        if (!is_array($paths)) {
            throw new RuntimeException('app/Http/paths.php must return an array.');
        }

        return $paths;
    }

    /**
     * @return list<Route>
     */
    public static function routes(string $root, bool $includeDev): array
    {
        $routes = require $root . '/app/Http/routes.php';
        if (!is_array($routes)) {
            throw new RuntimeException('app/Http/routes.php must return an array.');
        }
        $result = [];
        foreach ($routes as $route) {
            if (!$route instanceof Route) {
                throw new RuntimeException('Every entry in routes.php must be a Route.');
            }
            if ($route->devOnly && !$includeDev) {
                continue;
            }
            $result[] = $route;
        }

        return $result;
    }
}
