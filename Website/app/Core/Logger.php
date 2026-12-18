<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * JSON lines in storage/logs/<channel>-<date>.log. Never logs secrets: context keys that look like
 * credentials are dropped before writing.
 */
final class Logger
{
    public const RETENTION_DAYS = 14;

    private const SECRET_KEYS = '/(token|secret|password|passwd|cookie|session|authorization|code_verifier|csrf)/i';

    public function __construct(
        private readonly string $dir,
        private readonly string $requestId,
    ) {
    }

    public function requestId(): string
    {
        return $this->requestId;
    }

    /**
     * @param array<string, mixed> $context
     */
    public function error(string $message, array $context = []): void
    {
        $this->write('app', 'error', $message, $context);
    }

    /**
     * @param array<string, mixed> $context
     */
    public function warning(string $message, array $context = []): void
    {
        $this->write('app', 'warning', $message, $context);
    }

    /**
     * @param array<string, mixed> $context
     */
    public function security(string $event, array $context = []): void
    {
        $this->write('security', 'notice', $event, $context);
    }

    /**
     * @param array<string, mixed> $context
     */
    private function write(string $channel, string $level, string $message, array $context): void
    {
        if (!is_dir($this->dir) && !mkdir($this->dir, 0700, true) && !is_dir($this->dir)) {
            error_log('Nyron log folder is not writable');

            return;
        }
        $line = json_encode([
            'time' => gmdate('Y-m-d\TH:i:s\Z'),
            'level' => $level,
            'request_id' => $this->requestId,
            'message' => $message,
            'context' => $this->clean($context),
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE | JSON_PARTIAL_OUTPUT_ON_ERROR);

        if (random_int(1, 100) === 1) {
            $this->prune();
        }
        $file = $this->dir . '/' . $channel . '-' . gmdate('Y-m-d') . '.log';
        if (file_put_contents($file, $line . "\n", FILE_APPEND | LOCK_EX) === false) {
            error_log('Nyron log write failed');
        }
    }

    /** Log files are kept for RETENTION_DAYS days (privacy policy, section "Protokolle der Website"). */
    private function prune(): void
    {
        $limit = time() - self::RETENTION_DAYS * 86400;
        foreach (glob($this->dir . '/*.log') ?: [] as $file) {
            $mtime = filemtime($file);
            if ($mtime !== false && $mtime < $limit && is_file($file)) {
                unlink($file);
            }
        }
    }

    /**
     * @param array<string, mixed> $context
     * @return array<string, mixed>
     */
    private function clean(array $context): array
    {
        $clean = [];
        foreach ($context as $key => $value) {
            if (preg_match(self::SECRET_KEYS, (string) $key) === 1) {
                continue;
            }
            $clean[$key] = is_array($value) ? $this->clean($value) : (is_scalar($value) || $value === null ? $value : get_debug_type($value));
        }

        return $clean;
    }
}
