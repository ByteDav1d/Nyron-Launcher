<?php

declare(strict_types=1);

/**
 * Escapes a value for HTML text and for attribute values in double quotes.
 */
function e(string|int|float|null $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE | ENT_HTML5, 'UTF-8');
}
