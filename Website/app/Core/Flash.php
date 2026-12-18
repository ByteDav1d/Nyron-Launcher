<?php

declare(strict_types=1);

namespace Nyron\Core;

use InvalidArgumentException;

/**
 * One-time messages across a redirect (Post/Redirect/Get). Stored as translation keys and
 * parameters, never as finished HTML; the next page renders them as toasts.
 */
final class Flash
{
    public const KINDS = ['success', 'info', 'warning', 'error'];
    private const SESSION_KEY = '_flash';
    /** Only the newest three are ever shown (PROMPT 8.4). */
    private const MAX = 3;

    public function __construct(private readonly Session $session)
    {
    }

    /**
     * @param array<string, string|int> $params
     */
    public function add(string $kind, string $titleKey, ?string $textKey = null, array $params = []): void
    {
        if (!in_array($kind, self::KINDS, true)) {
            throw new InvalidArgumentException('Unknown flash kind: ' . $kind);
        }
        $items = $this->session->get(self::SESSION_KEY, []);
        $items = is_array($items) ? $items : [];
        $items[] = ['kind' => $kind, 'title' => $titleKey, 'text' => $textKey, 'params' => $params];
        $this->session->set(self::SESSION_KEY, array_slice($items, -self::MAX));
    }

    /**
     * Returns and forgets the pending messages.
     *
     * @return list<array{kind: string, title: string, text: ?string, params: array<string, string|int>}>
     */
    public function pull(): array
    {
        if (!$this->session->isStarted() && !$this->session->hasCookie()) {
            return [];
        }
        $items = $this->session->get(self::SESSION_KEY, []);
        $this->session->remove(self::SESSION_KEY);
        if (!is_array($items)) {
            return [];
        }

        $clean = [];
        foreach ($items as $item) {
            if (!is_array($item) || !in_array($item['kind'] ?? null, self::KINDS, true) || !is_string($item['title'] ?? null)) {
                continue;
            }
            $text = $item['text'] ?? null;
            $params = is_array($item['params'] ?? null) ? $item['params'] : [];
            $clean[] = [
                'kind' => $item['kind'],
                'title' => $item['title'],
                'text' => is_string($text) ? $text : null,
                'params' => array_filter($params, static fn (mixed $v): bool => is_string($v) || is_int($v)),
            ];
        }

        return array_slice($clean, -self::MAX);
    }
}
