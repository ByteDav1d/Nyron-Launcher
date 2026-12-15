import { Icon } from "@/components/ui/Icon";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

/** Error boundary for routes: honest message plus a way out, never a white screen. */
export function RouteError() {
  const { t } = useTranslation();
  return (
    <div className="flex h-full items-center justify-center bg-black/40">
      <EmptyState
        icon={<Icon icon="solar:danger-triangle-bold" width={24} height={24} />}
        title={t("error.title")}
        description={t("error.description")}
        action={
          <Button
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
