/*
 * One profile on the profiles page, in one of three layouts: a full-width row, a grid card or a
 * compact tile. Clicking it opens the profile; the buttons jump to its mods or settings.
 */
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ROUTES } from "@/app/routes";
import { ActionButton } from "@/components/ui/ActionButton";
import { Icon } from "@/components/ui/Icon";
import { usePlayAction } from "@/features/launch/useProfilePlay";
import { LOADER_NAME } from "@/features/profiles/loaders";
import { useProfileUi } from "@/features/profiles/profile-store";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { ProfileMenu } from "@/features/profiles/ProfileMenu";
import { featureVisibility } from "@/lib/features";
import { formatRelativeTime } from "@/lib/format";
import type { ProfileEntry } from "@/lib/ipc/bindings";

export type ProfileLayout = "list" | "grid" | "compact";

const ICON_SIZE = { small: "w-12 h-12", medium: "w-16 h-16" } as const;
const SURFACE =
  "group relative flex cursor-pointer rounded-lg border border-white/10 bg-black/20 p-3 transition-all duration-200 hover:border-white/20";
const SHADOW_SOFT = { textShadow: "0 1px 2px rgba(0,0,0,0.5)" } as const;
const SHADOW_NAME = { textShadow: "0 2px 4px rgba(0,0,0,0.7)" } as const;

function Picture({ profile, size }: { profile: ProfileEntry; size: keyof typeof ICON_SIZE }) {
  return (
    <div
      style={{ backgroundColor: "var(--accent-a20)", borderColor: "var(--accent-a60)" }}
      className={`${ICON_SIZE[size]} flex items-center justify-center overflow-hidden rounded-lg border-2`}
    >
      <ProfileIcon
        id={profile.id}
        block={profile.icon_block}
        iconPath={profile.icon_path}
        size={80}
        className="h-full w-full rounded-none border-0"
      />
    </div>
  );
}

function Name({ profile }: { profile: ProfileEntry }) {
  return (
    <h3
      title={profile.name}
      style={SHADOW_NAME}
      className="overflow-hidden font-minecraft text-sm text-ellipsis whitespace-nowrap text-white normal-case"
    >
      {profile.name}
    </h3>
  );
}

/** Loader version for modded profiles, otherwise the loader's name. */
function loaderText({ loader }: ProfileEntry): string {
  if (loader.kind === "vanilla") return LOADER_NAME.vanilla;
  return loader.version ?? LOADER_NAME[loader.kind];
}

function Facts({ profile }: { profile: ProfileEntry }) {
  const { t, i18n } = useTranslation("profiles");
  const played = profile.last_played_at;
  const divider = <div className="h-3 w-px bg-white/30" />;
  return (
    <div style={SHADOW_SOFT} className="flex items-center gap-2 font-minecraft text-xs">
      <div className="flex items-center gap-1 text-white/70">
        <Icon icon="solar:box-minimalistic-bold" className="h-3 w-3" />
        <span>{profile.minecraft_version}</span>
      </div>
      {divider}
      <div className="flex items-center gap-1 text-white/60">
        <Icon icon="solar:pen-new-square-bold" className="h-3 w-3" />
        <span>{loaderText(profile)}</span>
      </div>
      {divider}
      <div className="text-white/50">
        {played === null
          ? t("meta.neverPlayed")
          : formatRelativeTime(new Date(played), i18n.language)}
      </div>
    </div>
  );
}

function Play({ profile, small }: { profile: ProfileEntry; small: boolean }) {
  const action = usePlayAction(profile);
  return (
    <ActionButton
      icon="solar:play-bold"
      label={action.label}
      variant="primary"
      size={small ? "sm" : undefined}
      disabled={action.disabled}
      tooltip={action.tooltip}
      onClick={action.onClick}
    />
  );
}

/** Play, mods and settings; the full row also gets the "more" menu. */
function Actions({
  profile,
  small,
  open,
  menu,
}: {
  profile: ProfileEntry;
  small: boolean;
  open: (tab?: string) => void;
  menu: boolean;
}) {
  const { t } = useTranslation(["profiles", "common"]);
  const size = small ? "sm" : undefined;
  return (
    <div className={small ? "flex items-center gap-2" : "flex items-center gap-3"}>
      {featureVisibility("launch") !== "hidden" && <Play profile={profile} small={small} />}
      <ActionButton
        icon="solar:box-bold"
        label={t("profiles:row.content")}
        size={size}
        onClick={() => {
          open("mods");
        }}
      />
      <div className="flex-1" />
      <ActionButton
        icon="solar:settings-bold"
        size={size}
        tooltip={t("profiles:row.settings")}
        onClick={() => {
          open("settings");
        }}
      />
      {menu && (
        <span
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          <ProfileMenu profile={profile} />
        </span>
      )}
    </div>
  );
}

/** Clickable surface that opens the profile, also with Enter. */
function Surface({
  layout,
  onOpen,
  children,
}: {
  layout: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter") onOpen();
      }}
      className={`${SURFACE} ${layout}`}
    >
      {children}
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
  const navigate = useNavigate();
  const select = useProfileUi((ui) => ui.selectProfile);
  const open = (tab?: string) => {
    select(profile.id);
    const page = ROUTES.profileDetail(profile.id);
    void navigate(tab === undefined ? page : `${page}?tab=${tab}`);
  };
  const openPage = () => {
    open();
  };

  if (layout === "compact") {
    return (
      <Surface layout="flex-col items-center gap-2" onOpen={openPage}>
        <Picture profile={profile} size="small" />
        <div className="w-full min-w-0 text-center">
          <Name profile={profile} />
        </div>
      </Surface>
    );
  }
  if (layout === "grid") {
    return (
      <Surface layout="flex-col gap-3" onOpen={openPage}>
        <div className="flex items-center gap-3">
          <Picture profile={profile} size="small" />
          <div className="min-w-0 flex-1">
            <div className="mb-1">
              <Name profile={profile} />
            </div>
            <Facts profile={profile} />
          </div>
        </div>
        <Actions profile={profile} small open={open} menu={false} />
      </Surface>
    );
  }
  return (
    <Surface layout="items-center gap-4" onOpen={openPage}>
      <Picture profile={profile} size="medium" />
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <Name profile={profile} />
        </div>
        <Facts profile={profile} />
      </div>
      <Actions profile={profile} small={false} open={open} menu />
    </Surface>
  );
}
