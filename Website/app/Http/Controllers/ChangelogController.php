<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use DateTimeImmutable;
use Nyron\Content\Markdown;
use Nyron\Core\Format;
use Nyron\Core\Request;
use Nyron\Core\Response;
use Nyron\Releases\Release;

/**
 * Changelog (PROMPT 14): overview, one page per version and an Atom feed per language.
 */
final class ChangelogController extends Controller
{
    private const PER_PAGE = 20;
    private const FEED_SIZE = 20;
    /** How long a new stable version counts as fresh: the figure unpacks it on the first page. */
    private const FRESH_DAYS = 14;

    public function index(Request $request): Response
    {
        $all = $this->catalog()->all();
        $pages = max(1, (int) ceil(count($all) / self::PER_PAGE));
        $raw = $request->queryString('seite') !== '' ? $request->queryString('seite') : $request->queryString('page');
        $page = 1;
        if ($raw !== '') {
            if (preg_match('/^[1-9][0-9]{0,3}$/D', $raw) !== 1 || (int) $raw > $pages) {
                return $this->notFound();
            }
            $page = (int) $raw;
        }
        $entries = [];
        foreach (array_slice($all, ($page - 1) * self::PER_PAGE, self::PER_PAGE) as $release) {
            $entries[] = $this->entry($release);
        }
        $latest = $this->catalog()->latestStable();
        $fresh = $page === 1 && $latest !== null
            && $latest->publishedAt > new DateTimeImmutable('-' . self::FRESH_DAYS . ' days')
            && $latest->publishedAt <= new DateTimeImmutable('now');

        return $this->render('pages/changelog/index', [
            'fresh' => $fresh,
            'page_title' => $this->view->t('changelog.title'),
            'description' => $this->view->t('changelog.meta_description'),
            'page_css' => 'changelog',
            'feed' => $this->view->url('changelog.feed'),
            'entries' => $entries,
            'page' => $page,
            'pages' => $pages,
            'latest' => $latest,
            'page_param' => $this->locale() === 'en' ? 'page' : 'seite',
        ]);
    }

    public function show(Request $request): Response
    {
        $version = $this->ctx->match->params['version'] ?? '';
        $release = $this->catalog()->find($version);
        if ($release === null) {
            return $this->notFound();
        }
        $latest = $this->catalog()->latestStable();
        $neighbours = $this->catalog()->neighbours($release);
        $installer = $release->installer();

        return $this->render('pages/changelog/show', [
            'page_title' => $this->view->t('changelog.entry_title', ['version' => $release->version]),
            'description' => mb_strimwidth(Markdown::plain($release->notes($this->locale())), 0, 160, '…'),
            'page_css' => 'changelog',
            'feed' => $this->view->url('changelog.feed'),
            'entry' => $this->entry($release, 0),
            'installer' => $installer,
            'size' => $installer !== null ? Format::megabytes($installer->sizeBytes, $this->locale()) : null,
            'newer_exists' => $latest !== null && $latest !== $release && !$release->isPrerelease()
                && \Nyron\Releases\ReleaseCatalog::compare($latest->version, $release->version) > 0,
            'latest' => $latest,
            'newer' => $neighbours['newer'],
            'older' => $neighbours['older'],
        ]);
    }

    public function feed(Request $request): Response
    {
        $locale = $this->locale();
        $entries = array_slice($this->catalog()->all(), 0, self::FEED_SIZE);
        $updated = $entries[0]->publishedAt ?? new DateTimeImmutable('now');
        $self = $this->view->absolute($this->view->url('changelog.feed'));

        $xml = '<?xml version="1.0" encoding="utf-8"?>' . "\n"
            . '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="' . $locale . '">' . "\n"
            . '  <title>' . self::x($this->view->t('changelog.feed_title')) . '</title>' . "\n"
            . '  <id>' . self::x($self) . '</id>' . "\n"
            . '  <link rel="self" href="' . self::x($self) . '"/>' . "\n"
            . '  <link rel="alternate" type="text/html" href="' . self::x($this->view->absolute($this->view->url('changelog'))) . '"/>' . "\n"
            . '  <updated>' . $updated->format(DATE_ATOM) . '</updated>' . "\n"
            . '  <author><name>' . self::x($this->view->t('brand.name')) . '</name></author>' . "\n";
        foreach ($entries as $release) {
            $url = $this->view->absolute($this->view->url('changelog.entry', ['version' => $release->version]));
            $xml .= '  <entry>' . "\n"
                . '    <title>' . self::x($this->view->t('changelog.entry_title', ['version' => $release->version])) . '</title>' . "\n"
                . '    <id>' . self::x($url) . '</id>' . "\n"
                . '    <link rel="alternate" type="text/html" href="' . self::x($url) . '"/>' . "\n"
                . '    <updated>' . $release->publishedAt->format(DATE_ATOM) . '</updated>' . "\n"
                . '    <content type="html">' . self::x(Markdown::render($release->notes($locale))['html']) . '</content>' . "\n"
                . '  </entry>' . "\n";
        }
        $xml .= '</feed>' . "\n";

        return Response::text($xml, 200, 'application/atom+xml; charset=utf-8');
    }

    /**
     * @return array{release: Release, date: string, iso: string, html: string, counts: array<string, int>, current: bool}
     */
    private function entry(Release $release, int $shift = 1): array
    {
        $latest = $this->catalog()->latestStable();
        $notes = $release->notes($this->locale());

        return [
            'release' => $release,
            'date' => Format::date($release->publishedAt, $this->locale()),
            'iso' => $release->publishedAt->format(DATE_ATOM),
            'html' => Markdown::render($notes, true, null, $shift)['html'],
            'counts' => Markdown::sectionCounts($notes),
            'current' => $latest === $release,
        ];
    }

    private static function x(string $text): string
    {
        return htmlspecialchars($text, ENT_XML1 | ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
