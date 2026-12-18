<?php

declare(strict_types=1);

namespace Nyron\Releases;

use DateTimeImmutable;
use Exception;
use JsonException;

/**
 * Reads storage/releases/releases.json (PROMPT 13.2, way B) and checks it against schema version 1.
 * A broken file never reaches visitors: the whole file is rejected, the problem is reported, and the site
 * shows the "no public version" state until a valid file is uploaded.
 */
final class FileReleaseSource implements ReleaseSource
{
    private const VERSION = '/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.]+)?$/D';
    private const FILE_NAME = '/^nyron-client-[0-9a-z.-]+-setup\.exe$/D';
    private const WINDOWS = '/^10\.0\.\d{5}$/D';

    /** @var list<Release>|null */
    private ?array $releases = null;
    private ?string $problem = null;

    /**
     * @param list<string> $allowedUrlPrefixes  where installer files may live (PROMPT 13.2: own downloads folder)
     */
    public function __construct(
        private readonly string $file,
        private readonly array $allowedUrlPrefixes,
    ) {
    }

    public function releases(): array
    {
        if ($this->releases === null) {
            $this->releases = $this->read();
        }

        return $this->releases;
    }

    public function problem(): ?string
    {
        $this->releases();

        return $this->problem;
    }

    /**
     * @return list<Release>
     */
    private function read(): array
    {
        if (!is_file($this->file)) {
            return [];
        }
        $raw = (string) file_get_contents($this->file);
        if (trim($raw) === '') {
            return [];
        }
        try {
            $data = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
        } catch (JsonException $e) {
            return $this->fail('releases.json is not valid JSON: ' . $e->getMessage());
        }
        if (!is_array($data) || ($data['schema_version'] ?? null) !== 1 || !is_array($data['releases'] ?? null)) {
            return $this->fail('releases.json needs schema_version 1 and a releases list');
        }

        $releases = [];
        $seen = [];
        foreach (array_values($data['releases']) as $i => $entry) {
            $release = is_array($entry) ? $this->release($entry, $i) : null;
            if ($release === null) {
                return $this->fail($this->problem ?? ('release #' . $i . ' is not an object'));
            }
            if (isset($seen[$release->version])) {
                return $this->fail('version ' . $release->version . ' appears twice');
            }
            $seen[$release->version] = true;
            $releases[] = $release;
        }

        return $releases;
    }

    /**
     * @param array<mixed> $e
     */
    private function release(array $e, int $i): ?Release
    {
        $where = 'release #' . $i;
        $version = $e['version'] ?? null;
        if (!is_string($version) || preg_match(self::VERSION, $version) !== 1) {
            return $this->invalid($where . ': version must be SemVer');
        }
        $where = 'release ' . $version;
        $channel = $e['channel'] ?? null;
        if ($channel !== 'stable' && $channel !== 'prerelease') {
            return $this->invalid($where . ': channel must be stable or prerelease');
        }
        if ($channel === 'stable' && str_contains($version, '-')) {
            return $this->invalid($where . ': a stable release cannot have a pre-release suffix');
        }
        $published = $e['published_at'] ?? null;
        $date = is_string($published) ? $this->date($published) : null;
        if ($date === null) {
            return $this->invalid($where . ': published_at must be an ISO 8601 time with offset');
        }
        $minWindows = $e['min_windows'] ?? null;
        if ($minWindows !== null && (!is_string($minWindows) || preg_match(self::WINDOWS, $minWindows) !== 1)) {
            return $this->invalid($where . ': min_windows must look like 10.0.19045');
        }
        if (!is_bool($e['signed'] ?? null)) {
            return $this->invalid($where . ': signed must be true or false');
        }
        $signer = $e['signer'] ?? null;
        if ($signer !== null && (!is_string($signer) || $signer === '' || mb_strlen($signer) > 120)) {
            return $this->invalid($where . ': signer must be a short text or null');
        }
        if ($e['signed'] === true && $signer === null) {
            return $this->invalid($where . ': a signed release needs the signer name');
        }
        $notes = $e['notes'] ?? null;
        if (!is_array($notes) || !is_string($notes['de'] ?? null) || !is_string($notes['en'] ?? null)) {
            return $this->invalid($where . ': notes need de and en Markdown');
        }
        $files = [];
        foreach (is_array($e['files'] ?? null) ? array_values($e['files']) : [] as $f) {
            $file = is_array($f) ? $this->file($f, $where, $version) : null;
            if ($file === null) {
                return null;
            }
            $files[] = $file;
        }
        if ($files === []) {
            return $this->invalid($where . ': files must list at least one file');
        }

        return new Release(
            $version,
            $channel,
            $date,
            $minWindows,
            $e['signed'],
            $signer,
            ['de' => $notes['de'], 'en' => $notes['en']],
            $files,
        );
    }

    /**
     * @param array<mixed> $f
     */
    private function file(array $f, string $where, string $version): ?ReleaseFile
    {
        if (($f['platform'] ?? null) !== 'windows-x86_64' || ($f['kind'] ?? null) !== 'nsis-installer') {
            return $this->invalid($where . ': only windows-x86_64 nsis-installer files are supported');
        }
        $name = $f['file_name'] ?? null;
        if (!is_string($name) || preg_match(self::FILE_NAME, $name) !== 1 || !str_contains($name, '-' . strtolower($version) . '-')) {
            return $this->invalid($where . ': file_name must be nyron-client-<version>-setup.exe');
        }
        $url = $f['url'] ?? null;
        if (!is_string($url) || !$this->allowedUrl($url) || !str_ends_with($url, '/' . $name)) {
            return $this->invalid($where . ': url must point to an allowed download address ending in the file name');
        }
        $size = $f['size_bytes'] ?? null;
        if (!is_int($size) || $size <= 0) {
            return $this->invalid($where . ': size_bytes must be a positive whole number');
        }
        $sha = $f['sha256'] ?? null;
        if (!is_string($sha) || preg_match('/^[0-9a-f]{64}$/D', $sha) !== 1) {
            return $this->invalid($where . ': sha256 must be 64 lower-case hex characters');
        }
        $signature = $f['updater_signature'] ?? null;
        if ($signature !== null && !is_string($signature)) {
            return $this->invalid($where . ': updater_signature must be text or null');
        }

        return new ReleaseFile('windows-x86_64', 'nsis-installer', $name, $url, $size, $sha, $signature);
    }

    private function allowedUrl(string $url): bool
    {
        foreach ($this->allowedUrlPrefixes as $prefix) {
            if (str_starts_with($url, $prefix) && preg_match('/[\s"\'<>\\\\]/', $url) !== 1) {
                return true;
            }
        }

        return false;
    }

    private function date(string $value): ?DateTimeImmutable
    {
        if (preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/D', $value) !== 1) {
            return null;
        }
        try {
            return new DateTimeImmutable($value);
        } catch (Exception) {
            return null;
        }
    }

    private function invalid(string $message): null
    {
        $this->problem = $message;

        return null;
    }

    /**
     * @return list<Release>
     */
    private function fail(string $message): array
    {
        $this->problem = $message;

        return [];
    }
}
