import { Icon } from "@/components/ui/Icon";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { QueryErrorState } from "@/components/ui/QueryErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { toast } from "@/components/ui/toast-store";
import { useProfileLog, useProfileLogs } from "@/features/profiles/queries";
import { errorMessage } from "@/lib/errors";
import type { LogFile } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { cn } from "@/lib/cn";
import { formatBytes, formatDateTime } from "@/lib/format";

/** Level colour of a log line ([main/WARN], ERROR, Exception …). */
function lineTone(line: string): string {
  if (/\b(ERROR|FATAL)\b|Exception|^\s+at /.test(line)) return "text-danger";
  if (/\bWARN\b/.test(line)) return "text-warning";
  return "text-white/70";
}

/** Log files and crash reports of the profile with a read-only viewer (last 2 MiB). */
export function LogsView({ profileId }: { profileId: string }) {
  const { t, i18n } = useTranslation(["profiles", "errors"]);
  const logs = useProfileLogs(profileId);
  const [selected, setSelected] = useState<LogFile | null>(null);
  const current = selected ?? logs.data?.[0] ?? null;
  const text = useProfileLog(profileId, current?.kind ?? "log", current?.file_name ?? null);

  if (logs.isPending) return <Skeleton className="h-64" />;
  if (logs.error) {
    return <QueryErrorState error={logs.error} onRetry={() => void logs.refetch()} />;
  }
  if (logs.data.length === 0) {
    return (
      <EmptyState
        className="flex-1"
        icon={<Icon icon="solar:document-text-bold" width={22} height={22} />}
        title={t("profiles:logs.empty")}
        description={t("profiles:logs.emptyText")}
      />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 gap-3">
      <ul className="flex w-64 shrink-0 flex-col gap-1 overflow-y-auto">
        {logs.data.map((log) => {
          const active = current?.file_name === log.file_name && current.kind === log.kind;
          return (
            <li key={`${log.kind}/${log.file_name}`}>
              <button
                type="button"
                onClick={() => {
                  setSelected(log);
                }}
                className={cn(
                  "flex w-full items-start gap-2 rounded-sm border px-2.5 py-2 text-left transition-colors duration-(--nyr-dur-hover)",
                  active
                    ? "border-primary/70 bg-primary-soft"
                    : "border-transparent hover:bg-white/5",
                )}
              >
                {log.kind === "crash_report" ? (
                  <Icon
                    icon="solar:danger-triangle-bold"
                    width={15}
                    height={15}
                    className="mt-0.5 shrink-0 text-danger"
                  />
                ) : (
                  <Icon
                    icon="solar:file-text-bold"
                    width={15}
                    height={15}
                    className="mt-0.5 shrink-0 text-white/45"
                  />
                )}
                <span className="min-w-0">
                  <span className="block truncate font-mono text-xs text-white">
                    {log.file_name}
                  </span>
                  <span className="block text-[11px] text-white/45">
                    {log.modified !== null && formatDateTime(log.modified, i18n.language)}
                    {" · "}
                    {formatBytes(log.size, i18n.language)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-end">
          <Button
            size="xs"
            icon={<Icon icon="solar:folder-open-bold" width={14} height={14} />}
            onClick={() => {
              commands.profileOpenFolder(profileId, "logs").catch((error: unknown) => {
                toast.error(t("profiles:actions.openFolderFailed"), errorMessage(error));
              });
            }}
          >
            {t("profiles:logs.openFolder")}
          </Button>
        </div>
        <pre className="min-h-0 flex-1 overflow-auto rounded-sm border border-white/10 bg-black/40 p-3 font-mono text-[12px] leading-5 select-text">
          {text.isPending ? (
            <span className="text-white/45">{t("profiles:logs.loading")}</span>
          ) : text.error ? (
            <span className="text-danger">{errorMessage(text.error)}</span>
          ) : (
            text.data.split("\n").map((line, index) => (
              <span key={index} className={cn("block whitespace-pre-wrap", lineTone(line))}>
                {line === "" ? " " : line}
              </span>
            ))
          )}
        </pre>
      </div>
    </div>
  );
}
