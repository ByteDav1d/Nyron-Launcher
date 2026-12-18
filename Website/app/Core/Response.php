<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * HTTP response under construction. Security headers are added by the kernel before sending.
 */
final class Response
{
    /** @var array<string, string> */
    private array $headers = [];

    public function __construct(
        private string $body = '',
        private int $status = 200,
    ) {
    }

    public static function html(string $body, int $status = 200): self
    {
        return (new self($body, $status))->withHeader('Content-Type', 'text/html; charset=utf-8');
    }

    public static function text(string $body, int $status = 200, string $contentType = 'text/plain; charset=utf-8'): self
    {
        return (new self($body, $status))->withHeader('Content-Type', $contentType);
    }

    /**
     * Redirect to an internal path or to the configured origin. Never call this with a URL from request data.
     */
    public static function redirect(string $location, int $status = 303): self
    {
        return (new self('', $status))->withHeader('Location', $location);
    }

    public function withHeader(string $name, string $value): self
    {
        if (preg_match('/[\r\n]/', $name . $value) === 1) {
            throw new \InvalidArgumentException('Header values must not contain line breaks.');
        }
        $this->headers[$name] = $value;

        return $this;
    }

    public function hasHeader(string $name): bool
    {
        foreach (array_keys($this->headers) as $key) {
            if (strcasecmp($key, $name) === 0) {
                return true;
            }
        }

        return false;
    }

    public function header(string $name): ?string
    {
        foreach ($this->headers as $key => $value) {
            if (strcasecmp($key, $name) === 0) {
                return $value;
            }
        }

        return null;
    }

    public function status(): int
    {
        return $this->status;
    }

    public function body(): string
    {
        return $this->body;
    }

    public function isHtml(): bool
    {
        return str_starts_with((string) $this->header('Content-Type'), 'text/html');
    }

    public function send(bool $withBody = true): void
    {
        if (!headers_sent()) {
            http_response_code($this->status);
            foreach ($this->headers as $name => $value) {
                header($name . ': ' . $value);
            }
        }
        if ($withBody) {
            echo $this->body;
        }
    }
}
