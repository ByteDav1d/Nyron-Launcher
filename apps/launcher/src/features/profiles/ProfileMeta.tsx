import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import type { ProfileEntry } from "@/lib/ipc/bindings";
import { formatDuration, formatRelativeTime } from "@/lib/format";

import { LOADER_COLOR, loaderLabel } from "./loaders";

/** "26.4 | Fabric 0.20.1 | vor 2 Std. | 1:12 h" – the meta line of a profile. */
export function ProfileMeta({
  profile,
  withVersion = true,
}: {
  profile: ProfileEntry;
  /** Off where version and loader already show as chips. */
  withVersion?: boolean;
}) {
  const { t, i18n } = useTranslation("profiles");
  const lastPlayed =
    profile.last_played_at === null
      ? t("meta.neverPlayed")
      : formatRelativeTime(new Date(profile.last_played_at), i18n.language);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-text-2">
      {withVersion && (
        <>
          <span className="flex items-center gap-1.5">
            <Icon icon="solar:gamepad-bold" width={13} height={13} className="text-text-3" />
            <span className="font-mono">{profile.minecraft_version}</span>
          </span>
          <span className="h-3 w-px bg-border-strong" />
          <span className="flex items-center gap-1.5">
            <Icon
              icon="solar:box-bold"
              width={13}
              height={13}
              style={{ color: LOADER_COLOR[profile.loader.kind] }}
            />
            {loaderLabel(profile)}
          </span>
          <span className="h-3 w-px bg-border-strong" />
        </>
      )}
      <span className="flex items-center gap-1.5">
        <Icon icon="solar:clock-circle-bold" width={13} height={13} className="text-text-3" />
        {lastPlayed}
      </span>
      {profile.play_time_secs > 0 && (
        <>
          <span className="h-3 w-px bg-border-strong" />
          <span className="flex items-center gap-1.5">
            <Icon icon="solar:stopwatch-bold" width={13} height={13} className="text-text-3" />
            {formatDuration(profile.play_time_secs)}
          </span>
        </>
      )}
    </div>
  );
}
