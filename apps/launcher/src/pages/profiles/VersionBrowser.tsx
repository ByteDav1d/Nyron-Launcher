import { Layers, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { Panel } from "@/components/ui/Panel";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMinecraftVersions } from "@/features/game/queries";
import type { MinecraftVersion } from "@/lib/ipc/bindings";
import { formatDate, formatRelativeTime } from "@/lib/format";

type VersionFilter = "release" | "snapshot" | "old";
const PAGE = 60;

function matchesFilter(version: MinecraftVersion, filter: VersionFilter): boolean {
  if (filter === "old") return version.kind === "old_beta" || version.kind === "old_alpha";
  return version.kind === filter;
}

/** Every Minecraft version from Mojang, filterable; creating a profile arrives in Phase 2. */
export function VersionBrowser() {
  const { t, i18n } = useTranslation("profiles");
  const versions = useMinecraftVersions();
  const [filter, setFilter] = useState<VersionFilter>("release");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const data = versions.data;

  const list = useMemo(() => {
    if (data === undefined) return [];
    const needle = query.trim().toLowerCase();
    return data.versions.filter(
      (v) => matchesFilter(v, filter) && (needle === "" || v.id.toLowerCase().includes(needle)),
    );
  }, [data, filter, query]);

  return (
    <Panel
      title={t("versions.title")}
      icon={<Layers size={14} strokeWidth={1.75} />}
      actions={
        data === undefined ? undefined : (
          <span className="font-mono text-small text-text-3">
            {t("versions.count", { count: list.length })}
          </span>
        )
      }
      className="min-h-[360px] flex-1"
      bodyClassName="flex flex-col gap-3"
    >
      <div className="flex items-center gap-2">
        <SegmentedControl
          label={t("versions.filterLabel")}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setShown(PAGE);
          }}
          options={[
            { value: "release", label: t("versions.release") },
            { value: "snapshot", label: t("versions.snapshot") },
            { value: "old", label: t("versions.old") },
          ]}
        />
        <SearchInput
          placeholder={t("versions.search")}
          className="h-9 flex-1"
          debounceMs={120}
          onSearch={(value) => {
            setQuery(value);
            setShown(PAGE);
          }}
        />
      </div>
      {versions.isPending && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      )}
      {versions.isError && (
        <QueryErrorState error={versions.error} onRetry={() => void versions.refetch()} />
      )}
      {data !== undefined && list.length === 0 && (
        <p className="py-6 text-center text-body text-text-2">
          {t("versions.noMatch", { query: query.trim() })}
        </p>
      )}
      {data !== undefined && list.length > 0 && (
        <ul className="flex flex-col overflow-hidden rounded-sm border border-border">
          {list.slice(0, shown).map((version) => {
            const latest =
              version.id === data.latest_release || version.id === data.latest_snapshot;
            return (
              <li
                key={version.id}
                className="group flex items-center gap-3 border-b border-border/60 bg-bg-1/60 px-3 py-2 last:border-b-0 hover:bg-bg-3/60"
              >
                <span className="w-44 truncate font-mono text-body text-text-1">{version.id}</span>
                {latest && <Badge tone="primary">{t("versions.latest")}</Badge>}
                <span className="flex-1" />
                <span className="text-small text-text-2">
                  {formatDate(version.release_time, i18n.language)}
                </span>
                <span className="w-24 text-right text-small text-text-3">
                  {formatRelativeTime(new Date(version.release_time), i18n.language)}
                </span>
                <span className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                  <Gated feature="profiles">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<Plus size={14} strokeWidth={1.75} />}
                      aria-label={t("versions.createWith", { version: version.id })}
                    >
                      {t("create")}
                    </Button>
                  </Gated>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {list.length > shown && (
        <Button
          variant="ghost"
          size="sm"
          className="self-center"
          onClick={() => {
            setShown((n) => n + PAGE);
          }}
        >
          {t("versions.showMore")}
        </Button>
      )}
    </Panel>
  );
}
