<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use Nyron\Core\Format;
use Nyron\Core\Request;
use Nyron\Core\Response;

/**
 * Download page (PROMPT 13). Shows the newest stable version from the release data, or the honest
 * "no public version yet" state. Pre-releases never appear in the main button.
 */
final class DownloadController extends Controller
{
    public function show(Request $request): Response
    {
        $locale = $this->locale();
        $catalog = $this->catalog();
        $latest = $catalog->latestStable();
        $installer = $latest?->installer();

        return $this->render('pages/download', [
            'page_title' => $this->view->t('download.title'),
            'description' => $this->view->t('download.meta_description'),
            'page_css' => 'download',
            'release' => $latest,
            'installer' => $installer,
            'size' => $installer !== null ? Format::megabytes($installer->sizeBytes, $locale) : null,
            'date' => $latest !== null ? Format::date($latest->publishedAt, $locale) : null,
            'prereleases' => $catalog->currentPrereleases(),
            'claims' => $this->claims(),
        ]);
    }
}
