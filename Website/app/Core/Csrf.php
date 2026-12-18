<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Two independent checks for every state change from a browser:
 * Fetch Metadata / Origin must say "same origin", and the synchronizer token must match.
 */
final class Csrf
{
    public const FIELD = '_csrf';
    private const SESSION_KEY = '_csrf_token';

    public function __construct(
        private readonly Session $session,
        private readonly string $ownOrigin,
    ) {
    }

    public function token(): string
    {
        $token = $this->session->get(self::SESSION_KEY);
        if (!is_string($token) || strlen($token) !== 64) {
            $token = bin2hex(random_bytes(32));
            $this->session->set(self::SESSION_KEY, $token);
        }

        return $token;
    }

    public function isValid(Request $request): bool
    {
        if ($this->isCrossSite($request)) {
            return false;
        }
        if (!$this->session->hasCookie()) {
            return false;
        }
        $expected = $this->session->get(self::SESSION_KEY);
        $given = $request->postString(self::FIELD);

        return is_string($expected) && strlen($expected) === 64 && hash_equals($expected, $given);
    }

    public function isCrossSite(Request $request): bool
    {
        $site = $request->header('sec-fetch-site');
        if ($site !== null) {
            // "same-site" counts as foreign: another subdomain is not this origin.
            return !in_array($site, ['same-origin', 'none'], true);
        }
        $origin = $request->header('origin');
        if ($origin !== null) {
            return $origin !== $this->ownOrigin;
        }

        // Neither header on a state change: refuse.
        return true;
    }
}
