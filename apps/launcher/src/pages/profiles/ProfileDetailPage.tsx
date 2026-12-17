/*
 * One profile: top bar, hero with chips and play button, section navigation in the rail.
 * Layout adapted from the NoRisk Client launcher (src/components/profiles/v3/
 * ProfileDetailViewV3.tsx and ProfileLeftRailV3.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useSearchParams } from "react-router";

import { ROUTES } from "@/app/routes";
import { RailHeader, RailPanel } from "@/components/layout/Rail";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Gated } from "@/components/ui/Gated";
import { Icon } from "@/components/ui/Icon";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/toast-store";
import { Tooltip } from "@/components/ui/Tooltip";
import { usePlayAction } from "@/features/launch/useProfilePlay";
import { LOADER_COLOR, loaderLabel } from "@/features/profiles/loaders";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";
import { ProfileMenu } from "@/features/profiles/ProfileMenu";
import { useProfile, useProfileContent, useProfileGroups } from "@/features/profiles/queries";
import { useThemeStore } from "@/features/theme/theme-store";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/errors";
import { formatDuration, formatRelativeTime } from "@/lib/format";
import type { ContentKind, ProfileEntry } from "@/lib/ipc/bindings";
import { commands, toAppError } from "@/lib/ipc/commands";

import { ChangeVersionDialog } from "./detail/ChangeVersionDialog";
import { ContentList } from "./detail/ContentList";
import { LogsView } from "./detail/LogsView";
import { ProfileDropZone } from "./detail/ProfileDropZone";
import { ProfileSettings } from "./detail/ProfileSettings";
import { ScreenshotsGrid } from "./detail/ScreenshotsGrid";
import { WorldsList } from "./detail/WorldsList";

const CONTENT_TABS = {
  mods: { kind: "mod", icon: "solar:bolt-bold-duotone" },
  resource_packs: { kind: "resource_pack", icon: "solar:gallery-bold-duotone" },
  shader_packs: { kind: "shader_pack", icon: "solar:sun-bold-duotone" },
  data_packs: { kind: "data_pack", icon: "solar:database-bold-duotone" },
} as const satisfies Record<string, { kind: ContentKind; icon: string }>;
const WORLD_TABS = {
  worlds: "solar:planet-bold-duotone",
  screenshots: "solar:camera-bold-duotone",
  logs: "solar:code-square-bold-duotone",
} as const;

type ContentTab = keyof typeof CONTENT_TABS;
type WorldTab = keyof typeof WORLD_TABS;
type Tab = ContentTab | WorldTab | "settings";

function isContentTab(value: string): value is ContentTab {
  return value in CONTENT_TABS;
}
function isWorldTab(value: string): value is WorldTab {
  return value in WORLD_TABS;
}

function parseTab(value: string | null): Tab {
  if (value === null) return "mods";
  if (isContentTab(value) || isWorldTab(value) || value === "settings") return value;
  return "mods";
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <span aria-label={label} title={label} className="inline-flex items-center gap-1.5">
      <Icon icon={icon} className="h-3.5 w-3.5 shrink-0" />
      {value}
    </span>
  );
}

/** Hero chip (reference: editable chips; here the version chip opens the version dialog). */
function Chip({
  icon,
  children,
  onClick,
}: {
  icon: ReactNode;
  children: ReactNode;
  onClick?: () => void;
}) {
  const className =
    "group inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 font-minecraft text-sm text-white/75 transition-colors";
  if (onClick === undefined) {
    return (
      <span className={className}>
        {icon}
        <span>{children}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        className,
        "cursor-pointer hover:border-white/20 hover:bg-black/40 hover:text-white",
      )}
    >
      {icon}
      <span>{children}</span>
      <Icon
        icon="solar:pen-bold"
        className="ml-0.5 h-3.5 w-3.5 shrink-0 opacity-40 transition-opacity group-hover:opacity-80"
      />
    </button>
  );
}

function RailNavButton({
  icon,
  label,
  count,
  active,
  onClick,
}: {
  icon: string;
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded border px-3 py-[2px] text-left transition-colors",
        active
          ? "border-white/20 bg-white/10 text-white"
          : "border-transparent text-white/60 hover:bg-white/5 hover:text-white",
      )}
    >
      <Icon icon={icon} className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate font-minecraft text-sm tracking-wide uppercase">
        {label}
      </span>
      {count !== undefined && count > 0 && (
        <span className="font-minecraft text-xs text-white/45 tabular-nums">{count}</span>
      )}
    </button>
  );
}

