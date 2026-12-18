<?php

declare(strict_types=1);

namespace Nyron\Releases;

/**
 * Questions the pages ask about versions: the newest stable one, the pre-releases, one version, its neighbours.
 */
final class ReleaseCatalog
{
    /** @var list<Release>|null newest first */
    private ?array $sorted = null;

    public function __construct(private readonly ReleaseSource $source)
    {
    }

    /**
     * All releases, newest first (by version number).
     *
     * @return list<Release>
     */
    public function all(): array
    {
        if ($this->sorted === null) {
            $list = $this->source->releases();
            usort($list, static fn (Release $a, Release $b): int => self::compare($b->version, $a->version));
            $this->sorted = $list;
        }

        return $this->sorted;
    }

    public function latestStable(): ?Release
    {
        foreach ($this->all() as $release) {
            if (!$release->isPrerelease() && $release->installer() !== null) {
                return $release;
            }
        }

        return null;
    }

    /**
     * Pre-releases newer than the latest stable version.
     *
     * @return list<Release>
     */
    public function currentPrereleases(): array
    {
        $stable = $this->latestStable();

        return array_values(array_filter(
            $this->all(),
            static fn (Release $r): bool => $r->isPrerelease() && ($stable === null || self::compare($r->version, $stable->version) > 0),
        ));
    }

    public function find(string $version): ?Release
    {
        foreach ($this->all() as $release) {
            if ($release->version === $version) {
                return $release;
            }
        }

        return null;
    }

    /**
     * @return array{newer: ?Release, older: ?Release}
     */
    public function neighbours(Release $release): array
    {
        $all = $this->all();
        $index = array_search($release, $all, true);
        if ($index === false) {
            return ['newer' => null, 'older' => null];
        }

        return ['newer' => $all[$index - 1] ?? null, 'older' => $all[$index + 1] ?? null];
    }

    public function problem(): ?string
    {
        return $this->source->problem();
    }

    /** SemVer precedence: numbers first, a pre-release sorts below its release. */
    public static function compare(string $a, string $b): int
    {
        [$coreA, $preA] = array_pad(explode('-', $a, 2), 2, null);
        [$coreB, $preB] = array_pad(explode('-', $b, 2), 2, null);
        $cmp = version_compare((string) $coreA, (string) $coreB);
        if ($cmp !== 0) {
            return $cmp;
        }
        if ($preA === null || $preB === null) {
            return ($preA === null ? 1 : 0) - ($preB === null ? 1 : 0);
        }

        return strnatcmp($preA, $preB);
    }
}
