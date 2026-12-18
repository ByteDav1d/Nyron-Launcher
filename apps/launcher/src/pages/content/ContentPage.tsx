/*
 * Mods page: a tab per content type, a search field with sort order, the provider choice and the
 * result list. Searches really go to Modrinth or CurseForge; "Install" writes into the target
 * profile (`/content?profile=<id>&type=mod` preselects it).
 */
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";

import { RailPanel } from "@/components/layout/Rail";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";
import { NotConfiguredNotice } from "@/components/ui/NotConfiguredNotice";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchWithFilters, type SortOption } from "@/components/ui/SearchWithFilters";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { useContentFilters } from "@/features/content/content-store";
import { useContentSearch } from "@/features/content/queries";
import { loaderLabel } from "@/features/profiles/loaders";
import { useProfiles } from "@/features/profiles/queries";
import { cn } from "@/lib/cn";
import { featureVisibility } from "@/lib/features";
import type { ContentProvider, ContentSort, ContentType } from "@/lib/ipc/bindings";
import { toAppError } from "@/lib/ipc/commands";
import { ContentAside } from "@/pages/content/ContentAside";

import { ContentCard } from "./ContentCard";

/** Tabs in display order: translation key and the content type they search. */
const TYPE_TABS = [
  { key: "modpacks", type: "modpack" },
  { key: "mods", type: "mod" },
  { key: "resourcepacks", type: "resourcepack" },
  { key: "shaders", type: "shader" },
  { key: "datapacks", type: "datapack" },
] as const satisfies readonly { key: string; type: ContentType }[];
type TabKey = (typeof TYPE_TABS)[number]["key"];

const SORTS: readonly { value: ContentSort; icon: string }[] = [
  { value: "relevance", icon: "solar:star-bold" },
  { value: "downloads", icon: "solar:download-minimalistic-bold" },
  { value: "follows", icon: "solar:heart-bold" },
  { value: "newest", icon: "solar:calendar-add-bold" },
  { value: "updated", icon: "solar:refresh-bold" },
];

/** Typing pause before the search follows the field. */
const TYPING_PAUSE_MS = 300;
const SKELETON_ROWS = 5;

function tabFor(type: ContentType): TabKey {
  return TYPE_TABS.find((tab) => tab.type === type)?.key ?? "mods";
}

function SkeletonRow() {
  return (
    <li className="flex items-center gap-4 rounded-lg border border-white/10 bg-black/20 p-3">
      <Skeleton className="h-20 w-20 shrink-0" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </li>
  );
}

/** Providers with their highlight when chosen; CurseForge only when it is switched on. */
function useProviders(): { key: ContentProvider; chosen: string }[] {
  const providers: { key: ContentProvider; chosen: string }[] = [
    { key: "modrinth", chosen: "border-green-300/30 bg-green-400/40" },
  ];
  if (featureVisibility("curseforge") === "enabled") {
    providers.push({ key: "curseforge", chosen: "border-orange-300/30 bg-orange-500/40" });
  }
  return providers;
}

function ProviderChoice() {
  const { t } = useTranslation(["content", "common"]);
  const current = useContentFilters((filters) => filters.provider);
  const choose = useContentFilters((filters) => filters.setProvider);
  return (
    <div
      role="group"
      aria-label={t("content:provider.label")}
      className="flex items-center gap-1 rounded-lg border border-white/10 p-0.5"
    >
      {useProviders().map(({ key, chosen }) => (
        <button
          key={key}
          type="button"
          aria-pressed={current === key}
          onClick={() => {
            choose(key);
          }}
          className={cn(
            "flex min-h-[2.5rem] items-center gap-1.5 rounded-md border px-2 py-1 font-smallcaps text-base transition-all duration-200",
            current === key
              ? cn(chosen, "text-white")
              : "border-transparent bg-black/30 text-white/60 hover:text-white",
          )}
        >
          {t(`content:provider.${key}`)}
        </button>
      ))}
    </div>
  );
}

/** Which profile "Install" writes into, or a hint to choose one in the side panel. */
function InstallTarget() {
  const { t } = useTranslation("content");
  const targetId = useContentFilters((filters) => filters.targetProfileId);
  const clear = useContentFilters((filters) => filters.setTarget);
  const target = useProfiles().data?.find((profile) => profile.id === targetId) ?? null;
  return (
    <div className="mb-3 flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 font-minecraft text-xs text-white/80">
      <Icon icon="solar:box-bold" className="h-4 w-4 shrink-0 text-primary" />
      {target === null && <span>{t("target.none")}</span>}
      {target !== null && (
        <>
          <span className="min-w-0 flex-1 truncate">
            {t("target.into", {
              profile: target.name,
              version: target.minecraft_version,
              loader: loaderLabel(target),
            })}
          </span>
          <button
            type="button"
            title={t("target.clear")}
            aria-label={t("target.clear")}
            onClick={() => {
              clear(null);
            }}
            className="text-white/50 hover:text-white"
          >
            <Icon icon="solar:close-circle-bold" className="h-4 w-4" />
          </button>
        </>
      )}
    </div>
  );
}

