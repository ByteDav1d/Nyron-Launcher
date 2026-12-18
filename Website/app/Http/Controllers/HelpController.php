<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use Nyron\Content\Help;
use Nyron\Content\Markdown;
use Nyron\Core\Format;
use Nyron\Core\Request;
use Nyron\Core\Response;

/**
 * Help (PROMPT 15): FAQ by topic with server-side search, articles and one page per sign-in error.
 */
final class HelpController extends Controller
{
    private const MAX_QUERY = 80;

    public function index(Request $request): Response
    {
        $locale = $this->locale();
        $help = $this->help();
        $query = trim(mb_substr($request->queryString('q'), 0, self::MAX_QUERY));
        $open = $request->queryString($locale === 'en' ? 'question' : 'frage');

        $topics = [];
        foreach (Help::TOPICS as $topic) {
            $faq = $help->faq($locale, $topic);
            $articles = $help->articles($locale, $topic);
            if ($faq !== [] || $articles !== [] || $topic === 'signin') {
                $topics[$topic] = ['faq' => $faq, 'articles' => $articles];
            }
        }

        $results = $query !== '' ? $help->search($locale, $query) : null;
        $alternates = [];
        foreach (['de', 'en'] as $target) {
            $path = $this->view->url('help', [], $target);
            $other = $open !== '' ? $help->faqSlug($open, $locale, $target) : null;
            if ($other !== null) {
                $path .= '?' . ($target === 'en' ? 'question' : 'frage') . '=' . rawurlencode($other);
            }
            $alternates[$target] = $path;
        }
        $this->view->setAlternates($alternates);

        return $this->render('pages/help/index', [
            'page_title' => $this->view->t('help.title'),
            'description' => $this->view->t('help.meta_description'),
            'page_css' => 'help',
            'noindex' => $query !== '',
            'query' => $query,
            'results' => $results,
            'open' => $open,
            'topics' => $topics,
            'signin' => $help->signinCodes($locale),
        ]);
    }

    public function article(Request $request): Response
    {
        $locale = $this->locale();
        $slug = $this->ctx->match->params['slug'] ?? '';
        $doc = $this->help()->article($locale, $slug);
        if ($doc === null) {
            return $this->notFound();
        }
        $other = $this->view->otherLocale();
        $alt = $doc->get('alt');
        $alternates = [$locale => $this->view->url('help.article', ['slug' => $doc->slug])];
        $alternates[$other] = $alt !== '' && $this->help()->article($other, $alt) !== null
            ? $this->view->url('help.article', ['slug' => $alt], $other)
            : $this->view->url('help', [], $other);
        $this->view->setAlternates($alternates);
        $rendered = Markdown::render($doc->body);

        return $this->render('pages/help/article', [
            'page_title' => $doc->get('title'),
            'description' => mb_strimwidth(Markdown::plain($doc->body), 0, 160, '…'),
            'page_css' => 'help',
            'doc' => $doc,
            'html' => $rendered['html'],
            'updated' => $doc->get('updated') !== '' ? Format::isoDate($doc->get('updated'), $locale) : null,
            'related' => array_values(array_filter(
                $this->help()->articles($locale, $doc->get('topic')),
                static fn ($d): bool => $d->slug !== $doc->slug,
            )),
        ]);
    }

    public function signin(Request $request): Response
    {
        $locale = $this->locale();
        $slug = $this->ctx->match->params['code'] ?? '';
        $entry = $this->help()->signin($locale, $slug);
        if ($entry === null) {
            return $this->notFound();
        }
        $alternates = [];
        foreach (['de', 'en'] as $target) {
            $alternates[$target] = $this->view->url('help.signin', ['code' => $entry['slugs'][$target]], $target);
        }
        $this->view->setAlternates($alternates);

        return $this->render('pages/help/signin', [
            'page_title' => $entry['title'],
            'description' => $entry['text'],
            'page_css' => 'help',
            'entry' => $entry,
            'others' => $this->help()->signinCodes($locale),
        ]);
    }
}
