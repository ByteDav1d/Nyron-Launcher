<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * Sliding-window counter in storage/ratelimit. The key is stored only as a keyed hash, so the files hold no
 * IP addresses; each file holds the times of the attempts and is removed once they are older than the window.
 */
final class RateLimiter
{
    public function __construct(
        private readonly string $dir,
        private readonly string $secret,
    ) {
    }

    /**
     * Limiter in <storage>/ratelimit with a random key that is created once and never leaves the server.
     */
    public static function forStorage(string $storage): self
    {
        $dir = $storage . '/ratelimit';
        if (!is_dir($dir)) {
            mkdir($dir, 0700, true);
        }
        $keyFile = $dir . '/.key';
        $secret = is_file($keyFile) ? (string) file_get_contents($keyFile) : '';
        if (strlen($secret) !== 64) {
            $secret = bin2hex(random_bytes(32));
            file_put_contents($keyFile, $secret, LOCK_EX);
            chmod($keyFile, 0600);
        }

        return new self($dir, $secret);
    }

    /**
     * Counts one attempt. Returns 0 when it is allowed, otherwise the seconds until the next attempt is allowed.
     */
    public function hit(string $bucket, string $key, int $max, int $windowSeconds): int
    {
        if (!is_dir($this->dir) && !mkdir($this->dir, 0700, true) && !is_dir($this->dir)) {
            return 0;
        }
        $file = $this->dir . '/' . hash_hmac('sha256', $bucket . '|' . $key, $this->secret) . '.json';
        $handle = fopen($file, 'c+');
        if ($handle === false) {
            return 0;
        }
        try {
            flock($handle, LOCK_EX);
            $now = time();
            $raw = stream_get_contents($handle);
            $times = is_string($raw) && $raw !== '' ? json_decode($raw, true) : [];
            $times = array_values(array_filter(
                is_array($times) ? $times : [],
                static fn (mixed $t): bool => is_int($t) && $t > $now - $windowSeconds,
            ));
            if (count($times) >= $max) {
                return max(1, $times[0] + $windowSeconds - $now);
            }
            $times[] = $now;
            ftruncate($handle, 0);
            rewind($handle);
            fwrite($handle, (string) json_encode($times));

            return 0;
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
        }
    }

    /** Deletes counter files whose newest attempt is older than the given age (called now and then). */
    public function prune(int $maxAgeSeconds): void
    {
        foreach (glob($this->dir . '/*.json') ?: [] as $file) {
            $mtime = filemtime($file);
            if ($mtime !== false && $mtime < time() - $maxAgeSeconds && is_file($file)) {
                unlink($file);
            }
        }
    }
}
