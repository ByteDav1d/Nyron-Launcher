import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { toAppError } from "@/lib/ipc/commands";

import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

/** Error state for a failed query: what went wrong (errors.<code>) and a retry. */
export function QueryErrorState({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation(["common", "errors"]);
  const appError = toAppError(error);
  return (
    <EmptyState
      compact
      icon={<Icon icon="solar:danger-triangle-bold" width={18} height={18} />}
      title={t("common:error.title")}
      description={t(`errors:${appError.code}`)}
      action={
        <Button tone="neutral" size="xs" onClick={onRetry}>
          {t("common:actions.retry")}
        </Button>
      }
    />
  );
}
