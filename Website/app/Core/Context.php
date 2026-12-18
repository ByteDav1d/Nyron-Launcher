<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Everything a controller action may use for one request.
 */
final class Context
{
    public function __construct(
        public readonly Config $config,
        public readonly Request $request,
        public readonly RouteMatch $match,
        public readonly Router $router,
        public readonly View $view,
        public readonly Session $session,
        public readonly Csrf $csrf,
        public readonly Flash $flash,
        public readonly Csp $csp,
        public readonly Logger $logger,
    ) {
    }

    public function locale(): string
    {
        return $this->match->locale;
    }
}
