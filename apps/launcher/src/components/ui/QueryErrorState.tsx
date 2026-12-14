import { TriangleAlert } from "lucide-react";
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
      icon={<TriangleAlert size={18} strokeWidth={1.75} />}
      title={t("common:error.title")}
      description={t(`errors:${appError.code}`)}
      action={
        <Button variant="secondary" size="sm" onClick={onRetry}>
          {t("common:actions.retry")}
        </Button>
      }
    />
  );
}
