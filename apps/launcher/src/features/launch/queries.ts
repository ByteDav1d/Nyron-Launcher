/**
 * Installing and starting profiles: background tasks, running instances and their logs
 * (PROJECT_BRIEF 10.4). The backend pushes every change as an event; `useGameEvents` writes
 * them into the query cache, so the hooks below only read.
 */
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { isTauri } from "@tauri-apps/api/core";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { toast } from "@/components/ui/toast-store";
import type { InstanceInfo, LogLine, TaskInfo } from "@/lib/ipc/bindings";
import { commands, toAppError } from "@/lib/ipc/commands";
import { EVENTS, subscribe, type SubscribableEvent } from "@/lib/ipc/events";
import { errorMessage } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";

/** Lines kept per instance in the UI (the backend keeps its own ring buffer). */
export const MAX_LOG_LINES = 5000;

/** Replaces a task in the list, drops it once it reached a final state. */
export function applyTaskUpdate(list: TaskInfo[], task: TaskInfo): TaskInfo[] {
  const rest = list.filter((entry) => entry.id !== task.id);
  const final = ["completed", "failed", "cancelled"].includes(task.state.state);
  return final ? rest : [...rest, task];
}

/** Appends a log batch, keeping only the newest `max` lines. */
export function appendLog(lines: LogLine[], batch: LogLine[], max = MAX_LOG_LINES): LogLine[] {
  const next = lines.concat(batch);
  return next.length > max ? next.slice(next.length - max) : next;
}

/** The running install or repair task of a profile, if any. */
export function installTaskFor(tasks: TaskInfo[], profileId: string): TaskInfo | null {
  return (
    tasks.find(
      (task) =>
        (task.kind === "install_version" || task.kind === "repair") &&
        task.title_args.profile === profileId,
    ) ?? null
  );
}

/** Progress 0…1 of a task: bytes when known, else files, else 0. */
export function taskFraction(task: TaskInfo): number {
  const { bytes_done, bytes_total, current, total } = task.progress;
  if (bytes_total !== null && bytes_total > 0) return Math.min(1, bytes_done / bytes_total);
  if (total !== null && total > 0) return Math.min(1, current / total);
  return 0;
}

function listen<E extends SubscribableEvent>(
  event: E,
  handler: Parameters<typeof subscribe<E>>[1],
): () => void {
  let unlisten: (() => void) | undefined;
  let disposed = false;
  void subscribe(event, handler).then((fn) => {
    if (disposed) fn();
    else unlisten = fn;
  });
  return () => {
    disposed = true;
    unlisten?.();
  };
}

function onTask(client: QueryClient, task: TaskInfo) {
  client.setQueryData<TaskInfo[]>(queryKeys.tasks, (list = []) => applyTaskUpdate(list, task));
  if (task.state.state === "completed") {
    const profileId = task.title_args.profile;
    if (profileId !== undefined) {
      void client.invalidateQueries({ queryKey: queryKeys.installStatus(profileId) });
    }
  }
}

/** Feeds tasks, instances and logs from backend events into the cache. Mount once. */
export function useGameEvents() {
  const client = useQueryClient();
  const { t } = useTranslation("play");
  useEffect(() => {
    if (!isTauri()) return;
    const stops = [
      listen(EVENTS.TASK_UPDATED, (task) => {
        onTask(client, task);
      }),
      listen(EVENTS.INSTANCES_CHANGED, (instances) => {
        const before = client.getQueryData<InstanceInfo[]>(queryKeys.instances) ?? [];
        for (const instance of instances) {
          const previous = before.find((entry) => entry.id === instance.id);
          if (previous?.state === "running" && instance.state === "crashed") {
            toast.error(
              t("instances.crashed", { profile: instance.profile_name }),
              t("instances.crashedHint", { code: instance.exit_code ?? "?" }),
            );
          }
        }
        client.setQueryData(queryKeys.instances, instances);
      }),
      listen(EVENTS.INSTANCE_LOG, (batch) => {
        client.setQueryData<LogLine[]>(queryKeys.instanceLog(batch.instance_id), (lines = []) =>
          appendLog(lines, batch.lines),
        );
      }),
    ];
    return () => {
      for (const stop of stops) stop();
    };
  }, [client, t]);
}

export function useTasks(): TaskInfo[] {
  return (
    useQuery({ queryKey: queryKeys.tasks, queryFn: commands.tasksList, enabled: isTauri() }).data ??
    []
  );
}

export function useInstances(): InstanceInfo[] {
  return (
    useQuery({
      queryKey: queryKeys.instances,
      queryFn: commands.instancesList,
      enabled: isTauri(),
    }).data ?? []
  );
}

/** The buffered log of an instance; new lines arrive through `useGameEvents`. */
export function useInstanceLog(id: string) {
  return useQuery({
    queryKey: queryKeys.instanceLog(id),
    queryFn: () => commands.instanceLog(id),
    staleTime: Infinity,
  });
}

export function useInstallStatus(profileId: string | null) {
  return useQuery({
    queryKey: queryKeys.installStatus(profileId ?? ""),
    queryFn: () => commands.profileInstallStatus(profileId ?? ""),
    enabled: profileId !== null && isTauri(),
  });
}

/** Starts a profile (installing it first when needed). Errors end up in a toast. */
export function useLaunchProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (profileId: string) => commands.profileLaunch(profileId),
    onSuccess: (_instance, profileId) => {
      void client.invalidateQueries({ queryKey: queryKeys.installStatus(profileId) });
    },
    onError: (error) => {
      if (toAppError(error).code !== "Cancelled") toast.error(errorMessage(error));
    },
  });
}

/** Installs or repairs a profile in the background. */
export function useInstallProfile() {
  return useMutation({
    mutationFn: ({ profileId, repair }: { profileId: string; repair: boolean }) =>
      commands.profileInstall(profileId, repair),
    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });
}

export function useKillInstance() {
  return useMutation({
    mutationFn: (id: string) => commands.instanceKill(id),
    onError: (error) => {
      toast.error(errorMessage(error));
    },
  });
}

export function useCancelTask() {
  return useMutation({ mutationFn: (id: string) => commands.taskCancel(id) });
}
