<?php

declare(strict_types=1);

// Keep this file free of syntax newer than PHP 7, so the version gate below can still answer on old interpreters.
if (PHP_VERSION_ID < 80400) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    header('Cache-Control: no-store');
    echo "Setup-Pruefung: Diese Website braucht PHP 8.4 oder neuer.\n";
    echo "Bitte im KeyHelp-Panel fuer diese Domain PHP 8.5 auswaehlen.\n";
    exit;
}

define('NYRON_ROOT', dirname(__DIR__));

// PSR-4 autoloader for the Nyron\ namespace. Class names are validated before they become a path.
spl_autoload_register(static function (string $class): void {
    $prefix = 'Nyron\\';
    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    if (preg_match('/^[A-Z][A-Za-z0-9]*(\\\\[A-Z][A-Za-z0-9]*)*$/', $relative) !== 1) {
        return;
    }
    $file = __DIR__ . '/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require $file;
    }
});

require __DIR__ . '/helpers.php';

Nyron\Core\App::run();
