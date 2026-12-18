<?php

declare(strict_types=1);

namespace Nyron\Content;

/**
 * Help content (PROMPT 15): FAQ entries, articles (content/help/{locale}/*.md) and sign-in error pages.
 * Drafts are hidden unless content.show_drafts is on.
 */
final class Help
{
    public const TOPICS = ['installation', 'signin', 'profiles', 'content', 'privacy'];

    /** @var list<array<string, mixed>> */
    private array $faq;

    /** @var array<string, array<string, mixed>> */
    private array $signin;

    /** @var array<string, list<Document>> locale => articles */
    private array $articles = [];

    public function __construct(
        private readonly string $root,
        private readonly bool $showDrafts,
    ) {
        $faq = require $root . '/content/help/faq.php';
        $signin = require $root . '/content/help/signin.php';
        $this->faq = is_array($faq) ? array_values($faq) : [];
        $this->signin = is_array($signin) ? $signin : [];
    }

    /**
     * Visible FAQ entries in one language.
     *
     * @return list<array{topic: string, slug: string, q: string, a: string, home: bool, draft: bool}>
     */
    public function faq(string $locale, ?string $topic = null, bool $homeOnly = false): array
    {
        $out = [];
        foreach ($this->faq as $entry) {
            $draft = ($entry['status'] ?? 'draft') !== 'approved';
            if ($draft && !$this->showDrafts) {
                continue;
            }
            if (($topic !== null && $entry['topic'] !== $topic) || ($homeOnly && empty($entry['home']))) {
                continue;
            }
            $out[] = [
                'topic' => (string) $entry['topic'],
                'slug' => (string) $entry['slug'][$locale],
                'q' => (string) $entry['q'][$locale],
                'a' => (string) $entry['a'][$locale],
                'home' => !empty($entry['home']),
                'draft' => $draft,
            ];
        }

        return $out;
    }

    /**
     * @return list<Document>
     */
    public function articles(string $locale, ?string $topic = null): array
    {
        if (!isset($this->articles[$locale])) {
            $list = [];
            foreach (glob($this->root . '/content/help/' . $locale . '/*.md') ?: [] as $file) {
                $doc = Document::load($file);
                if ($doc !== null && $doc->isPublic($this->showDrafts)) {
                    $list[] = $doc;
                }
            }
            usort($list, static fn (Document $a, Document $b): int => (int) $a->get('order', '99') <=> (int) $b->get('order', '99'));
            $this->articles[$locale] = $list;
        }

        return array_values(array_filter(
            $this->articles[$locale],
            static fn (Document $d): bool => $topic === null || $d->get('topic') === $topic,
        ));
    }

    public function article(string $locale, string $slug): ?Document
    {
        foreach ($this->articles($locale) as $doc) {
            if ($doc->slug === $slug) {
                return $doc;
            }
        }

        return null;
    }

    /**
     * Sign-in error pages in one language: code => [slug, title].
     *
     * @return array<string, array{slug: string, title: string}>
     */
    public function signinCodes(string $locale): array
    {
        $out = [];
        foreach ($this->signin as $code => $entry) {
            $out[$code] = ['slug' => (string) $entry['slug'][$locale], 'title' => (string) $entry['title'][$locale]];
        }

        return $out;
    }

    /**
     * @return array{code: string, slugs: array<string, string>, title: string, text: string, steps: list<string>, links: list<array{label: string, url: string}>}|null
     */
    public function signin(string $locale, string $slug): ?array
    {
        foreach ($this->signin as $code => $entry) {
            if (($entry['slug'][$locale] ?? null) !== $slug) {
                continue;
            }
            $links = [];
            foreach ($entry['links'] as $link) {
                $links[] = ['label' => (string) $link[$locale], 'url' => (string) $link['url']];
            }

            return [
                'code' => (string) $code,
                'slugs' => $entry['slug'],
                'title' => (string) $entry['title'][$locale],
                'text' => (string) $entry['text'][$locale],
                'steps' => array_values($entry['steps'][$locale]),
                'links' => $links,
            ];
        }

        return null;
    }

    /** FAQ slug in the other language, for links that switch language. */
    public function faqSlug(string $slug, string $from, string $to): ?string
    {
        foreach ($this->faq as $entry) {
            if (($entry['slug'][$from] ?? null) === $slug) {
                return (string) $entry['slug'][$to];
            }
        }

        return null;
    }

    /**
     * Simple full-text search over questions, answers and articles (PROMPT 15.1).
     *
     * @return list<array{kind: string, title: string, snippet: string, slug: string}>
     */
    public function search(string $locale, string $query): array
    {
        $query = trim($query);
        if (mb_strlen($query) < 2) {
            return [];
        }
        $hits = [];
        foreach ($this->faq($locale) as $entry) {
            $text = $entry['q'] . ' ' . Markdown::plain($entry['a']);
            if (mb_stripos($text, $query) !== false) {
                $hits[] = ['kind' => 'faq', 'title' => $entry['q'], 'snippet' => self::snippet(Markdown::plain($entry['a']), $query), 'slug' => $entry['slug']];
            }
        }
        foreach ($this->articles($locale) as $doc) {
            $plain = Markdown::plain($doc->body);
            if (mb_stripos($doc->get('title') . ' ' . $plain, $query) !== false) {
                $hits[] = ['kind' => 'article', 'title' => $doc->get('title'), 'snippet' => self::snippet($plain, $query), 'slug' => $doc->slug];
            }
        }

        return $hits;
    }

    /** Escaped text with every hit wrapped in <mark>. */
    public static function highlight(string $text, string $query): string
    {
        $query = trim($query);
        if ($query === '') {
            return e($text);
        }
        $parts = preg_split('/(' . preg_quote($query, '/') . ')/iu', $text, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [$text];
        $html = '';
        foreach ($parts as $i => $part) {
            $html .= $i % 2 === 1 ? '<mark>' . e($part) . '</mark>' : e($part);
        }

        return $html;
    }

    private static function snippet(string $text, string $query): string
    {
        $pos = mb_stripos($text, $query);
        if ($pos === false || mb_strlen($text) <= 180) {
            return mb_strimwidth($text, 0, 180, '…');
        }
        $start = max(0, $pos - 60);

        return ($start > 0 ? '…' : '') . mb_strimwidth(mb_substr($text, $start), 0, 180, '…');
    }
}
