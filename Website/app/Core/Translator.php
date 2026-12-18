<?php

declare(strict_types=1);

namespace Nyron\Core;

use InvalidArgumentException;
use RuntimeException;

/**
 * Interface texts from lang/<locale>.php. Placeholders are named ({name}); escaping happens in the view.
 */
final class Translator
{
    /** @var array<string, string> */
    private readonly array $messages;

    public function __construct(
        public readonly string $locale,
        string $langDir,
        private readonly bool $strict,
    ) {
        if (!in_array($locale, Router::LOCALES, true)) {
            throw new InvalidArgumentException('Unsupported locale: ' . $locale);
        }
        // The locale comes from the allowlist above, so the file name is fixed.
        $messages = require $langDir . '/' . $locale . '.php';
        if (!is_array($messages)) {
            throw new RuntimeException('Language file does not return an array: ' . $locale);
        }
        $this->messages = $messages;
    }

    /**
     * @param array<string, string|int> $params
     */
    public function get(string $key, array $params = []): string
    {
        $message = $this->messages[$key] ?? null;
        if (!is_string($message)) {
            if ($this->strict) {
                throw new RuntimeException('Missing translation: ' . $key);
            }

            return $key;
        }
        if ($params === []) {
            return $message;
        }
        $replace = [];
        foreach ($params as $name => $value) {
            $replace['{' . $name . '}'] = (string) $value;
        }

        return strtr($message, $replace);
    }

    public function has(string $key): bool
    {
        return isset($this->messages[$key]);
    }
}
