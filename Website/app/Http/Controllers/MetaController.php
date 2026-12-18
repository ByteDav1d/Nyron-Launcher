<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use DateTimeImmutable;
use DateTimeZone;
use Nyron\Core\Request;
use Nyron\Core\Response;
use Nyron\Core\Router;

/**
 * Files for machines (PROMPT 24.8, 16.6): robots.txt, sitemap.xml and security.txt.
 */
final class MetaController extends Controller
{
    /** Pages with a fixed address in both languages, in sitemap order. */
    private const PAGES = ['home', 'download', 'changelog', 'help', 'contact', 'imprint', 'privacy', 'terms', 'licenses'];

    public function robots(Request $request): Response
    {
        $lines = ['User-agent: *'];
        foreach (['/konto', '/en/account', '/auth', '/dev', '/en/dev'] as $path) {
            $lines[] = 'Disallow: ' . $path;
        }
        $lines[] = '';
        $lines[] = 'Sitemap: ' . $this->view->absolute('/sitemap.xml');

        return Response::text(implode("\n", $lines) . "\n");
    }

    public function sitemap(Request $request): Response
    {
        $urls = [];
        foreach (self::PAGES as $name) {
            $urls[] = $this->pair($name, [], []);
        }
        foreach ($this->catalog()->all() as $release) {
            $urls[] = $this->pair('changelog.entry', ['version' => $release->version], ['version' => $release->version]);
        }
        $help = $this->help();
        foreach ($help->articles('de') as $doc) {
            $alt = $doc->get('alt');
            if ($alt !== '' && $help->article('en', $alt) !== null) {
                $urls[] = $this->pair('help.article', ['slug' => $doc->slug], ['slug' => $alt]);
            }
        }
        $de = $help->signinCodes('de');
        $en = $help->signinCodes('en');
        foreach ($de as $code => $entry) {
            $urls[] = $this->pair('help.signin', ['code' => $entry['slug']], ['code' => $en[$code]['slug']]);
        }

        $xml = '<?xml version="1.0" encoding="utf-8"?>' . "\n"
            . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";
        foreach ($urls as $pair) {
            foreach (Router::LOCALES as $locale) {
                $xml .= '  <url>' . "\n" . '    <loc>' . self::x($pair[$locale]) . '</loc>' . "\n";
                foreach (Router::LOCALES as $alternate) {
                    $xml .= '    <xhtml:link rel="alternate" hreflang="' . $alternate . '" href="' . self::x($pair[$alternate]) . '"/>' . "\n";
                }
                $xml .= '    <xhtml:link rel="alternate" hreflang="x-default" href="' . self::x($pair['de']) . '"/>' . "\n"
                    . '  </url>' . "\n";
            }
        }
        $xml .= '</urlset>' . "\n";

        return Response::text($xml, 200, 'application/xml; charset=utf-8');
    }

    /** RFC 9116. Only served once David has set security.contact; until then the address does not exist. */
    public function securityTxt(Request $request): Response
    {
        $contact = $this->ctx->config->get('security.contact');
        if (!is_string($contact) || preg_match('/^[^@\s]+@[a-z0-9.-]+\.[a-z]{2,}$/iD', $contact) !== 1) {
            return $this->notFound();
        }
        // A security.txt must name an expiry under one year ahead; it moves forward with every request.
        $expires = (new DateTimeImmutable('now', new DateTimeZone('UTC')))->modify('+180 days')->setTime(0, 0);
        $lines = [
            'Contact: mailto:' . $contact,
            'Expires: ' . $expires->format('Y-m-d\TH:i:s\Z'),
            'Preferred-Languages: de, en',
            'Canonical: ' . $this->view->absolute('/.well-known/security.txt'),
            'Policy: ' . $this->view->absolute($this->view->url('contact', [], 'de', $this->view->anchor('security'))),
        ];

        return Response::text(implode("\n", $lines) . "\n");
    }

    /**
     * @param array<string, string> $de
     * @param array<string, string> $en
     * @return array{de: string, en: string}
     */
    private function pair(string $name, array $de, array $en): array
    {
        return [
            'de' => $this->view->absolute($this->view->url($name, $de, 'de')),
            'en' => $this->view->absolute($this->view->url($name, $en, 'en')),
        ];
    }

    private static function x(string $text): string
    {
        return htmlspecialchars($text, ENT_XML1 | ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
