import { convertFileSrc } from "@tauri-apps/api/core";
import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/toast-store";
import { useProfileWorlds } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import { commands } from "@/lib/ipc/commands";
import { formatBytes, formatRelativeTime } from "@/lib/format";

/** Single-player worlds of the profile (folder, icon, last played, size, data packs). */
export function WorldsList({ profileId }: { profileId: string }) {
  const { t, i18n } = useTranslation(["profiles", "errors"]);
  const worlds = useProfileWorlds(profileId);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-minecraft text-xs text-white/45">
          {worlds.data !== undefined && t("profiles:worlds.count", { count: worlds.data.length })}
        </span>
        <Button
          icon={<Icon icon="solar:folder-open-bold" width={15} height={15} />}
          onClick={() => {
            commands.profileOpenFolder(profileId, "saves").catch((error: unknown) => {
              toast.error(t("profiles:actions.openFolderFailed"), errorMessage(error));
            });
          }}
        >
          {t("profiles:worlds.openFolder")}
        </Button>
      </div>
      {worlds.isPending ? (
        <div className="grid grid-cols-2 gap-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : worlds.error ? (
        <QueryErrorState error={worlds.error} onRetry={() => void worlds.refetch()} />
      ) : worlds.data.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={<Icon icon="solar:earth-bold" width={22} height={22} />}
          title={t("profiles:worlds.empty")}
          description={t("profiles:worlds.emptyText")}
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-2">
          {worlds.data.map((world) => (
            <li
              key={world.folder}
              className="flex items-center gap-3 rounded-sm border border-white/10 bg-black/20 p-3"
            >
              {world.icon !== null ? (
                <img
                  src={convertFileSrc(world.icon)}
                  alt=""
                  className="size-14 shrink-0 rounded-sm border border-white/10 [image-rendering:pixelated]"
                />
              ) : (
                <span className="grid size-14 shrink-0 place-items-center rounded-sm border border-white/10 bg-black/40 text-white/45">
                  <Icon icon="solar:earth-bold" width={22} height={22} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[15px] text-white">{world.folder}</p>
                <p className="font-minecraft text-xs text-white/70">
                  {world.last_played === null
                    ? t("profiles:meta.neverPlayed")
                    : formatRelativeTime(new Date(world.last_played), i18n.language)}
                  {" · "}
                  {formatBytes(world.size, i18n.language)}
                </p>
                {world.datapack_count > 0 && (
                  <p className="flex items-center gap-1 text-[11px] text-white/45">
                    <Icon icon="solar:box-minimalistic-bold" width={11} height={11} />
                    {t("profiles:worlds.datapacks", { count: world.datapack_count })}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
