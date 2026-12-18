<?php

declare(strict_types=1);

namespace Nyron\Core;

use Throwable;

/**
 * Entry point called by app/bootstrap.php.
 */
final class App
{
    public static function run(): void
    {
        $config = Config::load(NYRON_ROOT);
        Runtime::harden($config);
        $request = Request::fromGlobals();
        $logger = new Logger($config->storagePath() . '/logs', bin2hex(random_bytes(8)));

        // Local development only: the PHP test server has no .htaccess, so assets are served here.
        if (PHP_SAPI === 'cli-server' && DevServer::serve($config->publicPath(), $request->path)) {
            return;
        }

        try {
            if (Media::isMediaPath($request->path)) {
                // Protected pictures and animations; also during maintenance, whose page shows one.
                $response = Media::forConfig($config)->serve($request, $config);
            } else {
                $response = SetupCheck::isActive($config)
                    ? (new SetupCheck($config))->response($request)
                    : (new Kernel($config, $logger))->handle($request);
            }
        } catch (Throwable $e) {
            $response = ErrorPage::serverError($config, $logger, $request, $e);
        }

        $response->send($request->method !== 'HEAD');
    }
}