function ProfileRail({
  profileId,
  tab,
  onChange,
}: {
  profileId: string;
  tab: Tab;
  onChange: (tab: Tab) => void;
}) {
  const { t } = useTranslation("profiles");
  const mods = useProfileContent(profileId, "mod");
  const groups = [
    {
      label: t("detail.contentGroup"),
      items: (Object.keys(CONTENT_TABS) as ContentTab[]).map((key) => ({
        key,
        icon: CONTENT_TABS[key].icon,
        count: key === "mods" ? mods.data?.length : undefined,
      })),
    },
    {
      label: t("detail.worldGroup"),
      items: (Object.keys(WORLD_TABS) as WorldTab[]).map((key) => ({
        key,
        icon: WORLD_TABS[key],
        count: undefined,
      })),
    },
  ];
  return (
    <nav aria-label={t("detail.navLabel")} className="flex min-h-0 flex-1 flex-col">
      {groups.map((group) => (
        <div key={group.label} className="mb-2">
          <div className="mb-1 px-4 font-minecraft text-xs tracking-wider text-white/60 uppercase">
            {group.label}
          </div>
          <div className="px-2">
            {group.items.map((item) => (
              <RailNavButton
                key={item.key}
                icon={item.icon}
                label={t(`detail.tabs.${item.key}`)}
                count={item.count}
                active={tab === item.key}
                onClick={() => {
                  onChange(item.key);
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function ProfileHero({
  profile,
  settingsActive,
  onSettings,
}: {
  profile: ProfileEntry;
  settingsActive: boolean;
  onSettings: () => void;
}) {
  const { t, i18n } = useTranslation(["profiles", "common"]);
  const navigate = useNavigate();
  const accent = useThemeStore((state) => state.accentColor.value);
  const groups = useProfileGroups();
  const group = groups.data?.find((entry) => entry.id === profile.group_id);
  const [versionOpen, setVersionOpen] = useState(false);
  const lastPlayed =
    profile.last_played_at === null
      ? t("profiles:meta.neverPlayed")
      : formatRelativeTime(new Date(profile.last_played_at), i18n.language);
  const iconButton =
    "rounded p-2 text-white/50 transition-colors hover:bg-white/5 hover:text-white";

  return (
    <div className="border-b border-white/5">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/5 px-5">
        <button
          type="button"
          onClick={() => void navigate(ROUTES.profiles)}
          className="flex items-center gap-2 text-white/60 transition-colors hover:text-white"
        >
          <Icon icon="solar:arrow-left-linear" className="h-4 w-4" />
          <span className="font-minecraft text-xs tracking-wider uppercase">
            {t("profiles:detail.back")}
          </span>
          <span className="text-white/30">/</span>
          <span className="max-w-[240px] truncate font-minecraft text-xs text-white/80 normal-case">
            {profile.name}
          </span>
        </button>
        <div className="relative flex items-center gap-1">
          <Tooltip content={t("profiles:actions.openFolder")}>
            <button
              type="button"
              aria-label={t("profiles:actions.openFolder")}
              className={iconButton}
              onClick={() => {
                commands.profileOpenFolder(profile.id, "game").catch((error: unknown) => {
                  toast.error(t("profiles:actions.openFolderFailed"), errorMessage(error));
                });
              }}
            >
              <Icon icon="solar:folder-linear" className="h-4 w-4" />
            </button>
          </Tooltip>
          <div className="mx-1 h-5 w-px bg-white/10" />
          <ProfileMenu
            profile={profile}
            afterDelete={() => void navigate(ROUTES.profiles, { replace: true })}
          />
        </div>
      </div>

      <div className="shrink-0 px-5 py-2.5">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <ProfileIcon
              id={profile.id}
              block={profile.icon_block}
              iconPath={profile.icon_path}
              size={64}
              className="h-16 w-16 rounded-lg ring-1 ring-white/10"
            />
            <span
              aria-hidden="true"
              className="absolute -right-1 -bottom-1 h-4 w-4 border-2 border-black/80"
              style={{ backgroundColor: LOADER_COLOR[profile.loader.kind] }}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-baseline gap-3">
              <h1 className="truncate font-minecraft text-2xl text-white normal-case">
                {profile.name}
              </h1>
              <span className="flex shrink-0 items-center gap-3 font-minecraft text-sm whitespace-nowrap text-white/45">
                <Stat
                  icon="solar:clock-circle-bold"
                  label={t("profiles:sort.lastPlayed")}
                  value={lastPlayed}
                />
                {profile.play_time_secs > 0 && (
                  <Stat
                    icon="solar:hourglass-bold"
                    label={t("profiles:detail.playtime")}
                    value={formatDuration(profile.play_time_secs)}
                  />
                )}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Chip
                icon={<Icon icon="solar:gamepad-bold" className="h-4 w-4 shrink-0" />}
                onClick={() => {
                  setVersionOpen(true);
                }}
              >
                {profile.minecraft_version}
              </Chip>
              <Chip
                icon={
                  <Icon
                    icon="solar:box-bold"
                    className="h-4 w-4 shrink-0"
                    style={{ color: LOADER_COLOR[profile.loader.kind] }}
                  />
                }
              >
                {loaderLabel(profile)}
              </Chip>
              <Chip icon={<Icon icon="solar:folder-bold" className="h-4 w-4 shrink-0" />}>
                {group === undefined ? (
                  <span className="text-white/40 italic">{t("profiles:detail.noGroup")}</span>
                ) : (
                  group.name
                )}
              </Chip>
              {profile.shared_game_dir && (
                <Chip icon={<Icon icon="solar:link-bold" className="h-4 w-4 shrink-0" />}>
                  {t("profiles:detail.shared")}
                </Chip>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Gated feature="launch">
              <DetailPlayButton profile={profile} />
            </Gated>
            <Tooltip content={t("profiles:row.settings")}>
              <button
                type="button"
                aria-label={t("profiles:row.settings")}
                aria-pressed={settingsActive}
                onClick={onSettings}
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-lg border transition-colors",
                  settingsActive
                    ? "text-white"
                    : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/10 hover:text-white",
                )}
                style={
                  settingsActive
                    ? { backgroundColor: `${accent}30`, borderColor: `${accent}80` }
                    : undefined
                }
              >
                <Icon icon="solar:settings-bold" className="h-5 w-5" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
      <ChangeVersionDialog profile={profile} open={versionOpen} onOpenChange={setVersionOpen} />
    </div>
  );
}

export function ProfileDetailPage() {
  const { t } = useTranslation("profiles");
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = parseTab(params.get("tab"));
  const profile = useProfile(id);
  const go = (next: Tab) => {
    setParams({ tab: next }, { replace: true });
  };

  if (profile.isPending) {
    return (
      <div className="flex h-full flex-col gap-3 p-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-48" />
      </div>
    );
  }
  if (profile.error) {
    if (toAppError(profile.error).code !== "NotFound") {
      return (
        <div className="p-4">
          <QueryErrorState error={profile.error} onRetry={() => void profile.refetch()} />
        </div>
      );
    }
    return (
      <div className="h-full p-4">
        <EmptyState
          fullHeight
          icon="solar:file-bold"
          title={t("detail.notFoundTitle")}
          description={t("detail.notFoundDescription")}
          action={
            <Button tone="neutral" onClick={() => void navigate(ROUTES.profiles)}>
              {t("detail.backToList")}
            </Button>
          }
        />
      </div>
    );
  }

  const entry = profile.data;
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <RailHeader>
        <ProfileHero
          profile={entry}
          settingsActive={tab === "settings"}
          onSettings={() => {
            go(tab === "settings" ? "mods" : "settings");
          }}
        />
      </RailHeader>

      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          {isContentTab(tab) && (
            <ContentList key={tab} profileId={entry.id} kind={CONTENT_TABS[tab].kind} />
          )}
          {tab === "worlds" && <WorldsList profileId={entry.id} />}
          {tab === "screenshots" && <ScreenshotsGrid profileId={entry.id} />}
          {tab === "logs" && <LogsView profileId={entry.id} />}
          {tab === "settings" && <ProfileSettings key={entry.id} profile={entry} />}
        </div>
        <ProfileDropZone
          profileId={entry.id}
          onImported={(kinds) => {
            const [only] = kinds;
            if (kinds.length !== 1 || only === undefined) return;
            const target = (Object.keys(CONTENT_TABS) as ContentTab[]).find(
              (key) => CONTENT_TABS[key].kind === only,
            );
            if (target !== undefined && target !== tab) go(target);
          }}
        />
      </div>

      <RailPanel>
        <ProfileRail profileId={entry.id} tab={tab} onChange={go} />
      </RailPanel>
    </div>
  );
}

function DetailPlayButton({ profile }: { profile: ProfileEntry }) {
  const action = usePlayAction(profile);
  const button = (
    <Button
      variant="3d"
      size="lg"
      heightClassName="h-12"
      className="w-[150px]"
      disabled={action.disabled}
      onClick={action.onClick}
      icon={<Icon icon="solar:play-bold" width={24} height={24} />}
    >
      {action.label}
    </Button>
  );
  return action.tooltip === undefined ? (
    button
  ) : (
    <Tooltip content={action.tooltip}>{button}</Tooltip>
  );
}
