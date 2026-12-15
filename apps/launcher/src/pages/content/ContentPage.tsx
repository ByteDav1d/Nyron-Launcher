import { RailPanel } from "@/components/layout/Rail";
import { ContentAside } from "@/pages/content/ContentAside";
import { ArrowDownUp, ChevronDown, SearchX } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Page, PageToolbar } from "@/components/layout/Page";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { EmptyState } from "@/components/ui/EmptyState";
import { NotConfiguredNotice } from "@/components/ui/NotConfiguredNotice";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { SearchInput } from "@/components/ui/SearchInput";
import { SegmentedControl, type SegmentOption } from "@/components/ui/SegmentedControl";
import { Skeleton } from "@/components/ui/Skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { useContentFilters } from "@/features/content/content-store";
import { useContentSearch } from "@/features/content/queries";
import type { ContentSort, ContentType } from "@/lib/ipc/bindings";
import { toAppError } from "@/lib/ipc/commands";
import { featurePhase, featureVisibility, isFeatureEnabled } from "@/lib/features";
import { formatNumber } from "@/lib/format";

import { ContentCard } from "./ContentCard";

const TABS: readonly { key: string; type: ContentType }[] = [
  { key: "modpacks", type: "modpack" },
  { key: "mods", type: "mod" },
  { key: "resourcepacks", type: "resourcepack" },
  { key: "shaders", type: "shader" },
  { key: "datapacks", type: "datapack" },
];
const SORTS: readonly ContentSort[] = ["relevance", "downloads", "follows", "newest", "updated"];
type Provider = "modrinth" | "curseforge";

function tabKeyOf(type: ContentType): string {
  return TABS.find((tab) => tab.type === type)?.key ?? "mods";
}

function ResultSkeleton() {
  return (
    <li className="flex gap-4 rounded-sm border border-border bg-bg-2 p-3">
      <Skeleton className="size-16 shrink-0" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <Skeleton className="h-16 w-44" />
    </li>
  );
}

/** Content browser: real Modrinth search (read-only); installing follows in Phase 4. */
function ContentPageContent() {
  const { t, i18n } = useTranslation(["content", "common"]);
  const filters = useContentFilters();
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
  const total = search.data?.pages[0]?.total_hits ?? 0;

  const providerOptions: SegmentOption<Provider>[] = [
    { value: "modrinth", label: t("content:provider.modrinth") },
  ];
  if (featureVisibility("curseforge") !== "hidden") {
    providerOptions.push({
      value: "curseforge",
      label: t("content:provider.curseforge"),
      disabled: !isFeatureEnabled("curseforge"),
      tooltip: isFeatureEnabled("curseforge")
        ? undefined
        : t("common:feature.unavailable", { phase: featurePhase("curseforge") }),
    });
  }

  return (
    <Page>
      <Tabs
        value={tabKey}
        onValueChange={(value) => {
          const tab = TABS.find((entry) => entry.key === value);
          if (tab !== undefined) filters.setContentType(tab.type);
        }}
      >
        <TabsList aria-label={t("content:tabs.label")}>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.key} value={tab.key}>
              {t(`content:tabs.${tab.key}` as "content:tabs.mods")}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <PageToolbar>
        <SearchInput
          key={filters.contentType}
          placeholder={t(`content:searchPlaceholder.${tabKey}` as "content:searchPlaceholder.mods")}
          defaultValue={filters.query}
          onSearch={filters.setQuery}
          className="w-96"
          claimShortcut
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" icon={<ArrowDownUp size={15} strokeWidth={1.75} />}>
              {t(`content:sort.${filters.sort}`)}
              <ChevronDown size={14} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" aria-label={t("content:sort.label")}>
            {SORTS.map((sort) => (
              <DropdownMenuItem
                key={sort}
                onSelect={() => {
                  filters.setSort(sort);
                }}
                className={sort === filters.sort ? "text-primary" : undefined}
              >
                {t(`content:sort.${sort}`)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="flex-1" />
        <SegmentedControl
          label={t("content:provider.label")}
          value="modrinth"
          options={providerOptions}
          onChange={() => undefined}
        />
      </PageToolbar>

      {search.isSuccess && (
        <div className="flex items-baseline gap-2 text-small">
          <span className="font-display text-[15px] text-text-1">
            {t("content:results.count", { value: formatNumber(total, i18n.language) })}
          </span>
          <span className="text-text-3">{t("content:results.source")}</span>
        </div>
      )}

      {notConfigured && <NotConfiguredNotice service="Modrinth" variable="NYRON_CONTACT" />}
      {search.isError && !notConfigured && (
        <QueryErrorState error={search.error} onRetry={() => void search.refetch()} />
      )}
      {search.isPending && (
        <ul className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <ResultSkeleton key={i} />
          ))}
        </ul>
      )}
      {search.isSuccess && hits.length === 0 && (
        <EmptyState
          icon={<SearchX size={22} strokeWidth={1.75} />}
          title={t("content:results.empty")}
          description={t("content:results.emptyHint")}
        />
      )}
      {hits.length > 0 && (
        <ul className="flex flex-col gap-2">
          {hits.map((hit) => (
            <ContentCard key={hit.id} hit={hit} />
          ))}
        </ul>
      )}
      {search.hasNextPage && (
        <Button
          variant="secondary"
          className="self-center"
          loading={search.isFetchingNextPage}
          onClick={() => void search.fetchNextPage()}
        >
          {t("content:results.loadMore")}
        </Button>
      )}
    </Page>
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
