import { Icon } from "@/components/ui/Icon";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMinecraftVersions } from "@/features/game/queries";
import type { MinecraftVersionKind } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

type Filter = "release" | "snapshot" | "old";

const KINDS: Record<Filter, readonly MinecraftVersionKind[]> = {
  release: ["release"],
  snapshot: ["snapshot"],
  old: ["old_beta", "old_alpha"],
};

/** Searchable version list from Mojang's manifest (order = release time from the manifest). */
export function MinecraftVersionPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (id: string) => void;
}) {
  const { t, i18n } = useTranslation("profiles");
  const versions = useMinecraftVersions();
  const [filter, setFilter] = useState<Filter>("release");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (versions.data?.versions ?? []).filter(
      (v) => KINDS[filter].includes(v.kind) && (q === "" || v.id.toLowerCase().includes(q)),
    );
  }, [versions.data, filter, query]);

  if (versions.error) {
    return <QueryErrorState error={versions.error} onRetry={() => void versions.refetch()} />;
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <SegmentedControl
          value={filter}
          onChange={setFilter}
          label={t("versions.filterLabel")}
          options={[
            { value: "release", label: t("versions.release") },
            { value: "snapshot", label: t("versions.snapshot") },
            { value: "old", label: t("versions.old") },
          ]}
        />
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-sm border border-border-strong bg-bg-0 px-3 focus-within:border-primary">
          <Icon
            icon="solar:magnifer-bold"
            width={14}
            height={14}
            className="shrink-0 text-text-3"
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            placeholder={t("versions.search")}
            aria-label={t("versions.search")}
            className="min-w-0 flex-1 bg-transparent text-body text-text-1 outline-none placeholder:text-text-3"
          />
        </label>
      </div>
      {versions.isPending ? (
        <Skeleton className="h-40" />
      ) : (
        <div
          role="listbox"
          aria-label={t("create.minecraftVersion")}
          className="grid h-40 grid-cols-3 content-start gap-1 overflow-y-auto rounded-sm border border-border bg-bg-0/60 p-1"
        >
          {list.length === 0 && (
            <p className="col-span-3 p-3 text-center text-small text-text-3">
              {t("versions.noMatch", { query })}
            </p>
          )}
          {list.map((v) => {
            const selected = v.id === value;
            return (
              <button
                key={v.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(v.id);
                }}
                className={cn(
                  "flex items-baseline justify-between gap-2 rounded-sm border px-2.5 py-1.5 text-left transition-colors duration-(--nyr-dur-hover)",
                  selected
                    ? "border-primary bg-primary-soft text-text-1"
                    : "border-transparent text-text-2 hover:bg-bg-3 hover:text-text-1",
                )}
              >
                <span className="truncate font-mono text-small">{v.id}</span>
                <span className="shrink-0 text-[11px] text-text-3">
                  {formatDate(v.release_time, i18n.language)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
