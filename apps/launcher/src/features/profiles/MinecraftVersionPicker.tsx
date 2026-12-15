/*
 * Minecraft version grid of the profile wizard.
 * Adapted from the NoRisk Client launcher (src/components/profiles/wizard-v2/ProfileWizardV2.tsx,
 * GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher). Versions come from Mojang's
 * manifest only.
 */
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchWithFilters } from "@/components/ui/SearchWithFilters";
import { useMinecraftVersions } from "@/features/game/queries";
import { useThemeStore } from "@/features/theme/theme-store";
import type { MinecraftVersionKind } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

type Filter = "release" | "snapshot" | "old";

const KINDS: Record<Filter, readonly MinecraftVersionKind[]> = {
  release: ["release"],
  snapshot: ["snapshot"],
  old: ["old_beta", "old_alpha"],
};

const FILTERS: readonly { key: Filter; icon: string }[] = [
  { key: "release", icon: "solar:star-bold" },
  { key: "snapshot", icon: "solar:test-tube-bold" },
  { key: "old", icon: "solar:history-bold" },
];

const KIND_LABEL: Record<MinecraftVersionKind, Filter | "unknown"> = {
  release: "release",
  snapshot: "snapshot",
  old_beta: "old",
  old_alpha: "old",
  unknown: "unknown",
};

/** Searchable version grid from Mojang's manifest (order = release time from the manifest). */
export function MinecraftVersionPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (id: string) => void;
}) {
  const { t } = useTranslation("profiles");
  const accent = useThemeStore((state) => state.accentColor.value);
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

  if (versions.isPending) {
    return (
      <div className="flex h-64 flex-col items-center justify-center">
        <Icon icon="svg-spinners:ring-resize" className="mb-4 h-12 w-12 text-white" />
        <p className="font-smallcaps text-sm text-white">{t("create.loadingVersions")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <SearchWithFilters
          placeholder={t("versions.search")}
          value={query}
          onChange={setQuery}
          className="max-w-none min-w-[240px] flex-1"
        />
        <div role="group" aria-label={t("versions.filterLabel")} className="flex gap-2">
          {FILTERS.map((entry) => (
            <Button
              key={entry.key}
              variant={filter === entry.key ? "flat" : "ghost"}
              size="sm"
              aria-pressed={filter === entry.key}
              icon={<Icon icon={entry.icon} className="h-4 w-4" />}
              onClick={() => {
                setFilter(entry.key);
              }}
            >
              {t(`versions.${entry.key}`)}
            </Button>
          ))}
        </div>
      </div>

      <div
        role="listbox"
        aria-label={t("create.minecraftVersion")}
        className="custom-scrollbar grid max-h-72 grid-cols-3 gap-3 overflow-x-hidden overflow-y-auto pr-1"
      >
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
                "relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200",
                selected ? "" : "border-transparent bg-black/20 hover:bg-black/30",
              )}
              style={
                selected
                  ? { borderColor: accent, color: accent, backgroundColor: `${accent}1a` }
                  : undefined
              }
            >
              <span className="flex flex-col items-center text-center">
                <span className="font-smallcaps text-lg text-white">{v.id}</span>
                <span className="mt-1 font-minecraft text-xs text-white/60">
                  {t(`versions.kind.${KIND_LABEL[v.kind]}`)}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {list.length === 0 && (
        <div className="py-8 text-center">
          <Icon icon="solar:magnifer-bold" className="mx-auto mb-2 h-12 w-12 text-white/50" />
          <p className="font-smallcaps text-xs text-white/70">{t("versions.noMatch", { query })}</p>
        </div>
      )}
    </div>
  );
}
