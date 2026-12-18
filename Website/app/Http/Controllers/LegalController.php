<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use Nyron\Content\Document;
use Nyron\Content\Markdown;
use Nyron\Core\Format;
use Nyron\Core\Request;
use Nyron\Core\Response;

/**
 * Legal pages (PROMPT 18). Texts live in content/legal/{locale}/*.md. German is binding; the English pages
 * say so at the top. Drafts are marked in local development only; the "Stand" line shows David's approval date.
 */
final class LegalController extends Controller
{
    /** Marker line in licenses.md where the font and icon table goes. */
    private const ASSETS_MARKER = '[[assets]]';

    public function imprint(Request $request): Response
    {
        $data = require $this->ctx->config->root() . '/content/legal/imprint.php';

        return $this->render('pages/legal/imprint', [
            'page_title' => $this->view->t('legal.imprint'),
            'description' => $this->view->t('legal.imprint_description'),
            'page_css' => 'legal',
            'imprint' => is_array($data) ? $data : [],
            'stand' => is_string($data['approved_at'] ?? null) ? Format::isoDate($data['approved_at'], $this->locale()) : null,
            'draft' => ($data['status'] ?? 'draft') !== 'approved',
        ]);
    }

    public function privacy(Request $request): Response
    {
        return $this->document('privacy', 'legal.privacy', 'legal.privacy_description');
    }

    public function terms(Request $request): Response
    {
        return $this->document('terms', 'legal.terms', 'legal.terms_description', ['archive' => $this->archive()]);
    }

    public function termsArchive(Request $request): Response
    {
        $date = $this->ctx->match->params['date'] ?? '';
        $doc = Document::load($this->dir() . '/terms-archive/' . $date . '.md');
        if ($doc === null || preg_match('/^\d{4}-\d{2}-\d{2}$/D', $date) !== 1) {
            return $this->notFound();
        }

        return $this->renderDocument($doc, $this->view->t('legal.terms_archived', ['date' => Format::isoDate($date, $this->locale())]), '', [
            'archived' => true,
            'noindex' => true,
        ]);
    }

    public function licenses(Request $request): Response
    {
        $assets = require $this->ctx->config->root() . '/content/legal/assets.php';

        return $this->document('licenses', 'legal.licenses', 'legal.licenses_description', [
            'assets' => is_array($assets) ? $assets : [],
        ]);
    }

    /** The licence terms of Nyron Client, word for word the `LICENSE` file of the launcher (PROMPT 18.4 point 1). */
    public function licenseText(Request $request): Response
    {
        $text = (string) file_get_contents($this->ctx->config->root() . '/content/license.txt');

        return Response::text($text)->withHeader('Cache-Control', 'public, max-age=86400');
    }

    /**
     * @param array<string, mixed> $extra
     */
    private function document(string $key, string $titleKey, string $descriptionKey, array $extra = []): Response
    {
        $doc = Document::load($this->dir() . '/' . $key . '.md');
        if ($doc === null) {
            return $this->notFound();
        }

        return $this->renderDocument($doc, $this->view->t($titleKey), $this->view->t($descriptionKey), $extra);
    }

    /**
     * @param array<string, mixed> $extra
     */
    private function renderDocument(Document $doc, string $title, string $description, array $extra): Response
    {
        $button = '<button type="button" class="nyr-btn nyr-btn--icon nyr-anchor js-only" data-variant="ghost" data-size="xs"'
            . ' data-copy-link="#{id}" aria-label="' . e($this->view->t('legal.copy_section_link')) . '">'
            . $this->view->icon('link', 16) . '</button>';
        $parts = [];
        $headings = [];
        foreach (explode(self::ASSETS_MARKER, $doc->body) as $part) {
            $rendered = Markdown::render($part, false, $button);
            $parts[] = $rendered['html'];
            $headings = array_merge($headings, $rendered['headings']);
        }
        $approved = $doc->get('approved');

        return $this->render('pages/legal/document', $extra + [
            'page_title' => $title,
            'description' => $description,
            'page_css' => 'legal',
            'parts' => $parts,
            'toc' => array_values(array_filter($headings, static fn (array $h): bool => $h['level'] === 2)),
            'stand' => $approved !== '' ? Format::isoDate($approved, $this->locale()) : null,
            'draft' => !$doc->isApproved(),
            'updated' => Format::isoDate($doc->get('updated'), $this->locale()),
            'version' => $doc->get('version'),
            'archived' => false,
        ]);
    }

    /**
     * Earlier versions of the terms, newest first: [date => label].
     *
     * @return array<string, string>
     */
    private function archive(): array
    {
        $out = [];
        foreach (glob($this->dir() . '/terms-archive/*.md') ?: [] as $file) {
            $date = basename($file, '.md');
            if (preg_match('/^\d{4}-\d{2}-\d{2}$/D', $date) === 1) {
                $out[$date] = Format::isoDate($date, $this->locale());
            }
        }
        krsort($out);

        return $out;
    }

    private function dir(): string
    {
        return $this->ctx->config->root() . '/content/legal/' . $this->locale();
    }
}
