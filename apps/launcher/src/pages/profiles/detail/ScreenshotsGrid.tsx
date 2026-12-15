import { convertFileSrc } from "@tauri-apps/api/core";
import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/toast-store";
import { useProfileScreenshots } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import type { Screenshot } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { formatDateTime } from "@/lib/format";

/** Screenshots taken in this profile, newest first, with a large preview. */
export function ScreenshotsGrid({ profileId }: { profileId: string }) {
  const { t, i18n } = useTranslation(["profiles", "common", "errors"]);
  const shots = useProfileScreenshots(profileId);
  const [preview, setPreview] = useState<Screenshot | null>(null);
  const fail = (error: unknown) => {
    toast.error(t("profiles:actions.openFolderFailed"), errorMessage(error));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-minecraft text-xs text-white/45">
          {shots.data !== undefined &&
            t("profiles:screenshots.count", { count: shots.data.length })}
        </span>
        <Button
          icon={<Icon icon="solar:folder-open-bold" width={15} height={15} />}
          onClick={() => {
            commands.profileOpenFolder(profileId, "screenshots").catch(fail);
          }}
        >
          {t("profiles:screenshots.openFolder")}
        </Button>
      </div>
      {shots.isPending ? (
        <div className="grid grid-cols-3 gap-2">
          <Skeleton className="aspect-video" />
          <Skeleton className="aspect-video" />
          <Skeleton className="aspect-video" />
        </div>
      ) : shots.error ? (
        <QueryErrorState error={shots.error} onRetry={() => void shots.refetch()} />
      ) : shots.data.length === 0 ? (
        <EmptyState
          className="flex-1"
          icon={<Icon icon="solar:camera-bold" width={22} height={22} />}
          title={t("profiles:screenshots.empty")}
          description={t("profiles:screenshots.emptyText")}
        />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2">
          {shots.data.map((shot) => (
            <li key={shot.file_name}>
              <button
                type="button"
                onClick={() => {
                  setPreview(shot);
                }}
                className="group block w-full overflow-hidden rounded-sm border border-white/10 bg-black/40 text-left hover:border-primary"
              >
                <img
                  src={convertFileSrc(shot.path)}
                  alt={shot.file_name}
                  loading="lazy"
                  className="aspect-video w-full object-cover transition-transform duration-(--nyr-dur-panel) group-hover:scale-[1.03]"
                />
                <span className="block truncate px-2 py-1 text-[11px] text-white/45">
                  {shot.taken_at === null
                    ? shot.file_name
                    : formatDateTime(shot.taken_at, i18n.language)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={preview !== null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        title={preview?.file_name ?? ""}
        size="lg"
        footer={
          <>
            <Button
              icon={<Icon icon="solar:square-arrow-right-up-bold" width={15} height={15} />}
              onClick={() => {
                if (preview !== null) {
                  commands.profileScreenshotOpen(profileId, preview.file_name).catch(fail);
                }
              }}
            >
              {t("profiles:screenshots.openExternal")}
            </Button>
            <Button
              icon={<Icon icon="solar:close-circle-bold" width={15} height={15} />}
              onClick={() => {
                setPreview(null);
              }}
            >
              {t("common:actions.close")}
            </Button>
          </>
        }
      >
        {preview !== null && (
          <img
            src={convertFileSrc(preview.path)}
            alt={preview.file_name}
            className="max-h-[60vh] w-full rounded-sm object-contain"
          />
        )}
      </Modal>
    </div>
  );
}
