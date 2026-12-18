<?php

declare(strict_types=1);

namespace Nyron\Core;

use ErrorException;

/**
 * Process-wide hardening that works on KeyHelp too (ini_set stays allowed; .htaccess php_value does not).
 */
final class Runtime
{
    public static function harden(Config $config): void
    {
        $logs = $config->storagePath() . '/logs';
        ini_set('display_errors', '0');
        ini_set('display_startup_errors', '0');
        ini_set('log_errors', '1');
        ini_set('error_log', $logs . '/php-error.log');
        ini_set('zend.exception_ignore_args', '1');
        error_reporting(E_ALL);
        header_remove('X-Powered-By');
        date_default_timezone_set('UTC');
        if (function_exists('mb_internal_encoding')) {
            mb_internal_encoding('UTF-8');
        }

        // Warnings and notices are bugs: turn them into exceptions so the request fails closed.
        set_error_handler(static function (int $severity, string $message, string $file, int $line): bool {
            if (($severity & (E_DEPRECATED | E_USER_DEPRECATED)) !== 0) {
                return false;
            }
            if ((error_reporting() & $severity) === 0) {
                return false;
            }
            throw new ErrorException($message, 0, $severity, $file, $line);
        });
    }
}
