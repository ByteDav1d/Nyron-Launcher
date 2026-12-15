import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { IconButton } from "@/components/ui/IconButton";
import { toast } from "@/components/ui/toast-store";
import { LOADER_COLOR, loaderLabel } from "@/features/profiles/loaders";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { ProfileMenu } from "@/features/profiles/ProfileMenu";
import { ProfileMeta } from "@/features/profiles/ProfileMeta";
import { useProfileGroups } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import type { ProfileEntry } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";

/** Top of the detail page: icon, name, chips and the main actions. */
export function ProfileHeader({
  profile,
  onSettings,
  settingsActive,
}: {
  profile: ProfileEntry;
  onSettings: () => void;
  settingsActive: boolean;
}) {
  const { t } = useTranslation(["profiles", "common", "errors"]);
  const navigate = useNavigate();
  const groups = useProfileGroups();
  const group = groups.data?.find((g) => g.id === profile.group_id);

  return (
    <header className="flex shrink-0 items-start gap-4 rounded-sm border border-border bg-bg-1/80 p-4">
      <IconButton
        label={t("profiles:detail.backToList")}
        icon={<Icon icon="solar:arrow-left-bold" width={18} height={18} />}
        onClick={() => void navigate(ROUTES.profiles)}
      />
      <ProfileIcon
        id={profile.id}
        loader={profile.loader.kind}
        iconPath={profile.icon_path}
        size={72}
      />
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[26px] leading-tight text-text-1">
          {profile.name}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Badge tone="neutral">
            <Icon icon="solar:gamepad-bold" width={12} height={12} />
            {profile.minecraft_version}
          </Badge>
          <Badge tone="neutral">
            <span
              className="size-2 rounded-[1px]"
              style={{ background: LOADER_COLOR[profile.loader.kind] }}
            />
            {loaderLabel(profile)}
          </Badge>
          {group !== undefined && <Badge tone="primary">{group.name}</Badge>}
          {profile.shared_game_dir && <Badge tone="warning">{t("profiles:detail.shared")}</Badge>}
        </div>
        <div className="mt-2">
          <ProfileMeta profile={profile} withVersion={false} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Gated feature="launch">
          <Button size="md" icon={<Icon icon="solar:play-bold" width={16} height={16} />}>
            {t("profiles:row.play")}
          </Button>
        </Gated>
        <IconButton
          label={t("profiles:row.settings")}
          icon={<Icon icon="solar:settings-bold" width={18} height={18} />}
          active={settingsActive}
          onClick={onSettings}
        />
        <IconButton
          label={t("profiles:actions.openFolder")}
          icon={<Icon icon="solar:folder-open-bold" width={18} height={18} />}
          onClick={() => {
            commands.profileOpenFolder(profile.id, "game").catch((error: unknown) => {
              toast.error(t("profiles:actions.openFolderFailed"), errorMessage(error));
            });
          }}
        />
        <ProfileMenu
          profile={profile}
          afterDelete={() => void navigate(ROUTES.profiles, { replace: true })}
        />
      </div>
    </header>
  );
}
