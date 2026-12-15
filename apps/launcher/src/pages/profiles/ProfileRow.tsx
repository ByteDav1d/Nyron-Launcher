import { Package, Play, Settings } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Button } from "@/components/ui/Button";
import { Gated } from "@/components/ui/Gated";
import { IconButton } from "@/components/ui/IconButton";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { ProfileMenu } from "@/features/profiles/ProfileMenu";
import { ProfileMeta } from "@/features/profiles/ProfileMeta";
import { useProfileUi } from "@/features/profiles/profile-store";
import type { ProfileEntry } from "@/lib/ipc/bindings";
import { cn } from "@/lib/cn";

/** One profile in the list (reference: icon, name, meta line, PLAY · CONTENT · ⚙). */
export function ProfileRow({ profile }: { profile: ProfileEntry }) {
  const { t } = useTranslation("profiles");
  const navigate = useNavigate();
  const selected = useProfileUi((s) => s.selectedProfileId === profile.id);
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const open = (tab?: string) => {
    const base = ROUTES.profileDetail(profile.id);
    void navigate(tab === undefined ? base : `${base}?tab=${tab}`);
  };

  return (
    <li
      className={cn(
        "group relative flex items-center gap-4 rounded-sm border bg-bg-1/80 p-3 transition-colors duration-(--nyr-dur-hover) ease-nyr",
        selected ? "border-primary/60" : "border-border hover:border-border-strong",
      )}
    >
      {selected && <span className="absolute inset-y-2 left-0 w-0.5 bg-primary" aria-hidden />}
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-4 text-left"
        onClick={() => {
          selectProfile(profile.id);
          open();
        }}
      >
        <ProfileIcon
          id={profile.id}
          loader={profile.loader.kind}
          iconPath={profile.icon_path}
          size={56}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[17px] text-text-1">
            {profile.name}
          </span>
          <span className="mt-1 block">
            <ProfileMeta profile={profile} />
          </span>
        </span>
      </button>
      <div className="flex shrink-0 items-center gap-2">
        <Gated feature="launch">
          <Button variant="primary" size="sm" icon={<Play size={14} strokeWidth={2} />}>
            {t("row.play")}
          </Button>
        </Gated>
        <Button
          size="sm"
          icon={<Package size={14} strokeWidth={1.75} />}
          onClick={() => {
            open("mods");
          }}
        >
          {t("row.content")}
        </Button>
        <IconButton
          label={t("row.settings")}
          icon={<Settings size={16} strokeWidth={1.75} />}
          onClick={() => {
            open("settings");
          }}
        />
        <ProfileMenu profile={profile} />
      </div>
    </li>
  );
}
