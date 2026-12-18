<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Turns a request into a response: address normalisation, routing, request checks, CSRF,
 * the controller call and the security headers.
 */
final class Kernel
{
    /** Largest accepted form body (no uploads on this site). */
    private const MAX_BODY_BYTES = 65536;

    public function __construct(
        private readonly Config $config,
        private readonly Logger $logger,
    ) {
    }

    public function handle(Request $request): Response
    {
        $normalised = $this->normalise($request);
        if ($normalised !== null) {
            return $normalised;
        }

        if ($this->config->bool('app.maintenance')) {
            return $this->error($request, 503);
        }

        $root = $this->config->root();
        $router = new Router(Paths::load($root), Paths::routes($root, $this->config->isDev()));
        $match = $router->match($request->method, $request->path);

        if ($match === null) {
            return $this->error($request, 404);
        }
        if (is_array($match)) {
            return $this->error($request, 405)->withHeader('Allow', implode(', ', $match));
        }

        if (!$request->isSafeMethod()) {
            $rejected = $this->checkBody($request);
            if ($rejected !== null) {
                return $rejected;
            }
        }

        $context = $this->context($request, $match, $router);
        if (!$request->isSafeMethod() && !$context->csrf->isValid($request)) {
            $this->logger->security('csrf_rejected', [
                'route' => $match->route->name,
                'fetch_site' => $request->header('sec-fetch-site'),
            ]);

            return $this->error($request, 419);
        }

        [$class, $method] = $match->route->handler;
        $controller = new $class($context);
        $response = $controller->{$method}($request);
        if (!$response instanceof Response) {
            throw new \LogicException('Controller did not return a Response: ' . $match->route->name);
        }
        // Error pages rendered by a controller (unknown version, unknown article) carry their own headers and nonce.
        if ($response->hasHeader('Content-Security-Policy')) {
            return $response;
        }

        return SecurityHeaders::apply(
            $response,
            $request,
            $this->config,
            $context->csp,
            (bool) $match->route->option('private', false) || $context->session->isStarted(),
            (bool) $match->route->option('noindex', false),
        );
    }

    /**
     * Redirects for non-canonical addresses, or a 404 for addresses that are never valid.
     */
    private function normalise(Request $request): ?Response
    {
        $path = $request->path;

        if (str_contains($path, '//') || str_contains($path, '\\') || preg_match('/[\x00-\x1F\x7F]/', $path) === 1) {
            return $this->error($request, 404);
        }

        $target = null;
        if ($path !== '/' && str_ends_with($path, '/')) {
            $target = rtrim($path, '/');
        }
        $candidate = $target ?? $path;
        if ($candidate === '/de' || str_starts_with($candidate, '/de/')) {
            $target = substr($candidate, 3);
        }
        if ($target === null) {
            return null;
        }
        if ($target === '' || $target[0] !== '/') {
            $target = '/' . $target;
        }
        if ($request->queryString !== '') {
            $target .= '?' . $request->queryString;
        }
        // Only same-site paths with exactly one leading slash reach this point.
        $csp = new Csp();

        return SecurityHeaders::apply(Response::redirect($target, 301), $request, $this->config, $csp);
    }

    private function checkBody(Request $request): ?Response
    {
        if ($request->contentLength > self::MAX_BODY_BYTES) {
            return $this->error($request, 413);
        }
        $type = strtolower(trim(explode(';', (string) $request->header('content-type'))[0]));
        if ($type !== 'application/x-www-form-urlencoded') {
            return $this->error($request, 415);
        }

        return null;
    }

    private function context(Request $request, RouteMatch $match, Router $router): Context
    {
        $root = $this->config->root();
        $session = new Session($this->config->storagePath() . '/sessions', $request->cookies);
        $csrf = new Csrf($session, $this->config->origin());
        $flash = new Flash($session);
        $csp = new Csp();
        $view = new View(
            $root . '/app/Views',
            $this->config,
            new Translator($match->locale, $root . '/lang', $this->config->isDev()),
            $router,
            new Assets($this->config->publicPath()),
            $csp,
            $csrf,
            $flash,
            $match->route->name,
            $match->params,
        );

        return new Context($this->config, $request, $match, $router, $view, $session, $csrf, $flash, $csp, $this->logger);
    }

    private function error(Request $request, int $status): Response
    {
        return ErrorPage::render($this->config, $this->logger, $request, $status);
    }
}
