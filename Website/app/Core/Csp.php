<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Content Security Policy with a fresh nonce per response.
 */
final class Csp
{
    private readonly string $nonce;

    /** @var list<string> */
    private array $formActionExtra = [];

    public function __construct()
    {
        $this->nonce = base64_encode(random_bytes(16));
    }

    public function nonce(): string
    {
        return $this->nonce;
    }

    /**
     * Adds an origin to form-action for the current route only (OAuth targets, PROMPT 19.5).
     */
    public function allowFormAction(string $origin): void
    {
        if (preg_match('#^https://[a-z0-9.-]+$#D', $origin) !== 1) {
            throw new \InvalidArgumentException('form-action origin must be an https origin.');
        }
        $this->formActionExtra[] = $origin;
    }

    public function header(bool $upgradeInsecure): string
    {
        $formAction = trim("'self' " . implode(' ', array_unique($this->formActionExtra)));
        $directives = [
            "default-src 'self'",
            "script-src 'nonce-" . $this->nonce . "' 'strict-dynamic'",
            "style-src 'self' 'nonce-" . $this->nonce . "'",
            "img-src 'self' data:",
            "font-src 'self'",
            "connect-src 'self'",
            "object-src 'none'",
            "base-uri 'none'",
            "frame-ancestors 'none'",
            'form-action ' . $formAction,
        ];
        if ($upgradeInsecure) {
            $directives[] = 'upgrade-insecure-requests';
        }

        return implode('; ', $directives);
    }
}
