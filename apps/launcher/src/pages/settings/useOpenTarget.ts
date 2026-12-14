import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { toast } from "@/components/ui/toast-store";
import type { AppError, OpenTarget } from "@/lib/ipc/bindings";
import { commands } from "@/lib/ipc/commands";

/** Opens the data or logs folder in Explorer; failures surface as a toast. */
export function useOpenTarget() {
  const { t } = useTranslation(["common", "errors"]);
  return useMutation<null, AppError, OpenTarget>({
    mutationFn: commands.openPath,
    onError: (error) => {
      toast.error(t("common:error.title"), t(`errors:${error.code}`));
    },
  });
}
