/*
 * "Continue playing" box at the bottom of the rail: up to five profiles, most recently played
 * first. A click opens the profile.
 */
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { Icon } from "@/components/ui/Icon";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { useProfiles } from "@/features/profiles/queries";
import { recentlyPlayed } from "@/features/profiles/sorting";
import type { ProfileEntry } from "@/lib/ipc/bindings";

const SHOWN = 5;

function RecentProfile({ profile }: { profile: ProfileEntry }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => void navigate(ROUTES.profileDetail(profile.id))}
      className="group flex w-full items-center gap-2.5 rounded px-1.5 py-1 text-left transition-colors hover:bg-white/5"
    >
      <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-sm">
        <ProfileIcon
          id={profile.id}
          block={profile.icon_block}
          iconPath={profile.icon_path}
          size={32}
          className="h-full w-full border-0"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
          <Icon icon="solar:play-bold" className="h-4 w-4 text-white" />
        </div>
      </div>
      <div className="min-w-0 flex-1 font-minecraft normal-case">
        <div className="truncate text-sm text-white">{profile.name}</div>
        <div className="truncate text-[11px] text-white/40">
          {`${profile.minecraft_version} · ${profile.loader.kind}`}
        </div>
      </div>
    </button>
  );
}

function RecentProfiles() {
  const { t } = useTranslation();
  const { data } = useProfiles();
  const recent = recentlyPlayed(data ?? [], SHOWN);
  if (recent.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-center font-minecraft text-sm text-white/40">
        <Icon icon="solar:play-bold" className="h-8 w-8" />
        {t("railWidgets.noProfile")}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-0.5">
      {recent.map((profile) => (
        <RecentProfile key={profile.id} profile={profile} />
      ))}
    </div>
  );
}

export function RailWidgetSlot({ width, height }: { width: number; height: number }) {
  const { t } = useTranslation();
  return (
    <div className="flex shrink-0 flex-col border-t border-white/10 pt-2" style={{ width, height }}>
      <div className="flex h-7 shrink-0 items-center gap-2">
        <Icon
          icon="solar:play-bold"
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: "var(--accent)" }}
        />
        <span className="truncate font-smallcaps text-base text-white/70">
          {t("railWidgets.continue")}
        </span>
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <RecentProfiles />
      </div>
    </div>
  );
}
