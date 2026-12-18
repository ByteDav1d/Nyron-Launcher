<?php

declare(strict_types=1);

namespace Nyron\Content;

/**
 * Renderer for the small Markdown subset of PROMPT 14.4: headings ## and ###, paragraphs, lists, bold, italic,
 * inline code, code blocks and links. No images, no HTML: every piece of source text is escaped before it is
 * wrapped in one of the allowed tags, so the output can only contain tags this class writes itself.
 */
final class Markdown
{
    /** Section headings of release notes and the badge tone they get (PROMPT 14.4). */
    public const SECTIONS = [
        'neu' => 'new', 'new' => 'new',
        'geändert' => 'changed', 'changed' => 'changed',
        'behoben' => 'fixed', 'fixed' => 'fixed',
        'entfernt' => 'removed', 'removed' => 'removed',
        'sicherheit' => 'security', 'security' => 'security',
    ];

    /** @var list<array{level: int, id: string, text: string}> */
    private array $headings = [];

    /** @var array<string, int> */
    private array $usedIds = [];

    /** Markup of a "copy link to this section" button after each heading; null for none. Trusted, built by View. */
    private ?string $anchorButton = null;

    /** Added to every heading level, so "##" becomes h3 inside a page section that already has an h2. */
    private int $shift = 0;

    /**
     * @param string|null $anchorButton  button markup with {id} where the heading id goes (legal texts, 18.0)
     * @return array{html: string, headings: list<array{level: int, id: string, text: string}>}
     */
    public static function render(string $source, bool $sectionBadges = false, ?string $anchorButton = null, int $shift = 0): array
    {
        $md = new self();
        $md->anchorButton = $anchorButton;
        $md->shift = max(0, min(3, $shift));

        return ['html' => $md->blocks($source, $sectionBadges), 'headings' => $md->headings];
    }

    /** Plain text of a Markdown string (feeds, search, meta descriptions). */
    public static function plain(string $source): string
    {
        $text = preg_replace('/^```.*$/m', '', $source) ?? $source;
        $text = preg_replace('/\[([^\]]+)\]\([^)]*\)/', '$1', $text) ?? $text;
        $text = preg_replace('/^\s*(#{1,6}|[-*]|\d+\.)\s+/m', '', $text) ?? $text;
        $text = str_replace(['**', '__', '`'], '', $text);
        $text = preg_replace('/(?<![\w*])\*(?!\s)([^*]+)(?<!\s)\*/', '$1', $text) ?? $text;

        return trim((string) preg_replace('/\s+/u', ' ', $text));
    }

    /**
     * Counts list items per release-note section: ['new' => 3, 'fixed' => 5].
     *
     * @return array<string, int>
     */
    public static function sectionCounts(string $source): array
    {
        $counts = [];
        $current = null;
        foreach (preg_split('/\R/', $source) ?: [] as $line) {
            if (preg_match('/^##\s+(.+)$/u', $line, $m) === 1) {
                $current = self::SECTIONS[mb_strtolower(trim($m[1]))] ?? null;
                continue;
            }
            if ($current !== null && preg_match('/^\s{0,1}[-*]\s+\S/', $line) === 1) {
                $counts[$current] = ($counts[$current] ?? 0) + 1;
            }
        }

        return $counts;
    }

    /**
     * First list items of a release note, as plain text.
     *
     * @return list<string>
     */
    public static function firstItems(string $source, int $limit): array
    {
        preg_match_all('/^[-*]\s+(.+)$/mu', $source, $m);

        return array_slice(array_map(static fn (string $item): string => self::plain($item), $m[1]), 0, $limit);
    }

