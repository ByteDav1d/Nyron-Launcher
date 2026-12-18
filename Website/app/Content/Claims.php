<?php

declare(strict_types=1);

namespace Nyron\Content;

use InvalidArgumentException;

/**
 * Statements the website makes about Nyron (PROMPT 22.4). Each one has a source in the launcher repository and a
 * release status. Only approved statements are shown, unless content.show_drafts is on (local development).
 */
final class Claims
{
    /**
     * @param array<string, array{de: string, en: string, source: string, status: string, approved_at: ?string}> $claims
     */
    public function __construct(
        private readonly array $claims,
        private readonly bool $showDrafts,
    ) {
    }

    public static function load(string $root, bool $showDrafts): self
    {
        $claims = require $root . '/content/claims.php';

        return new self(is_array($claims) ? $claims : [], $showDrafts);
    }

    public function has(string $key): bool
    {
        $claim = $this->claims[$key] ?? null;

        return $claim !== null && ($this->showDrafts || $claim['status'] === 'approved');
    }

    public function isDraft(string $key): bool
    {
        return ($this->claims[$key]['status'] ?? 'draft') !== 'approved';
    }

    public function text(string $key, string $locale): string
    {
        $claim = $this->claims[$key] ?? null;
        if ($claim === null) {
            throw new InvalidArgumentException('Unknown claim: ' . $key);
        }

        return $claim[$locale] ?? $claim['de'];
    }

    /**
     * Visible texts of several claims, in the given order.
     *
     * @param list<string> $keys
     * @return list<array{key: string, text: string, draft: bool}>
     */
    public function visible(array $keys, string $locale): array
    {
        $out = [];
        foreach ($keys as $key) {
            if ($this->has($key)) {
                $out[] = ['key' => $key, 'text' => $this->text($key, $locale), 'draft' => $this->isDraft($key)];
            }
        }

        return $out;
    }

    /**
     * @return array<string, array{de: string, en: string, source: string, status: string, approved_at: ?string}>
     */
    public function all(): array
    {
        return $this->claims;
    }
}
