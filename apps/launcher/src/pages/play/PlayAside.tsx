import { History, RefreshCw, Rss } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Panel } from "@/components/ui/Panel";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useMinecraftVersions, useRefreshMinecraftVersions } from "@/features/game/queries";
import { formatDate, formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/cn";

const HISTORY_LENGTH = 7;

/** Latest entries of Mojang's version list as a small timeline. */
function VersionHistoryPanel() {
  const { t, i18n } = useTranslation(["play", "common"]);
  const versions = useMinecraftVersions();
  const refresh = useRefreshMinecraftVersions();
  const [refreshing, setRefreshing] = useState(false);
  const data = versions.data;
  return (
    <Panel
      title={t("play:history.title")}
      icon={<Rss size={14} strokeWidth={1.75} />}
      actions={
        <IconButton
          label={t("play:history.refresh")}
          icon={
            <RefreshCw
              size={14}
              strokeWidth={1.75}
              className={cn(refreshing && "animate-spin-nyr")}
            />
          }
          className="size-7"
          disabled={refreshing}
          onClick={() => {
            setRefreshing(true);
            void refresh().finally(() => {
              setRefreshing(false);
            });
          }}
        />
      }
      footer={
        data === undefined ? undefined : (
          <span className="text-small text-text-3">
            {t("play:history.updated", {
              when: formatRelativeTime(new Date(data.fetched_at * 1000), i18n.language),
            })}
          </span>
        )
      }
    >
      {versions.isPending && (
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      )}
      {versions.isError && (
        <QueryErrorState error={versions.error} onRetry={() => void versions.refetch()} />
      )}
      {data !== undefined && (
        <ol className="relative flex flex-col">
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[5px] w-px bg-border-strong"
          />
          {data.versions.slice(0, HISTORY_LENGTH).map((version) => {
            const release = version.kind === "release";
            return (
              <li key={version.id} className="relative flex items-center gap-3 py-1.5 pl-0">
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-10 size-[11px] shrink-0 rounded-full border-2 border-bg-2",
                    release ? "bg-primary shadow-[0_0_8px_var(--nyr-primary-glow)]" : "bg-text-3",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate font-mono text-small",
                      release ? "text-text-1" : "text-text-2",
                    )}
                  >
                    {version.id}
                  </p>
                  <p className="text-[11px] text-text-3">
                    {t(`play:history.${version.kind}`)} ·{" "}
                    {formatDate(version.release_time, i18n.language)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}

export function PlayAside() {
  const { t } = useTranslation("play");
  return (
    <>
      <VersionHistoryPanel />
      <Panel title={t("recent.title")} icon={<History size={14} strokeWidth={1.75} />}>
        <EmptyState compact title={t("recent.empty")} />
      </Panel>
    </>
  );
}
