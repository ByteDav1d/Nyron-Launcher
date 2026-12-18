/*
 * Profiles page: search with sort order, a button that cycles the layout, import and create, and
 * the profiles in the chosen layout.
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
import { cn } from "@/lib/cn";
import { featurePhase, featureVisibility } from "@/lib/features";

import { type ProfileLayout, ProfileRow } from "./ProfileRow";
import { ProfilesAside } from "./ProfilesAside";

/** Per layout: its icon, the one the button switches to, that hint, and the grid columns. */
const LAYOUTS = {
  list: {
    icon: "solar:list-bold",
    next: "grid",
    hint: "layout.switchToGrid",
    columns: "grid-cols-1",
  },
  grid: {
    icon: "solar:widget-2-bold",
    next: "compact",
    hint: "layout.switchToCompact",
    columns: "grid-cols-2",
  },
  compact: {
    icon: "solar:widget-4-bold",
    next: "list",
    hint: "layout.switchToList",
    columns: "grid-cols-5",
  },
} as const satisfies Record<
  ProfileLayout,
  { icon: string; next: ProfileLayout; hint: string; columns: string }
>;

const SORTS = [
  { value: "name", label: "sort.name", icon: "solar:text-bold" },
  { value: "last_played", label: "sort.lastPlayed", icon: "solar:clock-circle-bold" },
  { value: "created", label: "sort.created", icon: "solar:calendar-add-bold" },
  { value: "version", label: "sort.version", icon: "solar:arrow-down-bold" },
] as const satisfies readonly { value: ProfileSort; label: string; icon: string }[];

const SKELETON_ROWS = 3;

function LayoutSwitch() {
  const { t } = useTranslation("profiles");
  const layout = useProfileUi((ui) => ui.layout);
  const setLayout = useProfileUi((ui) => ui.setLayout);
  const { icon, next, hint } = LAYOUTS[layout];
  return (
    <button
      type="button"
      title={t(hint)}
      aria-label={t(hint)}
      onClick={() => {
        setLayout(next);
      }}
      className="flex min-h-[2.5rem] items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-4 py-2 font-smallcaps text-base text-white/70 transition-all duration-200 hover:border-white/20 hover:bg-black/40 hover:text-white"
    >
      <span className="flex h-8 w-4 items-center justify-center">
        <Icon icon={icon} className="h-8 w-8" />
      </span>
    </button>
  );
}

function ImportButton() {
  const { t } = useTranslation(["profiles", "common"]);
  const visibility = featureVisibility("profile_import");
  if (visibility === "hidden") return null;
  const off = visibility === "disabled";
  return (
    <ToolbarButton
      label={t("import")}
      icon="solar:import-bold"
      disabled={off}
      tooltip={
        off ? t("common:feature.unavailable", { phase: featurePhase("profile_import") }) : undefined
      }
    />
  );
}

function Toolbar({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation(["profiles", "common"]);
  const { query, setQuery, sort, setSort } = useProfileUi();
  const sortOptions: SortOption<ProfileSort>[] = SORTS.map((entry) => ({
    ...entry,
    label: t(entry.label),
  }));
  return (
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
          <LayoutSwitch />
        </div>
        <div className="flex items-center gap-3">
          <ImportButton />
          <ToolbarButton
            label={t("createShort")}
            icon="solar:widget-add-bold"
            tooltip={t("createNew")}
            onClick={onCreate}
          />
        </div>
      </div>
    </div>
  );
}

function Profiles() {
  const { t } = useTranslation(["profiles", "common"]);
  const profiles = useProfiles();
  const versions = useMinecraftVersions();
  const { query, sort, groupFilter, layout, setCreateOpen } = useProfileUi();
  const create = () => {
    setCreateOpen(true);
  };

  if (profiles.isPending) {
    return (
      <div className="flex h-full flex-col gap-3 p-4">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <Skeleton key={row} className="h-[5.5rem]" />
        ))}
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
    const createButton = (
      <Button
        size="md"
        icon={<Icon icon="solar:widget-add-bold" className="h-5 w-5" />}
        onClick={create}
      >
        {t("createNew")}
      </Button>
    );
    return (
      <EmptyState icon="solar:widget-bold" title={t("noProfilesFound")} action={createButton} />
    );
  }

  const shown = arrangeProfiles(profiles.data, {
    group: groupFilter,
    query,
    sort,
    versions: versions.data?.versions,
  });
  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      <Toolbar onCreate={create} />
      <div className="custom-scrollbar h-full min-h-0 flex-1 overflow-y-auto">
        {shown.length === 0 && <EmptyState icon="solar:widget-bold" title={t("noProfilesFound")} />}
        {shown.length > 0 && (
          <div className={cn("mb-3 grid gap-3", LAYOUTS[layout].columns)}>
            {shown.map((profile) => (
              <ProfileRow key={profile.id} profile={profile} layout={layout} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProfilesPage() {
  return (
    <>
      <Profiles />
      <RailPanel>
        <ProfilesAside />
      </RailPanel>
    </>
  );
}
