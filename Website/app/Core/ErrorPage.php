<?php

declare(strict_types=1);

namespace Nyron\Core;

use Throwable;

/**
 * Error pages in the site's look. They need no database and no session, so they also work when
 * those fail. Technical details go to the log; visitors see a reference ID.
 */
final class ErrorPage
{
    /** Status => translation key prefix. */
    private const KEYS = [
        403 => 'error.403',
        404 => 'error.404',
        405 => 'error.405',
        413 => 'error.413',
        415 => 'error.415',
        419 => 'error.form',
        429 => 'error.429',
        500 => 'error.500',
        503 => 'error.503',
    ];

    /**
     * @param array<string, string|int> $params
     */
    public static function render(
        Config $config,
        Logger $logger,
        Request $request,
        int $status,
        array $params = [],
    ): Response {
        $locale = Router::localeOfPath($request->path);
        // "Form expired" is a 403 for clients but has its own text.
        $httpStatus = $status === 419 ? 403 : $status;
        $csp = new Csp();

        try {
            $view = self::view($config, $locale, $csp);
            $key = self::KEYS[$status] ?? 'error.500';
            $html = $view->page('errors/error', [
                'status' => $httpStatus,
                'title' => $view->t($key . '.title', $params),
                'text' => $view->t($key . '.text', $params),
                'reference' => $status === 500 ? $logger->requestId() : null,
                'suggestion' => $status === 404 ? self::suggestion($request->path, $locale) : null,
                'until' => $status === 503 ? self::maintenanceUntil($config, $locale) : null,
                'page_title' => $view->t($key . '.title', $params),
                'noindex' => true,
                'page_css' => 'error',
            ]);
            $response = Response::html($html, $httpStatus);
        } catch (Throwable $e) {
            $logger->error('Error page failed', ['exception' => get_class($e), 'message' => $e->getMessage()]);
            $response = Response::text(
                $locale === 'en'
                    ? 'Something went wrong. Reference: ' . $logger->requestId()
                    : 'Da ist etwas schiefgegangen. Referenz: ' . $logger->requestId(),
                $httpStatus,
            );
        }
        if ($status === 503) {
            $response->withHeader('Retry-After', '3600');
        }

        return SecurityHeaders::apply($response, $request, $config, $csp, true, true);
    }

    public static function serverError(Config $config, Logger $logger, Request $request, Throwable $e): Response
    {
        $logger->error('Unhandled exception', [
            'exception' => get_class($e),
            'message' => $e->getMessage(),
            'file' => basename($e->getFile()),
            'line' => $e->getLine(),
            'path' => $request->path,
        ]);

        return self::render($config, $logger, $request, 500);
    }

    /**
     * "Did you mean …?" for a mistyped address (PROMPT 17): the closest fixed page address in the same language.
     */
    private static function suggestion(string $path, string $locale): ?string
    {
        if (strlen($path) > 120) {
            return null;
        }
        $best = null;
        $bestDistance = PHP_INT_MAX;
        $root = dirname(__DIR__, 2);
        foreach (Paths::load($root) as $name => $byLocale) {
            $candidate = $byLocale[$locale] ?? null;
            if (!is_string($candidate) || str_contains($candidate, '{') || str_starts_with($name, 'dev.') || str_contains($candidate, '.')) {
                continue;
            }
            $distance = levenshtein(strtolower($path), $candidate);
            if ($distance < $bestDistance) {
                $best = $candidate;
                $bestDistance = $distance;
            }
        }
        $limit = max(2, intdiv(strlen((string) $best), 4));

        return $best !== null && $bestDistance > 0 && $bestDistance <= $limit ? $best : null;
    }

    private static function maintenanceUntil(Config $config, string $locale): ?string
    {
        $until = $config->get('app.maintenance_until');
        if (!is_string($until) || $until === '') {
            return null;
        }
        try {
            $time = new \DateTimeImmutable($until);
        } catch (\Exception) {
            return null;
        }
        $local = $time->setTimezone(new \DateTimeZone('Europe/Berlin'));

        return Format::date($local, $locale) . ', ' . $local->format('H:i');
    }

    private static function view(Config $config, string $locale, Csp $csp): View
    {
        $root = $config->root();
        $router = new Router(Paths::load($root), []);

        return new View(
            $root . '/app/Views',
            $config,
            new Translator($locale, $root . '/lang', false),
            $router,
            new Assets($config->publicPath()),
            $csp,
            null,
            null,
            null,
            [],
        );
    }
}
