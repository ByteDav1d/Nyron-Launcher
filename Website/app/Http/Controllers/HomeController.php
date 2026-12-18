<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use DateTimeImmutable;
use DateTimeZone;
use Nyron\Content\Markdown;
use Nyron\Core\Media;
use Nyron\Core\Request;
use Nyron\Core\Response;

/**
 * Home page (PROMPT 12). Everything it states about the launcher comes from content/claims.php.
 */
final class HomeController extends Controller
{
    /** Feature list in the order of PROMPT 12.3; each needs an approved claim. */
    private const FEATURES = ['accounts', 'profiles', 'content', 'java', 'model', 'look'];

    public function show(Request $request): Response
    {
        $locale = $this->locale();
        $claims = $this->claims();
        $latest = $this->catalog()->latestStable();

        $features = [];
        foreach (self::FEATURES as $key) {
            if ($claims->has('feature_' . $key)) {
                $features[] = [
                    'key' => $key,
                    'text' => $claims->text('feature_' . $key, $locale),
                    'draft' => $claims->isDraft('feature_' . $key),
                    'screenshot' => $this->screenshot($key),
                ];
            }
        }

        return $this->render('pages/home', [
            'page_title' => $this->view->t('home.meta_title'),
            'title_is_full' => true,
            'description' => $this->view->t('home.meta_description'),
            'page_css' => 'home',
            'latest' => $latest,
            'latest_items' => $latest !== null ? Markdown::firstItems($latest->notes($locale), 3) : [],
            'lead' => $claims->visible(['hero_lead'], $locale),
            'facts' => $claims->visible(['platform', 'no_admin', 'msa_signin'], $locale),
            'features' => $features,
            'safety' => $claims->visible(['safe_password', 'safe_dpapi', 'safe_mojang', 'safe_telemetry'], $locale),
            'faq' => $this->help()->faq($locale, null, true),
            'art' => $this->art(),
            'json_ld' => $this->structuredData($latest?->version),
        ]);
    }

    /**
     * Organization and SoftwareApplication (PROMPT 24.8). No ratings, no price until David decides (D3).
     *
     * @return array<string, mixed>
     */
    private function structuredData(?string $version): array
    {
        $origin = $this->ctx->config->origin();
        $app = [
            '@type' => 'SoftwareApplication',
            'name' => $this->view->t('brand.name'),
            'operatingSystem' => 'Windows 10, Windows 11',
            'applicationCategory' => 'GameApplication',
            'url' => $origin . $this->view->url('home'),
            'downloadUrl' => $origin . $this->view->url('download'),
            'publisher' => ['@id' => $origin . '/#organization'],
        ];
        if ($version !== null) {
            $app['softwareVersion'] = $version;
        }

        return [
            '@context' => 'https://schema.org',
            '@graph' => [
                [
                    '@type' => 'Organization',
                    '@id' => $origin . '/#organization',
                    'name' => 'Clear-Media UG (haftungsbeschränkt)',
                    'url' => $origin . '/',
                    'email' => $this->ctx->config->string('contact.to', 'contact@nyronclient.com'),
                    // Stable address without the cache version, so search engines keep one logo URL.
                    'logo' => $origin . '/assets/img/logo-512.png',
                ],
                $app,
            ],
        ];
    }

    /**
     * Season motif (PROMPT 12.2): holiday art from 1 December to 6 January, otherwise the welcome art.
     *
     * @return array{file: string, width: int, height: int, season: string}
     */
    private function art(): array
    {
        $now = new DateTimeImmutable('now', new DateTimeZone('Europe/Berlin'));
        $day = (int) $now->format('md');
        if ($day >= 1201 || $day <= 106) {
            return ['file' => 'img/art/winter-forest.png', 'width' => 600, 'height' => 340, 'season' => 'winter'];
        }

        return ['file' => 'img/art/welcome-wave.png', 'width' => 600, 'height' => 300, 'season' => 'welcome'];
    }

    /**
     * A real launcher screenshot for a feature, once David has delivered one (PROMPT 23.4).
     *
     * @return array{file: string, width: int, height: int}|null
     */
    private function screenshot(string $key): ?array
    {
        $media = Media::forConfig($this->ctx->config);
        foreach (['webp', 'png'] as $extension) {
            $relative = 'img/screens/' . $key . '.' . $extension;
            $file = $media->file($relative);
            if ($file !== null) {
                $size = getimagesize($file);
                if ($size !== false) {
                    return ['file' => $relative, 'width' => $size[0], 'height' => $size[1]];
                }
            }
        }

        return null;
    }
}