    private function blocks(string $source, bool $sectionBadges): string
    {
        $lines = preg_split('/\R/', str_replace("\t", '    ', $source)) ?: [];
        $out = [];
        $paragraph = [];
        $list = null;
        $items = [];
        $code = null;
        $codeLines = [];

        // A line ending in a backslash keeps its line break (addresses in legal texts).
        $flushParagraph = function () use (&$paragraph, &$out): void {
            if ($paragraph !== []) {
                $html = '';
                foreach ($paragraph as $i => $line) {
                    $break = str_ends_with($line, '\\');
                    $html .= $this->inline($break ? rtrim(substr($line, 0, -1)) : $line);
                    if ($i < count($paragraph) - 1) {
                        $html .= $break ? '<br>' : ' ';
                    }
                }
                $out[] = '<p>' . $html . '</p>';
                $paragraph = [];
            }
        };
        $flushList = function () use (&$list, &$items, &$out): void {
            if ($list !== null) {
                $html = array_map(fn (string $item): string => '<li>' . $this->inline($item) . '</li>', $items);
                $out[] = '<' . $list . '>' . implode('', $html) . '</' . $list . '>';
                $list = null;
                $items = [];
            }
        };

        foreach ($lines as $line) {
            if ($code !== null) {
                if (preg_match('/^```\s*$/', $line) === 1) {
                    $label = $code === '' ? '' : ' data-lang="' . e($code) . '"';
                    $out[] = '<pre class="nyr-md-code"' . $label . '><code>' . e(implode("\n", $codeLines)) . '</code></pre>';
                    $code = null;
                    $codeLines = [];
                } else {
                    $codeLines[] = $line;
                }
                continue;
            }
            if (preg_match('/^```\s*([a-z0-9-]*)\s*$/i', $line, $m) === 1) {
                $flushParagraph();
                $flushList();
                $code = strtolower($m[1]);
                continue;
            }
            if (trim($line) === '') {
                $flushParagraph();
                $flushList();
                continue;
            }
            if (preg_match('/^(#{2,3})\s+(.+?)\s*#*$/u', $line, $m) === 1) {
                $flushParagraph();
                $flushList();
                $out[] = $this->heading(strlen($m[1]), $m[2], $sectionBadges);
                continue;
            }
            if (preg_match('/^\s{0,3}([-*]|\d+\.)\s+(.*)$/u', $line, $m) === 1) {
                $flushParagraph();
                $type = ctype_digit($m[1][0]) ? 'ol' : 'ul';
                if ($list !== $type) {
                    $flushList();
                    $list = $type;
                }
                $items[] = $m[2];
                continue;
            }
            if ($list !== null && preg_match('/^\s{2,}(\S.*)$/u', $line, $m) === 1) {
                $items[count($items) - 1] .= ' ' . $m[1];
                continue;
            }
            $flushList();
            $paragraph[] = trim($line);
        }
        if ($code !== null) {
            $out[] = '<pre class="nyr-md-code"><code>' . e(implode("\n", $codeLines)) . '</code></pre>';
        }
        $flushParagraph();
        $flushList();

        return implode("\n", $out);
    }

    private function heading(int $level, string $text, bool $sectionBadges): string
    {
        // An explicit jump mark keeps links stable when the wording changes: "## Datenschutz im Launcher {#launcher}".
        $fixed = null;
        if (preg_match('/^(.*?)\s*\{#([a-z0-9-]+)\}$/u', $text, $m) === 1) {
            $text = $m[1];
            $fixed = $m[2];
        }
        $plain = self::plain($text);
        $id = $this->uniqueId($fixed ?? self::slug($plain));
        $this->headings[] = ['level' => $level, 'id' => $id, 'text' => $plain];
        $tag = 'h' . min(6, $level + $this->shift);
        $section = $sectionBadges && $level === 2 ? (self::SECTIONS[mb_strtolower($plain)] ?? null) : null;
        $attr = $section !== null ? ' data-section="' . e($section) . '"' : '';

        $button = $this->anchorButton !== null ? str_replace('{id}', e($id), $this->anchorButton) : '';

        return '<' . $tag . ' id="' . e($id) . '"' . $attr . '>' . $this->inline($text) . $button . '</' . $tag . '>';
    }

    /** Inline formatting on escaped text. Code spans and links are cut out first and put back at the end. */
    private function inline(string $text): string
    {
        $tokens = [];
        $keep = static function (string $html) use (&$tokens): string {
            $tokens[] = $html;

            return "\x01" . (count($tokens) - 1) . "\x02";
        };

        $text = (string) preg_replace_callback('/`([^`]+)`/', static fn (array $m): string => $keep('<code>' . e($m[1]) . '</code>'), $text);
        $text = (string) preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)\)/', function (array $m) use ($keep): string {
            $href = $m[2];
            if (!self::isAllowedHref($href)) {
                return $m[1];
            }
            $external = str_starts_with($href, 'https://');
            $rel = $external ? ' rel="noopener noreferrer"' : '';

            return $keep('<a href="' . e($href) . '"' . $rel . '>') . $m[1] . $keep('</a>');
        }, $text);

        $html = e($text);
        $html = (string) preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', $html);
        $html = (string) preg_replace('/(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/u', '<em>$1</em>', $html);

        return (string) preg_replace_callback("/\x01(\\d+)\x02/", static fn (array $m): string => $tokens[(int) $m[1]] ?? '', $html);
    }

    /** Links may go to https addresses, to pages of this site, to jump marks and to mail addresses. */
    public static function isAllowedHref(string $href): bool
    {
        if (preg_match('/[\x00-\x20"\'<>\\\\]/', $href) === 1) {
            return false;
        }

        return str_starts_with($href, 'https://')
            || (str_starts_with($href, '/') && !str_starts_with($href, '//'))
            || preg_match('/^#[a-z0-9-]+$/', $href) === 1
            || preg_match('/^mailto:[^@\s]+@[a-z0-9.-]+$/i', $href) === 1;
    }

    public static function slug(string $text): string
    {
        $text = mb_strtolower($text);
        $text = strtr($text, ['ä' => 'ae', 'ö' => 'oe', 'ü' => 'ue', 'ß' => 'ss']);
        $text = (string) preg_replace('/[^a-z0-9]+/', '-', $text);
        $text = trim($text, '-');

        return $text === '' ? 'abschnitt' : $text;
    }

    private function uniqueId(string $id): string
    {
        $count = $this->usedIds[$id] ?? 0;
        $this->usedIds[$id] = $count + 1;

        return $count === 0 ? $id : $id . '-' . ($count + 1);
    }
}
