import { ArrowRight, Box, Cpu, ExternalLink, Flame } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ROUTES } from "@/app/routes";
import { Badge } from "@/components/ui/Badge";
import { Meter } from "@/components/ui/Meter";
import { NotConfiguredNotice } from "@/components/ui/NotConfiguredNotice";
import { Panel } from "@/components/ui/Panel";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useContentSearch } from "@/features/content/queries";
import { findVersion, useMinecraftVersions } from "@/features/game/queries";
import { recommendedMemoryGib, useSystemInfo } from "@/features/system/queries";
import { commands, toAppError } from "@/lib/ipc/commands";
import { formatBytes, formatCompact, formatRelativeTime } from "@/lib/format";

function FooterLink({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-1.5 text-small text-text-2 transition-colors duration-(--nyr-dur-hover) hover:text-primary-hover"
    >
      {children}
      <ArrowRight
        size={14}
        strokeWidth={1.75}
        className="transition-transform duration-(--nyr-dur-hover) group-hover:translate-x-0.5"
      />
    </Link>
  );
}

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-8 w-28" />
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-4 w-32" />
    </div>
  );
}

/** Newest release and snapshot straight from Mojang's manifest. */
export function MinecraftCard() {
  const { t, i18n } = useTranslation(["play", "common"]);
  const versions = useMinecraftVersions();
  const data = versions.data;
  const release = data === undefined ? undefined : findVersion(data, data.latest_release);
  const snapshot = data === undefined ? undefined : findVersion(data, data.latest_snapshot);
  return (
    <Panel
      title={t("play:cards.minecraft.title")}
      icon={<Box size={14} strokeWidth={1.75} />}
      actions={
        data?.stale === true ? (
          <Badge tone="warning">
            {t("play:cards.minecraft.stale", {
              when: formatRelativeTime(new Date(data.fetched_at * 1000), i18n.language),
            })}
          </Badge>
        ) : undefined
      }
      footer={<FooterLink to={ROUTES.profiles}>{t("play:cards.minecraft.allVersions")}</FooterLink>}
    >
      {versions.isPending && <CardSkeleton />}
      {versions.isError && (
        <QueryErrorState error={versions.error} onRetry={() => void versions.refetch()} />
      )}
      {data !== undefined && (
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-small text-text-3">{t("play:cards.minecraft.latestRelease")}</p>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[28px] leading-9 text-text-1">
                {data.latest_release}
              </span>
              {release !== undefined && (
                <span className="text-small text-text-2">
                  {formatRelativeTime(new Date(release.release_time), i18n.language)}
                </span>
              )}
            </div>
          </div>
          {data.latest_snapshot !== data.latest_release && (
            <div className="flex items-center justify-between gap-2 rounded-sm border border-border bg-bg-0/40 px-2.5 py-2">
              <div className="min-w-0">
                <p className="text-small text-text-3">{t("play:cards.minecraft.latestSnapshot")}</p>
                <p className="truncate font-mono text-body text-text-1">{data.latest_snapshot}</p>
              </div>
              {snapshot !== undefined && (
                <span className="shrink-0 text-small text-text-2">
                  {formatRelativeTime(new Date(snapshot.release_time), i18n.language)}
                </span>
              )}
            </div>
          )}
          <p className="text-small text-text-3">
            {t("play:cards.minecraft.count", { count: data.versions.length })}
          </p>
        </div>
      )}
    </Panel>
  );
}

