/*
 * Page of one profile. Above the page: a breadcrumb bar and a header with picture, name, facts,
 * chips (version, loader, group) and the play and settings buttons. The rail lists the sections;
 * the page shows the chosen one (`?tab=`).
 */
import { type ReactNode, useState } from "react";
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

/** Sections listing installed content, with the content kind each one shows. */
const CONTENT_SECTIONS = [
  { key: "mods", kind: "mod", icon: "solar:bolt-bold-duotone" },
  { key: "resource_packs", kind: "resource_pack", icon: "solar:gallery-bold-duotone" },
  { key: "shader_packs", kind: "shader_pack", icon: "solar:sun-bold-duotone" },
  { key: "data_packs", kind: "data_pack", icon: "solar:database-bold-duotone" },
] as const satisfies readonly { key: string; kind: ContentKind; icon: string }[];

const WORLD_SECTIONS = [
  { key: "worlds", icon: "solar:planet-bold-duotone" },
  { key: "screenshots", icon: "solar:camera-bold-duotone" },
  { key: "logs", icon: "solar:code-square-bold-duotone" },
] as const;

type ContentSection = (typeof CONTENT_SECTIONS)[number];
type Section = ContentSection["key"] | (typeof WORLD_SECTIONS)[number]["key"] | "settings";

const SECTION_KEYS: readonly string[] = [
  ...CONTENT_SECTIONS.map((section) => section.key),
  ...WORLD_SECTIONS.map((section) => section.key),
  "settings",
];

function toSection(value: string | null): Section {
  return value !== null && SECTION_KEYS.includes(value) ? (value as Section) : "mods";
}

function contentSection(section: Section): ContentSection | undefined {
  return CONTENT_SECTIONS.find((entry) => entry.key === section);
}

const CHIP =
  "group inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-1.5 font-minecraft text-sm text-white/75 transition-colors";
const BAR_ICON = "rounded p-2 text-white/50 transition-colors hover:bg-white/5 hover:text-white";

function Fact({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <span title={label} aria-label={label} className="inline-flex items-center gap-1.5">
      <Icon icon={icon} className="h-3.5 w-3.5 shrink-0" />
      {value}
    </span>
  );
}

