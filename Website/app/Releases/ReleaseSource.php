<?php

declare(strict_types=1);

namespace Nyron\Releases;

/**
 * Where version data comes from. Today: a file David uploads (FileReleaseSource, PROMPT 13.2 way B).
 * Later the same interface is served by the admin backend (database) or GitHub Releases, and the launcher's
 * update check reads the same data through an API; pages do not change when the source changes.
 */
interface ReleaseSource
{
    /**
     * All valid releases, in any order. An empty list means "no public version yet".
     *
     * @return list<Release>
     */
    public function releases(): array;

    /** Problem with the source for the setup check and the log; null when the data is fine or absent. */
    public function problem(): ?string;
}
