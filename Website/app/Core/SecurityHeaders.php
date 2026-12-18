<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Headers on every response: HTML pages, error pages, the setup check and redirects.
 */
final class SecurityHeaders
{
    public static function apply(
        Response $response,
        Request $request,
        Config $config,
        Csp $csp,
        bool $private = false,
        bool $noindex = false,
    ): Response {
        $response
            ->withHeader('Content-Security-Policy', $csp->header($request->https))
            ->withHeader('X-Content-Type-Options', 'nosniff')
            ->withHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->withHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()')
            ->withHeader('Cross-Origin-Opener-Policy', 'same-origin')
            ->withHeader('Cross-Origin-Resource-Policy', 'same-site')
            ->withHeader('X-Frame-Options', 'DENY');

        if ($request->https && $config->bool('security.hsts', true)) {
            $response->withHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
        }
        if (!$request->isSafeMethod()) {
            $response->withHeader('Vary', 'Sec-Fetch-Site, Origin');
        }
        if (!$response->hasHeader('Cache-Control')) {
            $response->withHeader('Cache-Control', $private ? 'no-store' : 'no-cache');
        }
        if ($noindex) {
            $response->withHeader('X-Robots-Tag', 'noindex, nofollow');
        }

        return $response;
    }
}
