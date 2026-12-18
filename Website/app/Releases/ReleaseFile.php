<?php

declare(strict_types=1);

namespace Nyron\Releases;

/**
 * A downloadable file of a release. updater_signature stays null until the launcher's auto-updater exists.
 */
final class ReleaseFile
{
    public function __construct(
        public readonly string $platform,
        public readonly string $kind,
        public readonly string $fileName,
        public readonly string $url,
        public readonly int $sizeBytes,
        public readonly string $sha256,
        public readonly ?string $updaterSignature,
    ) {
    }
}
