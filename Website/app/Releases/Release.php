<?php

declare(strict_types=1);

namespace Nyron\Releases;

use DateTimeImmutable;

/**
 * One published launcher version (PROMPT 13.2, schema version 1).
 */
final class Release
{
    /**
     * @param array<string, string> $notes  locale => Markdown
     * @param list<ReleaseFile>     $files
     */
    public function __construct(
        public readonly string $version,
        public readonly string $channel,
        public readonly DateTimeImmutable $publishedAt,
        public readonly ?string $minWindows,
        public readonly bool $signed,
        public readonly ?string $signer,
        public readonly array $notes,
        public readonly array $files,
    ) {
    }

    public function isPrerelease(): bool
    {
        return $this->channel === 'prerelease';
    }

    public function notes(string $locale): string
    {
        return $this->notes[$locale] ?? $this->notes['de'] ?? '';
    }

    /** The Windows installer of this version, if the version has one. */
    public function installer(): ?ReleaseFile
    {
        foreach ($this->files as $file) {
            if ($file->platform === 'windows-x86_64' && $file->kind === 'nsis-installer') {
                return $file;
            }
        }

        return null;
    }
}
