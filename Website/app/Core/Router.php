<?php

declare(strict_types=1);

namespace Nyron\Core;

use InvalidArgumentException;

/**
 * Maps addresses to routes and builds addresses for both languages from one table of paths.
 */
final class Router
{
    public const LOCALES = ['de', 'en'];

    /** Allowed characters per path parameter. */
    private const PARAM_PATTERNS = [
        'version' => '[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.]+)?',
        'slug' => '[a-z0-9]+(?:-[a-z0-9]+)*',
        'code' => '[a-z0-9]+(?:-[a-z0-9]+)*',
        'date' => '[0-9]{4}-[0-9]{2}-[0-9]{2}',
    ];

    /**
     * @param array<string, array<string, string>> $paths  route name => [locale => path template]
     * @param list<Route>                          $routes registered routes of the current phase
     */
    public function __construct(
        private readonly array $paths,
        private readonly array $routes,
    ) {
    }

    /**
     * @return RouteMatch|list<string>|null  a match, the allowed methods (405) or null (404)
     */
    public function match(string $method, string $path): RouteMatch|array|null
    {
        $allowed = [];
        foreach ($this->routes as $route) {
            foreach ($this->paths[$route->name] ?? [] as $locale => $template) {
                $params = $this->matchTemplate($template, $path);
                if ($params === null) {
                    continue;
                }
                if ($route->allows($method)) {
                    return new RouteMatch($route, $locale, $params);
                }
                $allowed = array_merge($allowed, $route->methods);
            }
        }

        return $allowed === [] ? null : array_values(array_unique($allowed));
    }

    /**
     * Path for a named page in the given language.
     *
     * @param array<string, string> $params
     */
    public function path(string $name, string $locale, array $params = []): string
    {
        $template = $this->paths[$name][$locale] ?? null;
        if ($template === null) {
            throw new InvalidArgumentException('Unknown path name: ' . $name);
        }

        return (string) preg_replace_callback('/\{([a-z]+)\}/', static function (array $m) use ($params, $name): string {
            $key = $m[1];
            $value = $params[$key] ?? null;
            $pattern = self::PARAM_PATTERNS[$key] ?? null;
            if ($value === null || $pattern === null || preg_match('/^' . $pattern . '$/D', $value) !== 1) {
                throw new InvalidArgumentException('Missing or invalid parameter "' . $key . '" for ' . $name);
            }

            return rawurlencode($value);
        }, $template);
    }

    public function hasPath(string $name): bool
    {
        return isset($this->paths[$name]);
    }

    /**
     * @return array<string, array<string, string>>
     */
    public function paths(): array
    {
        return $this->paths;
    }

    /**
     * @return list<Route>
     */
    public function routes(): array
    {
        return $this->routes;
    }

    /**
     * Language of an address that did not match any route (for error pages).
     */
    public static function localeOfPath(string $path): string
    {
        return $path === '/en' || str_starts_with($path, '/en/') ? 'en' : 'de';
    }

    /**
     * @return array<string, string>|null
     */
    private function matchTemplate(string $template, string $path): ?array
    {
        $regex = '';
        $offset = 0;
        if (preg_match_all('/\{([a-z]+)\}/', $template, $found, PREG_OFFSET_CAPTURE) > 0) {
            foreach ($found[0] as $i => [$placeholder, $position]) {
                $key = $found[1][$i][0];
                $pattern = self::PARAM_PATTERNS[$key] ?? null;
                if ($pattern === null) {
                    throw new InvalidArgumentException('No pattern for parameter: ' . $key);
                }
                $regex .= preg_quote(substr($template, $offset, $position - $offset), '#');
                $regex .= '(?<' . $key . '>' . $pattern . ')';
                $offset = $position + strlen($placeholder);
            }
        }
        $regex .= preg_quote(substr($template, $offset), '#');

        if (preg_match('#^' . $regex . '$#D', $path, $m) !== 1) {
            return null;
        }
        $params = [];
        foreach ($m as $key => $value) {
            if (is_string($key)) {
                $params[$key] = $value;
            }
        }

        return $params;
    }
}
