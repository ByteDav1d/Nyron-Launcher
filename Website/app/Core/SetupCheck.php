<?php

declare(strict_types=1);

namespace Nyron\Core;

/**
 * First-install check. Answers every request while config.local.php is missing or setup.enabled is true,
 * and names what is missing. It never shows passwords, paths, user names or driver messages.
 */
final class SetupCheck
{
    private const REQUIRED_EXTENSIONS = ['mbstring', 'sodium', 'openssl', 'fileinfo', 'json'];
    private const DISABLED_FUNCTIONS = [
        'exec', 'passthru', 'shell_exec', 'system', 'proc_open', 'popen', 'pcntl_exec', 'pcntl_fork',
        'posix_kill', 'posix_setuid', 'posix_setgid', 'dl',
    ];

    public function __construct(private readonly Config $config)
    {
    }

    public static function isActive(Config $config): bool
    {
        return !$config->hasLocalFile() || $config->bool('setup.enabled', true);
    }

    /**
     * @return list<array{label: string, status: 'ok'|'missing'|'warning', hint: string}>
     */
    public function results(bool $https): array
    {
        $r = [];
        $r[] = $this->line('PHP-Version 8.4 oder neuer', PHP_VERSION_ID >= 80400, 'Im KeyHelp-Panel für diese Domain PHP 8.5 wählen.');
        foreach (self::REQUIRED_EXTENSIONS as $ext) {
            $r[] = $this->line('Erweiterung ' . $ext, extension_loaded($ext), 'Den Hoster bitten, die Erweiterung ' . $ext . ' zu aktivieren.');
        }
        $r[] = $this->line('Erweiterung intl (Datumsformat)', extension_loaded('intl'), 'Ohne intl läuft ein eigener Formatierer. Aktivieren ist besser.', true);
        $r[] = $this->line('Erweiterung gd (Kopf-Avatare ab Phase W2)', extension_loaded('gd'), 'Den Hoster bitten, gd zu aktivieren.', true);
        $r[] = $this->line('Erweiterung curl (Anmeldung ab Phase W2)', extension_loaded('curl'), 'Den Hoster bitten, curl zu aktivieren.', true);
        $r[] = $this->line('config/config.local.php vorhanden', $this->config->hasLocalFile(), 'config.local.php.example kopieren, ausfüllen und als config.local.php hochladen.');
        $r[] = $this->line('app.url beginnt mit https://', str_starts_with($this->config->origin(), 'https://'), 'In config.local.php app.url auf https://nyronclient.com setzen.', $this->config->isDev());
        $r[] = $this->line('Verbindung über HTTPS', $https, 'SSL für die Domain im Panel aktivieren (Let\'s Encrypt).', $this->config->isDev());
        foreach (['logs', 'sessions', 'cache'] as $dir) {
            $r[] = $this->line('storage/' . $dir . ' beschreibbar', $this->writable($this->config->storagePath() . '/' . $dir), 'Ordner storage/' . $dir . ' anlegen und Schreibrecht für PHP geben (0700 oder 0750).');
        }
        $r[] = $this->line('display_errors aus', !$this->iniOn(get_cfg_var('display_errors')), 'Wird zur Laufzeit abgeschaltet. Im Panel trotzdem auf Off stellen lassen.', true);
        $r[] = $this->line('allow_url_include aus', !$this->iniOn(ini_get('allow_url_include')), 'Den Hoster bitten, allow_url_include auf Off zu stellen.');
        $disabled = array_map('trim', explode(',', (string) ini_get('disable_functions')));
        $missing = array_values(array_diff(self::DISABLED_FUNCTIONS, $disabled));
        $r[] = $this->line('disable_functions vollständig', $missing === [], 'Den Hoster bitten, diese Funktionen zu sperren: ' . implode(', ', $missing) . '.', true);
        $r[] = $this->line('Schriften vorhanden', is_file($this->config->publicPath() . '/assets/fonts/silkscreen-latin-700-normal.woff2'), 'Ordner public/assets/fonts vollständig hochladen.');
        $r[] = $this->line('Icon-Sprite vorhanden', is_file($this->config->publicPath() . '/assets/icons.svg'), 'Datei public/assets/icons.svg hochladen.');

        return $r;
    }

    public function response(Request $request): Response
    {
        $csp = new Csp();
        $rows = '';
        foreach ($this->results($request->https) as $row) {
            $label = match ($row['status']) {
                'ok' => 'OK',
                'warning' => 'Hinweis',
                default => 'Fehlt',
            };
            $rows .= '<tr class="' . e($row['status']) . '"><td>' . e($row['label']) . '</td><td>' . e($label) . '</td><td>'
                . ($row['status'] === 'ok' ? '' : e($row['hint'])) . '</td></tr>';
        }
        $nonce = e($csp->nonce());
        $html = <<<HTML
            <!DOCTYPE html>
            <html lang="de">
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <meta name="robots" content="noindex, nofollow">
            <title>Setup-Prüfung | Nyron Client</title>
            <style nonce="{$nonce}">
            body{margin:0;padding:32px;background:#0b0910;color:#f4eefb;font:16px/1.6 Consolas,monospace}
            h1{font-size:20px;margin:0 0 8px}p{color:#bbadcf;max-width:72ch}
            table{border-collapse:collapse;margin-top:24px;width:100%;max-width:1100px}
            td{border-top:1px solid rgb(255 255 255 / .1);padding:8px 12px;vertical-align:top}
            tr.ok td:nth-child(2){color:#4ade80}tr.missing td:nth-child(2){color:#f26363}tr.warning td:nth-child(2){color:#fbbf24}
            </style>
            </head>
            <body>
            <h1>Setup-Prüfung</h1>
            <p>Diese Seite erscheint, solange config/config.local.php fehlt oder setup.enabled auf true steht. Wenn alle Pflichtzeilen OK zeigen, in config.local.php 'setup' =&gt; ['enabled' =&gt; false] setzen.</p>
            <table><tbody>{$rows}</tbody></table>
            </body>
            </html>
            HTML;

        return SecurityHeaders::apply(Response::html($html, 503)->withHeader('Retry-After', '600'), $request, $this->config, $csp, true, true);
    }

    /**
     * @return array{label: string, status: 'ok'|'missing'|'warning', hint: string}
     */
    private function line(string $label, bool $ok, string $hint, bool $warnOnly = false): array
    {
        return ['label' => $label, 'status' => $ok ? 'ok' : ($warnOnly ? 'warning' : 'missing'), 'hint' => $hint];
    }

    private function writable(string $dir): bool
    {
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            return false;
        }

        return is_writable($dir);
    }

    private function iniOn(mixed $value): bool
    {
        return in_array(strtolower(trim((string) $value)), ['1', 'on', 'yes', 'true', 'stdout', 'stderr'], true);
    }
}
