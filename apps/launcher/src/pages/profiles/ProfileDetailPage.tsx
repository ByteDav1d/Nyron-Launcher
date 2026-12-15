import { Icon } from "@/components/ui/Icon";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useSearchParams } from "react-router";

import { ROUTES } from "@/app/routes";
import { Page } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useProfile } from "@/features/profiles/queries";
import type { ContentKind } from "@/lib/ipc/bindings";
import { toAppError } from "@/lib/ipc/commands";
import { cn } from "@/lib/cn";

import { ContentList } from "./detail/ContentList";
import { LogsView } from "./detail/LogsView";
import { ProfileHeader } from "./detail/ProfileHeader";
import { ProfileSettings } from "./detail/ProfileSettings";
import { ScreenshotsGrid } from "./detail/ScreenshotsGrid";
import { WorldsList } from "./detail/WorldsList";

const CONTENT_TABS = {
  mods: "mod",
  resource_packs: "resource_pack",
  shader_packs: "shader_pack",
  data_packs: "data_pack",
} as const satisfies Record<string, ContentKind>;
const WORLD_TABS = ["worlds", "screenshots", "logs"] as const;

type ContentTab = keyof typeof CONTENT_TABS;
type Tab = ContentTab | (typeof WORLD_TABS)[number] | "settings";

function isContentTab(value: string): value is ContentTab {
  return value in CONTENT_TABS;
}

function parseTab(value: string | null): Tab {
  if (value === null) return "mods";
  if (isContentTab(value) || value === "settings") return value;
  return WORLD_TABS.find((tab) => tab === value) ?? "mods";
}

/** Framed group of tabs (reference: content tabs and world tabs side by side). */
function TabGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex rounded-sm border border-border bg-bg-1/80 p-0.5"
    >
      {children}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "text-button h-8 rounded-[1px] px-3 transition-[background-color,color,box-shadow] duration-(--nyr-dur-hover) ease-nyr",
        active
          ? "bg-primary-soft text-text-1 shadow-[inset_0_-2px_0_var(--nyr-primary)]"
          : "text-text-2 hover:bg-bg-3 hover:text-text-1",
      )}
    >
      {children}
    </button>
  );
}

/** One profile: header, content tabs (mods … data packs), world tabs and settings. */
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
      <Page>
        <Skeleton className="h-32" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-48" />
      </Page>
    );
  }
  if (profile.error) {
    if (toAppError(profile.error).code !== "NotFound") {
      return (
        <Page>
          <QueryErrorState error={profile.error} onRetry={() => void profile.refetch()} />
        </Page>
      );
    }
    return (
      <Page>
        <EmptyState
          className="flex-1"
          icon={<Icon icon="solar:file-bold" width={24} height={24} />}
          title={t("detail.notFoundTitle")}
          description={t("detail.notFoundDescription")}
          action={
            <Button tone="neutral" onClick={() => void navigate(ROUTES.profiles)}>
              {t("detail.backToList")}
            </Button>
          }
        />
      </Page>
    );
  }

  const entry = profile.data;
  return (
    <Page>
      <ProfileHeader
        profile={entry}
        settingsActive={tab === "settings"}
        onSettings={() => {
          go(tab === "settings" ? "mods" : "settings");
        }}
      />
      <nav className="flex shrink-0 flex-wrap items-center gap-2">
        <TabGroup label={t("detail.contentGroup")}>
          {(Object.keys(CONTENT_TABS) as ContentTab[]).map((key) => (
            <TabButton
              key={key}
              active={tab === key}
              onClick={() => {
                go(key);
              }}
            >
              {t(`detail.tabs.${key}`)}
            </TabButton>
          ))}
        </TabGroup>
        <TabGroup label={t("detail.worldGroup")}>
          {WORLD_TABS.map((key) => (
            <TabButton
              key={key}
              active={tab === key}
              onClick={() => {
                go(key);
              }}
            >
              {t(`detail.tabs.${key}`)}
            </TabButton>
          ))}
        </TabGroup>
      </nav>

      {isContentTab(tab) && <ContentList key={tab} profileId={entry.id} kind={CONTENT_TABS[tab]} />}
      {tab === "worlds" && <WorldsList profileId={entry.id} />}
      {tab === "screenshots" && <ScreenshotsGrid profileId={entry.id} />}
      {tab === "logs" && <LogsView profileId={entry.id} />}
      {tab === "settings" && <ProfileSettings key={entry.id} profile={entry} />}
    </Page>
  );
}
