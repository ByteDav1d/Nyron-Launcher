/*
 * Content browser: content type tabs, search bar with sort, provider toggle and result rows.
 * Layout adapted from the NoRisk Client launcher (src/components/tabs/ModrinthTabV2.tsx and
 * modrinth/v2/ModrinthSearchControlsV2.tsx, GPL-3.0,
 * https://github.com/NoRiskClient/noriskclient-launcher). Real Modrinth search (read-only);
 * installing follows in phase 4.
 */
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { RailPanel } from "@/components/layout/Rail";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { NotConfiguredNotice } from "@/components/ui/NotConfiguredNotice";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchWithFilters, type SortOption } from "@/components/ui/SearchWithFilters";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Tooltip } from "@/components/ui/Tooltip";
import { useContentFilters } from "@/features/content/content-store";
import { useContentSearch } from "@/features/content/queries";
import { cn } from "@/lib/cn";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";
import type { ContentSort, ContentType } from "@/lib/ipc/bindings";
import { toAppError } from "@/lib/ipc/commands";
import { ContentAside } from "@/pages/content/ContentAside";

import { ContentCard } from "./ContentCard";

const TABS: readonly { key: string; type: ContentType }[] = [
  { key: "modpacks", type: "modpack" },
  { key: "mods", type: "mod" },
  { key: "resourcepacks", type: "resourcepack" },
  { key: "shaders", type: "shader" },
  { key: "datapacks", type: "datapack" },
];

const SORT_ICONS: Record<ContentSort, string> = {
  relevance: "solar:star-bold",
  downloads: "solar:download-minimalistic-bold",
  follows: "solar:heart-bold",
  newest: "solar:calendar-add-bold",
  updated: "solar:refresh-bold",
};
const SORTS = Object.keys(SORT_ICONS) as ContentSort[];

const SEARCH_DEBOUNCE_MS = 300;

function tabKeyOf(type: ContentType): string {
  return TABS.find((tab) => tab.type === type)?.key ?? "mods";
}

function ResultSkeleton() {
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

/** Provider choice (reference platform buttons); CurseForge stays gated until its phase. */
function ProviderToggle() {
  const { t } = useTranslation(["content", "common"]);
  const curseforge = featureVisibility("curseforge");
  const base =
    "flex min-h-[2.5rem] items-center gap-1.5 rounded-md border px-2 py-1 font-smallcaps text-base transition-all duration-200";
  return (
    <div
      role="group"
      aria-label={t("content:provider.label")}
      className="flex items-center gap-1 rounded-lg border border-white/10 p-0.5"
    >
      <button
        type="button"
        aria-pressed="true"
        className={cn(base, "border-green-300/30 bg-green-400/40 text-white")}
      >
        {t("content:provider.modrinth")}
      </button>
      {curseforge !== "hidden" && (
        <Tooltip
          content={
            isFeatureEnabled("curseforge")
              ? t("content:provider.curseforge")
              : t("common:feature.unavailable", { phase: featurePhase("curseforge") })
          }
        >
          <span tabIndex={0} className="flex cursor-not-allowed">
            <button
              type="button"
              aria-pressed="false"
              disabled
              className={cn(base, "border-transparent bg-black/30 text-white/70 opacity-50")}
            >
              {t("content:provider.curseforge")}
            </button>
          </span>
        </Tooltip>
      )}
    </div>
  );
}

function ContentPageContent() {
  const { t } = useTranslation(["content", "common"]);
  const filters = useContentFilters();
  const [query, setQuery] = useState(filters.query);
  const search = useContentSearch({
    query: filters.query,
    content_type: filters.contentType,
    sort: filters.sort,
    game_version: filters.gameVersion,
    loader: filters.loader,
    categories: filters.categories,
  });
  const tabKey = tabKeyOf(filters.contentType);
  const notConfigured = search.isError && toAppError(search.error).code === "NotConfigured";
  const hits = search.data?.pages.flatMap((page) => page.hits) ?? [];
  const setStoreQuery = filters.setQuery;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStoreQuery(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [query, setStoreQuery]);

  const sortOptions: SortOption<ContentSort>[] = SORTS.map((sort) => ({
    value: sort,
    label: t(`content:sort.${sort}`),
    icon: SORT_ICONS[sort],
  }));

  return (
    <div className="relative flex h-full flex-col overflow-hidden p-4">
      <Tabs
        value={tabKey}
        onValueChange={(value) => {
          const tab = TABS.find((entry) => entry.key === value);
          if (tab !== undefined) filters.setContentType(tab.type);
        }}
        className="mb-4"
      >
        <TabsList aria-label={t("content:tabs.label")}>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {t(`content:tabs.${tab.key}` as "content:tabs.mods")}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex min-w-[420px] flex-1 items-center gap-2">
            <SearchWithFilters
              className="flex-1"
              placeholder={t(
                `content:searchPlaceholder.${tabKey}` as "content:searchPlaceholder.mods",
              )}
              value={query}
              onChange={setQuery}
              sortOptions={sortOptions}
              sortValue={filters.sort}
              onSortChange={filters.setSort}
              claimShortcut
            />
          </div>
          <ProviderToggle />
        </div>
      </div>

      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto pr-1">
        {notConfigured && <NotConfiguredNotice service="Modrinth" variable="NYRON_CONTACT" />}
        {search.isError && !notConfigured && (
          <QueryErrorState error={search.error} onRetry={() => void search.refetch()} />
        )}
        {search.isPending && (
          <ul className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <ResultSkeleton key={i} />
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

/** Route component: page plus its contextual rail content. */
export function ContentPage() {
  return (
    <>
      <ContentPageContent />
      <RailPanel>
        <ContentAside />
      </RailPanel>
    </>
  );
}
