import { Icon } from "@/components/ui/Icon";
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
import { useThemeStore } from "@/features/theme/theme-store";
import { releasesOf, useMinecraftVersions } from "@/features/game/queries";
import { cn } from "@/lib/cn";
import { useProfiles } from "@/features/profiles/queries";
import { ProfileIcon } from "@/features/profiles/ProfileIcon";

import { categoryLabel } from "./ContentCard";

/** Filter row (reference FilterOption): full width, accent tint and check when selected. */
function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  const accent = useThemeStore((state) => state.accentColor.value);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "mb-1 flex w-full cursor-pointer items-center justify-between rounded-md border border-white/10 bg-black/20 p-1.5 font-smallcaps text-sm transition-colors duration-200 hover:border-white/20",
        active ? "text-white" : "text-gray-300 hover:text-white",
      )}
      style={{
        backgroundColor: active ? `${accent}20` : undefined,
        borderColor: active ? `${accent}60` : undefined,
      }}
    >
      <span className="flex grow items-center truncate text-left">{children}</span>
      {active && (
        <Icon
          icon="solar:check-circle-bold"
          className="ml-2 h-4 w-4 shrink-0"
          style={{ color: accent }}
        />
      )}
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
        <div className="custom-scrollbar flex max-h-56 flex-col overflow-y-auto pr-1">
          <Chip active={gameVersion === null} onClick={() => setGameVersion(null)}>
            {t("filters.allVersions")}
          </Chip>
          {releases.map((release) => (
            <Chip
              key={release.id}
              active={gameVersion === release.id}
              onClick={() => setGameVersion(gameVersion === release.id ? null : release.id)}
            >
              <span>{release.id}</span>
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
      <div className="flex flex-col pr-1">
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
              <p className="mb-1.5 font-smallcaps text-xs text-white/50">
                {t(`filters.headers.${header}` as "filters.headers.categories", {
                  defaultValue: categoryLabel(header),
                })}
              </p>
              <div className="flex flex-col pr-1">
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

/** Profiles to install into; picking one sets its version and loader as filters. */
function TargetProfileFilter() {
  const { t } = useTranslation("content");
  const profiles = useProfiles();
  const targetId = useContentFilters((s) => s.targetProfileId);
  const setTarget = useContentFilters((s) => s.setTarget);
  const list = profiles.data ?? [];
  return (
    <Collapsible title={t("filters.targetProfile")} defaultOpen>
      {profiles.isPending ? (
        <Skeleton className="h-16 w-full" />
      ) : list.length === 0 ? (
        <p className="px-1 font-minecraft text-xs text-white/50">{t("target.noProfiles")}</p>
      ) : (
        <div className="custom-scrollbar flex max-h-56 flex-col overflow-y-auto pr-1">
          {list.map((profile) => (
            <Chip
              key={profile.id}
              active={targetId === profile.id}
              onClick={() => {
                setTarget(targetId === profile.id ? null : profile);
              }}
            >
              <span className="flex min-w-0 items-center gap-2">
                <ProfileIcon
                  id={profile.id}
                  block={profile.icon_block}
                  iconPath={profile.icon_path}
                  size={18}
                />
                <span className="truncate">{profile.name}</span>
                <span className="shrink-0 text-white/40">{profile.minecraft_version}</span>
              </span>
            </Chip>
          ))}
        </div>
      )}
    </Collapsible>
  );
}

/** Filter column of the content browser (real Mojang versions and provider tags). */
export function ContentAside() {
  const { t } = useTranslation("content");
  const contentType = useContentFilters((s) => s.contentType);
  const provider = useContentFilters((s) => s.provider);
  const activeCount = useContentFilters(
    (s) => (s.gameVersion === null ? 0 : 1) + (s.loader === null ? 0 : 1) + s.categories.length,
  );
  const reset = useContentFilters((s) => s.resetFilters);
  return (
    <Panel
      title={t("filters.title")}
      icon={<Icon icon="solar:tuning-2-bold" width={14} height={14} />}
      actions={
        activeCount > 0 ? (
          <div className="flex items-center gap-1">
            <span className="font-minecraft text-xs" style={{ color: "var(--accent)" }}>
              {t("filters.active", { count: activeCount })}
            </span>
            <IconButton
              label={t("filters.reset")}
              icon={<Icon icon="solar:restart-bold" width={14} height={14} />}
              className="size-7"
              onClick={reset}
            />
          </div>
        ) : undefined
      }
      bodyClassName="flex flex-col gap-2"
    >
      <TargetProfileFilter />
      <GameVersionFilter />
      {supportsLoaders(contentType) && <LoaderFilter />}
      {provider === "modrinth" && <CategoryFilter />}
    </Panel>
  );
}
