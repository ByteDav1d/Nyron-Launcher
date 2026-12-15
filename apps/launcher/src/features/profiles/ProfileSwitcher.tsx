import { Icon } from "@/components/ui/Icon";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { cn } from "@/lib/cn";

import { loaderLabel } from "./loaders";
import { ProfileIcon } from "./ProfileIcon";
import { useProfileUi } from "./profile-store";
import { useProfiles } from "./queries";
import { arrangeProfiles } from "./sorting";
import { useSelectedProfile } from "./useSelectedProfile";

/**
 * Profile choice for the play action, opened from the arrow segment next to it (reference:
 * launch button with a dropdown). Also offers "new profile" and "all profiles".
 */
export function ProfileSwitcher({ trigger }: { trigger: ReactNode }) {
  const { t } = useTranslation("profiles");
  const navigate = useNavigate();
  const profiles = useProfiles();
  const selected = useSelectedProfile();
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const setCreateOpen = useProfileUi((s) => s.setCreateOpen);
  const list = arrangeProfiles(profiles.data ?? [], {
    group: "all",
    query: "",
    sort: "last_played",
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="max-h-96 w-72 overflow-y-auto">
        <DropdownMenuLabel>{t("switcher.label")}</DropdownMenuLabel>
        {list.map((profile) => (
          <DropdownMenuItem
            key={profile.id}
            className={cn("h-auto py-1.5", profile.id === selected?.id && "bg-primary-soft")}
            onSelect={() => {
              selectProfile(profile.id);
            }}
          >
            <ProfileIcon
              id={profile.id}
              loader={profile.loader.kind}
              iconPath={profile.icon_path}
              size={28}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{profile.name}</span>
              <span className="block truncate text-[11px] text-white/45">
                {profile.minecraft_version} · {loaderLabel(profile)}
              </span>
            </span>
          </DropdownMenuItem>
        ))}
        {list.length > 0 && <DropdownMenuSeparator />}
        <DropdownMenuItem
          icon={<Icon icon="solar:add-circle-bold" width={15} height={15} />}
          onSelect={() => {
            setCreateOpen(true);
          }}
        >
          {t("switcher.create")}
        </DropdownMenuItem>
        <DropdownMenuItem
          icon={<Icon icon="solar:list-bold" width={15} height={15} />}
          onSelect={() => void navigate(ROUTES.profiles)}
        >
          {t("switcher.all")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
