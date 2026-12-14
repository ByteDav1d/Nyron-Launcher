import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { toast } from "@/components/ui/toast-store";
import type { AppError, Settings } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";
import { queryKeys } from "@/lib/query-keys";

export function useSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: commands.settingsGet,
    staleTime: Infinity,
  });
}

/** Saves settings optimistically; rolls back and shows a toast on failure. */
export function useUpdateSettings() {
  const queryClient = useQueryClient();
  const { t } = useTranslation(["settings", "errors"]);
  return useMutation<Settings, AppError, Settings, { previous: Settings | undefined }>({
    mutationFn: commands.settingsUpdate,
    onMutate: async (next) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.settings });
      const previous = queryClient.getQueryData<Settings>(queryKeys.settings);
      queryClient.setQueryData(queryKeys.settings, next);
      return { previous };
    },
    onError: (error, _next, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.settings, context.previous);
      toast.error(t("settings:general.saveFailed"), t(`errors:${error.code}`));
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.settings, saved);
    },
  });
}

/** Convenience: merge a partial change into the current settings and save. */
export function usePatchSettings() {
  const { data } = useSettings();
  const { mutate, isPending } = useUpdateSettings();
  const patch = useCallback(
    (change: Partial<Settings>) => {
      if (data) mutate({ ...data, ...change });
    },
    [data, mutate],
  );
  return { patch, isPending, ready: data !== undefined };
}
