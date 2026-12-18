<?php

declare(strict_types=1);

namespace Nyron\Core;

use DateTimeInterface;
use DateTimeZone;

/**
 * Dates, sizes and numbers written the way each language expects ("15. Januar 2027", "January 15, 2027",
 * "12,3 MB", "12.3 MB"). Works without the intl extension.
 */
final class Format
{
    private const MONTHS = [
        'de' => ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
        'en' => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    ];

    public static function date(DateTimeInterface $date, string $locale): string
    {
        $local = \DateTimeImmutable::createFromInterface($date)->setTimezone(new DateTimeZone('Europe/Berlin'));
        $month = self::MONTHS[$locale][(int) $local->format('n') - 1] ?? self::MONTHS['de'][(int) $local->format('n') - 1];

        return $locale === 'en'
            ? $month . ' ' . $local->format('j') . ', ' . $local->format('Y')
            : $local->format('j') . '. ' . $month . ' ' . $local->format('Y');
    }

    /** A date given as YYYY-MM-DD in a content header. Unknown formats come back unchanged. */
    public static function isoDate(string $value, string $locale): string
    {
        $date = \DateTimeImmutable::createFromFormat('!Y-m-d', $value, new DateTimeZone('Europe/Berlin'));

        return $date === false ? $value : self::date($date, $locale);
    }

    public static function megabytes(int $bytes, string $locale): string
    {
        return self::decimal($bytes / 1048576, 1, $locale) . ' MB';
    }

    public static function decimal(float $value, int $places, string $locale): string
    {
        return $locale === 'en'
            ? number_format($value, $places, '.', ',')
            : number_format($value, $places, ',', '.');
    }
}