/** Most downloaded modpacks on Modrinth (real search, read-only). */
export function ModrinthCard() {
  const { t, i18n } = useTranslation("play");
  const search = useContentSearch({
    query: "",
    content_type: "modpack",
    sort: "downloads",
    game_version: null,
    loader: null,
    categories: [],
  });
  const hits = search.data?.pages[0]?.hits.slice(0, 4) ?? [];
  const notConfigured = search.isError && toAppError(search.error).code === "NotConfigured";
  return (
    <Panel
      title={t("cards.modrinth.title")}
      icon={<Flame size={14} strokeWidth={1.75} />}
      footer={<FooterLink to={ROUTES.content}>{t("cards.modrinth.discover")}</FooterLink>}
    >
      {search.isPending && <CardSkeleton />}
      {notConfigured && <NotConfiguredNotice compact service="Modrinth" variable="NYRON_CONTACT" />}
      {search.isError && !notConfigured && (
        <QueryErrorState error={search.error} onRetry={() => void search.refetch()} />
      )}
      {search.isSuccess && hits.length === 0 && (
        <p className="text-small text-text-2">{t("cards.modrinth.empty")}</p>
      )}
      {hits.length > 0 && (
        <ul className="-mx-1 flex flex-col">
          {hits.map((hit) => (
            <li key={hit.id}>
              <button
                type="button"
                onClick={() => void commands.openUrl(hit.page_url)}
                className="group flex w-full items-center gap-2.5 rounded-sm px-1 py-1.5 text-left transition-colors duration-(--nyr-dur-hover) hover:bg-bg-3/70"
              >
                {hit.icon_url === null ? (
                  <span className="size-8 shrink-0 rounded-sm bg-bg-3" />
                ) : (
                  <img
                    src={hit.icon_url}
                    alt=""
                    loading="lazy"
                    className="size-8 shrink-0 rounded-sm bg-bg-3 object-cover"
                    draggable={false}
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body text-text-1">{hit.title}</span>
                  <span className="block text-small text-text-3">
                    {t("cards.modrinth.downloads", {
                      value: formatCompact(hit.downloads, i18n.language),
                    })}
                  </span>
                </span>
                <ExternalLink
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-text-3 opacity-0 transition-opacity group-hover:opacity-100"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** Memory, disk and CPU of this PC plus a labelled RAM rule of thumb. */
export function SystemCard() {
  const { t, i18n } = useTranslation("play");
  const info = useSystemInfo();
  const data = info.data;
  const lang = i18n.language;
  return (
    <Panel title={t("cards.system.title")} icon={<Cpu size={14} strokeWidth={1.75} />}>
      {info.isPending && <CardSkeleton />}
      {info.isError && <QueryErrorState error={info.error} onRetry={() => void info.refetch()} />}
      {data !== undefined && (
        <div className="flex flex-col gap-3">
          <Meter
            label={t("cards.system.memory")}
            valueText={t("cards.system.of", {
              used: formatBytes(data.memory_total - data.memory_available, lang),
              total: formatBytes(data.memory_total, lang),
            })}
            value={(data.memory_total - data.memory_available) / Math.max(1, data.memory_total)}
          />
          {data.data_drive !== null &&
            data.data_drive_total !== null &&
            data.data_drive_available !== null && (
              <Meter
                label={t("cards.system.disk", { drive: data.data_drive })}
                valueText={t("cards.system.of", {
                  used: formatBytes(data.data_drive_total - data.data_drive_available, lang),
                  total: formatBytes(data.data_drive_total, lang),
                })}
                value={
                  (data.data_drive_total - data.data_drive_available) /
                  Math.max(1, data.data_drive_total)
                }
              />
            )}
          <div className="min-w-0">
            {data.cpu_name !== null && (
              <p className="truncate text-small text-text-1" title={data.cpu_name}>
                {data.cpu_name}
              </p>
            )}
            <p className="text-small text-text-3">
              {data.cpu_cores === null
                ? t("cards.system.threads", { threads: data.cpu_threads })
                : t("cards.system.cpu", { cores: data.cpu_cores, threads: data.cpu_threads })}
            </p>
          </div>
          <p
            className="rounded-sm border border-primary/40 bg-primary-soft px-2.5 py-1.5 text-small text-text-1"
            title={t("cards.system.hint")}
          >
            {t("cards.system.recommendation", { gib: recommendedMemoryGib(data.memory_total) })}
          </p>
        </div>
      )}
    </Panel>
  );
}
