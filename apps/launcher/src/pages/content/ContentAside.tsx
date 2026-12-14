import { RotateCcw, SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { Collapsible } from "@/components/ui/Collapsible";
import { IconButton } from "@/components/ui/IconButton";
import { Panel } from "@/components/ui/Panel";
import { Skeleton } from "@/components/ui/Skeleton";
import {
  LOADERS,
  categoryTypeOf,
  supportsLoaders,
  useContentFilters,
} from "@/features/content/content-store";
import { useContentCategories } from "@/features/content/queries";
import { releasesOf, useMinecraftVersions } from "@/features/game/queries";
import { cn } from "@/lib/cn";
import { isFeatureEnabled } from "@/lib/features";

import { categoryLabel } from "./ContentCard";

function Chip({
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
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-sm border px-2 py-1 text-small transition-colors duration-(--nyr-dur-hover) ease-nyr",
        active
          ? "border-primary bg-primary-soft text-text-1"
          : "border-border bg-bg-2 text-text-2 hover:border-border-strong hover:text-text-1",
      )}
    >
      {children}
    </button>
  );
}

function GameVersionFilter() {
  const { t } = useTranslation("content");
  const versions = useMinecraftVersions();
  const gameVersion = useContentFilters((s) => s.gameVersion);
  const setGameVersion = useContentFilters((s) => s.setGameVersion);
  const releases = versions.data === undefined ? [] : releasesOf(versions.data);
  return (
    <Collapsible title={t("filters.gameVersions")} defaultOpen>
      {versions.data === undefined ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-1">
          <Chip active={gameVersion === null} onClick={() => setGameVersion(null)}>
            {t("filters.allVersions")}
          </Chip>
          {releases.map((release) => (
            <Chip
              key={release.id}
              active={gameVersion === release.id}
              onClick={() => setGameVersion(gameVersion === release.id ? null : release.id)}
            >
              <span className="font-mono">{release.id}</span>
            </Chip>
          ))}
        </div>
      )}
    </Collapsible>
  );
}

function LoaderFilter() {
  const { t } = useTranslation("content");
  const loader = useContentFilters((s) => s.loader);
  const setLoader = useContentFilters((s) => s.setLoader);
  return (
    <Collapsible title={t("filters.loaders")} defaultOpen>
      <div className="flex flex-wrap gap-1.5">
        <Chip active={loader === null} onClick={() => setLoader(null)}>
          {t("filters.anyLoader")}
        </Chip>
        {LOADERS.map((key) => (
          <Chip
            key={key}
            active={loader === key}
            onClick={() => setLoader(loader === key ? null : key)}
          >
            {t(`loaders.${key}`)}
          </Chip>
        ))}
      </div>
    </Collapsible>
  );
}

function CategoryFilter() {
  const { t } = useTranslation("content");
  const contentType = useContentFilters((s) => s.contentType);
  const selected = useContentFilters((s) => s.categories);
  const toggle = useContentFilters((s) => s.toggleCategory);
  const categories = useContentCategories();
  const type = categoryTypeOf(contentType);
  const list = (categories.data ?? []).filter((c) => c.content_type === type);
  const headers = [...new Set(list.map((c) => c.header))];
  return (
    <Collapsible title={t("filters.categories")} defaultOpen disabled={categories.isError}>
      {categories.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <div className="flex flex-col gap-3">
          {headers.map((header) => (
            <div key={header}>
              <p className="text-label mb-1.5 text-text-3">
                {t(`filters.headers.${header}` as "filters.headers.categories", {
                  defaultValue: categoryLabel(header),
                })}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {list
                  .filter((c) => c.header === header)
                  .map((c) => (
                    <Chip
                      key={c.name}
                      active={selected.includes(c.name)}
                      onClick={() => toggle(c.name)}
                    >
                      {categoryLabel(c.name)}
                    </Chip>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Collapsible>
  );
}

/** Filter column of the content browser (real Mojang versions and Modrinth tags). */
export function ContentAside() {
  const { t } = useTranslation("content");
  const contentType = useContentFilters((s) => s.contentType);
  const activeCount = useContentFilters(
    (s) => (s.gameVersion === null ? 0 : 1) + (s.loader === null ? 0 : 1) + s.categories.length,
  );
  const reset = useContentFilters((s) => s.resetFilters);
  return (
    <Panel
      title={t("filters.title")}
      icon={<SlidersHorizontal size={14} strokeWidth={1.75} />}
      actions={
        activeCount > 0 ? (
          <div className="flex items-center gap-1">
            <span className="font-mono text-small text-primary">
              {t("filters.active", { count: activeCount })}
            </span>
            <IconButton
              label={t("filters.reset")}
              icon={<RotateCcw size={14} strokeWidth={1.75} />}
              className="size-7"
              onClick={reset}
            />
          </div>
        ) : undefined
      }
      bodyClassName="flex flex-col gap-2"
    >
      <Collapsible title={t("filters.targetProfile")} disabled={!isFeatureEnabled("content")} />
      <GameVersionFilter />
      {supportsLoaders(contentType) && <LoaderFilter />}
      <CategoryFilter />
    </Panel>
  );
}
