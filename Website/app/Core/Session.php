<?php

declare(strict_types=1);

namespace Nyron\Core;

use RuntimeException;

/**
 * Native PHP session behind a __Host- cookie, started only when a feature needs it
 * (a form token, a flash message). Visitors who only read pages get no cookie.
 */
final class Session
{
    public const COOKIE = '__Host-sid';

    /** Visitor sessions: 30 minutes idle, 8 hours absolute (skill, security 3). */
    private const IDLE_SECONDS = 1800;
    private const ABSOLUTE_SECONDS = 28800;

    private bool $started = false;

    public function __construct(
        private readonly string $savePath,
        private readonly array $cookies,
    ) {
    }

    public function hasCookie(): bool
    {
        $value = $this->cookies[self::COOKIE] ?? null;

        return is_string($value) && preg_match('/^[A-Za-z0-9,-]{22,256}$/', $value) === 1;
    }

    public function start(): void
    {
        if ($this->started) {
            return;
        }
        if (!is_dir($this->savePath) && !mkdir($this->savePath, 0700, true) && !is_dir($this->savePath)) {
            throw new RuntimeException('Session folder is not writable.');
        }

        session_name(self::COOKIE);
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'domain' => '',
            'secure' => true,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        ini_set('session.use_strict_mode', '1');
        ini_set('session.save_path', $this->savePath);
        // Our own save path is not cleaned by the system's session cron, so PHP's GC removes old files.
        ini_set('session.gc_probability', '1');
        ini_set('session.gc_divisor', '100');
        ini_set('session.gc_maxlifetime', (string) self::ABSOLUTE_SECONDS);
        if (!session_start()) {
            throw new RuntimeException('Session could not be started.');
        }
        $this->started = true;
        $this->enforceLifetime();
    }

    public function get(string $key, mixed $default = null): mixed
    {
        if (!$this->started && !$this->hasCookie()) {
            return $default;
        }
        $this->start();

        return $_SESSION[$key] ?? $default;
    }

    public function set(string $key, mixed $value): void
    {
        $this->start();
        $_SESSION[$key] = $value;
    }

    public function remove(string $key): void
    {
        if (!$this->started && !$this->hasCookie()) {
            return;
        }
        $this->start();
        unset($_SESSION[$key]);
    }

    public function regenerate(): void
    {
        $this->start();
        session_regenerate_id(true);
    }

    public function isStarted(): bool
    {
        return $this->started;
    }

    private function enforceLifetime(): void
    {
        $now = time();
        $created = $_SESSION['_created'] ?? null;
        $seen = $_SESSION['_seen'] ?? null;
        $expired = is_int($created) && is_int($seen)
            && ($now - $seen > self::IDLE_SECONDS || $now - $created > self::ABSOLUTE_SECONDS);

        if ($expired || !is_int($created)) {
            $_SESSION = [];
            session_regenerate_id(true);
            $_SESSION['_created'] = $now;
        }
        $_SESSION['_seen'] = $now;
    }
}
