/*
 * Minecraft version choice of the profile wizard: search, a filter for releases, snapshots or old
 * versions, and a grid of tiles. Versions come only from Mojang's manifest, in its order.
 */
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchWithFilters } from "@/components/ui/SearchWithFilters";
import { useMinecraftVersions } from "@/features/game/queries";
import type { MinecraftVersion, MinecraftVersionKind } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

type Channel = "release" | "snapshot" | "old";

/** Filter buttons in display order, with the version kinds each one shows. */
const CHANNELS: readonly { key: Channel; icon: string; kinds: readonly MinecraftVersionKind[] }[] =
  [
    { key: "release", icon: "solar:star-bold", kinds: ["release"] },
    { key: "snapshot", icon: "solar:test-tube-bold", kinds: ["snapshot"] },
    { key: "old", icon: "solar:history-bold", kinds: ["old_beta", "old_alpha"] },
  ];

/** Caption under a version id. */
function kindCaption(kind: MinecraftVersionKind): Channel | "unknown" {
  if (kind === "old_beta" || kind === "old_alpha") return "old";
  return kind;
}

function VersionTile({
  version,
  chosen,
  onPick,
}: {
  version: MinecraftVersion;
  chosen: boolean;
  onPick: () => void;
}) {
  const { t } = useTranslation("profiles");
  return (
    <button
      type="button"
      role="option"
      aria-selected={chosen}
      onClick={onPick}
      style={
        chosen
          ? {
              borderColor: "var(--accent)",
              color: "var(--accent)",
              backgroundColor: "var(--accent-a1a)",
            }
          : undefined
      }
      className={cn(
        "relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200",
        !chosen && "border-transparent bg-black/20 hover:bg-black/30",
      )}
    >
      <span className="flex flex-col items-center text-center">
        <span className="font-smallcaps text-lg text-white">{version.id}</span>
        <span className="mt-1 font-minecraft text-xs text-white/60">
          {t(`versions.kind.${kindCaption(version.kind)}`)}
        </span>
      </span>
    </button>
  );
}

export interface MinecraftVersionPickerProps {
  value: string | null;
  onChange: (id: string) => void;
}

export function MinecraftVersionPicker({ value, onChange }: MinecraftVersionPickerProps) {
  const { t } = useTranslation("profiles");
  const versions = useMinecraftVersions();
  const [channel, setChannel] = useState<Channel>("release");
  const [search, setSearch] = useState("");

  const shown = useMemo(() => {
    const kinds = CHANNELS.find((entry) => entry.key === channel)?.kinds ?? [];
    const needle = search.trim().toLowerCase();
    return (versions.data?.versions ?? []).filter(
      (version) => kinds.includes(version.kind) && version.id.toLowerCase().includes(needle),
    );
  }, [versions.data, channel, search]);

  if (versions.error)
    return <QueryErrorState error={versions.error} onRetry={() => void versions.refetch()} />;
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
          value={search}
          onChange={setSearch}
          className="max-w-none min-w-[240px] flex-1"
        />
        <div role="group" aria-label={t("versions.filterLabel")} className="flex gap-2">
          {CHANNELS.map(({ key, icon }) => (
            <Button
              key={key}
              size="sm"
              variant={channel === key ? "flat" : "ghost"}
              aria-pressed={channel === key}
              icon={<Icon icon={icon} className="h-4 w-4" />}
              onClick={() => {
                setChannel(key);
              }}
            >
              {t(`versions.${key}`)}
            </Button>
          ))}
        </div>
      </div>
      <div
        role="listbox"
        aria-label={t("create.minecraftVersion")}
        className="custom-scrollbar grid max-h-72 grid-cols-3 gap-3 overflow-x-hidden overflow-y-auto pr-1"
      >
        {shown.map((version) => (
          <VersionTile
            key={version.id}
            version={version}
            chosen={version.id === value}
            onPick={() => {
              onChange(version.id);
            }}
          />
        ))}
      </div>
      {shown.length === 0 && (
        <div className="py-8 text-center">
          <Icon icon="solar:magnifer-bold" className="mx-auto mb-2 h-12 w-12 text-white/50" />
          <p className="font-smallcaps text-xs text-white/70">
            {t("versions.noMatch", { query: search })}
          </p>
        </div>
      )}
    </div>
  );
}
