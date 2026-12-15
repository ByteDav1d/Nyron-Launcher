/*
 * One profile in the list/grid/compact layout.
 * Adapted from the NoRisk Client launcher (src/components/profiles/ProfileCardV2.tsx and
 * ProfileIconV2.tsx, GPL-3.0, https://github.com/NoRiskClient/noriskclient-launcher).
 * Launching arrives with phase 2; the play action stays gated until then.
 */
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { ActionButton } from "@/components/ui/ActionButton";
import { Icon } from "@/components/ui/Icon";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { ProfileMenu } from "@/features/profiles/ProfileMenu";
import { LOADER_NAME } from "@/features/profiles/loaders";
import { useProfileUi } from "@/features/profiles/profile-store";
import { useThemeStore } from "@/features/theme/theme-store";
import type { ProfileEntry } from "@/lib/ipc/bindings";
import { featurePhase, featureVisibility } from "@/lib/features";
import { formatRelativeTime } from "@/lib/format";

export type ProfileLayout = "list" | "grid" | "compact";

const ICON_FRAME = { sm: "w-12 h-12", md: "w-16 h-16", lg: "w-20 h-20" } as const;

function ProfileIconFrame({
  profile,
  size,
}: {
  profile: ProfileEntry;
  size: keyof typeof ICON_FRAME;
}) {
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <div
      className={`${ICON_FRAME[size]} flex items-center justify-center overflow-hidden rounded-lg border-2`}
      style={{ backgroundColor: `${accent}20`, borderColor: `${accent}60` }}
    >
      <ProfileIcon
        id={profile.id}
        loader={profile.loader.kind}
        iconPath={profile.icon_path}
        size={80}
        className="h-full w-full rounded-none border-0"
      />
    </div>
  );
}

function MetaLine({ profile }: { profile: ProfileEntry }) {
  const { t, i18n } = useTranslation("profiles");
  const lastPlayed =
    profile.last_played_at === null
      ? t("meta.neverPlayed")
      : formatRelativeTime(new Date(profile.last_played_at), i18n.language);
  return (
    <div
      className="flex items-center gap-2 font-minecraft text-xs"
      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}
    >
      <div className="flex items-center gap-1 text-white/70">
        <Icon icon="solar:box-minimalistic-bold" className="h-3 w-3" />
        <span>{profile.minecraft_version}</span>
      </div>
      <div className="h-3 w-px bg-white/30" />
      <div className="flex items-center gap-1 text-white/60">
        <Icon icon="solar:pen-new-square-bold" className="h-3 w-3" />
        <span>
          {profile.loader.kind === "vanilla"
            ? LOADER_NAME.vanilla
            : (profile.loader.version ?? LOADER_NAME[profile.loader.kind])}
        </span>
      </div>
      <div className="h-3 w-px bg-white/30" />
      <div className="text-white/50">{lastPlayed}</div>
    </div>
  );
}

export function ProfileRow({
  profile,
  layout = "list",
}: {
  profile: ProfileEntry;
  layout?: ProfileLayout;
}) {
  const { t } = useTranslation(["profiles", "common"]);
  const navigate = useNavigate();
  const selectProfile = useProfileUi((s) => s.selectProfile);
  const launchVisibility = featureVisibility("launch");
  const launchEnabled = launchVisibility === "enabled";
  const launchHint = launchEnabled
    ? undefined
    : t("common:feature.unavailable", { phase: featurePhase("launch") });
  const open = (tab?: string) => {
    selectProfile(profile.id);
    const base = ROUTES.profileDetail(profile.id);
    void navigate(tab === undefined ? base : `${base}?tab=${tab}`);
  };

  const name = (
    <h3
      className="overflow-hidden font-minecraft text-sm text-ellipsis whitespace-nowrap text-white normal-case"
      style={{ textShadow: "0 2px 4px rgba(0,0,0,0.7)" }}
      title={profile.name}
    >
      {profile.name}
    </h3>
  );

  if (layout === "compact") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          open();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") open();
        }}
        className="group relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-white/10 bg-black/20 p-3 transition-all duration-200 hover:border-white/20"
      >
        <ProfileIconFrame profile={profile} size="sm" />
        <div className="w-full min-w-0 text-center">{name}</div>
      </div>
    );
  }

  if (layout === "grid") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          open();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") open();
        }}
        className="group relative flex cursor-pointer flex-col gap-3 rounded-lg border border-white/10 bg-black/20 p-3 transition-all duration-200 hover:border-white/20"
      >
        <div className="flex items-center gap-3">
          <ProfileIconFrame profile={profile} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="mb-1">{name}</div>
            <MetaLine profile={profile} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          {launchVisibility !== "hidden" && (
            <ActionButton
              icon="solar:play-bold"
              label={t("profiles:row.play")}
              variant="primary"
              size="sm"
              disabled={!launchEnabled}
              tooltip={launchHint}
            />
          )}
          <ActionButton
            icon="solar:box-bold"
            label={t("profiles:row.content")}
            size="sm"
            onClick={() => {
              open("mods");
            }}
          />
          <div className="flex-1" />
          <ActionButton
            icon="solar:settings-bold"
            size="sm"
            tooltip={t("profiles:row.settings")}
            onClick={() => {
              open("settings");
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => {
        open();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") open();
      }}
      className="group relative flex cursor-pointer items-center gap-4 rounded-lg border border-white/10 bg-black/20 p-3 transition-all duration-200 hover:border-white/20"
    >
      <ProfileIconFrame profile={profile} size="md" />

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">{name}</div>
        <MetaLine profile={profile} />
      </div>

      <div className="flex items-center gap-3">
        {launchVisibility !== "hidden" && (
          <ActionButton
            icon="solar:play-bold"
            label={t("profiles:row.play")}
            variant="primary"
            disabled={!launchEnabled}
            tooltip={launchHint}
          />
        )}
        <ActionButton
          icon="solar:box-bold"
          label={t("profiles:row.content")}
          onClick={() => {
            open("mods");
          }}
        />
        <div className="flex-1" />
        <ActionButton
          icon="solar:settings-bold"
          tooltip={t("profiles:row.settings")}
          onClick={() => {
            open("settings");
          }}
        />
        <span
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <ProfileMenu profile={profile} />
        </span>
      </div>
    </div>
  );
}
