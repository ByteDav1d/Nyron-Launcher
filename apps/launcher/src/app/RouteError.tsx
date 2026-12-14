import { TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** Error boundary for routes: honest message plus a way out, never a white screen. */
export function RouteError() {
  const { t } = useTranslation();
  return (
    <div className="flex h-full items-center justify-center bg-bg-0">
      <EmptyState
        icon={<TriangleAlert size={24} strokeWidth={1.75} />}
        title={t("error.title")}
        description={t("error.description")}
        action={
          <Button
            variant="primary"
            onClick={() => {
              window.location.reload();
            }}
          >
            {t("error.reload")}
          </Button>
        }
      />
    </div>
  );
}