/** Header chip; with `onEdit` it becomes a button with a pen. */
function Chip({
  icon,
  onEdit,
  children,
}: {
  icon: ReactNode;
  onEdit?: () => void;
  children: ReactNode;
}) {
  if (onEdit === undefined) {
    return (
      <span className={CHIP}>
        {icon}
        <span>{children}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onEdit}
      className={cn(
        CHIP,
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

function SectionLink({
  icon,
  label,
  count,
  current,
  onPick,
}: {
  icon: string;
  label: string;
  count?: number;
  current: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={current ? "page" : undefined}
      onClick={onPick}
      className={cn(
        "flex w-full items-center gap-3 rounded border px-3 py-[2px] text-left transition-colors",
        current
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

function SectionNav({
  profileId,
  section,
  onPick,
}: {
  profileId: string;
  section: Section;
  onPick: (next: Section) => void;
}) {
  const { t } = useTranslation("profiles");
  const modCount = useProfileContent(profileId, "mod").data?.length;
  const groups: { title: string; links: { key: Section; icon: string; count?: number }[] }[] = [
    {
      title: t("detail.contentGroup"),
      links: CONTENT_SECTIONS.map(({ key, icon }) => ({
        key,
        icon,
        count: key === "mods" ? modCount : undefined,
      })),
    },
    {
      title: t("detail.worldGroup"),
      links: WORLD_SECTIONS.map(({ key, icon }) => ({ key, icon })),
    },
  ];
  return (
    <nav aria-label={t("detail.navLabel")} className="flex min-h-0 flex-1 flex-col">
      {groups.map(({ title, links }) => (
        <div key={title} className="mb-2">
          <div className="mb-1 px-4 font-minecraft text-xs tracking-wider text-white/60 uppercase">
            {title}
          </div>
          <div className="px-2">
            {links.map(({ key, icon, count }) => (
              <SectionLink
                key={key}
                icon={icon}
                label={t(`detail.tabs.${key}`)}
                count={count}
                current={section === key}
                onPick={() => {
                  onPick(key);
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

/** Breadcrumb back to the list, the folder button and the "more" menu. */
function Breadcrumb({ profile }: { profile: ProfileEntry }) {
  const { t } = useTranslation(["profiles", "common"]);
  const navigate = useNavigate();
  const openFolder = () => {
    commands.profileOpenFolder(profile.id, "game").catch((error: unknown) => {
      toast.error(t("profiles:actions.openFolderFailed"), errorMessage(error));
    });
  };
  return (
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
            onClick={openFolder}
            className={BAR_ICON}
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
  );
}

function Picture({ profile }: { profile: ProfileEntry }) {
  return (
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
        style={{ backgroundColor: LOADER_COLOR[profile.loader.kind] }}
        className="absolute -right-1 -bottom-1 h-4 w-4 border-2 border-black/80"
      />
    </div>
  );
}

function Identity({ profile, onVersion }: { profile: ProfileEntry; onVersion: () => void }) {
  const { t, i18n } = useTranslation(["profiles", "common"]);
  const group = useProfileGroups().data?.find((entry) => entry.id === profile.group_id);
  const played = profile.last_played_at;
  const chipIcon = (icon: string) => <Icon icon={icon} className="h-4 w-4 shrink-0" />;
  return (
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 items-baseline gap-3">
        <h1 className="truncate font-minecraft text-2xl text-white normal-case">{profile.name}</h1>
        <span className="flex shrink-0 items-center gap-3 font-minecraft text-sm whitespace-nowrap text-white/45">
          <Fact
            icon="solar:clock-circle-bold"
            label={t("profiles:sort.lastPlayed")}
            value={
              played === null
                ? t("profiles:meta.neverPlayed")
                : formatRelativeTime(new Date(played), i18n.language)
            }
          />
          {profile.play_time_secs > 0 && (
            <Fact
              icon="solar:hourglass-bold"
              label={t("profiles:detail.playtime")}
              value={formatDuration(profile.play_time_secs)}
            />
          )}
        </span>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <Chip icon={chipIcon("solar:gamepad-bold")} onEdit={onVersion}>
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
        <Chip icon={chipIcon("solar:folder-bold")}>
          {group?.name ?? (
            <span className="text-white/40 italic">{t("profiles:detail.noGroup")}</span>
          )}
        </Chip>
        {profile.shared_game_dir && (
          <Chip icon={chipIcon("solar:link-bold")}>{t("profiles:detail.shared")}</Chip>
        )}
      </div>
    </div>
  );
}

function PlayProfile({ profile }: { profile: ProfileEntry }) {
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
  if (action.tooltip === undefined) return button;
  return <Tooltip content={action.tooltip}>{button}</Tooltip>;
}

function SettingsToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const { t } = useTranslation("profiles");
  return (
    <Tooltip content={t("row.settings")}>
      <button
        type="button"
        aria-label={t("row.settings")}
        aria-pressed={on}
        onClick={onToggle}
        style={
          on
            ? { backgroundColor: "var(--accent-a30)", borderColor: "var(--accent-a80)" }
            : undefined
        }
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-lg border transition-colors",
          on
            ? "text-white"
            : "border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/10 hover:text-white",
        )}
      >
        <Icon icon="solar:settings-bold" className="h-5 w-5" />
      </button>
    </Tooltip>
  );
}

function Header({
  profile,
  settingsOn,
  onSettings,
}: {
  profile: ProfileEntry;
  settingsOn: boolean;
  onSettings: () => void;
}) {
  const [changingVersion, setChangingVersion] = useState(false);
  return (
    <div className="border-b border-white/5">
      <Breadcrumb profile={profile} />
      <div className="shrink-0 px-5 py-2.5">
        <div className="flex items-center gap-4">
          <Picture profile={profile} />
          <Identity
            profile={profile}
            onVersion={() => {
              setChangingVersion(true);
            }}
          />
          <div className="flex shrink-0 items-center gap-2">
            <Gated feature="launch">
              <PlayProfile profile={profile} />
            </Gated>
            <SettingsToggle on={settingsOn} onToggle={onSettings} />
          </div>
        </div>
      </div>
      <ChangeVersionDialog
        profile={profile}
        open={changingVersion}
        onOpenChange={setChangingVersion}
      />
    </div>
  );
}

function Missing() {
  const { t } = useTranslation("profiles");
  const navigate = useNavigate();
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

function SectionBody({ profile, section }: { profile: ProfileEntry; section: Section }) {
  const content = contentSection(section);
  if (content !== undefined)
    return <ContentList key={content.key} profileId={profile.id} kind={content.kind} />;
  switch (section) {
    case "worlds":
      return <WorldsList profileId={profile.id} />;
    case "screenshots":
      return <ScreenshotsGrid profileId={profile.id} />;
    case "logs":
      return <LogsView profileId={profile.id} />;
    case "settings":
      return <ProfileSettings key={profile.id} profile={profile} />;
    default:
      return null;
  }
}

export function ProfileDetailPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const section = toSection(params.get("tab"));
  const query = useProfile(id);
  const show = (next: Section) => {
    setParams({ tab: next }, { replace: true });
  };

  if (query.isPending) {
    return (
      <div className="flex h-full flex-col gap-3 p-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-48" />
      </div>
    );
  }
  if (query.error) {
    if (toAppError(query.error).code === "NotFound") return <Missing />;
    return (
      <div className="p-4">
        <QueryErrorState error={query.error} onRetry={() => void query.refetch()} />
      </div>
    );
  }

  const profile = query.data;
  // Dropping files of a single kind switches to the section that lists them.
  const afterDrop = (kinds: ContentKind[]) => {
    if (kinds.length !== 1) return;
    const target = CONTENT_SECTIONS.find((entry) => entry.kind === kinds[0]);
    if (target !== undefined && target.key !== section) show(target.key);
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      <RailHeader>
        <Header
          profile={profile}
          settingsOn={section === "settings"}
          onSettings={() => {
            show(section === "settings" ? "mods" : "settings");
          }}
        />
      </RailHeader>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <SectionBody profile={profile} section={section} />
        </div>
        <ProfileDropZone profileId={profile.id} onImported={afterDrop} />
      </div>
      <RailPanel>
        <SectionNav profileId={profile.id} section={section} onPick={show} />
      </RailPanel>
    </div>
  );
}
