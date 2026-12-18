<?php

declare(strict_types=1);

namespace Nyron\Content;

/**
 * A Markdown content file with a small header (PROMPT 15.5, 18.0):
 *
 *     ---
 *     title: Prüfsumme prüfen
 *     topic: installation
 *     ---
 *     Markdown text
 *
 * Header values are plain strings; the file name (without .md) is the slug.
 */
final class Document
{
    /**
     * @param array<string, string> $meta
     */
    private function __construct(
        public readonly string $slug,
        public readonly array $meta,
        public readonly string $body,
    ) {
    }

    public static function load(string $file): ?self
    {
        if (!is_file($file)) {
            return null;
        }
        $raw = str_replace("\r\n", "\n", (string) file_get_contents($file));
        $meta = [];
        $body = $raw;
        if (preg_match('/\A---\n(.*?)\n---\n?(.*)\z/s', $raw, $m) === 1) {
            foreach (explode("\n", $m[1]) as $line) {
                if (preg_match('/^([a-z_]+):\s*(.*)$/', $line, $kv) === 1) {
                    $meta[$kv[1]] = trim($kv[2]);
                }
            }
            $body = $m[2];
        }

        return new self(basename($file, '.md'), $meta, trim($body));
    }

    public function get(string $key, string $default = ''): string
    {
        $value = $this->meta[$key] ?? '';

        return $value === '' ? $default : $value;
    }

    /** Release status of the text: only "approved" texts appear unless drafts are switched on (PROMPT 22.5). */
    public function isApproved(): bool
    {
        return $this->get('status') === 'approved';
    }

    public function isPublic(bool $showDrafts): bool
    {
        return $showDrafts || $this->isApproved();
    }
}
