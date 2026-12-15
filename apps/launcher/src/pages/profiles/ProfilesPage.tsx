/*
 * Profiles tab: search/sort header, layout toggle and the profile list.
 * Adapted from the NoRisk Client launcher (src/components/tabs/ProfilesTabV2.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher).
 */
import { useTranslation } from "react-i18next";

import { RailPanel } from "@/components/layout/Rail";
import { ToolbarButton } from "@/components/ui/ActionButton";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchWithFilters, type SortOption } from "@/components/ui/SearchWithFilters";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMinecraftVersions } from "@/features/game/queries";
import { type ProfileSort, useProfileUi } from "@/features/profiles/profile-store";
import { useProfiles } from "@/features/profiles/queries";
import { arrangeProfiles } from "@/features/profiles/sorting";
import { featurePhase, featureVisibility } from "@/lib/features";
import { cn } from "@/lib/cn";

import { ProfileRow } from "./ProfileRow";
import { ProfilesAside } from "./ProfilesAside";

const LAYOUT_ICONS = {
  list: "solar:list-bold",
  grid: "solar:widget-2-bold",
  compact: "solar:widget-4-bold",
} as const;

const NEXT_LAYOUT = { list: "grid", grid: "compact", compact: "list" } as const;

const LAYOUT_HINT = {
  list: "layout.switchToGrid",
  grid: "layout.switchToCompact",
  compact: "layout.switchToList",
} as const;

const GRID_COLS = { list: "grid-cols-1", grid: "grid-cols-2", compact: "grid-cols-5" } as const;

function ProfilesPageContent() {
  const { t } = useTranslation(["profiles", "common"]);
  const profiles = useProfiles();
  const versions = useMinecraftVersions();
  const { query, setQuery, sort, setSort, groupFilter, setCreateOpen, layout, setLayout } =
    useProfileUi();
  const importVisibility = featureVisibility("profile_import");
  const openCreate = () => {
    setCreateOpen(true);
  };

  const sortOptions: SortOption<ProfileSort>[] = [
    { value: "name", label: t("sort.name"), icon: "solar:text-bold" },
    { value: "last_played", label: t("sort.lastPlayed"), icon: "solar:clock-circle-bold" },
    { value: "created", label: t("sort.created"), icon: "solar:calendar-add-bold" },
    { value: "version", label: t("sort.version"), icon: "solar:arrow-down-bold" },
  ];

  if (profiles.isPending) {
    return (
      <div className="flex h-full flex-col gap-3 p-4">
        <Skeleton className="h-[5.5rem]" />
        <Skeleton className="h-[5.5rem]" />
        <Skeleton className="h-[5.5rem]" />
      </div>
    );
  }

  if (profiles.error) {
    return (
      <div className="h-full p-4">
        <QueryErrorState error={profiles.error} onRetry={() => void profiles.refetch()} />
      </div>
    );
  }

  if (profiles.data.length === 0) {
    return (
      <EmptyState
        icon="solar:widget-bold"
        title={t("noProfilesFound")}
        action={
          <Button
            size="md"
            icon={<Icon icon="solar:widget-add-bold" className="h-5 w-5" />}
            onClick={openCreate}
          >
            {t("createNew")}
          </Button>
        }
      />
    );
  }

  const list = arrangeProfiles(profiles.data, {
    group: groupFilter,
    query,
    sort,
    versions: versions.data?.versions,
  });

  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      <div className="mb-6 border-b border-white/10 pb-4">
        <div className="flex items-center gap-4">
          <div className="flex flex-1 items-center gap-2">
            <SearchWithFilters
              className="flex-1"
              placeholder={t("searchPlaceholder")}
              value={query}
              onChange={setQuery}
              sortOptions={sortOptions}
              sortValue={sort}
              onSortChange={setSort}
              claimShortcut
            />
            <button
              type="button"
              onClick={() => {
                setLayout(NEXT_LAYOUT[layout]);
              }}
              title={t(LAYOUT_HINT[layout])}
              aria-label={t(LAYOUT_HINT[layout])}
              className="flex min-h-[2.5rem] items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-4 py-2 font-smallcaps text-base text-white/70 transition-all duration-200 hover:border-white/20 hover:bg-black/40 hover:text-white"
            >
              <span className="flex h-8 w-4 items-center justify-center">
                <Icon icon={LAYOUT_ICONS[layout]} className="h-8 w-8" />
              </span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            {importVisibility !== "hidden" && (
              <ToolbarButton
                label={t("import")}
                icon="solar:import-bold"
                disabled={importVisibility === "disabled"}
                tooltip={
                  importVisibility === "disabled"
                    ? t("common:feature.unavailable", { phase: featurePhase("profile_import") })
                    : undefined
                }
              />
            )}
            <ToolbarButton
              label={t("createShort")}
              icon="solar:widget-add-bold"
              tooltip={t("createNew")}
              onClick={openCreate}
            />
          </div>
        </div>
      </div>

      <div className="custom-scrollbar h-full min-h-0 flex-1 overflow-y-auto">
        {list.length === 0 ? (
          <EmptyState icon="solar:widget-bold" title={t("noProfilesFound")} />
        ) : (
          <div className={cn("mb-3 grid gap-3", GRID_COLS[layout])}>
            {list.map((profile) => (
              <ProfileRow key={profile.id} profile={profile} layout={layout} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Route component: page plus its contextual rail content. */
export function ProfilesPage() {
  return (
    <>
      <ProfilesPageContent />
      <RailPanel>
        <ProfilesAside />
      </RailPanel>
    </>
  );
}