/** Takes `?profile=<id>&type=<type>` (from "Add mods" on a profile) into the filters, then clears it. */
function useLinkedTarget() {
  const [params, setParams] = useSearchParams();
  const profiles = useProfiles().data;
  const setTarget = useContentFilters((filters) => filters.setTarget);
  const setType = useContentFilters((filters) => filters.setContentType);
  const profileId = params.get("profile");
  const type = params.get("type");
  useEffect(() => {
    if (profileId === null && type === null) return;
    const tab = TYPE_TABS.find((entry) => entry.type === type);
    if (tab !== undefined) setType(tab.type);
    if (profileId !== null) {
      if (profiles === undefined) return;
      const profile = profiles.find((entry) => entry.id === profileId);
      if (profile !== undefined) setTarget(profile);
    }
    setParams({}, { replace: true });
  }, [profileId, type, profiles, setTarget, setType, setParams]);
}

/** Field text that reaches the store only after a typing pause. */
function useSearchField(
  stored: string,
  store: (query: string) => void,
): [string, (query: string) => void] {
  const [text, setText] = useState(stored);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      store(text);
    }, TYPING_PAUSE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [text, store]);
  return [text, setText];
}

function Browser() {
  const { t } = useTranslation(["content", "common"]);
  useLinkedTarget();
  const filters = useContentFilters();
  const [text, setText] = useSearchField(filters.query, filters.setQuery);
  const search = useContentSearch({
    provider: filters.provider,
    query: filters.query,
    content_type: filters.contentType,
    sort: filters.sort,
    game_version: filters.gameVersion,
    loader: filters.loader,
    categories: filters.categories,
  });
  const tab = tabFor(filters.contentType);
  const missingKey = search.isError && toAppError(search.error).code === "NotConfigured";
  const hits = search.data?.pages.flatMap((page) => page.hits) ?? [];
  const sortOptions: SortOption<ContentSort>[] = SORTS.map(({ value, icon }) => ({
    value,
    icon,
    label: t(`content:sort.${value}`),
  }));

  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      <Tabs
        value={tab}
        onValueChange={(value) => {
          const picked = TYPE_TABS.find((entry) => entry.key === value);
          if (picked !== undefined) filters.setContentType(picked.type);
        }}
        className="mb-4"
      >
        <TabsList aria-label={t("content:tabs.label")}>
          {TYPE_TABS.map(({ key }) => (
            <TabsTrigger key={key} value={key}>
              {t(`content:tabs.${key}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex min-w-[420px] flex-1 items-center gap-2">
            <SearchWithFilters
              className="flex-1"
              placeholder={t(`content:searchPlaceholder.${tab}`)}
              value={text}
              onChange={setText}
              sortOptions={sortOptions}
              sortValue={filters.sort}
              onSortChange={filters.setSort}
              claimShortcut
            />
          </div>
          <ProviderChoice />
        </div>
      </div>
      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto pr-1">
        <InstallTarget />
        {missingKey && filters.provider === "curseforge" && (
          <NotConfiguredNotice service="CurseForge" variable="NYRON_CURSEFORGE_API_KEY" />
        )}
        {missingKey && filters.provider !== "curseforge" && (
          <NotConfiguredNotice service="Modrinth" variable="NYRON_CONTACT" />
        )}
        {search.isError && !missingKey && (
          <QueryErrorState error={search.error} onRetry={() => void search.refetch()} />
        )}
        {search.isPending && (
          <ul className="flex flex-col gap-3">
            {Array.from({ length: SKELETON_ROWS }, (_, row) => (
              <SkeletonRow key={row} />
            ))}
          </ul>
        )}
        {search.isSuccess && hits.length === 0 && (
          <EmptyState
            icon="solar:magnifer-bold"
            title={t("content:results.empty")}
            description={t("content:results.emptyHint")}
          />
        )}
        {hits.length > 0 && (
          <ul className="flex flex-col gap-3">
            {hits.map((hit) => (
              <ContentCard key={hit.id} hit={hit} />
            ))}
          </ul>
        )}
        {search.hasNextPage && (
          <div className="mt-4 flex justify-center">
            <Button
              tone="neutral"
              loading={search.isFetchingNextPage}
              onClick={() => void search.fetchNextPage()}
            >
              {t("content:results.loadMore")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function ContentPage() {
  return (
    <>
      <Browser />
      <RailPanel>
        <ContentAside />
      </RailPanel>
    </>
  );
}
